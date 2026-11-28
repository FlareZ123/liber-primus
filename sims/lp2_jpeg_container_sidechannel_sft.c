#include <stdio.h>
#include <stdlib.h>
#include <string.h>
#include <stdint.h>
#include <jpeglib.h>

/* Exported by libjpeg-turbo/libjpeg even though it is an internal helper. */
extern void jpeg_gen_optimal_table(j_compress_ptr cinfo, JHUFF_TBL *htbl, long freq[]);

static const int zigzag[64] = {
  0,1,8,16,9,2,3,10,17,24,32,25,18,11,4,5,
  12,19,26,33,40,48,41,34,27,20,13,6,7,14,21,28,
  35,42,49,56,57,50,43,36,29,22,15,23,30,37,44,51,
  58,59,52,45,38,31,39,46,53,60,61,54,47,55,62,63
};

typedef struct {
  unsigned char *ptr;
  size_t len;
} Slice;

typedef struct {
  Slice app0;
  Slice app2;
  Slice entropy;
  int app_other;
  int comment;
  int dri;
  int trailing;
  int scans;
} RawInfo;

static void die(const char *msg, const char *path) {
  fprintf(stderr, "FAIL %s: %s\n", path, msg);
  exit(1);
}

static unsigned char *read_file(const char *path, size_t *n) {
  FILE *f = fopen(path, "rb");
  if (!f) die("open", path);
  if (fseek(f, 0, SEEK_END) || (*n = (size_t)ftell(f)) == (size_t)-1 || fseek(f, 0, SEEK_SET))
    die("seek", path);
  unsigned char *buf = (unsigned char *)malloc(*n ? *n : 1);
  if (!buf || fread(buf, 1, *n, f) != *n) die("read", path);
  fclose(f);
  return buf;
}

static RawInfo parse_raw(unsigned char *buf, size_t n, const char *path) {
  RawInfo r; memset(&r, 0, sizeof(r));
  if (n < 4 || buf[0] != 0xff || buf[1] != 0xd8) die("not JPEG SOI", path);
  size_t i = 2;
  while (i < n) {
    if (buf[i] != 0xff) die("marker sync", path);
    size_t j = i + 1;
    while (j < n && buf[j] == 0xff) j++;
    if (j >= n) die("truncated marker", path);
    unsigned m = buf[j];
    i = j + 1;
    if (m == 0xd9) { r.trailing = (int)(n - i); return r; }
    if ((m >= 0xd0 && m <= 0xd7) || m == 0x01) continue;
    if (i + 2 > n) die("truncated length", path);
    unsigned L = ((unsigned)buf[i] << 8) | buf[i+1];
    if (L < 2 || i + L > n) die("bad segment length", path);
    unsigned char *payload = buf + i + 2;
    size_t plen = L - 2;
    if (m == 0xe0) { r.app0.ptr = payload; r.app0.len = plen; }
    else if (m == 0xe2) { r.app2.ptr = payload; r.app2.len = plen; }
    else if (m >= 0xe0 && m <= 0xef) r.app_other++;
    else if (m == 0xfe) r.comment++;
    else if (m == 0xdd) r.dri++;
    i += L;
    if (m == 0xda) {
      r.scans++;
      size_t start = i, k = i;
      while (k + 1 < n) {
        if (buf[k] == 0xff) {
          size_t q = k + 1;
          while (q < n && buf[q] == 0xff) q++;
          if (q >= n) die("truncated entropy marker", path);
          unsigned mm = buf[q];
          if (mm == 0x00 || (mm >= 0xd0 && mm <= 0xd7)) { k = q + 1; continue; }
          break;
        }
        k++;
      }
      if (r.entropy.ptr) die("multiple scans unsupported", path);
      r.entropy.ptr = buf + start;
      r.entropy.len = k - start;
      i = k;
    }
  }
  die("missing EOI", path);
  return r;
}

static int category(int v) {
  unsigned x = v < 0 ? (unsigned)(-v) : (unsigned)v;
  int n = 0; while (x) { n++; x >>= 1; } return n;
}

static int huff_equal(const JHUFF_TBL *a, const JHUFF_TBL *b) {
  if (memcmp(a->bits, b->bits, sizeof(a->bits)) != 0) return 0;
  int n = 0; for (int i = 1; i <= 16; i++) n += a->bits[i];
  return memcmp(a->huffval, b->huffval, (size_t)n) == 0;
}

