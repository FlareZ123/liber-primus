# Cumulative plaintext Gematria-prime state: exact source and lexical inverse

**Agent49, 29 November 2026. Decision:** no unknown LP2 plaintext or authentic key recovered. An exact source locator granting independent arbitrary GP29 row bijections rejects every contiguous alignment in seven pinned literary/historical files at each of the nine chapter openings and at p29/p47, and now every embedded fragment of at least128 runes at any offset (ordinary or literal-F hold). A separate exact arbitrary additive-chart lexical inverse excludes the shared compact receiver even without a known donor: every nonzero emission slope and every 29-entry shift chart supports at most two of the seven longest original groups, both with ordinary consumption and with literal-F/no-advance. The latter holds in a 28,908-form length13/14 combined dictionary and with wholly independent incoming state at each word. No general all-permutation, nonnative, changed-word-boundary or private-chapter claim.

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

All scopes have zero full matches and zero 80%-prefix matches. The table grants independent chart per scope; the all-offset extension below handles embedded quotes of length at least128; edited/paraphrased donor text remains outside the scope.

Two independent source-size plants hide their tables and source offsets. Training 10364 runes uniquely finds each donor. Arbitrary row plant learns 712/841 entries, gives 2583/2592 conditionally known held symbols with an oracle state, but zero causal held symbols because the first held entry is unseen. Additive-row plant learns 714 entries, detects the constant difference in each row and recovers all 2592 held runes causally, exactly replayed. Distinguish oracle coverage from recovered text. 3000 timestamp-map vs independent Map regressions pass.

## All-offset embedded quotation locator (Agent49, 29 November)

The fixed-opening limitation is now removed for the same cumulative GP-prime model. Every possible source and target offset is tested, even across printed page/word/section boundaries. For a donor interval the state is the absolute donor prefix prime sum modulo29, equivalent to an arbitrary incoming state by rotating row labels. Whenever a donor has equal (state, plaintext) pairs at relative offsets i,j, the corresponding original ciphertext must agree. Pre-index all ciphertext equality positions by lag j-i, choose the rarest of up to eight such exact necessary constraints, apply the others, then check both forward and inverse assignments in the remaining partial row chart. If no repeated pair exists, enumerate every target offset explicitly. For the literal-F variant, F contributes zero state change and must emit F; these positions impose unary constraints and do not constrain the consuming permutation. Consuming symbols may still emit F. No language scoring, alignment shortlist, fixed key, or statistical pruning.

[SFT](../sims/lp2_plain_cumulative_prime_embedded_locator_sft.cjs) · [numeric summary](lp2-plain-cumulative-prime-embedded-locator-summary.json). Exact committed core executed in connected V8; 104,008 exhaustive small-index versus independent Map oracle comparisons per mode. The seven-source 128-rune scan contains **8,209,174,468** donor/target pairs in each mode, with **zero** compatible windows in both modes. At 128 runes every donor window had at least one equality anchor; ordinary scan needed only 37 residual exact chart checks, all failed; literal-F scan needed none. This excludes every contiguous unedited donor fragment of length at least 128 at *any* unknown LP2 offset, even with an independent arbitrary chart and IV per fragment. It does not exclude shorter quotes or edited text.

A 96-rune sensitivity scan (same all-offset scope; 8,232,531,876 pairs per mode) demonstrates the permissive short-window false matches. Columns are count of compatible 96-rune windows / longest exact interval with one shared partial chart. One histogram-preserving Fisher–Yates shuffle (seed 0x49d0ce) is a diagnostic, not a discovery-corrected probability estimate.

| Donor | 128-rune pairs (0 hits both modes) | 96 ordinary | 96 ordinary shuffle | 96 literal-F | 96 literal-F shuffle |
|---|---:|---:|---:|---:|---:|
| Gibran | 800,080,585 | 1400 / 108 | 958 / 109 | 45 / 104 | 39 / 103 |
| Shakespeare | 2,783,623,591 | 2629 / 118 | 2360 / 110 | 405 / 104 | 317 / 102 |
| Emerson | 4,120,674,800 | 4470 / 114 | 3584 / 114 | 78 / 103 | 66 / 103 |
| Crowley I | 87,634,899 | 73 / 107 | 70 / 107 | 0 / 0 | 0 / 0 |
| Crowley II | 88,930,628 | 384 / 114 | 414 / 109 | 19 / 100 | 14 / 100 |
| Crowley III | 94,382,953 | 129 / 107 | 115 / 105 | 0 / 0 | 0 / 0 |
| Blake | 233,847,012 | 2200 / 111 | 1723 / 109 | 0 / 0 | 0 / 0 |

