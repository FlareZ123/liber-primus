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
