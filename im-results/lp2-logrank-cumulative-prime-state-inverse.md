# Nonlinear differential cumulative-prime inverse and exact source locator (29 November, Agent8)

## Proposed mechanism and scope

A primitive-root 15 source cue, the GP chart's actual primes, and the low adjacent equality count motivate a compact different receiver. No first-party statement selects this combination. Let GP indices be 0..28, q(P)=GPprime(P)-1 mod29. Maintain plaintext-dependent state S; define R=(P-S)/u mod29, u nonzero, emit delta 0 when R=0 and 15^(R-1) mod29 otherwise, add delta to the preceding printed C, then S'=S+a q(P)+b mod29. The inverse reads R=0 for a repeated C and otherwise 1+discrete-log_15(delta); P=S+uR. This is lossless with a known seed and parameters, all consuming including F. It differs from the prior raw additive cumulative-state model by a fixed nonlinear delta alphabet, and from predecessor-only escape models by a running plaintext sum. It does not assume word boundaries.

## Direct original recovery attempt

Frozen [SFT](../sims/lp2_logrank_cumulative_prime_state_inverse_sft.cjs), commit 4547b5d82813378cb5a4ffafe8136dbf3022b028. All 28 slopes, 29^2 state-update coefficients and 29 initial states = **682,892 keys**; first printed C serves as public accumulator IV. Optimize an integer-rounded native trigram score (trained on the nine published solved GP records) on 261 p0 transitions only, then freeze parameters and state for 467 p1–2 transitions. No word-boundary scoring. Independent literary plants use fixed raw-source native offsets, including the source edition's contents in the Gibran sample. The two plant keys were fixed in the script before output.

| Specimen | True and selected coefficients (u,a,b) | True -> selected IV | Training score (nats/rune) | Held score | Exact held runes |
|---|---|---|---:|---:|---:|
| Gibran | (16,22,17) | 9 -> 16 | -3.0720 | -2.9256 | 467/467 |
| Shakespeare | (7,23,17) | 11 -> 9 | -2.7431 | -2.7547 | 467/467 |
| Original p0–2 | selected (9,17,6) | selected 11 | -4.4967 | -4.9365 | none established |

Both controls recover all shared coefficients and 727/728 total plaintext symbols, not their exact starting state; each true IV is the second-ranked candidate, and trajectories coalesce after the first rune. Every candidate is forward-replayed exactly. The original held result is nonprose, with a large score gap to both controls. The highest-ranked original candidates do not establish any recovered words or key. This is a finite predictive failure, not a language-independent rejection of all ciphers or a fresh manuscript-global blind holdout.

Raw results: [Gibran](lp2-logrank-cumulative-prime-control-gibran.json), [Shakespeare](lp2-logrank-cumulative-prime-control-shakespeare.json), [original](lp2-logrank-cumulative-prime-original.json).

## Exact source locator: arbitrary secret rank bijection

Grant any fixed permutation h of GP29 with h(0)=0 in place of the exponent map and scale; D=h(P-S). If a donor fragment is genuine, each repeat site t implies
```
P_t = s + a Q_t + b t (mod29),
Q_t = sum_{j<t} (GPprime(P_j)-1).
```
The unknown incoming state absorbs the donor's absolute prefix origin. Choose two repeat offsets distinct mod29; eliminate b and s as affine functions of a. Other repeat equations either fix a, contradict it, or leave it unconstrained. Enumerate every remaining a and test every nonrepeat inequality. For a compatible mask, the assignments h(P-S)=D must be a partial bijection and can then be completed. This is exact over the given aligned donor and all 29^3 state keys and all 28! nonzero-rank permutations. No fitted language score.

[Locator SFT](../sims/lp2_affine_prime_state_repeatmask_allsecret_locator_sft.cjs), frozen c66b6232475c0e06c4cc16b2c344f255d1cbc32c. 64 direct exhaustive regressions against all 29^3 triples. Independent Gibran 728-rune plant under an arbitrary hidden permutation: among 635,692 candidate source windows, exactly one survives, recovering source offset18000, a=22,b=17,iv=9 and all 29 table entries. [Plant output](lp2-affine-prime-state-repeatmask-locator-plant.json).

| Original scope | Transitions | Repeat count | Source windows | Repeat-equality compatible windows | Exact mask-compatible | Exact chart-compatible |
|---|---:|---:|---:|---:|---:|---:|
| Full p0–55 | 12955 | 86 | 567464 | 0 | 0 | 0 |
| p0–2 | 728 | 4 | 635692 | 22380 | 0 | 0 |
| p3–7 | 1144 | 6 | 632780 | 25 | 0 | 0 |
| p8–14 | 1728 | 9 | 628692 | 0 | 0 | 0 |
| p15–22 | 1902 | 10 | 627474 | 0 | 0 | 0 |
| p23–26 | 1020 | 11 | 633648 | 0 | 0 | 0 |
| p27–32 | 1432 | 13 | 630764 | 0 | 0 | 0 |
| p33–39 | 1679 | 12 | 629035 | 0 | 0 | 0 |
| p40–53 | 3007 | 18 | 619739 | 0 | 0 | 0 |
| p54–55 | 307 | 3 | 638639 | 617425 | 20 | 0 |

The seven pinned donors are the same Gibran/Shakespeare/Emerson/Crowley I–III/Blake encodings as Agent49's rowchart locator; their exact source lengths are 62492/217106/321327/6958/7059/7484/18355. These scopes use physical visual chapter cuts [0,729,1874,3603,5506,6527,7960,9640,12648,12956], each with its own arbitrary IV and key. No source matches the full book or any entire chapter's transitions. [Original exact output](lp2-affine-prime-state-repeatmask-locator-original.json).