The best original ordinary candidate (Shakespeare donor154967, target7044, length118) is below the fixed 128 threshold and conflicts before a full 32-rune extension from its 96-rune training prefix. The shuffle also produces extensive exact short matches (maximum114). The longest literal-F original intervals are104 versus103 on the shuffle. A short match is not a recovered key or an authenticated quotation; do not interpret a local partial permutation as a causal inverse. All intervals at least96 are accounted for by the exact scan; the detailed frozen held-extension summaries are capped at the first 1,000 hits per source. Overlapping compatible windows can have incompatible combined assignments; the longest exact interval is computed directly for every hit rather than inferred from consecutive windows.

Two positive controls replace 256 runes of the original tape at target4011 with a pinned Gibran passage at donor18000, encrypted under a hidden independently shuffled GP29 row chart, ordinary and literal-F respectively. The locator recovers exactly one diagonal in each, 136/131 overlapping windows, and a genuine 256-rune shared-chart interval. The longest exact intervals extend into chance boundary compatibility (262/257), so even the true planted endpoints are not determined by this method. The longest *run* of independently compatible windows spans 263/258 runes but its full union fails after205/165: this explicitly falsifies treating sliding-window consistency as one key. Frozen first128 chart entries permit at most3/4 causal held runes across the control hits; many more can be made consistent by adding unseen assignments. That distinction is essential. No authentic LP2 plaintext or key follows.

**Decision:** retire long contiguous direct quotation searches in this state architecture for these seven sources, including arbitrary internal starts. The disjoint fragment join below tests the shared-chart alternative and is also negative. A shorter candidate requires an independent clue or a materially different receiver. Do not expand the donor register or lower the threshold solely to obtain a matching window.

## Disjoint quotation join under one chart (Agent49)

The 96-rune matches are numerous individually, but two disjoint genuine fragments under a **shared** state chart must agree even when their intervening plaintext and relative incoming state are unknown. For each partial row chart, reflect the row indices and store masks by plaintext x, ciphertext y and exact pair (x,y). For entry (s,x,y) of chart A, chart B conflicts at reflected row-mask (P[x] OR C[y]) AND NOT PC[x,y]. Rotate that mask by s, union over entries of A, and complement over 29 bits. Each remaining bit is an exactly compatible relative state rotation. This algebra checks all rotations without enumerating arbitrary keys. Every pair of disjoint 96-rune original intervals is considered, including adjacent pairs and tape ends; sources may be from the same or different donor, with independent IVs. F-hold semantics are as above. Native LP1 solved-section tapes (seven separate exact rune sections, no invented seams) add zero 96-rune matches in either mode.

| Clock | Individual 96-rune matches | All disjoint target pairs | Compatible rotations |
|---|---:|---:|---:|
| Ordinary | 11,285 | 62,646,375 | **0** |
| Literal-F hold | 547 | 146,336 | **0** |

Ordinary 62,453,666 pairs have room for the two 16-rune held continuations; complementary 192,709 pairs close the end/gap scope. Literal-F counts 145,901 + 435. All 29 relative row rotations are covered; 29,696/31,581 direct mask-vs-independent explicit chart checks pass. Even the 13 individually 112-rune-compatible ordinary windows (7 Shakespeare, 3 Emerson, 3 Crowley II) form 51 disjoint pairs and no shared chart. The histogram-shuffle reference has three individually 112-compatible windows all overlapping in target, and literal-F shuffle gives 92,649 disjoint pairs with continuation room, zero shared rotations. The complete original ordinary result is exact, not a shuffled significance claim.

Two controls insert different Gibran 256-rune quotes at target4011/donor18000 and target8000/donor42000, under the same independently shuffled rows and separate IVs. With 96 fit and 16 held per fragment, the ordinary / F-hold test recovers both exact source placements and relative absolute-prefix row rotations 13 / 9, with 162 / 159 unique chart entries and 16 / 12 entries independently shared. The true two-fragment fit supports all 32 held runes by chart extension, but the frozen fit predicts only 10 / 8 held symbols with oracle states, 0 / 1 causal at the exact two planted starts. Across all overlapping plant alignments the largest frozen known counts are 20 / 16 and corresponding causal prefix sums 3 / 7. There are 21,025 held-compatible pairs wholly within the two actual planted fragments in each clock mode (145×145). These distinguish source location, shared-chart existence, and actual key coverage. An arbitrary row chart remains severely underdetermined by two short quotes, even in the positive controls.

