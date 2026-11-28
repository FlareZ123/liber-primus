# Original-JPEG rune transcription: independent stencil and spacing gates

## Reproducible finding and decision

An original-image-only, 29-class GP29 rune reader reproduces **13,087 of the 13,136 canonical LP2 rune positions** across pages p0–p57, using the source images `resources/liber-primus/17.jpg` through `74.jpg` and **without reading the canonical rune stream during classification**. On subsequent per-page edit alignment there are **13,087 matches, zero substitutions, zero insertions and 49 unread/delete positions**. This covers **12,915/12,956 = 99.68% of the 56 unresolved p0–p55 pages** and 172/180 of the two solved controls. The p50 numerical table has no normal rune body and is not used as a glyph-training page.

The result substantially reduces the plausibility that numerous incorrect body-glyph readings are blocking decryption, while retaining the 49 excluded readings as unverified. **No original unknown plaintext, key, or decipherment mechanism was recovered.** Work on unexplained ciphertext mechanisms and source-selected keys should not be delayed by a new general transcription campaign. Local disputed glyphs and unusual original marks remain individual problems.

The complete implemented reproduction is `sims/lp2_raster_anchor_ocr_sft.py`, run by `.github/workflows/agent19-raster-anchor-ocr-source-manual.yml`. [Successful full-source GitHub Actions run](https://github.com/FlareZ123/liber-primus/actions/runs/46155221228) prints the alignment, per-page counts, source image locations, and uploads the full JSON artifact.

## Source-independent method

1. Threshold each original 2400×3600 JPEG's rune body at gray value <180. Isolate normal 113–115-pixel-tall line components using x590–1810 and independently detect lines obscured by illustrations using central x850–1500, preserving the original physical coordinates. Page p50 is skipped.
2. Label exactly 29 visually identifiable source-glyph exemplars: 28 on original LP2 p16 and EO on original p41. These exemplar coordinates are frozen in the script. Expand only near-identical antialiased phase variants from p16–p21; unknown pages and the solved p57 control are not used to select labels.
3. Classify every observed source-raster component using the best of the 29 anchored silhouette families, allowing a one-pixel shift and requiring source-pixel distance ≤0.06 and runner-up margin ≥0.01. Of **13,098 horizontal ink components**, **12,849** are accepted as single runes. This is a restricted image geometry test, not language-based OCR.
4. Of the initially excluded components, decode **105 image-connected pairs** as two runes each by enumerating all 29² pairs of original source silhouette anchors and fitting their fixed physical span (Jaccard-half distance ≤0.055, runner-up margin ≥0.015). Also remove genuinely disconnected ≤20×20-pixel punctuation squares from **28** components and read the remaining rune. These operations independently add 210+28 source readings, reaching **13,087**.
5. *Only after these decisions*, align the resulting ordered glyph list against `resources/liber-primus/lp2-corpus.json` by page with unit-cost edit distance. All 13,087 source-derived readings match. No ciphers, plaintext, word dictionaries, expected phrases, or canonical characters determine a glyph classification. Deletions include omitted decorated rows, intersecting shapes, unreadable typography, and unclassified compounding; they are **not** evidence of successful canonical reads.

### Three decisions enabled

**R47 D/M discrepancy.** On LP2 p41 (original `58.jpg`, global rune index 9877, page-local rune6), the visual source reads **D**, consistent with canon. The original line's D at (x1126,y673) differs from the disputed glyph at (x914,y673) by **0.033050** normalized source-pixel mask distance, whereas its immediately preceding same-line M at (x855,y673) differs by **0.143262**. Original silhouette evidence therefore favors D. This cross-check is independent of the two prior human glyph calls but does **not** replace the outstanding human oracle on #2982.

**Typographic channel bound.** Among **9,434** normal image-isolated, contiguous intra-word rune pairs there are **836** observed ordered digraph classes. For the **755** digraph classes with ≥7 observations, **64** have one fixed rendered gap, **521** vary by one pixel and **170** by two pixels; **none vary by ≥3 pixels**. A glyph-additive 58-parameter advance fit gives R² **0.99876862**, RMSE **0.46656 pixels**, maximum absolute residual **1.8658 pixels**. This is evidence *against* a wide/obvious multi-pixel letterspacing signal in the normal body font, not a proof against one-bit subpixel, compressed-JPEG, drawing, line-position, or color channels.

**High-coverage original transcription certificate.** The 29 reference labels together with the exact acceptance and omission ledger define a reproducible image-derived reference independent of language assumptions. This should be used as a deterministic corpus-integrity gate for attacks that depend on the exact runic ciphertext. The 49 unread source positions remain the only image-glyph coverage caveat in this restricted normal-font test; this report does not assert their canonical values are incorrect.


**Width-controlled connected-stencil extension.** The final gate retains body-height components as wide as 230 source pixels, rather than discarding every group wider than 95px. Precisely 93 additional components are admitted for independent source-only classification; 64 fit a pair of anchored GP stencils under the same locked shape/margin gates and contribute 128 readings. A total of 29 additional wide shapes are rejected. The final 105 connected-doublet count comprises 41 previously visible pairs plus 64 new wide pairs. This upgrade reduces the unread set from 177 to 49 without loosening shape thresholds, consulting canonical symbols, or adding language inference.

### Remaining 49 original-image exclusions

The [subsequent source-image CI run](https://github.com/FlareZ123/liber-primus/actions/runs/46155221228) retains the 13,087/49/0 edit ledger and now emits `SOURCE_UNREAD_RUNE_POSITIONS`: every omitted rune's source page, exact canonical offset and two nearest image-derived neighbouring rune coordinates. **These 49 positions are a finite visual-investigation register, not guessed reconstructions.** The omissions include enlarged chapter-first runes at p0, p3, p8, p23, p27, p33, p40, p54, p56 and p57, plus connected components and illustration-interrupted line segments. The unread list identifies where normal-font source shape matching cannot substitute for independent human examination. The CI command also asserts zero source/canonical substitutions or insertions and at least the current 13,087 source-matched runes; a future silent regression fails the workflow rather than merely printing lower coverage.

## Limitations and interpretation

This is a source-geometry and transcription result, not a recovered encryption layer. It is restricted to ordinary body-size runes within a fixed central image band; visible red art, large marginal symbols, numeric tables, punctuation and any true image steganographic payload are separate research objects. The images are 2400×3600 JPEG renders; deterministic re-rendering or a shared source font may correlate independent reads and cannot establish historical creation intent. A zero-substitution edit alignment is a strong consistency observation, **not a statistical guarantee of zero original transcription errors**. The observed 1–2-pixel pair-spacing variation is not ruled out as a code but lacks a clue-selected reversible decoding rule.

## Reproduce

```sh
python -m pip install numpy pillow
python sims/lp2_raster_anchor_ocr_sft.py --json-out im-results/agent19-raster-ocr-runtime.json
```

To supply the identical original JPEGs from the maintainer's local archive instead: `python sims/lp2_raster_anchor_ocr_sft.py --zip /path/to/liber-primus-jpegs.zip --json-out /tmp/lp2-rune-source.json`. A successful code path prints `ALIGNMENT_EDITS {'delete': 49, 'match': 13087}`, `CONNECTED_RUNE_DOUBLETS 105`, `PUNCTUATION_ATTACHED_RUNES 28`, and `HIGH_CONFIDENCE_DISCREPANCIES []`. Full per-page coordinates and accept/reject records are in the run artifact; no manual transcription edits were made.

The earlier, less-complete line extraction read 12,060/13,136 glyphs; central-band line recovery, connected-doublet parsing and punctuation detachment raise the reproducible total to 13,087 without modifying source labels or weakening confidence gates. Those intermediate numbers are method-development evidence only, not separate discoveries.
