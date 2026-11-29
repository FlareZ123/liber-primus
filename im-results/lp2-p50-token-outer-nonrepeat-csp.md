# P50 arbitrary literal-token outer shift: phase-zero contradiction and constructive ambiguity

This extends the [digit-separable outer shift study](lp2-p50-digit-separable-outer-shift-gate.md) by allowing one arbitrary GP29 shift per distinct case-sensitive printed token, with no radix or digit separability. It does **not** assume an English inner tape. The experiment determines whether the strict-nonrepeat inner hypothesis can identify the shift map; no unknown plaintext or key is claimed.

## Exact model

For global rune index i, C[i] = X[i] + K[token[(i+phase) mod 256]] mod 29, with X strictly nonrepeating within physical pages. The 161 token identities are the original case-adjudicated source values. Page seams are exempt. Every within-page transition supplies a forbidden difference of K for its adjacent ordered token pair. The allowed differences are bit masks of GP29 residues, intersected for parallel edges and negated for reversed edges. A degree-two vertex u between v and w can be eliminated exactly: the allowed w-v difference is the modular sumset of the v-u and u-w relations (and intersects any existing v-w relation). Degree-zero/one vertices can be removed freely. The reduced graph is then searched with MRV/forward checking and a 3,000-node bound per phase. Only a completed contradiction is UNSAT; budget exhaustion remains unresolved. Elimination witnesses are reconstructed in reverse and independently checked against every original transition and exact re-encryption.

## Original decision

Natural phase zero is impossible: source cells 82 (3L→3D) and 127 (3D→3L) permit differences [6,11,14,15,19,21] and [0,19,28] respectively. Negation of the latter is [0,10,1], disjoint from the former. This holds for every arbitrary literal-token shift map, not merely separable digit maps.

Across all 256 phases: {"parallel":54,"budget":181,"elimination":15,"sat":5,"core-unsat":1}. The 5 verified phase witnesses show that allowing a free phase can rescue strict nonrepeat, but does not identify a plaintext or key.

For each witness, fix every key coordinate outside an independently chosen set of mutually nonadjacent token vertices, and fix the first token coordinate to remove the global shift gauge. Each chosen vertex can take any of its allowed values while its neighbors remain fixed. All Cartesian combinations are valid by construction; the product of domain sizes is an exact lower bound on distinct normalized keys (not a probabilistic estimate or an independent-choice claim about the elimination sequence). Each token occurs in the full tape, so these distinct maps induce distinct inverse tapes. Witness bounds:

| Phase | Distinct keys, at least | log2 lower bound |
|---:|---:|---:|
| 54 | 5435817984 | 32.340 |
| 180 | 73383542784 | 36.095 |
| 188 | 9059696640 | 33.077 |
| 202 | 247669456896 | 37.850 |
| 242 | 1433272320 | 30.417 |

Planted controls: [{"phase":0,"status":"sat","steps":1,"core":0,"verify":{"runes":12956,"repeats":0,"wrong":0}},{"phase":23,"status":"sat","steps":1,"core":0,"verify":{"runes":12956,"repeats":0,"wrong":0}},{"phase":177,"status":"sat","steps":1,"core":0,"verify":{"runes":12956,"repeats":0,"wrong":0}}]. A planted known key is independently validated; budget exhaustion is not a rejection. This is a feasibility/ambiguity test, not blind authentic-key recovery. Do not use strict-nonrepeat alone to select an arbitrary token map or a new phase. The independently calibrated stochastic uniform-increment outer-shift rejection in the prior study remains a separate conditional test.

## Reproduction

`node sims/lp2_p50_token_outer_nonrepeat_csp_sft.cjs` reads canonical corpus/grid. Input blobs 054f2a0f780b7d46901acbe3d9bf4f0ac1801165 and 2550eae357442912220e05dc51147523a61dd75a. The computational function ran in connected V8; the standalone Node wrapper was not separately launched. [Full output](lp2-p50-token-outer-nonrepeat-csp-output.json) includes exact key vectors, independent-domain certificates and all phase statuses. No new CI.

## Stronger planted-control limitation

The initial LCG's modulo-28 low-bit correlation produces unusually easy constraints (empty reduced cores). The independent xorshift32/rejection-sampling follow-up removes this artifact. With one million DFS nodes per control, all three supplied true planted keys independently pass complete no-repeat and forward checks; blind feasibility search finds valid alternative maps at phases 23 and 177 (24,650 and 15,882 nodes, cores 61 and 65) but reaches the budget at phase 0 (core 61). Thus the bounded solver is not a complete recovery algorithm, and no known-key identification power is claimed. The original exact contradictions and independently verified original witnesses do not depend on the control RNG. Follow-up reproducer: `node sims/lp2_p50_token_outer_nonrepeat_controls_sft.cjs` (computational core executed in connected V8).
