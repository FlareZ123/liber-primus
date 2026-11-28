#include <stdio.h>
#include <stdlib.h>
#include <stdint.h>
#include <string.h>
#include <math.h>
#include <jpeglib.h>
#include <openssl/md5.h>

typedef struct { uint8_t i, j, s[256]; } Arc4;
typedef struct { Arc4 as; uint32_t skipmod; int64_t off; } Iterator;
typedef struct { uint8_t *bytes; size_t nbits, capacity; } Bitset;

static void fail(const char *msg, const char *path) {
    fprintf(stderr, "FAIL %s: %s\n", path, msg);
    exit(1);
}

static void arc4_init(Arc4 *a) {
    for (int n = 0; n < 256; n++) a->s[n] = (uint8_t)n;
    a->i = a->j = 0;
}

static void arc4_addrandom(Arc4 *a, const uint8_t *data, int len) {
    uint8_t si;
    a->i--;
    for (int n = 0; n < 256; n++) {
        a->i++;
        si = a->s[a->i];
        a->j = (uint8_t)(a->j + si + data[n % len]);
        a->s[a->i] = a->s[a->j];
        a->s[a->j] = si;
    }
}

static uint8_t arc4_getbyte(Arc4 *a) {
    uint8_t si, sj;
    a->i++;
    si = a->s[a->i];
    a->j = (uint8_t)(a->j + si);
    sj = a->s[a->j];
    a->s[a->i] = sj;
    a->s[a->j] = si;
    return a->s[(uint8_t)(si + sj)];
}

static uint32_t arc4_getword(Arc4 *a) {
    uint32_t v = (uint32_t)arc4_getbyte(a) << 24;
    v |= (uint32_t)arc4_getbyte(a) << 16;
    v |= (uint32_t)arc4_getbyte(a) << 8;
    v |= arc4_getbyte(a);
    return v;
}

static void arc4_initkey(Arc4 *a, const char *type, const char *key) {
    uint8_t digest[16];
    MD5_CTX ctx;
    MD5_Init(&ctx);
    MD5_Update(&ctx, type, strlen(type));
    MD5_Update(&ctx, key, strlen(key));
    MD5_Final(digest, &ctx);
    arc4_init(a);
    arc4_addrandom(a, digest, 16);
}

static void iterator_init(Iterator *it, const char *key) {
    it->skipmod = 32;
    arc4_initkey(&it->as, "Seeding", key);
    it->off = (int64_t)(arc4_getword(&it->as) % it->skipmod);
}

static int64_t iterator_next(Iterator *it) {
    it->off += (arc4_getword(&it->as) % it->skipmod) + 1;
    return it->off;
}

static void iterator_seed(Iterator *it, uint16_t seed) {
    uint8_t reseed[2] = {(uint8_t)seed, (uint8_t)(seed >> 8)};
    arc4_addrandom(&it->as, reseed, 2);
}

static void iterator_adapt(Iterator *it, size_t total_bits, int datalen) {
    double x = (double)total_bits;
    double y = (double)(total_bits - (size_t)it->off);
    double adjustment = y > x / 32.0
        ? 2.0
        : 2.0 - ((x / 32.0) - y) / (x / 32.0);
    double skip = adjustment * y / (8.0 * datalen);
    it->skipmod = (uint32_t)skip;
    if (it->skipmod < 1) it->skipmod = 1;
}

static void bitset_append(Bitset *bits, int bit) {
    if (bits->nbits == bits->capacity) {
        size_t next = bits->capacity ? bits->capacity * 2 : 1048576;
        uint8_t *buf = calloc((next + 7) / 8, 1);
        if (!buf) fail("allocation", "bitset");
        if (bits->bytes) {
            memcpy(buf, bits->bytes, (bits->nbits + 7) / 8);
            free(bits->bytes);
        }
        bits->bytes = buf;
        bits->capacity = next;
    }
    if (bit) bits->bytes[bits->nbits >> 3] |= (uint8_t)(1u << (bits->nbits & 7));
    bits->nbits++;
}

static int bitset_get(const Bitset *bits, int64_t offset) {
    if (offset < 0 || (size_t)offset >= bits->nbits) return -1;
    return (bits->bytes[(size_t)offset >> 3] >> ((size_t)offset & 7)) & 1;
}