static unsigned char *slurp_tmpfile(FILE *f, size_t *n) {
  fflush(f);
  if (fseek(f, 0, SEEK_END)) return NULL;
  long z = ftell(f); if (z < 0) return NULL;
  *n = (size_t)z;
  if (fseek(f, 0, SEEK_SET)) return NULL;
  unsigned char *buf = (unsigned char *)malloc(*n ? *n : 1);
  if (!buf || fread(buf, 1, *n, f) != *n) { free(buf); return NULL; }
  return buf;
}

int main(int argc, char **argv) {
  const char *dir = argc > 1 ? argv[1] : "resources/liber-primus";
  unsigned char *ref_app0 = NULL, *ref_app2 = NULL;
  size_t ref_app0_n = 0, ref_app2_n = 0;
  unsigned short ref_q0[DCTSIZE2], ref_q1[DCTSIZE2];
  int have_q0 = 0, have_q1 = 0;
  int colors = 0, grays = 0;
  size_t entropy_total = 0;

  for (int archive = 17; archive <= 74; archive++) {
    char path[1024]; snprintf(path, sizeof(path), "%s/%02d.jpg", dir, archive);
    size_t raw_n = 0;
    unsigned char *raw = read_file(path, &raw_n);
    RawInfo ri = parse_raw(raw, raw_n, path);
    if (ri.scans != 1 || ri.trailing || ri.comment || ri.dri || ri.app_other)
      die("unexpected scan/comment/restart/APP/trailing structure", path);
    if (!ri.app0.ptr || !ri.app2.ptr) die("missing APP0/APP2", path);
    if (!ref_app0) {
      ref_app0_n = ri.app0.len; ref_app0 = (unsigned char *)malloc(ref_app0_n);
      ref_app2_n = ri.app2.len; ref_app2 = (unsigned char *)malloc(ref_app2_n);
      memcpy(ref_app0, ri.app0.ptr, ref_app0_n); memcpy(ref_app2, ri.app2.ptr, ref_app2_n);
    } else if (ri.app0.len != ref_app0_n || memcmp(ri.app0.ptr, ref_app0, ref_app0_n) ||
               ri.app2.len != ref_app2_n || memcmp(ri.app2.ptr, ref_app2, ref_app2_n)) {
      die("APP0/APP2 profile differs", path);
    }

    FILE *in = fopen(path, "rb"); if (!in) die("open for libjpeg", path);
    struct jpeg_decompress_struct d; struct jpeg_error_mgr derr;
    d.err = jpeg_std_error(&derr); jpeg_create_decompress(&d); jpeg_stdio_src(&d, in);
    jpeg_read_header(&d, TRUE);
    if (d.image_width != 2400 || d.image_height != 3600) die("unexpected dimensions", path);
    if (d.num_components == 3) colors++; else if (d.num_components == 1) grays++; else die("component count", path);
    if (!d.quant_tbl_ptrs[0]) die("missing Q0", path);
    if (!have_q0) { memcpy(ref_q0, d.quant_tbl_ptrs[0]->quantval, sizeof(ref_q0)); have_q0 = 1; }
    else if (memcmp(ref_q0, d.quant_tbl_ptrs[0]->quantval, sizeof(ref_q0))) die("Q0 differs", path);
    if (d.num_components == 3) {
      if (!d.quant_tbl_ptrs[1]) die("missing Q1", path);
      if (!have_q1) { memcpy(ref_q1, d.quant_tbl_ptrs[1]->quantval, sizeof(ref_q1)); have_q1 = 1; }
      else if (memcmp(ref_q1, d.quant_tbl_ptrs[1]->quantval, sizeof(ref_q1))) die("Q1 differs", path);
      if (d.comp_info[0].h_samp_factor != 2 || d.comp_info[0].v_samp_factor != 2 ||
          d.comp_info[1].h_samp_factor != 1 || d.comp_info[1].v_samp_factor != 1 ||
          d.comp_info[2].h_samp_factor != 1 || d.comp_info[2].v_samp_factor != 1)
        die("unexpected color sampling", path);
    } else if (d.comp_info[0].h_samp_factor != 1 || d.comp_info[0].v_samp_factor != 1) {
      die("unexpected grayscale sampling", path);
    }

    jvirt_barray_ptr *coef = jpeg_read_coefficients(&d);
    long dc[NUM_HUFF_TBLS][257], ac[NUM_HUFF_TBLS][257];
    memset(dc, 0, sizeof(dc)); memset(ac, 0, sizeof(ac));
    int prev[MAX_COMPONENTS] = {0};
    JDIMENSION mcu_cols = (d.image_width + d.max_h_samp_factor*DCTSIZE - 1) /
                         (d.max_h_samp_factor*DCTSIZE);
    JDIMENSION mcu_rows = (d.image_height + d.max_v_samp_factor*DCTSIZE - 1) /
                         (d.max_v_samp_factor*DCTSIZE);
    for (JDIMENSION my = 0; my < mcu_rows; my++) for (JDIMENSION mx = 0; mx < mcu_cols; mx++) {
      for (int ci = 0; ci < d.num_components; ci++) {
        jpeg_component_info *c = &d.comp_info[ci];
        for (int vy = 0; vy < c->v_samp_factor; vy++) {
          JDIMENSION br = my*c->v_samp_factor + vy;
          JBLOCKARRAY rr = (*d.mem->access_virt_barray)((j_common_ptr)&d, coef[ci], br, 1, FALSE);
          for (int hx = 0; hx < c->h_samp_factor; hx++) {
            JDIMENSION bc = mx*c->h_samp_factor + hx;
            JCOEFPTR b = rr[0][bc];
            int diff = b[0] - prev[ci]; prev[ci] = b[0];
            dc[c->dc_tbl_no][category(diff)]++;
            int run = 0;
            for (int k = 1; k < 64; k++) {
              int v = b[zigzag[k]];
              if (!v) { run++; continue; }
              while (run > 15) { ac[c->ac_tbl_no][0xf0]++; run -= 16; }
              ac[c->ac_tbl_no][(run << 4) | category(v)]++; run = 0;
            }
            if (run) ac[c->ac_tbl_no][0x00]++;
          }
        }
      }
    }

    struct jpeg_compress_struct opt; struct jpeg_error_mgr oerr;
    opt.err = jpeg_std_error(&oerr); jpeg_create_compress(&opt);
    int used_dc[NUM_HUFF_TBLS] = {0}, used_ac[NUM_HUFF_TBLS] = {0};
    for (int ci = 0; ci < d.num_components; ci++) {
      used_dc[d.comp_info[ci].dc_tbl_no] = 1; used_ac[d.comp_info[ci].ac_tbl_no] = 1;
    }
    for (int t = 0; t < NUM_HUFF_TBLS; t++) {
      if (used_dc[t]) {
        JHUFF_TBL *g = jpeg_alloc_huff_table((j_common_ptr)&opt);
        jpeg_gen_optimal_table(&opt, g, dc[t]);
        if (!d.dc_huff_tbl_ptrs[t] || !huff_equal(g, d.dc_huff_tbl_ptrs[t])) die("noncanonical DC Huffman table", path);
      }
      if (used_ac[t]) {
        JHUFF_TBL *g = jpeg_alloc_huff_table((j_common_ptr)&opt);
        jpeg_gen_optimal_table(&opt, g, ac[t]);
        if (!d.ac_huff_tbl_ptrs[t] || !huff_equal(g, d.ac_huff_tbl_ptrs[t])) die("noncanonical AC Huffman table", path);
      }
    }
    jpeg_destroy_compress(&opt);

    FILE *tmp = tmpfile(); if (!tmp) die("tmpfile", path);
    struct jpeg_compress_struct enc; struct jpeg_error_mgr eerr;
    enc.err = jpeg_std_error(&eerr); jpeg_create_compress(&enc); jpeg_stdio_dest(&enc, tmp);
    jpeg_copy_critical_parameters(&d, &enc); enc.optimize_coding = TRUE;
    jpeg_write_coefficients(&enc, coef); jpeg_finish_compress(&enc); jpeg_destroy_compress(&enc);
    size_t regen_n = 0; unsigned char *regen = slurp_tmpfile(tmp, &regen_n); fclose(tmp);
    if (!regen) die("read regenerated JPEG", path);
    RawInfo rr = parse_raw(regen, regen_n, path);
    if (rr.scans != 1 || rr.entropy.len != ri.entropy.len || memcmp(rr.entropy.ptr, ri.entropy.ptr, ri.entropy.len))
      die("entropy scan is not exact optimized-coefficient replay", path);
    entropy_total += ri.entropy.len;

    int ncomp = d.num_components;
    free(regen); jpeg_finish_decompress(&d); jpeg_destroy_decompress(&d); fclose(in); free(raw);
    printf("PASS archive=%02d physical=%02d components=%d entropy=%zu\n", archive, archive-17, ncomp, ri.entropy.len);
  }

  printf("SUMMARY pages=58 color=%d grayscale=%d app0_identical=58 app2_identical=58 qtables_fixed=1 used_huffman_optimal=58 entropy_exact_replay=58 entropy_bytes=%zu\n",
         colors, grays, entropy_total);
  free(ref_app0); free(ref_app2);
  return (colors == 35 && grays == 23) ? 0 : 1;
}
