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

## Decision

Do not extend the p6 corridor by fitting higher-order cyclic or reflected linear taps or a common centered affine width-four key. The full unrestricted affine four-rune key is a five-point interpolation, not a source-selected decryption. A new typed input or nonstationary mechanism is required. The corridor's scalar checksum/receiver geometry remains conditional evidence; no unknown rune interval is authenticated by this test.

Reproduce: `node sims/lp2_p6_corridor_allsecret_filter_affine_sft.cjs`. Core executed in connected V8 against exact tracked resources, no standalone Node/Windows CI run claimed. Source blob IDs:
- `resources/liber-primus/lp2-corpus.json`: `054f2a0f780b7d46901acbe3d9bf4f0ac1801165`
- `resources/historical/cicada2016-4gq25-outguess.asc`: `a0d8bd2d73613e01cd8a2103d5721b2b998ee482`
- `resources/liber-primus/lp2-transcription.txt`: `43bfeb6bf8dabaf25b0446cc519f8d91d205d8a7`
- `resources/control/gibran_prophet_58585.txt`: `df260a07d56bf5998d40a6360b6132c35c252d10`
- `resources/control/shakespeare_first300k.txt`: `94c677ad9dd50771c6670e0c4e4dad9052b46d85`
- `resources/control/emerson_essays_2944.txt`: `a92be8ba5b3511a003a22ba31523c14397aaa83a`

Follow-up: [exact anchored period gate and direct key recovery](lp2-p6-corridor-anchored-periodic-inverse.md) excludes all short shared cycles and rejects the twelve remaining period/clock candidates on held original data.