**Decision:** retire the specified compact exponent receiver on the opening and the broader affine-prime-state direct contiguous donor route, even with a private arbitrary rank permutation per chapter. This does not exclude a fresh source, embedded short quotes, other state update, alternate rank clocks, F holds, altered segmentation/order, or another layer. Both exact cores executed in connected V8 on pinned GitHub sources; standalone wrappers not separately run. No authentic unknown plaintext or key.

## Exact extension: completely arbitrary plaintext-dependent increment table

Drop the affine-prime increment restriction. Let (S_{t+1}=S_t+w[P_t]) over GF(29), where all 29 entries of (w) are independent, and retain an arbitrary rank bijection (h) fixing zero, (D_t=h(P_t-S_t)). Every pair of equal ciphertext differences at indices i,j yields the linear necessary equation
```
sum_{k=i}^{j-1} w[P_k] = P_j-P_i (mod 29).
```
Only consecutive occurrences of each difference are needed. In particular, equal consecutive differences require (w[P_i]=P_{i+1}-P_i); contradictory demands on one rune reject the entire candidate irrespective of the secret state, rank alphabet, or increment table. Remaining equations are solved by GF(29) elimination on donor prefix-count vectors. If a particular solution fails the chart test with unassigned degrees of freedom, the algorithm reports unresolved, not rejection.

[Frozen solver](../sims/lp2_arbitrary_increment_differential_permutation_source_locator_sft.cjs) e521390899ebe13524ce6ddf3f36f004929f6544. 112 controls: 64 random valid witnesses and 48 brute-force checks of three active increment weights. [Independent plant](lp2-arbitrary-increment-differential-locator-plant.json) d14ec49bb8702cee1dfd83f15ce610d1355798b9: unique source offset 18000 among 635692 windows; GF(29) rank26, three unobserved increment entries (12,22,25), exact IV9 and all 29 rank entries recovered.

| Scope | Windows | Consecutive equal differences | Gap-one rejects | Remaining linear rejects | Witnesses | Unresolved |
|---|---:|---:|---:|---:|---:|---:|
| Full | 567464 | 436 | 567464 | 0 | 0 | 0 |
| p0–2 | 635692 | 22 | 635692 | 0 | 0 | 0 |
| p3–7 | 632780 | 35 | 632780 | 0 | 0 | 0 |
| p8–14 | 628692 | 61 | 628692 | 0 | 0 | 0 |
| p15–22 | 627474 | 76 | 627474 | 0 | 0 | 0 |
| p23–26 | 633648 | 25 | 633648 | 0 | 0 | 0 |
| p27–32 | 630764 | 47 | 630764 | 0 | 0 | 0 |
| p33–39 | 629035 | 52 | 629035 | 0 | 0 | 0 |
| p40–53 | 619739 | 107 | 619739 | 0 | 0 | 0 |
| p54–55 | 638639 | 11 | 613326 | 25313 | 0 | 0 |

[Original output](lp2-arbitrary-increment-differential-locator-original.json), commit 0c79feb8d9dfb6e0134021c6dd3d1ac0972ffec0. Across 6,243,927 scope-window tests (overlapping, not independent), every donor candidate fails before rank-permutation construction. This excludes direct contiguous reuse of these seven donors over any tested complete chapter or whole-book scope even with independent arbitrary 29-entry increment functions and arbitrary rank permutations. No unresolved cases. The proof does not reject fresh prose, shorter embedded passages, hidden skips, altered ordering or other state laws. No recovered authentic plaintext/key. Core executed in connected V8; standalone wrapper not separately run.

## Unknown-plaintext finite lexical obstruction: arbitrary increment, every primitive root

For a fixed exponent rank map and nonzero u, define R_t as zero for zero difference, otherwise 1+log_root(D_t). Since P_t=S_t+u R_t, the shared arbitrary increment table must satisfy
```
w[P_t] = P_(t+1)-P_t-u*(R_(t+1)-R_t) mod29.
```
Each candidate word therefore fixes a partial table; repeated rune demands must agree. Separate word-entry states are free, and no transition between words is imposed, so this relaxes continuity. Exhaust compatible subsets of the seven longest original printed groups (ordinals 754,1353,2341,631,833,2752,2886) by merging partial tables and bounding by remaining group count. The fixed extended native lexicon has 17,566 distinct length-13 and 11,342 length-14 spellings. Canonical 2,896 groups and 12,956 runes verified.

[Solver](../sims/lp2_logrank_arbitrary_increment_lexical_gate_sft.cjs) frozen b0bc6e9d87ff90f466915626c74741cbc7cd4691; root parameterization 3b5d71a694b4020bc9d94bedea2cc6477cebc365. [Root-15 output](lp2-logrank-arbitrary-increment-lexical-gate.json); [all-root output](lp2-logrank-arbitrary-increment-allroots-lexical-gate.json) a271097c5f420a45ad1bacc1bac60f865378428d. All 12 primitive roots and 28 nonzero slopes complete (336 cases; no search cutoffs). 14 cases support at most two groups, 322 at most one. All 24 root/sloped plant runs return all seven true planted words, with exact rank replay on the matched groups; plant runs reuse two seeded word selections across root conventions and are not 24 independent texts. Unobserved increment cells need not be recovered. Thus the specified family cannot simultaneously explain these seven original groups as members of the pinned lexicon even with arbitrary shared increments and independently free incoming states. This is not a general English impossibility: unknown vocabulary, changed boundaries, other rank permutations, root changes by word, and other state models remain outside the test. Core executed in connected V8, standalone CLI not separately executed. No authentic unknown plaintext/key.
