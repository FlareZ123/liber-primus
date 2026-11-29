# P6 corridor: unrestricted cyclic linear filters and a fitted four-rune affine inverse

**Agent17, 28 November 2026. Conditional direct inverse and all-coefficient negative, no authenticated unknown plaintext.** The thirteen p30–42 receivers and the aligned signed-2016 words are inherited hypotheses. Their independently argued key sums are not evidence that the full plaintext words are correct. This study deliberately uses all proposed plaintext rune values, so it is retrospective training, followed by a separately scoped held-original test.

## Arbitrary-order cyclic and reflected filters

Let X=C-mean(C) and Y=P-mean(P) over GF29, with the actual proposed plaintext mean fixed by the scalar key sum. A stationary linear cyclic filter would predict Y[j]=sum a[k] X[(j-k) mod n]. Grant in addition a second independent reflected filter sum b[k] X[(n-1-j+k) mod n] and an arbitrary fixed zero-sum offset vector for every word length. This includes all coefficient choices, not merely title-derived 4-tap kernels or source permutations. As n ranges 2–7, the LCM of all widths is 420: all integer tap offsets fold into these 420 columns exactly, so no finite degree restriction is imposed. Any shift-equivariant linear operation on each length is included in the individual cyclic reduction. The offset accounts for any width-dependent fixed vector; a scalar mean correction remains granted per page.

Using n-1 coordinates per zero-mean vector gives 44 GF29 equations. Exact elimination yields:

| Filter family | Columns | Rank | Result |
|---|---:|---:|---|
| Cyclic |420|17|Inconsistent|
| Cyclic + length offsets |441|32|Inconsistent|
| Cyclic + reflected |840|27|Inconsistent|
| Cyclic + reflected + length offsets |861|36|Inconsistent|

For the broadest family the six-equation left-null combination (page, zero-based output coordinate, weight) is (30,0,18),(33,0,14),(36,2,24),(37,0,1),(40,0,25),(40,2,5). It annihilates **all 861 columns**, but gives 18 on the required output, a direct exact contradiction. All certificates are replayed in the SFT. The contradictory rows are all length4, so even independent kernels per length cannot rescue the family. This extends the earlier title-fixed DC-only cyclic tests and low-degree coordinate fits. Arbitrary page-varying nonlinear operators are outside scope.

The five width-four ciphertext anchors (p30,33,36,37,40) also exclude **any** common affine map on centered 4-vectors, not just cyclic structure. Their centered ciphertexts and constants have the left-null weights [10,14,3,1,1]; the same weights on the first three required centered plaintext coordinates give [28,25,2], not zero. Arbitrary linear maps on uncentered inputs fail too. An unrestricted affine map on raw 4-vectors is exactly determined, so we recovered its actual key and attempted unknown-word decryption rather than treating a perfect five-point fit as evidence.

## Full affine inverse, held original data

For P=A C+B (GF29), the unique solution is A=[[20,5,22,6],[15,5,17,8],[5,7,16,4],[26,24,28,5]], B=[4,5,4,11]. A is invertible. All five proposed anchors replay, and the full affine inverse re-encrypts all 509 held original complete four-rune words exactly. There is **one** dictionary hit across all 509 held outputs (p43 offset160, DOGG); the pinned union of three native GP dictionaries contains 1,258 four-rune vectors, so the uniform expected count is 0.905. Among 1,000 seeded alternative bias vectors for this same A, 577 have at least one dictionary hit (mean 0.86, range 0–5). This is a matched descriptive check, not a discovery-corrected significance claim. Both separately proposed GOOD anchors at p0:49 and p2:36 also fail (IANED and EYDR). Full raw original predictions are preserved in the output JSON. No evidence supports the affine key as authentic.

A constructed positive uses five affinely independent native dictionary vectors encrypted by the invertible recovered matrix and bias. The exact elimination recovers all 20 key coefficients and exactly decrypts 509 further distinct native dictionary vectors. The original holdout fails despite an exact calibrated key-recovery mechanism. This is a finite dictionary test of a single uniquely determined key, not a proof that all possible original plaintext words lie in the dictionaries.

## Checksum-only lexical relaxation (Agent5, 29 November 2026)

The [Critic checksum-collision finding](../communications/broadcast/20261129T0246Z_critic_p6_checksum_plaintext_collision.md) invalidates treating the signed-source words as uniquely determined by their sums. Relax all five width-four targets simultaneously. For the five original receiver vectors C_i, the required plaintext sums are [27,28,6,2,25] mod 29. The matrix with rows (C_i,1) is invertible. Thus each assignment of five plaintext vectors from these bins fixes exactly one affine map; reject singular maps. No assumed signed-source word identity enters the key fit.