static int retrieve_byte(const Bitset *bits, Iterator *it, uint8_t *out) {
    uint32_t value = 0;
    for (int k = 0; k < 8; k++) {
        int bit = bitset_get(bits, it->off);
        if (bit < 0) return 0;
        value |= (uint32_t)bit << k;
        iterator_next(it);
    }
    *out = (uint8_t)value;
    return 1;
}

/*
 * OutGuess's modified IJG decoder calls steg_use_bit() for every quantized
 * coefficient in decompression MCU/component/block order and natural DCT
 * coefficient order k=0..63. Exactly 0 and +1 are excluded by:
 *     if ((temp & 0x1) == temp) goto steg_end;
 * The unsigned-short cast means negative coefficients are retained.
 */
static Bitset extract_outguess_bitmap(const char *path) {
    FILE *fp = fopen(path, "rb");
    if (!fp) fail("open", path);

    struct jpeg_decompress_struct d;
    struct jpeg_error_mgr err;
    d.err = jpeg_std_error(&err);
    jpeg_create_decompress(&d);
    jpeg_stdio_src(&d, fp);
    jpeg_read_header(&d, TRUE);
    jvirt_barray_ptr *coef = jpeg_read_coefficients(&d);

    Bitset out = {0};
    JDIMENSION mcu_cols =
        (d.image_width + d.max_h_samp_factor * DCTSIZE - 1) /
        (d.max_h_samp_factor * DCTSIZE);
    JDIMENSION mcu_rows =
        (d.image_height + d.max_v_samp_factor * DCTSIZE - 1) /
        (d.max_v_samp_factor * DCTSIZE);

    for (JDIMENSION my = 0; my < mcu_rows; my++) {
        for (JDIMENSION mx = 0; mx < mcu_cols; mx++) {
            for (int ci = 0; ci < d.num_components; ci++) {
                jpeg_component_info *c = &d.comp_info[ci];
                for (int vy = 0; vy < c->v_samp_factor; vy++) {
                    JDIMENSION br = my * c->v_samp_factor + vy;
                    if (br >= c->height_in_blocks) continue;
                    JBLOCKARRAY row = (*d.mem->access_virt_barray)(
                        (j_common_ptr)&d, coef[ci], br, 1, FALSE);
                    for (int hx = 0; hx < c->h_samp_factor; hx++) {
                        JDIMENSION bc = mx * c->h_samp_factor + hx;
                        if (bc >= c->width_in_blocks) continue;
                        JCOEFPTR block = row[0][bc];
                        for (int k = 0; k < DCTSIZE2; k++) {
                            uint16_t u = (uint16_t)block[k];
                            if ((u & 1u) == u) continue; /* exactly 0 or +1 */
                            bitset_append(&out, u & 1u);
                        }
                    }
                }
            }
        }
    }

    jpeg_finish_decompress(&d);
    jpeg_destroy_decompress(&d);
    fclose(fp);
    return out;
}

typedef struct {
    int complete;
    uint16_t seed;
    uint16_t declared_len;
    uint8_t *body;
    double printable_fraction;
    double entropy;
} Extraction;

static double printable_fraction(const uint8_t *data, int n) {
    if (!n) return 1.0;
    int printable = 0;
    for (int i = 0; i < n; i++) {
        uint8_t c = data[i];
        if (c == 9 || c == 10 || c == 13 || (c >= 32 && c <= 126)) printable++;
    }
    return (double)printable / n;
}

static double shannon_entropy(const uint8_t *data, int n) {
    if (!n) return 0.0;
    int counts[256] = {0};
    for (int i = 0; i < n; i++) counts[data[i]]++;
    double h = 0.0;
    for (int i = 0; i < 256; i++) {
        if (!counts[i]) continue;
        double p = (double)counts[i] / n;
        h -= p * log2(p);
    }
    return h;
}

