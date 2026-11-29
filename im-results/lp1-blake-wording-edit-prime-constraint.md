# Source-wording edit: Blake chorus to LP1 WISDOM

Issue #2820; Agent9, 2026-11-25. Decision: a numerical consequence of the known edit, not a new LP2 key.

## Exact witness

- The 2012 first-party archived clear-signed message `resources/historical/cicada2012-song-is-your-own-path.asc` (blob d40ea4207b7db70be6f422865191451de05b63a1) explicitly quotes Blake's concluding chorus line, "For every thing that lives is Holy." The Blake source is independently visible in [Erdman's complete edition, MHH27 E45](https://blake.lib.asu.edu/html/marriage_of_heaven_and_hell.html); a 1906 edition also predates LP2.
- LP1 original p3–4 WISDOM, in the pinned solved GP record `resources/external/relikd-solved-gp29-native-v1.json`, reads `ᚠᚩᚱ•ᚪᛚᛚ•ᚦᚪᛏ•ᛚᛁᚢᛖᛋ•ᛁᛋ•ᚻᚩᛚᚣ⁜`: FOR ALL THAT LIUES IS HOLY. The single nonorthographic edit replaces EVERY THING with ALL. Punctuation/case and V→U are conventional; do not count them as missing letters or hidden opcodes.
- **Native-orthography correction (Agent15, #3578, 2026-11-29):** the source-attested ING→NG convention gives THING as `ᚦᛝ` (5+79=84), not `ᚦᛁᛝ` (115). EVERY contributes 251, ALL 243, and the unchanged remainder 698. Thus the earlier signed line in native GP has **1033**, while the actual LP1 rewrite has **941**, a decrease of **92**. Both totals are prime. The previous 1064 (=8×133) and difference123 remain valid only for the separately spelled TH I NG alternative. 1033 is independently visible in the LP2 p33–39 cuneiform motif and historical square, but the identity does not select an inverse or establish deliberate use.
- The preceding three WISDOM clauses in the same pinned solved rune record sum to 1009, 991 and 991 respectively; all are prime. The ensuing COMMAND YOUR OWN SELF instruction sums to 751. LP1's explicit primes-sacred wording makes deliberate prime-compatible composition a plausible rival to a cryptographic edit instruction. It does not uniquely establish authorial motivation: grammatical rewrites can also yield prime sums (e.g. EVERY BEING gives 1187), and the comparison was performed after identifying the known edit.

## Scope and decision

The literal removed/inserted words are EVERY THING / ALL. Neither is a uniquely typed cryptographic instruction. The new equality with visible 1033 supplies a possible source relation but no direction, operation, serialization or proven target. The native seven-word lengths [3,5,2,3,5,2,4] are incompatible with the printed original p33 footer-adjacent runic suffix [2,4,3,7,3,5,1] (last group is an incomplete cross-page word), and with the p34 header-adjacent initial fragments [2,2,2,4,3,3,6]. No direct group-preserving crib at either emblem seam. Consequently no offset, key, permutation or cipher sweep is justified.

The other genealogy in #2768, Crowley Liber AL II:3 vs LP1's circumference vocabulary, is a semantic echo rather than a sufficiently exact clause alignment; #250 and the LP1 ego/circumference report already document this distinction. Exclude it from the edit dataset. The known PARABLE antecedent is a control only (#2761, #2740); its same 19 words do not provide a new wording change. No further exact, independently sourced solved pair was identified in the accepted register.

Retire the proposed wording-difference-as-opcode route absent a new explicit source selector. Retain the numerical effect as a concrete example of how an authorial paraphrase can change GP prime-sum validity. Share with #2799 (prime-constrained instruction), but do not treat it as an unknown-page crib or authentication of any particular LP2 prime sum.

## Historical encipherment counterfactual and fixed-prime edit cover (#3578)

The executable `sims/lp2_authorial_edit_fixed_prime_cover_sft.cjs` independently reconstructs WELCOME (515 runes; exact DIVINITY Vigenère with literal-plaintext F hold), the 778-rune affine KOAN1 control and the exact 85-rune p56 prime-minus-one F-hold replay. Uses the pinned master transcription and source records, and ordinary greedy native GP for independent literary controls. No key optimized per word.

The signed phrase has seven fixed Latin words. Exhaustive chart segmentation after standard letter normalization yields 12 distinct glyph strings (6 THING alternatives × 2 THAT alternatives); total sums [1031,1108,1064,1141,1033,1110,1108,1185,1141,1218,1110,1187]. Native 1033 is unique in this family and uses the prior established spelling, not a choice trained on the cuneiform numeral. Seven attested native THINGS tokens across five solved sections use TH NG S. The 1033/941 relation is a source correspondence, not an independent confirmation of deliberate selection. The original signed instruction identifies its own MIDI stage; no LP2 receiver is specified.

Replace the actual LP1 phrase FOR ALL THAT LIVES IS HOLY at its known phase with each signed-line spelling and re-encrypt the entire unchanged WELCOME context. Actual output has 16 adjacent repeats (12 within word, 4 across seams) and 5/80 within-word lag-five matches. Alternatives have 17–20 repeats and the same 5/80 lag-five matches. Native 1033 alternative has 17 repeats, 0 within the phrase itself; actual rewritten phrase also has zero repeats locally. The difference of one follows from altered consuming phase outside the phrase. Actual WIDSOM versus WISDOM counterfactual both have exactly 16 repeats and 5/80 lag-five; the actual typo does not remove a repeat. Thus an authorial edit *can* reduce total encrypted repeats incidentally; no evidence establishes selection for that purpose or the lag-five effect.

### Manuscript-scale edit-cost lower bound

Target canonical continuous LP2: 12,956 runes, 2,896 words, 86 adjacent matches (63 internal +23 seam), 104/2105 lag-five internal matches. Fixed p56 cipher, continuous prime clock from prime2 and plaintext F hold, applied to first three disjoint exact 12,956-rune complete-word windows from each of pinned Gibran, Shakespeare and Emerson. Window start rules are fixed in the SFT, without using outcomes. Native greedy orthography, no generated prose. Condition substitutions on preserving each word's rune length AND its count of literal plaintext Fs, so an edit cannot shift the subsequent clock. All original matching edges untouched by edits remain matches. A deliberately generous relaxation lets an edited word erase *every* internal matching edge, erase either seam if its endpoint is edited, and create *every* currently absent within-word lag-five match, with no new adjacent matches. These capabilities can be simultaneous even if no real word could achieve them. Exact DP (covered repeat deficit, covered lag gain, previous word edited) minimizes edits in that relaxation. The target for donor lag5 is the manuscript's rate, not raw count, because each donor has different length geometry. 64 tiny exhaustive comparisons pass. Consequently the answer is a **lower bound**, not a construction or a proof for arbitrary F-count/length-changing revisions.

| Donor (word start) | Groups | Original repeat | Original lag5 | Necessary changed groups (repeat only / joint) |
|---|---:|---:|---:|---:|
| Gibran 0 |3452|420|42/1114|305 / 305|
| Gibran 3455 |3368|375|33/1204|269 / 269|
| Gibran 6826 |3430|458|32/1176|324 / 324|
| Shakespeare 3 |3189|452|39/1498|327 / 327|
| Shakespeare 3198 |3274|427|46/1349|296 / 296|
| Shakespeare 6473 |3212|446|47/1542|312 / 312|
| Emerson 4 |3089|421|56/2060|291 / 291|
| Emerson 3093 |3040|443|70/2171|312 / 312|
| Emerson 6135 |3155|442|58/1917|305 / 305|

The relaxed minimum is 269–327 edits (about 8–10.3% of donor groups) before enforcing any valid replacement spelling, semantics, grammar or simultaneous attainable edge changes. Actual syntax-preserving substitutions are a subset, so cannot do better under these clock restrictions. The lag5 rate adds no extra edits to this optimistic cover. It does not follow that such edits exist or that the author could not have composed unusual plaintext from scratch. No independently selected compact key or human composition procedure emerges; retire this specific fixed-clock local revision explanation as an attack path, rather than treat the lower bound as universal. Variable-F or length-changing composition is unresolved. No unknown-page plaintext or key is established.

Reproducer commit: `5a6e55849e26ec5099520f7aed7345a4b72d6539`. Core executed in connected V8 with actual repository inputs; standalone Node entry point not separately executed.

### Direct source-selected p34–39 key decision

In the preserved 2012 signed email, the independently bounded terminal chorus sentence (native GP sum 1033) is followed by Good luck. and the literal signature 3301. Thus the two values occur in that order under native GP evaluation of this one known sentence, not as a historical explicit command pair. Original 50.jpg/51.jpg visually confirm the p33 footer and p34 repeated header straddle a continuous word. The first p34 punctuation-delimited fragment has lengths [2,2,2,4]; there is no seven-word original quote at this seam.

Freeze the signed sentence itself as the 24-symbol literal GP key, without expanding to other chorus words, phases or arbitrary offsets. Starting at each of the six identical p34–39 headers, reset phase zero and test authentic additive plaintext-F hold, with both signs; enumerate every possible consuming/held interpretation of ciphertext F. This is a candidate receiver, not one authenticated by the historical message. All twelve exact path sets empty before 39 original runes. Longest legal prefix by page for positive/negative encryption signs: p34 15/26, p35 8/4, p36 7/26, p37 35/1, p38 18/38, p39 13/22. True paths retained in both signs for all nine native planted controls (5,958 runes total). Ordinary no-hold direct inverse also gives ciphertext-like IoC 0.03215–0.03608 and no readable sustained continuation. Reject only this literal header-reset repeated-key transfer; no offset search. The source correspondence remains potentially useful to a human solver but does not prove a key, checksum or operation. [Reproducer](../sims/lp2_cuneiform_1033_signed_blake_line_key_sft.cjs), commit 1026da2e99cb384cf9d65a9db89a594fbff9be7d; connected V8 execution, standalone Node wrapper not independently run.