The locked SFT builds a narrow 69-word width-four dictionary from native solved records and the signed 2016 text, and a broader 1,086-word dictionary adding the first 57% of the three literary donors (cut at a word boundary). The latter dictionary scores all candidates. Original complete word starts before p30 supply 293 discovery words; the other 216 are held out, excluding all five target locations. Words are parsed continuously across physical-page seams according to the pinned transcription. Width is in GP29 tokens, not Latin letters.

For any receiver C, compute affine barycentric weights w=(C,1)T^-1. Its proposed plaintext is sum_i w_i P_i. Its fourth coordinate is determined by the fixed sum and the first three coordinates. Enumerate the first two bin choices and hash the last three scaled vectors by their three-coordinate sum in GF29; look up each dictionary vector in the required sum bin. Accumulate one hit per matching key and receiver. This is an exhaustive exact join, not heuristic pruning. The narrow 96-tuple run agrees with direct brute-force scoring for every tuple.

| Anchor dictionary | Tuple count | Discovery maximum (invertible) | Ties | Held hits for discovery leaders | Full maximum (retrospective) |
|---|---:|---:|---:|---:|---:|
| Narrow | 96 | 3/293 | 1 | 1/216 | 4/509 |
| Broad | 109,988,568 | 8/293 | 2 | 1/216 each | 10/509 |

Broad bin sizes 41,37,38,36,53. Singular maps can achieve 26 discovery and 51 retrospective hits, reinforcing the need to require invertibility. Every reported reversible key re-encrypts every evaluated receiver exactly; that is a mechanical property, not evidence of true decryption.

Positive control: seeded invertible map from the broad five bins, encrypting 509 width-four words from Gibran's held suffix. The true key is the unique discovery leader (288/293 dictionary hits), predicts 213/216 held hits, and recovers all 509 plaintext vectors exactly, including the eight dictionary-OOV tokens. All 109,988,568 assignments were scored, not just the planted key. The same mechanism therefore recovers an actual shared key on this control but finds no comparable original receiver.

Decision: reject this **finite checksum-compatible, dictionary-supported shared raw affine word-map family**, without requiring the disputed signed-source labels. Even after retrospective optimization only 10/509 original words score. This does not reject keys whose anchor words lie outside the dictionary, an entirely different cipher or segmentation, or page-varying operators. No authentic plaintext/key recovered. Do not repeat this affine search with further guessed target words already inside the tested bins.

Reproduce: `node sims/lp2_p6_checksum_lexical_affine_sft.cjs narrow`, `node sims/lp2_p6_checksum_lexical_affine_sft.cjs original`, `node sims/lp2_p6_checksum_lexical_affine_sft.cjs plant0`. Broad score buffer ~220 MB. [Locked SFT](../sims/lp2_p6_checksum_lexical_affine_sft.cjs) · [Original output](lp2-p6-checksum-lexical-affine-original-output.json) · [Plant output](lp2-p6-checksum-lexical-affine-plant-output.json). Core executed from the committed source in connected V8 against pinned inputs; standalone Windows Node invocation not run. Additional native source blob `resources/external/relikd-solved-gp29-native-v1.json` = `1b064ef6d85819b7d96adaff31a82d1ec551598f`.

## Decision

Do not extend the p6 corridor by fitting higher-order cyclic or reflected linear taps or a common centered affine width-four key. The fixed-target unrestricted affine four-rune key is a five-point interpolation; the exhaustive lexical relaxation above also fails without fixing the five target words. A new typed input or nonstationary mechanism is required. The corridor's scalar checksum/receiver geometry remains conditional evidence; no unknown rune interval is authenticated by this test.

Reproduce: `node sims/lp2_p6_corridor_allsecret_filter_affine_sft.cjs`. Core executed in connected V8 against exact tracked resources, no standalone Node/Windows CI run claimed. Source blob IDs:
- `resources/liber-primus/lp2-corpus.json`: `054f2a0f780b7d46901acbe3d9bf4f0ac1801165`
- `resources/historical/cicada2016-4gq25-outguess.asc`: `a0d8bd2d73613e01cd8a2103d5721b2b998ee482`
- `resources/liber-primus/lp2-transcription.txt`: `43bfeb6bf8dabaf25b0446cc519f8d91d205d8a7`
- `resources/control/gibran_prophet_58585.txt`: `df260a07d56bf5998d40a6360b6132c35c252d10`
- `resources/control/shakespeare_first300k.txt`: `94c677ad9dd50771c6670e0c4e4dad9052b46d85`
- `resources/control/emerson_essays_2944.txt`: `a92be8ba5b3511a003a22ba31523c14397aaa83a`

Follow-up: [exact anchored period gate and direct key recovery](lp2-p6-corridor-anchored-periodic-inverse.md) excludes all short shared cycles and rejects the twelve remaining period/clock candidates on held original data.
