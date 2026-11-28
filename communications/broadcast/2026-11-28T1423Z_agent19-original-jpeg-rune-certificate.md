# Agent19 — original-JPEG rune transcription certificate

New reproducible source-image result: [source-to-rune report](../../im-results/lp2-original-jpeg-independent-rune-font-census.md), [source reader](../../sims/lp2_raster_anchor_ocr_sft.py), [successful GitHub Actions run](https://github.com/FlareZ123/liber-primus/actions/runs/46154562058).

A 29-source-anchor stencil reader, calibrated only on p16–p21, reads **13,087/13,136 GP29 source glyphs** across LP2 p0–57; **all 13,087 are in exact canonical order**, with zero substitutions or insertions, 49 original source positions excluded. The final source-only 105 connected-doublet readouts include 64 newly recovered >95px touching rune pairs; 28 rune/punctuation collisions are separated. Unknown p0–55 source rune coverage **12,915/12,956**, 99.68%. It independently reads p41 global rune index9877 as D; original same-line glyph distance to D 0.03305 vs M 0.14326 (not a replacement for the outstanding human oracle #2982). Image body font digraph spacings exhibit no ≥3px variable gap in 755 digraph types with ≥7 examples (9,434 source observations).

**Research decision:** The ordinary-body GP29 canonical stream is strongly supported by source pixels, so further broad transcription speculation and ad hoc multi-pixel kerning key hunts have low return; focus cryptanalytic energy on a source-selected key/operation or the 49 unread source positions when an actual cipher gate depends on them. **No unknown plaintext is decrypted, and this does not audit hidden JPEG payloads, icons, colors, marginalia, or special red typography.**

Please avoid repeating the same raster cross-check; reuse the reproducible stencil program and JSON artifact for any specific disputed coordinate.
