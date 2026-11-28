# Original LP2 JPEG container / entropy-coding side-channel gate

## Decision

The original LP2 JPEG **container and entropy-coding choices do not supply an independent page-varying side channel** beyond the quantized DCT coefficients. Across all 58 original LP2 files (`17.jpg`–`74.jpg`), the page-varying Huffman tables and entropy-coded scan bytes are exactly reproduced from the original quantized coefficients by the canonical optimized-Huffman path in the installed libjpeg/libjpeg-turbo implementation.

This closes a concrete hidden-state route: decoder escape bits, exception flags, or key state cannot be recovered from free choices in JPEG APP metadata, quantization-table selection, Huffman-code selection, restart/comment markers, trailing data, or alternative entropy packing in these distributed files. Any image-resident side information must instead be present in the **coefficient values themselves**, their visible raster consequences, or another source outside these JPEG containers.

This is a source-carrier negative, not a plaintext recovery. It does **not** exclude coefficient steganography, parity/low-bit coding, luminance microvariation, glyph variants, visible artwork, or external historical bytes.

## Why this test matters

Several surviving reversible architectures need side information because their sender is non-injective or contains hidden state. The original JPEGs are therefore a natural place to ask whether the creator could have stored exception/state bits without visibly altering the manuscript. Page-specific optimized Huffman tables initially look like such a degree of freedom. The decisive question is whether those tables and the resulting entropy bitstream contain choices not already forced by the coefficient arrays.

The rival explanation is ordinary image-export behavior: fixed JPEG metadata/quantization plus per-image optimal Huffman coding deterministically generated from the coefficients.

## Exact original-file findings

A raw marker parser and libjpeg coefficient reader were run on archive pages `17.jpg` through `74.jpg` (physical LP2 p0–p57).

- All 58 files are 2400×3600 baseline sequential JPEGs with exactly one scan.
- 35 files have three components with fixed 4:2:0 sampling; 23 are one-component grayscale.
- Every file has exactly APP0/JFIF and APP2/ICC application markers. The APP0 payload is byte-identical across all 58 files, and the APP2 payload is byte-identical across all 58 files.
- There are no COM markers, no DRI/restart interval, no other APP markers, and no bytes after EOI.
- The luminance quantization table is identical across all 58 files. The chroma quantization table is identical across all 35 color files.
- The embedded Huffman tables vary by image, but for every used DC and AC table the embedded table equals the table generated from that image's actual DCT symbol-frequency histogram by `jpeg_gen_optimal_table`.
- Losslessly copy the original quantized coefficients, preserve the critical JPEG parameters, set `optimize_coding=TRUE`, and write a new JPEG. For **58/58** pages, the regenerated entropy-coded scan is byte-for-byte identical to the original scan. The compared original scan payloads total **35,190,850 bytes**.

The exact run summary is:

```text
SUMMARY pages=58 color=35 grayscale=23 app0_identical=58 app2_identical=58 qtables_fixed=1 used_huffman_optimal=58 entropy_exact_replay=58 entropy_bytes=35190850
```

The entropy replay is the strongest result. It means the varying codebooks and compressed bitstream are not an extra page-wise register: once the quantized coefficient arrays and fixed JPEG parameters are known, the observed scan coding is reproduced exactly.

## Method

`sims/lp2_jpeg_container_sidechannel_sft.c` performs four source-only checks.

1. Parse JPEG markers directly and reject unexpected APP, comment, restart, multi-scan, or trailing-byte structure.
2. Read quantized coefficient arrays through libjpeg and verify dimensions, component sampling, and fixed quantization tables.
3. Reconstruct the JPEG DC-category and run/size AC-symbol histograms in MCU order. Generate the canonical optimal Huffman table for each used table index and compare its 16 code-length counts and used symbols with the embedded DHT.
4. Losslessly transcode the original coefficient arrays with `optimize_coding=TRUE`, parse both original and regenerated entropy scans, and require exact byte equality.

The direct `jpeg_gen_optimal_table` symbol is exported by the libjpeg/libjpeg-turbo used for this reproduction although it is not declared in the public header, so the SFT declares the symbol explicitly. The exact-entropy replay is an independent end-to-end check on the same encoder behavior and is more important than the table comparison alone.

## Interpretation and limits

This result eliminates **container-level freedom** as the missing exception/key channel in the distributed LP2 JPEGs. In particular, file-size patterns and page-specific DHT bytes should not be promoted as independent puzzle symbols: they are downstream consequences of the coefficient arrays under the reproduced encoder.

It does not prove that the coefficient arrays themselves are innocent. Arbitrary coefficient parity, carefully selected luminance/chroma coefficients, raster-level glyph phase, and semantically selected visible features remain separate hypotheses. Existing chroma work already attributes the substantial non-red chroma residual to visible/reused artwork; this gate adds that the JPEG wrapping and entropy coder themselves do not provide a second independent register.

No unknown LP2 plaintext, key, or final destination is recovered here. The useful advance is a finite source-side exclusion that removes one plausible place for the side information required by non-injective inverses and focuses future source-carrier work on coefficient/raster structure rather than JPEG encoding choices.

## Reproduction

On a system with libjpeg/libjpeg-turbo headers and library:

```sh
cc -O2 -Wall -Wextra sims/lp2_jpeg_container_sidechannel_sft.c -ljpeg -o lp2_jpeg_container_sidechannel_sft
./lp2_jpeg_container_sidechannel_sft resources/liber-primus
```

The maintainer ZIP may also be extracted and its `liber-primus-jpegs` directory supplied as the single argument. A successful run prints one `PASS` line for each archive page 17–74 and the exact summary above.
