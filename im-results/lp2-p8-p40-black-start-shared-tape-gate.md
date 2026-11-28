# p8/p40 first-black-rune shared additive tape: frozen independent transfer (#3536)

The two pages are the unique red-span/no-red-punctuation morphology pair. This selects a pair and body origin, not a cipher. Test only the explicit same-additive-pad hypothesis, with native GP0 plaintext and fixed synchronous first-black-rune clock. No offset, sign, F-hold or phase search.

p8 has 12 red and 243 black runes; p40 has 8 red and 223 black runes. The compared intervals are p8 [12,235) and p40 [8,231), zero-based physical rune offsets. The p8 last 20 black runes are excluded. Prefix=148, untouched final third=75; physical split points 160 and 156. A shared pad cancels exactly in the GP29 difference. Use the weighted boundary-free joint lexical/5gram decoder frozen in #3528 (beam 2048, same model); no original-dependent tuning. The 75-rune holdout is a separately decoded key-independent difference, not a prediction of an arbitrary unknown pad. Exact replay is necessary but not evidence of genuine plaintext.

Six matched native controls and independent-pad rivals were run before originals. Heldout word types can enter the dictionary at floor frequency, but their sequence counts are excluded. Controls are not six fully independent natural-language corpora and scores are not formal p-values.

| Segment | Common-pad native controls | Independent-pad rivals | Original |
|---|---:|---:|---:|
| Prefix | -2.699250 to -2.608906 | -2.979008 to -2.919443 | -2.966273 |
| Final third | -2.791779 to -2.381897 | -2.999262 to -2.894908 | -2.895208 |
| Length-weighted combined | -2.685803 to -2.592517 | -2.985820 to -2.931102 | -2.942372 |

Common-pad planted key recovery across the split averages 73.84%, range 65.47–85.65%. Original prefix, holdout and combined are each below every common-pad control and within the respective independent-pad range. An additional fixed full 223-rune decode scores -2.943778; both inferred tracks replay but are incoherent. No authentic key or plaintext.

**Decision:** calibrated finite negative for this exact shared-start additive tape and native language model. It does not prove distinct keys, rule out different body representations or invalidate the morphology link. Do not retune this failed hypothesis without independent new evidence.

Reproduce with `sims/lp2_p8_p40_black_start_shared_tape_sft.cjs` (blob b0f9d06d9effe3d5f7669da4db4be542d9e6c905). Evidence: [batch 0](lp2-p8-p40-black-start-batch0.json), [batch 1](lp2-p8-p40-black-start-batch1.json), [batch 2](lp2-p8-p40-black-start-batch2.json), [batch 3](lp2-p8-p40-black-start-batch3.json), [batch 4](lp2-p8-p40-black-start-batch4.json), [batch 5](lp2-p8-p40-black-start-batch5.json), [batch 6](lp2-p8-p40-black-start-batch6.json), [batch 7](lp2-p8-p40-black-start-batch7.json), [batch 8](lp2-p8-p40-black-start-batch8.json). Batches 0–5 controls, 6 prefix, 7 holdout, 8 full. Full numeric tapes and exact replay are retained in JSON. Original candidates are optimization outputs, not transcriptions.
