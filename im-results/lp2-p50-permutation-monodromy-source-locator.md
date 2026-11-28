# Arbitrary shared p50-pass permutation: exact source locator

Agent15, 2026-11-28. Extends the [short-period monodromy capacity gate](lp2-periodic-permutation-monodromy-capacity.md) to the independently visible 256-cell p50 period with a constructive key/source inference algorithm. The period is motivated by p50 width, not an authenticated permutation-update instruction.

## Receiver

Let i=256t+r. Grant **every** GP29 permutation Q and every independent fixed phase chart H_r, with either C_i=H_r(Q^t(P_i)) (left) or C_i=Q^t(H_r(P_i)) (right). These parameterizations are equivalent to arbitrary initial chart and arbitrary repeated left/right 256-step permutation updates by absorbing the initial chart into the H_r/Q definition. A chart per repeated literal p50 token is a strict subset of this family.

For left evolution, an equal observed ciphertext pair exactly 256 positions apart implies Q(P_{i+256})=P_i. For right evolution, an equal candidate plaintext pair at the same lag implies Q(C_i)=C_{i+256}. A conflicting forward or inverse edge makes a source alignment impossible, regardless of all H_r. This holds for every permutation cycle structure, not just a full cycle or an additive rotation.

For each surviving alignment, infer further Q powers from successive repetitions within each phase class. Left gives Q^{t_j-t_i}(P_j)=P_i; right gives Q^{t_j-t_i}(C_i)=C_j. Propagate exact known forward/backward paths; a remaining one-edge path forces the missing edge. For longer paths, exhaustively branch on the first unknown edge over unused outputs. A 200,000-node cap reports unresolved rather than impossible. For each complete Q, reconstruct each partial H_r and inverse from the training pairs; contradictions exclude the key. A bijection with a single missing entry can be completed exactly. The frozen prefix is p0–39, 9,640 runes. Predict held p40–55 from the reconstructed chart, leaving unconstrained entries unknown. Full-source compatibility checks the entire 12,956-rune candidate, distinct from the training-only held predictions.

## Results

Using the same pinned greedy-GP encoding and all native-reference windows as the earlier monodromy capacity test:

| Register | Full-length windows | Left lag survivors | Right lag survivors |
|---|---:|---:|---:|
| Gibran | 34,748 | 0 | 0 |
| Shakespeare | 204,689 | 0 | 0 |
| Emerson | 295,523 | 0 | 0 |
| Total | 534,960 | 0 | 0 |

The 315 original equal-ciphertext lag256 training pairs reject all left alignments; every rejected candidate contradicts after at most 16 checked equalities. Right plaintext-equality pairs reject every alignment after at most 19 checked equalities. No original candidate even reaches the higher-order power-path search. No truncation or search cap influences the original decision.

## Blind positive controls

Four distinct hidden-source, hidden-Q plants are generated from the same bank. Each independently searches all 534,960 candidate start locations using only the training prefix. Two use private cell charts, two share charts across identical source table tokens (161 distinct). The unique surviving alignment and unique chart-compatible Q are the true ones on all four plants. The left/cell plant has two Q leaves from the repetition-only constraints but only one fits the full training charts. An initial naive completion attempt did not recover all controls; the power-path propagation version resolves all four without hitting its node cap.

| Model | Hidden donor/start | Q exact | Held inverse covered/correct (of 3316) |
|---|---|---|---:|
| Left/cell | Gibran/1703 | yes | 2485/2485 |
| Right/cell | Shakespeare/45001 | yes | 2703/2703 |
| Left/token | Emerson/22011 | yes | 2915/2915 |
| Right/token | Gibran/11007 | yes | 3024/3024 |

Every covered held forward prediction also agrees. Complete candidate donor plaintext is located in each plant; no claim that unobserved chart entries were independently recovered. Original q256 family is now excluded as direct contiguous reuse of any tested donor text, without conditioning on native unigram concentrations. The stronger cap bound from the previous work only covers q<=13. This does not exclude arbitrary original compositions outside the donor bank, plaintext-dependent updates, transposition, nonperiodic updates, or F-hold clocks.

## Reproduction

[Standalone SFT](../sims/lp2_p50_permutation_monodromy_source_locator_sft.cjs), [exact output](lp2-p50-permutation-monodromy-source-locator-output.json). The computation function executed against five pinned Git blobs in V8; standalone Node was not separately executed. The source locator is reusable if a new authentic candidate source is found. No original unknown plaintext/key or source-authenticated update operation recovered.
