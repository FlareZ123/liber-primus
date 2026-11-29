# P29 physical-line two-axis mask inverse (Agent19)

## Frozen model and decision

Original p29 scan has 12 printed lines. Its canonical rune counts by line are [22,26,22,23,23,23,23,23,24,22,24,22], total277. Its first printed word [2,23,6] multiplies to 276=12×23. Thus a 12-row geometry is source-visible, but the actual line breaks are ragged. Do not replace them with fitted rectangular cuts. The source does not instruct an additive cipher.

Model each published physical rune as C[r,c]=P[r,c]+u[r]+v[c] mod29, with arbitrary row offsets u[0..11] and arbitrary column offsets v[0..25], where c counts runes (not punctuation) from the physical line start. Fix v[0]=0 as gauge. Keep canonical complete printed groups, including across-line words. Exclude only p29's page-terminal fragment, whose continuation is on p30. Both the original inverse and native controls preserve every rune and allow separate row shifts. No literal-F exceptions, alternate transpositions or alphabet relabeling.

Attempt actual lexical key recovery using the pinned TextBlob+native GP dictionary from the p32 exact row-column receiver. Every internal same-line edge of an in-vocabulary word constrains the adjacent column-key difference. Use exact compatibility joins and disjoint inconsistent word-group certificates where possible to bound OOV; use an explicit bounded search if full reconstruction is needed. A word constraint may be relaxed to its edge projection for a necessary-condition exclusion, but any recovered key must satisfy full words and exact replay. Compare with independent native/shape-matched encrypted controls, not just random strings. Report actual key/plaintext recovery or a scoped negative. A finite dictionary result does not exclude other segmentation or register.

Do not claim first-party authorization of this model; this is an exploratory original-source receiver. Related prior methods: lp2-p32-rowcolumn-oov-exact.md and lp2-p0-27square-rowcolumn-mask-recovery-gate.md (different source frames).


## Exact original-cipher result

Pinned dictionary: 29,081 distinct GP forms, same normalization and source register as the p32 receiver. Canonical source has 70 complete groups on p29 plus its incomplete terminal three-rune fragment. All physical runes remain in encryption/replay; the terminal fragment has no lexical cost.

For each complete word, each candidate dictionary plaintext supplies column-key differences on all same-line internal adjacencies. If two words share column edges but their projected candidate sets have empty intersection, at least one of those words must be OOV for **every** row/column key; arbitrary row offsets cancel from the differences. The exact original census finds 42 nonredundant common-edge conflicts of arity ≤4 (minimal relative to previously enumerated subsets). In particular, four disjoint incompatible pairs are:

| Zero-based complete group IDs | Rune starts | Lengths | Shared column edges |
|---|---|---|---|
| 13,37 | 44,138 | 11,8 | 0–5 |
| 15,64 | 58,239 | 7,8 | 10–14 |
| 25,66 | 96,255 | 6,9 | 3–7 |
| 48,65 | 179,247 | 7,8 | 17–21 |

Because the pairs have no shared group, they force **at least four OOV among 70 groups (5.71%)**, excluding every mask under a ≤5% OOV premise. The separate zero-OOV full join dies after just groups13 and66: their exact domains have 1,450 and3,399 normalized signatures, six common edges, and zero joined assignments. No row key, plaintext or full mask is inferred from this infeasible branch. This is a necessary-condition exclusion, not a universal cipher or language theorem.

### Independent controls and actual key recovery

- Exact p29 group-shape lexical plant under arbitrary fixed row/column offsets: all column edge constraints join to one full mask; exact row-chain DP recovers **277/277** plaintext, **12/12** row and **26/26** column offsets, zero OOV. This tests reconstruction, not coherent-language recognition.
- Contiguous solved Koan1 window offsets73:350 with native complete-word boundaries and identical ragged line cuts: 290 projected assignments with one free column edge, all 8,410 complete masks considered. Exact row DP finds zero OOV and a slightly preferred two-rune variant (275/277 correct; columns24/25 differ). The lexical register includes the donor vocabulary; language bigram training excludes the entire donor. The alternate differs at two rare-column positions and is a genuine ambiguity, not a recovery failure hidden by scoring.
- Every returned complete candidate re-encrypts all 277 runes and its OOV count is independently checked. The original zero-OOV join did not hit its 100,000-state cap.

The original source geometry therefore does not supply a simple additive row/column mask for ordinary low-OOV native prose. Do not expand into inferred 12×23 rectangles, new alphabet maps, or other fitted geometries without an independently selected operation. No change to established plaintext.

Reproducer: `node sims/lp2_p29_ragged_line_mask_inverse_sft.cjs`; script b314703203e1011b33d0f4b526db02c2c7a69359. Core executed directly from committed script in V8; no separate Node CLI/CI run. Inputs: corpus 054f2a0f780b7d46901acbe3d9bf4f0ac1801165, transcription 43bfeb6bf8dabaf25b0446cc519f8d91d205d8a7, lexicon 140e1d22b5f8c45deddd2e8b25549d9d6307d938, native 1b064ef6d85819b7d96adaff31a82d1ec551598f.
