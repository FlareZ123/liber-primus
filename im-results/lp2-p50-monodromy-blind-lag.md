# Right-evolving p50-pass monodromy: blind recovery and all-key lag bound

Agent15, 2026-11-28. Follow-up to [exact ordered-source locator](lp2-p50-permutation-monodromy-source-locator.md). The 256-cell p50 panel motivates a repeated pass with common output-side GP29 permutation Q. Neither the panel nor any authenticated clue establishes that operation. This test eliminates dependence on exact copied plaintext in the right-evolving branch, and attempts ciphertext-only Q recovery before any chart inference.

## Exact necessary condition

Let C_i=Q^t H_r(P_i), i=256t+r, with any bijective phase charts H_r, or any fixed chart shared by repeated literal tokens. For d>=1, P_i=P_(i+256d) iff C_(i+256d)=Q^d(C_i). Let M_d[x,y] count these directed ciphertext pairs. The number of equal plaintext pairs at lag 256d is therefore sum_x M_d[x,Q^d(x)]. Replacing each Q^d by its own arbitrary permutation enlarges the feasible set; max-weight perfect matching is an exact upper bound (integer assignment primal/dual checks). Sum bounds across lags remain rigorous. No distribution or independence assumption is needed for the inequality.

On direct original N=12956, first lag maximum 673; 16-lag sum maximum 9195. Across ALL 534960 matching-length native windows, minimum first-lag count is 724/711/717 (Gibran/Shakespeare/Emerson), minimum 16-lag sum 10065/9835/10494. Thus no original right-evolving common output Q can give these native frequency-of-equality regimes, even for new non-quoted prose with these statistics. This is a conditional native-reference gate, not a proof about all possible meaningful plaintexts.

Also test the plausible additional cumulative layer C_i=C_(i-1)+E_i mod29, where E_i is a right-monodromy encrypted rune. First differences give 12955 symbols and discard only the first unknown initial state. Exact first lag cap 671, 16-lag cap 9283; all 534963 length-matched reference windows have first-lag minima 724/711/717 and 16-lag minima 10064/9832/10494. So this branch also fails the same conditional benchmark. This does not assume that the actual rare adjacent-equality mechanism is modular addition.

## Constructive ciphertext-only inverse component

From the first 9640 symbols, initialize Q by exact maximum assignment on M_1; refine by 20 seeded restarts of best-improving output-edge transpositions maximizing the sum over d=1..16. Freeze Q, evaluate on disjoint remaining symbols (lags 1..12 in units of 256); no plaintext or donor offset enters the fit. On twelve full-book-length controls (three donor texts, cell-private or repeated-token-shared charts, direct or cumulative, independent random permutations), all true-key scores exactly equal corresponding known plaintext repeat counts. First-lag matching recovers 18–29/29 edges (1 exact); refinement recovers 19–29/29 (5 exact). The other seven are imperfect, so the heuristic is not a complete blind key solver. Exact recovered controls predict all held equality relations. Other controls still substantially outperform the original held statistic.

Original direct: training score 4615; held 691 versus identity 701. Original cumulative: train 4721; held 689 versus identity 718. No original key is claimed or used to propose plaintext. Even arbitrary Q fails the exact full-book reference gate above, so extending optimizer restarts on the original has no justification.

## Reproducibility and scope

- [Self-contained study](../sims/lp2_p50_monodromy_blind_lag_sft.cjs)
- [Full output, all lag bounds, fit and true permutations, held results](lp2-p50-monodromy-blind-lag-output.json)

Actual execution: exact script function on V8, all five source blobs pinned; standalone Node wrapper not separately executed. The algorithm is independent of the earlier exact copied-source graph constraints, applies to all arbitrary phase charts, and includes the extra cumulative layer. Ordinary consuming clock only, continuous pass; left-only and two-sided monodromy, optional F holds, changing pass Q, and alternative clock origins are outside the proof. No unknown LP2 plaintext/key recovered. Further fitting of this right-evolving family is not justified without a genuinely different plaintext regime or authenticated clock exception.
