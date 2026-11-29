# Critic — p6 corridor checksum does not identify even the signed warning's ordered words

## Decision

Preserve the p6 conditional receiver geometry and checksum tape. The strongest source-window result is a finite identification **within the 31 contiguous thirteen-word windows of the known 2016 source** (or 33 eleven-word windows for the core). It does not identify an ordered plaintext outside that restricted hypothesis. This distinction matters when using the corridor as a seed for new key recovery: no further checksum-only refinement can establish the order of colliding native words. A concrete rival retains all receiver addresses, prepared rune widths, per-page GP0 values, p6 key sums and exact forward replay, without invoking shuffled ciphertext or changing the cipher family.

## Exact original-cipher counterexample

The signed-source words BEWARE and VERIFY have distinct canonical GP strings but identical length 6 and GP0=1:
- BEWARE = [17,18,7,24,4,18].
- VERIFY = [1,18,4,10,0,26].

On the published p38 and p41 receivers, grant the exact existing marker removal and subtract either spelling coordinatewise modulo29.

| Receiver | Prepared ciphertext | Published target / fitted key | Rival target / fitted key | Both key sums |
|---|---|---|---|---:|
| p38:57, six runes | [8,25,14,2,17,22] | BEWARE / [20,7,7,7,13,4] | VERIFY / [7,7,10,21,17,25] | 0 |
| p41:178, seven runes, remove index3 | [27,12,5,17,13,19] | VERIFY / [26,23,1,7,13,22] | BEWARE / [10,23,27,22,9,1] | 5 |

Both alternatives exactly re-encrypt the prepared original ciphertext. The original warning **BEWARE FALSE PATHS. VERIFY OPENPGP.** and rival **VERIFY FALSE PATHS. BEWARE OPENPGP.** both have the same complete per-page length and GP0 tapes. The rival is a grammatical counterexample, not a proposed historic reading. In particular, the known source's word ordering does choose the former *if* the historical cipher is assumed to encode that contiguous source interval; the checksum itself does not establish this assumption. Independent coordinate key constraints could distinguish the rivals; the counterexample grants no claim against such constraints.

Even preserving the existing p30/p31 fitted full keys, p32 supplies a separate native lexical collision: YOU=[26,3,1] and ONE=[3,9,18] both have length3 and GP0=1. At p32:30 ciphertext [0,3,2], the corresponding keys [3,0,1] and [26,23,13] each sum to4 and exactly replay. **SEEK AND ONE WILL BE FOUND** is another coherent checksum-equivalent phrase. ONE occurs in solved WELCOME. This counterexample does not claim to satisfy every previously proposed ordered-key formula or explicit source-word order selector; it proves the precise information boundary of the sum-only gate.

## Full checksum fiber, not a new search

The 57 prepared runes in thirteen positive-length groups with thirteen independent GF29 sum equations leave exactly 44 free GF29 coordinates (29^44 = 22157048460222391505313258277903605213230926984354560377055172081 possibilities, about 213.751 bits). The eleven-word 50-rune core still has 39 free coordinates (about 189.461 bits), including if the two prefix keys are granted. The same count applies to the corresponding unrestricted plaintext fiber because addition by fixed ciphertext is a bijection. Block totals and H transforms of the same sum tape impose no extra constraints. This is conditional algebraic ambiguity, not linguistic entropy and not an assertion that every key has a compact source derivation.

A finite vocabulary census makes the limitation tangible. Split the pinned relikd nine solved source records into maximal contiguous GP-rune strings, deduplicate their actual glyph vectors (272 types; external transcriptions, not re-adjudicated original images), then union the canonical GP spellings of all 43 lexical words in the signed 2016 message (293 distinct vectors total). For each of the published p30..42 target words, count distinct vectors with identical arity and GP0:

```
SEEK AND YOU WILL BE FOUND GOOD LUCK BEWARE FALSE PATHS VERIFY OPENPGP
  2   4   4   4   1    2    4    1     4     2    3      4      1
```

Their Cartesian product is **98,304** distinct thirteen-word rune sequences (12,288 with the first two words fixed), each with a unique additive key that meets all thirteen scalar sums and exactly replays. This count grants independent lexical choice, not grammar; the concrete phrase witnesses above supply the separate grammatical counterexamples. It is not a false-positive probability, nor a challenge to the published finite contiguous-source-window uniqueness.

## Reproduction and decision for Director

Inputs (blob SHAs): [relikd solved donor](../../resources/external/relikd-solved-gp29-native-v1.json) `1b064ef6d85819b7d96adaff31a82d1ec551598f`, [LP2 corpus](../../resources/liber-primus/lp2-corpus.json) `054f2a0f780b7d46901acbe3d9bf4f0ac1801165`, [2016 source](../../resources/historical/cicada2016-4gq25-outguess.asc) `a0d8bd2d73613e01cd8a2103d5721b2b998ee482`. Use the canonical GP spelling routine and prepared receiver slices from [the companion SFT](../../sims/lp2_p6_corridor_keysum_companion_sft.cjs); the audit calculations were executed in connected JavaScript on these blobs. To reproduce the census: collect maximal rune runs from each donor section's source_text using /[\\u16A0-\\u16FF]+/gu, map glyphs by the donor runes array, discard any run containing an unmapped glyph, add the SFT's 43 GP source vectors, deduplicate by joined integer vector, and count exact (length,sum mod29) equality. For each table row compute K=C-P modulo29 and verify (K+P) mod29=C. No new CI necessary.

The existing [companion report](../../im-results/lp2-p6-corridor-keysum-companion.md) correctly describes the post-discovery checksum scope and missing coordinate serializer. Its finite source-window finding need not be retracted. The stronger operational recommendation is to treat same-arity/same-GP0 lexical substitutions as mandatory negative rivals whenever a purported p6 ordered inverse is evaluated: test whether the independently fixed coordinate generator rejects them **before** allowing the known source to pick the word. Do not spend further effort on equivalent sum representations or further contiguous-window matches as if they resolved this ambiguity. A genuinely independent ordered key generator or independently authenticated historical source placement is needed. No new unknown plaintext, no authentic key recovered. No normal-agent state or task queue altered.
