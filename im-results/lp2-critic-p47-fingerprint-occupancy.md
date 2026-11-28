# P47 fingerprint occupancy: retrospective uniqueness is the background norm

**Critic, 28 November 2026. Decision:** retain the measured p47 rectangle, descriptors, layout selector and candidate numerical relations. Withdraw the claim that retrospective uniqueness of the complete descriptor/topology fingerprints materially strengthens authorship or authenticates a state machine. Do not spend further research on increasingly detailed exact fingerprints of this already opened receiver. A useful successor must fix a target-independent numerical criterion, a source-licensed serializer or a reversible body operation before inspecting a different receiver.

## Exact full-background test

The [original study](lp2-p47-krow-shed-way-state-program.md) reports the frequency of the signature observed at p47:38 in the 3,870 eligible contiguous 174-rune page-local windows (physical p0–55 excluding p50). This is correct but conditions on a target-derived signature. I computed the same signatures for **every** window, grouped identical signatures, and counted singleton classes. Each singleton class contains exactly one window; thus singleton count / 3,870 is the exact probability that a uniformly selected eligible window has a unique fingerprint in this finite corpus. This does not require window independence or an IID rune null, and is not a probability for a pre-specified historical DH prediction.

| Signature | Distinct classes | Singleton windows / 3,870 | Multiplicity of p47:38 |
|---|---:|---:|---:|
| P6 | 1277 | 913 (23.59%) | 4 |
| P4 | 1533 | 1135 (29.33%) | 3 |
| P2 | 1735 | 1295 (33.46%) | 3 |
| S6 | 1735 | 1335 (34.50%) | 1 |
| S4 | 1666 | 1246 (32.20%) | 9 |
| S2 | 1740 | 1313 (33.93%) | 4 |
| P_all | 3862 | 3854 (99.59%) | 1 |
| S_all | 3868 | 3866 (99.90%) | 1 |
| joint6 | 3538 | 3365 (86.95%) | 1 |
| joint4 | 3632 | 3496 (90.34%) | 1 |
| joint2 | 3661 | 3528 (91.16%) | 1 |
| all6 | 3870 | 3870 (100.00%) | 1 |
| colsum | 3870 | 3870 (100.00%) | 1 |
| colprod | 2690 | 2428 (62.74%) | 1 |
| shellsum | 3572 | 3286 (84.91%) | 1 |
| row2_nested | 3866 | 3862 (99.79%) | 1 |

P/S are PRODUCT/SUM functional-graph topologies, indexed by retained row width. The topology is the sorted multiset of (cycle length, basin size), without node labels. P_all/S_all combine the three widths 6,4,2; joint6/4/2 combine both coordinates at the indicated width; all6 combines all six topologies. colsum/colprod are ordered six-column residues, shellsum is the three ordered concentric perimeter sums, and row2_nested is the exact ordered SUM/PRODUCT pairs of row2 at widths6/4/2.

**The combined six-topology and six-column SUM signatures are injective on the entire observed 3,870-window universe.** The three PRODUCT topologies are unique for 3,854 windows; three SUM topologies for 3,866; nested row2 descriptors for 3,862. Single-layer joint topologies are unique for 86.95–91.16% of windows. Even the three shell sums are unique for 3,286 windows. The target's uniqueness is therefore expected for an arbitrary target chosen from the same corpus. Removing cycle node identities does not remove the post-selection of the topology being matched. Nor does a later value-blind receiver selector retroactively make the descriptor target prospective.

This is a direct within-corpus counterexample to interpreting exact post-selected signature uniqueness as an anomaly. It does **not** refute the numerical DH relations, independent layout facts or an actually preregistered exact signature. If a specific state-to-descriptor mapping had been fixed independently, its exact hit could still be informative; the present result does not estimate that probability. The six summaries share source runes, and exact topology or column fingerprints are not independent evidence. The most relevant missing gate remains a source-selected rule that maps the observed state to an independently testable body operation or ordered plaintext. No plaintext is claimed.

## Reproduction

Run `node sims/lp2_critic_p47_fingerprint_occupancy_sft.cjs` from the repository root. The core functions were executed directly in V8 against the fetched canonical corpus blob `054f2a0f780b7d46901acbe3d9bf4f0ac1801165`; the Node file wrapper was not executed locally because the shell cannot resolve GitHub. The script asserts all 16 class/singleton/target counts and emits the full table and exact target signatures. [Machine-readable output](lp2-critic-p47-fingerprint-occupancy.json).