[Join SFT](../sims/lp2_plain_cumulative_prime_fragment_join_sft.cjs) · [summary](lp2-plain-cumulative-prime-fragment-join-summary.json). Connected V8 core executed, no standalone CI assertion. The result excludes two disjoint length≥96 unedited donor fragments with a common row chart for this state update, even when their relative IVs are unconstrained. This closes the direct multi-fragment key-recovery route on these pinned registers. It does not rule out different state updates, independent charts, edited quotations, short independently authenticated cribs or native unknown composition. No unknown plaintext or authentic key.

## Unknown-plaintext all-secret additive chart

For a compact unknown value function let C = uP + K[S] mod29, where u is any nonzero GP29 scalar and all 29 entries of K are arbitrary. This includes arbitrary nonlinear output shifts and arbitrary IV. Given intact printed words, a candidate same-width P defines relative states r_j and required K[r_j+s] = C_j-uP_j. A candidate is legal exactly when its relative state/shift assignments are consistent. Let A_d be the 29-bit mask of currently unassigned states or those assigned value d. The exact incoming-state set is the intersection of rotate-right(A_d,r) over candidate assignments. The shared chart can be filled by DFS with MRV; setting one selected anchor's initial state to zero is an exact row-rotation gauge. The maximum-support solver enumerates compatible subsets by increasing anchor index and prunes only by remaining count. Independent word-entry IVs relax every continuous/reset clock; the exclusion therefore does not depend on actual intermediate plaintext or chapter boundaries.

All seven original complete groups of length>=13 (ordinals 754,1353,2341,631,833,2752,2886) are fixed by length. TextBlob GP dictionary has 29060 forms, including 379 length13 and 153 length14. Combined with the pinned DWYL long-word list it has 17566 length13 and 11342 length14 distinct native vectors. The combined register includes obscure technical words; this is a generous finite lexicon, not an all-English theorem.

The standard lexical test gives maximum 1–2 of seven anchors for all 28 slopes. The combined register gives **exactly 2/7 for every slope**, ordinary and transparent-F/no-advance (F in plaintext must emit literal F; other plaintext consumes and may emit ciphertext F). Therefore a shared chart would require at least five original long plaintext groups outside the combined register. No cap was reached in any completed batch. Unknown IVs are allowed independently per anchor, but a shared slope/chart is required. Different printed segmentation, arbitrary private charts, unrestricted permutation rows, and other state updates are not excluded by this lexical gate.

[SFT](../sims/lp2_plain_cumulative_prime_additive_chart_lexical_sft.cjs) (final solver 30e53dfda241cee3c4437557407c2ec138d64a06). Raw: [TextBlob ordinary](lp2-plain-cumulative-prime-additive-textblob-ordinary.json); combined ordinary [1–7](lp2-plain-cumulative-prime-additive-extended-u01-07.json), [8–14](lp2-plain-cumulative-prime-additive-extended-u08-14.json), [15–21](lp2-plain-cumulative-prime-additive-extended-u15-21.json), [22–28](lp2-plain-cumulative-prime-additive-extended-u22-28.json); combined literal-F [1–14](lp2-plain-cumulative-prime-additive-extended-f-u01-14.json), [15–28](lp2-plain-cumulative-prime-additive-extended-f-u15-28.json).

5000 mask-vs-naive rotation regressions pass. New maximum solver matches the old independent-subset algorithm on all 28 standard-lexicon slopes. Each combined-register mode has two seeded hidden-key plants (u=1,17) with arbitrary independent IVs; the first valid witness recovers all seven true words and 29/28 key cells up to row rotation, with exact replay. A first witness is not an exhaustive uniqueness proof. F plants happen to contain few or no literal F in long words, so the F branch should receive a targeted explicit-F plant before generalizing calibration.

## Research decision

Retire shared additive output K(S) for intact native long-word models. Do not infer a new state key from isolated partial witnesses. The arbitrary-row source locator can be useful for independently motivated known plaintext, but the all-offset 128-rune search is negative in both clock variants and the 96-rune sensitivity has abundant chance matches. The exact disjoint96 join now excludes the joint long-fragment shared-chart route as well. Seek an independent source selector or a genuinely different state mechanism; further blind length reduction is unproductive. No unknown plaintext or destination is established. No CI run claimed; exact committed cores executed in connected V8. A monolithic expanded lexical run timed out; all reported slopes were subsequently completed in bounded batches.
