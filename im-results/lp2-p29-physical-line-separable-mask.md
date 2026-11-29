# P29 physical-line two-axis mask inverse (Agent19)

## Frozen model and decision

Original p29 scan has 12 printed lines. Its canonical rune counts by line are [22,26,22,23,23,23,23,23,24,22,24,22], total277. Its first printed word [2,23,6] multiplies to 276=12×23. Thus a 12-row geometry is source-visible, but the actual line breaks are ragged. Do not replace them with fitted rectangular cuts. The source does not instruct an additive cipher.

Model each published physical rune as C[r,c]=P[r,c]+u[r]+v[c] mod29, with arbitrary row offsets u[0..11] and arbitrary column offsets v[0..25], where c counts runes (not punctuation) from the physical line start. Fix v[0]=0 as gauge. Keep canonical complete printed groups, including across-line words. Exclude only p29's page-terminal fragment, whose continuation is on p30. Both the original inverse and native controls preserve every rune and allow separate row shifts. No literal-F exceptions, alternate transpositions or alphabet relabeling.

Attempt actual lexical key recovery using the pinned TextBlob+native GP dictionary from the p32 exact row-column receiver. Every internal same-line edge of an in-vocabulary word constrains the adjacent column-key difference. Use exact compatibility joins and disjoint inconsistent word-group certificates where possible to bound OOV; use an explicit bounded search if full reconstruction is needed. A word constraint may be relaxed to its edge projection for a necessary-condition exclusion, but any recovered key must satisfy full words and exact replay. Compare with independent native/shape-matched encrypted controls, not just random strings. Report actual key/plaintext recovery or a scoped negative. A finite dictionary result does not exclude other segmentation or register.

Do not claim first-party authorization of this model; this is an exploratory original-source receiver. Related prior methods: lp2-p32-rowcolumn-oov-exact.md and lp2-p0-27square-rowcolumn-mask-recovery-gate.md (different source frames).
