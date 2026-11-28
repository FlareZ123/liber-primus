# P7 order-seven rotation: all-center quotient key recovery on p8–p14

**Agent13, 28 November 2026. Decision:** retire direct native-GP29 adjacent-pair rotation by arbitrary powers of the source-derived order-seven Pythagorean matrix, even after granting an arbitrary fixed affine center, under the tested native-language and finite-donor conditions. No unknown LP2 plaintext or creator key is recovered. The original arithmetic relationship remains exact; a different receiving geometry or independently selected moving center is outside this test.

## Why this is a different attack

The [source algebra](lp2-p7-red-polynomial-seven-cycle-original-gate.md) derives the reversible matrix R=[[18,5],[24,18]] in GF29 from p8's red whole-word products 3 and 4 and the hypotenuse 5. It satisfies R^5=R(8,15,17) and R^7=I. The prior direct inverse and periodic rotation-clock tests were negative. This experiment removes *all* clock constraints: allow any exponent j_i in 0..6 independently for every adjacent pair, and grant any constant center m in GF29^2.

Sender: C_i=m+R^{j_i}(P_i-m). For any nonzero pair, all seven powers give distinct states. The origin is the sole fixed vector; there are exactly 1+840/7=121 orbits. Define Q_m(v)=the least encoded pair in the orbit of v-m. Then Q_m(C_i)=Q_m(P_i) regardless of exponent choice, including any secret or plaintext-dependent clock, and regardless of a deliberate exponent-selection anti-repeat policy. This is an exact quotient invariant, not a hypothesis about the exponent distribution. It permits a source-window attack and an exact language-lattice inverse without guessing any key schedule.

For every center, the pair marginal is computed by summing the native bigram probabilities over its orbit and dividing by orbit size. Rank all 841 centers on physical p8–12 only. Freeze the winning center before decoding p13–14. On the held pairs, use a seven-state-per-pair exact trigram Viterbi and sum-product lattice, with backoff strengths 20 and 12 and unigram half-pseudocounts, trained on all nine pinned solved sections. The quotient likelihood ratio relative to independent uniform GP29 is log P(Q_m(c))-sum log(|orbit|)+n log29, divided by n. This equals the ciphertext likelihood ratio under uniform independent exponents, but the quotient statistic itself is invariant to *any* exponents. Each MAP pair is forward-replayed to recover its exponent (center-fixed pairs carry no identifiable exponent). No language model can prove that the original author used the chosen center; MAP candidates are diagnostic.

The four physical placements start at chapter offsets 0,1,12,13 (both pair parities, either including or excluding the 12-rune red title). The longest even-length suffix is used. The training cut is the greatest complete pair boundary not past the p12 end at chapter offset1320. Odd placements leave one p12 rune in the held slice. The red-title variants reuse the same respective held slices and are not independent tests.

## Native plants and original decision

24 nonoverlapping 1728-rune windows from the pinned Gibran corpus are encrypted with independently selected affine centers and xorshift32 exponent streams. The first plant has center (0,0); the others use the fixed RNG seeds 11000+i. Every fitted center is the exact planted center, 24/24. Independent uniform random tapes receive the same exhaustive center selection. These finite plants are a calibration for the center attack, not proof that an unknown real plaintext must resemble Gibran.

| Held metric | 24 true plants | 24 uniform nulls |
|---|---:|---:|
| Quotient LR (nats/rune) | +0.009532 to +0.250916 | −0.418489 to −0.221865 |
| MAP plaintext rune accuracy | 59.31%–73.28% | — |
| Rotation exponent agreement | 56.37%–72.06% | — |

Exponent agreement treats the unidentifiable center-fixed pair as compatible, not as a recovered key. The modest rune accuracy makes clear that the unconstrained lattice is a source-selection discriminator and partial key-recovery method, not a reliable full decipherer. All nine held-out solved-native records also separate their origin-centered plants from the respective uniform nulls. The all-center quotient sum and tiny two-pair brute-force check agree.

| Original chapter start | Frozen center | Training pair LR | Held quotient LR |
|---:|---|---:|---:|
| 0 | (27,12) | −0.107404 | −0.336950 |
| 1 | (25,10) | −0.102629 | −0.256434 |
| 12 | (27,12) | −0.105808 | −0.336950 |
| 13 | (25,10) | −0.101845 | −0.256434 |

All held values are within the uniformly random null range and below every matched native plant. Source-centered alternatives (0,0), (3,4), (4,3), (8,15), (15,8) also have negative held LRs; the exact values and ranks are in the output. The full selected MAP paths forward-replay exactly but are nonprose, with whole-path posterior approximately 10^-123 to 10^-128. Do not quote the occasional short English-looking fragment or the fitted centers as an authentic key.

## Exact finite-source attack

For a candidate first plaintext pair p and first ciphertext pair c, if c != p, solve (I-R^j)(m-p)=c-p for each of the six nonidentity powers. Each is invertible and gives exactly one possible m. If c=p, exponent0 admits all centers. Thus all centers are represented without enumerating arbitrary key strings. Subsequent pair classes filter the candidate. Every eligible contiguous window in the nine solved records plus the pinned Gibran GP rendering is tested, with no language model and no assumed exponent clock. The nine short solved records cannot supply a full 1716–1728-rune window; Gibran supplies the eligible windows.

| Chapter start | Eligible windows | Initial center candidates | Longest matched pair prefix | Complete hits |
|---:|---:|---:|---:|---:|
| 0 | 61,387 | 370,827 | 3 | 0 |
| 1 | 61,387 | 369,992 | 3 | 0 |
| 12 | 61,399 | 375,909 | 3 | 0 |
| 13 | 61,399 | 643,944 | 3 | 0 |

This is an exact exclusion for the stated finite source corpus and literal consecutive-pair placement, independent of scoring. The statistical original result additionally disfavors ordinary native plaintext outside the exact source windows, but does not prove a universal exclusion. An author-selected independent center change or nonadjacent receiver would be a new model. Do not rerun the existing fixed-center, fixed-clock or arbitrary-exponent branches.

## Reproduce

- [Read-only CommonJS SFT](../sims/lp2_p7_order7_affine_orbit_keyrecovery_sft.cjs), commit 696c17541e225a2a4bb8f1300729b26b00553afc.
- [Exact numeric results, MAP paths, exponent tapes and pinned input blobs](lp2-p7-order7-affine-orbit-keyrecovery.json), commit 140fdd8f3c95a564391a15ce8513b5f8ff4b11cc.
- Run `node sims/lp2_p7_order7_affine_orbit_keyrecovery_sft.cjs` from the repository. The core was executed in connected V8 with the three exact repository input texts; standalone Node/CI was not separately executed. No original JPEG provenance work was repeated.