static Extraction extract_default_key(const Bitset *bits) {
    const char *key = "Default key";
    Extraction result = {0};
    Iterator it;
    Arc4 header_stream;
    iterator_init(&it, key);
    arc4_initkey(&header_stream, "Encryption", key);

    uint8_t header[4];
    for (int i = 0; i < 4; i++) {
        if (!retrieve_byte(bits, &it, &header[i])) return result;
        header[i] ^= arc4_getbyte(&header_stream);
    }

    result.seed = (uint16_t)(header[0] | (header[1] << 8));
    result.declared_len = (uint16_t)(header[2] | (header[3] << 8));

    /* Mirrors OutGuess's datalen > bitmap->bytes rejection. */
    if ((size_t)result.declared_len > (bits->nbits + 7) / 8) return result;

    iterator_seed(&it, result.seed);
    result.body = malloc(result.declared_len ? result.declared_len : 1);
    if (!result.body) fail("allocation", "body");

    /* OutGuess saves tas=as before header retrieval, so body decode starts
       from a fresh copy of the initial Encryption stream. */
    Arc4 body_stream;
    arc4_initkey(&body_stream, "Encryption", key);

    for (int i = 0; i < result.declared_len; i++) {
        iterator_adapt(&it, bits->nbits, result.declared_len - i);
        uint8_t enc;
        if (!retrieve_byte(bits, &it, &enc)) {
            free(result.body);
            result.body = NULL;
            return result;
        }
        result.body[i] = enc ^ arc4_getbyte(&body_stream);
    }

    result.complete = 1;
    result.printable_fraction = printable_fraction(result.body, result.declared_len);
    result.entropy = shannon_entropy(result.body, result.declared_len);
    return result;
}

int main(int argc, char **argv) {
    const char *dir = argc > 1 ? argv[1] : "resources/liber-primus";
    const int expected_complete[] = {
        17, 21, 43, 57, 58, 59, 60, 61, 62, 63, 64, 65, 68, 69, 70, 71
    };
    int complete_count = 0;
    int expected_index = 0;
    uint16_t common_seed = 0, common_len = 0;
    uint8_t *completed_bodies[16] = {0};

    for (int archive = 17; archive <= 74; archive++) {
        char path[1024];
        snprintf(path, sizeof(path), "%s/%02d.jpg", dir, archive);

        Bitset bitmap = extract_outguess_bitmap(path);
        Extraction x = extract_default_key(&bitmap);

        if (archive == 17) {
            common_seed = x.seed;
            common_len = x.declared_len;
        }
        if (x.seed != common_seed || x.declared_len != common_len)
            fail("default-key header differs across LP2 originals", path);

        if (x.complete) {
            if (expected_index >= (int)(sizeof(expected_complete) / sizeof(expected_complete[0])) ||
                archive != expected_complete[expected_index])
                fail("unexpected complete default-key body", path);
            completed_bodies[complete_count] = x.body;
            x.body = NULL;
            expected_index++;
            complete_count++;

            if (x.declared_len != 58152) fail("unexpected body length", path);
            if (x.entropy < 7.99) fail("completed body is not high-entropy noise", path);
            if (x.printable_fraction < 0.35 || x.printable_fraction > 0.42)
                fail("completed body printable fraction outside random-like band", path);
        }

        printf(
            "PAGE archive=%02d physical=%02d bits=%zu seed=%u len=%u complete=%d"
            " printable=%.6f entropy=%.6f\n",
            archive, archive - 17, bitmap.nbits, x.seed, x.declared_len, x.complete,
            x.complete ? x.printable_fraction : 0.0,
            x.complete ? x.entropy : 0.0
        );

        free(x.body);
        free(bitmap.bytes);
    }

    if (common_seed != 41408 || common_len != 58152)
        fail("unexpected common default-key header", dir);
    if (complete_count != 16 || expected_index != 16)
        fail("unexpected complete-body count", dir);

    size_t common_prefix = 0;
    while (common_prefix < common_len) {
        uint8_t byte = completed_bodies[0][common_prefix];
        int same = 1;
        for (int i = 1; i < complete_count; i++) {
            if (completed_bodies[i][common_prefix] != byte) {
                same = 0;
                break;
            }
        }
        if (!same) break;
        common_prefix++;
    }
    if (common_prefix != 1417)
        fail("unexpected all-body common-prefix length", dir);

    int distinct_pairs = 0;
    for (int i = 0; i < complete_count; i++) {
        for (int j = i + 1; j < complete_count; j++) {
            if (memcmp(completed_bodies[i], completed_bodies[j], common_len) == 0)
                fail("two completed bogus bodies are identical", dir);
            distinct_pairs++;
        }
    }
    if (distinct_pairs != 120) fail("pair count", dir);

    printf(
        "SUMMARY pages=58 common_seed=%u common_len=%u complete_bodies=%d"
        " all_complete_entropy_gt_7.99=1 common_prefix=%zu distinct_body_pairs=%d\n",
        common_seed, common_len, complete_count, common_prefix, distinct_pairs
    );
    for (int i = 0; i < complete_count; i++) free(completed_bodies[i]);
    return 0;
}
