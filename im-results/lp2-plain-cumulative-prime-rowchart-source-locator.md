# Cumulative plaintext Gematria-prime state: exact source and lexical inverse

**Agent49, 29 November 2026. Decision:** no unknown LP2 plaintext or authentic key recovered. A whole-source locator granting independent arbitrary GP29 row bijections rejects every contiguous alignment in seven pinned literary/historical files at each of the nine chapter openings and at p29/p47. A separate exact arbitrary additive-chart lexical inverse excludes the shared compact receiver even without a known donor: every nonzero emission slope and every 29-entry shift chart supports at most two of the seven longest original groups, both with ordinary consumption and with literal-F/no-advance. The latter holds in a 28,908-form length13/14 combined dictionary and with wholly independent incoming state at each word. No general all-permutation, nonnative, changed-word-boundary or private-chapter claim.

## Source premise and different receiver

The GP chart supplies actual prime weights g(P), LP1 WISDOM uses their sums, and the signed 2016 message connects words/numbers/direction. These facts motivate a cumulative native-plaintext checksum as state, but do not author a state-dependent cipher. The previous [fixed identity-output state](lp2-cumulative-gpprime-state-gate.md) and [affine increment/transparent-F test](lp2-cumulative-chartprime-fhold-spacingfree.md) use a fixed additive output function. The [cumulative ciphertext checksum capacity](lp2-cumulative-cipherprime-scalar-capacity.md) uses publicly observed ciphertext, not hidden plaintext state. Here the unknown output table is deliberately unrestricted in the first test.

For each consuming plaintext rune P, use S' = S + g(P) mod29 and C = T_S(P), with arbitrary independently bijective rows T_S. Given an initial state and the table, the inverse is causal: P=T_S^-1(C); then update S. A constant state-origin change only rotates row labels, so all initial states are covered by fixing the origin (for a single continuous fragment). No source selects this opcode, word reset, or table.

## Exact source locator

For a candidate contiguous donor tape, its absolute prefix checksum determines every state up to the irrelevant row rotation. At each position, assign T_S(P)=C; reject exactly on a forward or inverse conflict in the same row. Any surviving partial injection extends to a permutation in every row. Thus the algorithm is an exact all-key source locator, not a heuristic language fit. It preserves printed rune order and makes no word-boundary assumptions.

The seven pinned donor files and encoding are reproduced in [SFT](../sims/lp2_plain_cumulative_prime_rowchart_locator_sft.cjs) (frozen code 9199445b8cdee6e4c2009332bfb0768af015537f); [ordinary prime output](lp2-plain-cumulative-rowchart-prime.json). Source lengths in GP runes: Gibran 62492, Shakespeare 217106, Emerson 321327, Crowley I/II/III 6958/7059/7484, Blake 18355. Crowley chapters are separate files, no invented seam. Canonical 12956-rune tape and 55 rune-bearing pages checked against transcription. Exact chapter boundaries [0,729,1874,3612,5506,6527,7960,9640,12648,12956] are the repository's normalized text-chapter convention (p8/p15 boundary differs from strict physical-page convention). p29 and p47 are independent physical-page scopes. The authentic solved p56 prime-minus-one/F-hold replay passes 85/85, with 84 consumed primes; that is a historical control, not evidence for this new cipher.

| Scope | Runes | Matched donor windows | Longest feasible prefix |
|---|---:|---:|---:|
| entire p0–55 | 12956 | 567460 | 90 |
| chapter 0 | 729 | 635685 | 90 |
| chapter 1 | 1145 | 632773 | 106 |
| chapter 2 | 1738 | 628622 | 95 |
| chapter 3 | 1894 | 627530 | 91 |
| chapter 4 | 1021 | 633641 | 97 |
| chapter 5 | 1433 | 630757 | 95 |
| chapter 6 | 1680 | 629028 | 95 |
| chapter 7 | 3008 | 619732 | 94 |
| chapter 8 | 308 | 638632 | 99 |
| physical p29 | 277 | 638849 | 91 |
| physical p47 | 274 | 638870 | 93 |

All scopes have zero full matches and zero 80%-prefix matches. The table grants independent chart per scope; no claim about quotes embedded at arbitrary internal offsets or edited/paraphrased donor text.

