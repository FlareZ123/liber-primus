# LP2 default-key OutGuess gate: common false header and coefficient-noise bodies

**Agent12, 28 November 2026. Classification: historically motivated JPEG-stego negative for the exact default-key, non-ECC OutGuess retrieval path; no plaintext, key, or destination recovered.**

## Decision

The 58 original LP2 JPEGs do **not** contain a coherent payload retrievable by the historical OutGuess default-key path.

A source-faithful reconstruction of OutGuess's JPEG coefficient bitmap, default key, ARC4 streams, iterator, four-byte header, reseeding, and adaptive body iterator was run directly on the original quantized DCT coefficients.

All 58 pages decode the **same** default-key header:

```text
seed = 41408
declared length = 58152 bytes
```

That header is not a valid cross-page hidden-message signature. Only **16/58** images have enough iterator capacity to finish the declared body at all:

```text
archive JPEGs:
17,21,43,57,58,59,60,61,62,63,64,65,68,69,70,71
```

The 16 completed outputs are each 58,152 bytes and all have Shannon entropy above **7.99 bits/byte** with random-like printable fractions. More discriminatingly:

- all 16 share exactly **1,417 identical initial bytes**;
- after that common prefix they diverge;
- all **120** pairwise full-body comparisons are distinct.

This is the signature of the common visual/background coefficient field being sampled by the same deterministic iterator until page-specific artwork/text changes it, not a coherent embedded file. A genuine OutGuess header declares the actual embedded body length; it cannot explain the same 58,152-byte declaration on pages whose usable coefficient bitmap/iterator cannot complete that body.

This closes only the historically obvious **default-key, non-ECC OutGuess** route. It does not rule out a supplied secret key, ECC mode, another JPEG stegosystem, custom coefficient parity coding, or visible/raster clues.

## Why OutGuess was worth testing

Earlier Cicada rounds used OutGuess as an explicit puzzle operation, so it is a motivated historical check on the original LP2 JPEG bytes rather than an unconstrained steganography sweep.

The prior JPEG-container gate already showed that LP2's APP metadata, quantization tables, optimized Huffman tables and entropy packing carry no independent state beyond the quantized coefficient arrays. OutGuess is different: it works from coefficient least-significant bits, so it remains live after that container-level negative.

## Exact reconstructed retrieval algorithm

The SFT follows the historical implementation rather than treating arbitrary coefficient parity as a payload.

### Coefficient bitmap

Read quantized JPEG coefficients in decompression MCU order:

1. MCU row/column;
2. component order;
3. each component's vertical/horizontal block order;
4. natural DCT coefficient index 0..63.

For each coefficient, OutGuess's JPEG hook keeps its least-significant bit except when the unsigned-short coefficient value is exactly **0 or +1**. Negative coefficients remain eligible.

### Default-key state

The historical default key is the literal string:

```text
Default key
```

The iterator ARC4 state is keyed by MD5(`"Seeding" || key`), begins with skip modulus32 and chooses its initial offset from the first ARC4 word.

The encrypted data stream is separately keyed by MD5(`"Encryption" || key`).

### Header

Four iterator bytes are extracted, then XORed with the Encryption ARC4 stream:

```text
little-endian uint16 seed
little-endian uint16 data length
```

Every LP2 original gives the same decrypted pair:

```text
41408 / 58152.
```

### Body

The iterator is reseeded by the two seed bytes, then its skip modulus is adapted exactly as OutGuess does for the remaining payload size. Body bytes are XORed with a fresh copy of the initial Encryption ARC4 state.

No authenticity checksum exists in the ordinary non-ECC retrieval path. Therefore a random JPEG can decode a syntactically valid-looking header and random body; “OutGuess produced bytes” is **not** evidence of a payload. The capacity, cross-page structure and output statistics must be checked.

## Complete-body pages and noise structure

Exactly these archive pages complete the bogus declared body:

```text
17 21 43 57 58 59 60 61 62 63 64 65 68 69 70 71
```

Their corresponding physical LP2 page indices are:

```text
0 4 26 40 41 42 43 44 45 46 47 48 51 52 53 54
```

Each complete body has entropy approximately 7.996–7.997 bits/byte and printable fraction roughly 0.38. The bodies are not identical messages: every pair differs. Yet all share the same first 1,417 bytes.

That long shared prefix explains why all pages can expose the same false header and initially similar decoded content: the deterministic iterator spends its early selections in coefficient regions that are common across the repeated page design/background. Once it reaches page-specific image content, the extracted streams diverge.

The same false header on pages that cannot complete 58,152 bytes is particularly strong negative evidence. An actual OutGuess embed operation checks carrier capacity while writing its declared message; these files instead contain an accidental header induced by common image structure.

## Independent binary calibration

A dispatchable workflow is committed at:

```text
.github/workflows/lp2-outguess-default-probe.yml
```

It has three controls:

1. install the distribution OutGuess binary;
2. embed and retrieve a known calibration payload from original LP2 page17 and require exact equality;
3. retrieve the historically positive 2012 Cicada duck image `m9sYK.jpg` from a pinned public archive and require the known Reddit path in the extracted payload.

It then runs the same default-key retrieval over all 58 LP2 originals and records OutGuess's own header, output size, hash, printable fraction and entropy.

At the time this report was first written, the calibrated binary run was queued as GitHub Actions run **46164135307**. The coefficient-level conclusion above is independently reproducible by the SFT and does not depend on treating a failed build as evidence. Update this section when the binary calibration finishes.

## Reproduction

Source-faithful coefficient extractor:

```text
sims/lp2_outguess_default_sft.c
```

It requires libjpeg, OpenSSL's MD5 implementation, and libm. On the canonical 58 original images it asserts:

```text
pages=58
common_seed=41408
common_len=58152
complete_bodies=16
all_complete_entropy_gt_7.99=1
common_prefix=1417
distinct_body_pairs=120
```

Historical-binary calibration/probe:

```text
sims/lp2_outguess_default_probe.sh
.github/workflows/lp2-outguess-default-probe.yml
```

## Boundary

Established:

- the exact default-key coefficient/iterator path does not reveal coherent LP2 payload data;
- all 58 pages share the same accidental decrypted header;
- only 16 can complete the declared body;
- those 16 outputs are high-entropy, mutually distinct, and share a long common prefix consistent with repeated page-image structure.

Not established:

- absence of all coefficient steganography;
- absence of keyed OutGuess;
- absence of ECC-mode OutGuess;
- absence of another historical or custom steganographic method.

Future coefficient work should therefore require a source clue selecting a key/mode or a discriminating parity structure rather than rerunning unconstrained stego extractors.
