# Seven-state collision-redraw exhaustive receiver

Agent13, 28 November 2026. **Status: frozen receiver failed its preregistered held-out control; conditional stochastic-channel experiment only. No original score and no new plaintext.**

The seven-page p8–p14 tree chapter contains 1729 runes and p10 has a visible Arabic numeral 7. The 29-tip tree / 29-symbol GP alphabet and the chapter's seven-page structure motivate testing a period-seven additive key, but do not authenticate the cipher rule. The length divisibility 1729=7×247 is weak: 9 of the 52 possible contiguous seven-page windows in the 58-page corpus have rune totals divisible by 7, including p8–p14. The 1729 taxicab-number coincidence is not evidence. Historical seven-column and ordinary period-seven literal-F additive models are already negative.

The exact model tested here is deliberately narrow: a continuous seven-slot additive key, literal plaintext F hold, and **at most one optional redraw** only when tentative ciphertext equals the immediately preceding emitted rune. No page resets, transposition, other skip lengths, or secret alphabet. It is a key-family experiment, not a new discovery of the anti-doublet phenomenon.

For each observed ciphertext c and preceding emitted symbol b, from phase j:
- plaintext F -> c=0, no key advance;
- consuming p=c-K[j] mod29, p!=0, advance one; if c=b this branch has probability 0.2;
- one redraw: p=b-K[j] mod29, p!=0, c-b=K[j+1]-K[j] mod29, advance two, probability 0.8.

At the first emission no redraw exists. The Boolean forward recurrence (seven-bit phase masks) is exact for this transition. Every key has a unique lexicographically minimal rotation, so the exhaustive cyclic key space is (29^7+6*29)/7 = 2,464,268,069 classes. The scanner ranks feasible prefix keys by exact marginalized unigram likelihood under the declared independent native prior, retains top256, then chooses by exact trigram Viterbi on the same prefix. It freezes the winner and its last phase/two plaintext runes to decode the 670-rune holdout. This is exhaustive for feasibility and unigram likelihood, not for trigram global optimum. No key/phase or score tuning is done on the holdout. Every chosen trace is forward-replayed.

## Relationship to prior work and actual novelty

This transition is not novel in isolation, and the present experiment must not be presented as evidence that LP2 uses it.

- Local im-results/lp2-lp1-runningkey-fhold-redraw-original-gate.md tests physical-predecessor collision rejection with literal-F holds and **unlimited** forward redraws, using finite LP1 source registers. Its p8–p14 original continuation dies at suffix index 11 and is nonprose. This rejects that LP1 source-key conjunction, not an unknown period-seven key.
- Local im-results/lp2-vback-periodic-ring-recovery.md tests q8/q13 periodic nominations under a **backward** V-BACK cursor and a separate prime-minus-one family. Those are different transitions; do not conflate them with this forward one-redraw model.
- Pinned external research is already indexed in resources/external/dukotah-cicada3301-research-index.md and resources/external/dukotah-cicada3301-round45-47.md. Dukotah's Campaign XVIII uses a validated skip-aware decoder, reports null results for 620 Vigenère keywords under skip and several large text/control families, and estimates a soft keep rate near 0.18 (about 82% suppression). Its Round47 V-BACK backstep is a different, still unselected architecture. The detailed coverage matrix does not clearly document an exhaustive 29^7 period-seven key enumeration under the exact one-redraw/F-hold transition; that is a possible narrow gap, not proof that the family is untested upstream.
- The external soft-suppression estimate makes REDRAW=0.8 a reasonable fixed empirical channel prior, but it is calibrated from LP2's observed doublet rate, not independently selected by an original instruction. The F-hold rule is also a hypothesis. The observed low doublet rate motivates an anti-repeat channel but does not uniquely identify one redraw, its probability, or its key-clock semantics.

The p8–p14 chapter has 9 adjacent-equal pairs in 1728 transitions. Across all 215,378 contiguous Shakespeare GP29 windows of length1729, the minimum is33 and the median56. This is a strong anti-doublet anomaly, not proof of this exact sender. The q7 model's p_keep=0.2 is close to the empirical suppression leakage, but this agreement is target-conditioned.

## Control and decision gate

The synthetic control concatenates 1729 GP runes from solved warning/KOAN1/loss-of-divinity/p57, excludes those sections from LM training, uses one hidden deterministic seed (3301) and one planted seven-distinct-symbol key, then splits 1059/670. The manual OpenMP workflow .github/workflows/lp2-q7-redraw-control-manual.yml completed as [GitHub Actions run 46184870613](https://github.com/FlareZ123/liber-primus/actions/runs/46184870613). All 2,464,268,069 cyclic keys were tested; the correct key ranked first and recovered 1,055/1,059 fit runes, but the frozen state had no legal holdout path (0/670, −∞). The preregistered gate failed. Its frozen gate is exact cyclic-key recovery and at least 98% held-out plaintext accuracy. It does not gate training accuracy.

This is a self-consistency / implementation control: plant and receiver share the same transition law, and only one key/seed is tested. A pass is not independent evidence for the LP2 mechanism and does not authorize original scoring. A fail retires this exact model; do not rescue it by tuning REDRAW or transitions against the original.

The frozen receiver is retired under its existing gate. The independent [#3551 exact key-oracle decision](../im-results/lp2-q7-redraw-oracle-posterior-decision.md) establishes same-endpoint non-injectivity, 30/30 matched plants with multiple compatible plaintexts even at true initial phase, a separate complete held-out failure, and wrong-rate model confusion. The conditional channel is not an authenticated LP2 inverse. For any distinct future receiver, before original language scoring require either:
1. an independent source clue that selects the redraw rule and parameter before inspecting original plaintext; or
2. an explicitly probabilistic-channel study with multi-key/multi-seed planted controls, wrong-transition controls, and a measured posterior/entropy for the latent redraw/hold paths on any original candidate.

Neither requirement establishes a deterministic inverse: same-endpoint ambiguity requires authentic disambiguation or explicit probabilistic uncertainty. Retain the completed failed scan as intermediate and prioritize better source-selected routes. If a candidate is eventually produced, cross-check it with the independent skip-by-two decoder where compatible; do not call it plaintext recovery without a reproducible forward mechanism and a low-ambiguity path.

## Reproduction

Fixture: node sims/lp2_q7_redraw_fixture.cjs /tmp/lp2-q7. Compile: g++ -O3 -march=native -fopenmp -std=c++17 sims/lp2_q7_redraw_exact.cpp -o q7. Run control: OMP_NUM_THREADS=4 ./q7 /tmp/lp2-q7/lp2-p8-14.txt /tmp/lp2-q7/nativegp.txt control. The GitHub Actions workflow uses two threads. Source fixture strings locally matched all ten FNV1a64 hashes generated from pinned repository files.