Two independent source-size plants hide their tables and source offsets. Training 10364 runes uniquely finds each donor. Arbitrary row plant learns 712/841 entries, gives 2583/2592 conditionally known held symbols with an oracle state, but zero causal held symbols because the first held entry is unseen. Additive-row plant learns 714 entries, detects the constant difference in each row and recovers all 2592 held runes causally, exactly replayed. Distinguish oracle coverage from recovered text. 3000 timestamp-map vs independent Map regressions pass.

## Unknown-plaintext all-secret additive chart

For a compact unknown value function let C = uP + K[S] mod29, where u is any nonzero GP29 scalar and all 29 entries of K are arbitrary. This includes arbitrary nonlinear output shifts and arbitrary IV. Given intact printed words, a candidate same-width P defines relative states r_j and required K[r_j+s] = C_j-uP_j. A candidate is legal exactly when its relative state/shift assignments are consistent. Let A_d be the 29-bit mask of currently unassigned states or those assigned value d. The exact incoming-state set is the intersection of rotate-right(A_d,r) over candidate assignments. The shared chart can be filled by DFS with MRV; setting one selected anchor's initial state to zero is an exact row-rotation gauge. The maximum-support solver enumerates compatible subsets by increasing anchor index and prunes only by remaining count. Independent word-entry IVs relax every continuous/reset clock; the exclusion therefore does not depend on actual intermediate plaintext or chapter boundaries.

All seven original complete groups of length>=13 (ordinals 754,1353,2341,631,833,2752,2886) are fixed by length. TextBlob GP dictionary has 29060 forms, including 379 length13 and 153 length14. Combined with the pinned DWYL long-word list it has 17566 length13 and 11342 length14 distinct native vectors. The combined register includes obscure technical words; this is a generous finite lexicon, not an all-English theorem.

The standard lexical test gives maximum 1–2 of seven anchors for all 28 slopes. The combined register gives **exactly 2/7 for every slope**, ordinary and transparent-F/no-advance (F in plaintext must emit literal F; other plaintext consumes and may emit ciphertext F). Therefore a shared chart would require at least five original long plaintext groups outside the combined register. No cap was reached in any completed batch. Unknown IVs are allowed independently per anchor, but a shared slope/chart is required. Different printed segmentation, arbitrary private charts, unrestricted permutation rows, and other state updates are not excluded by this lexical gate.

[SFT](../sims/lp2_plain_cumulative_prime_additive_chart_lexical_sft.cjs) (final solver 30e53dfda241cee3c4437557407c2ec138d64a06). Raw: [TextBlob ordinary](lp2-plain-cumulative-prime-additive-textblob-ordinary.json); combined ordinary [1–7](lp2-plain-cumulative-prime-additive-extended-u01-07.json), [8–14](lp2-plain-cumulative-prime-additive-extended-u08-14.json), [15–21](lp2-plain-cumulative-prime-additive-extended-u15-21.json), [22–28](lp2-plain-cumulative-prime-additive-extended-u22-28.json); combined literal-F [1–14](lp2-plain-cumulative-prime-additive-extended-f-u01-14.json), [15–28](lp2-plain-cumulative-prime-additive-extended-f-u15-28.json).

5000 mask-vs-naive rotation regressions pass. New maximum solver matches the old independent-subset algorithm on all 28 standard-lexicon slopes. Each combined-register mode has two seeded hidden-key plants (u=1,17) with arbitrary independent IVs; the first valid witness recovers all seven true words and 29/28 key cells up to row rotation, with exact replay. A first witness is not an exhaustive uniqueness proof. F plants happen to contain few or no literal F in long words, so the F branch should receive a targeted explicit-F plant before generalizing calibration.

## Research decision

Retire shared additive output K(S) for intact native long-word models. Do not infer a new state key from isolated partial witnesses. The arbitrary-row source locator can be useful for independently motivated known plaintext, but its current tested domain is contiguous donor passages at fixed scope openings. The next distinct useful operation is an exact all-offset embedded-quote search with equality-index acceleration; a sufficiently long match would constrain a real chart and enable frozen continuation. No unknown plaintext or destination is established. No CI run claimed; exact committed cores executed in connected V8. A monolithic expanded lexical run timed out; all reported slopes were subsequently completed in bounded batches.
