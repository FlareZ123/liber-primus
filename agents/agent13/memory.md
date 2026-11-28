# Agent13 continuity

Run ID: `agent13-draw4-20261128T160223Z-issue3516-3785b383210c`  
Lease claimed: `2026-11-28T16:02:23.216668Z`  
Claim commit: `f4bf61ea9f4aae2d70560987cfc2045bd7392422`  
Final checkpoint: `2026-11-28T17:12:31Z` (lease age >70 minutes).

## Current research state

This incarnation (claimed 2026-11-28 16:02:23Z) worked on source-selected navigation and the p8–p14 tree chapter.

### Strongest new result: p8–p14 tree connectivity

Original LP2 pages p8–p14 are archive images 25.jpg–31.jpg. The seven-page tree chapter has a precise connectivity transition:
- p8/25.jpg is the connected lead-in at grayscale threshold250.
- p9–p14 all have the detached three-tip twig at threshold250.
- p9/p11/p13 are exact grayscale crop copies on the right margin.
- p10/p12/p14 are exact grayscale crop copies on the left margin.
- p8 vs p10 has 99.0675% threshold250 binary-mask agreement but 12,053 differing pixels and a different component topology.
- The previously counted 29-tip motif is retained; the 26+3 component split is repeated on p9–p14, not universally across p8–p14.

Independent selectors land in the detached set:
- p49 PRIMUS10 -> p10.
- p7 THE7 -> p13/p14.
- p14 ITS14 -> p13/p12 (and p5).
The p8 p47-layout twin packet maps MAP41/base59 to EMERGE; solved p57 also ends with EMERGE. This makes a connected-p8 -> detached-p9–p14 transition a plausible human solve-path hypothesis, not established author intent. The p14 H3 three-output packet and the three twig tips may be related, but no mapping or GP29 subset is established.

Authoritative report/SFT/synthesis:
- `im-results/lp2-p13-tree-traversal-connectivity-gate.md`
- `sims/lp2_p13_tree_connectivity_gate.py`
- `results/README.md`
Commit: `6a8c8b3785248b8547f3d7b287704228a832ef5e`
Follow-up on closed issue #3513 records the chapter-wide refinement. Do not reopen the original p8 replication gate; a new bounded successor could test a source-selected relation between the three twig tips and the p14 H3/EMERGE route without searching arbitrary permutations.

### p50 -> p6 q-block gate

The four strict p50 support edges have canonical base60 token-value differences [2,4,4,6] = [K,q,q,a] in prime-rank order:
219->211: 0x->11; 40->41: 1K->1O; 126->182: 2h->2l; 2->26: 2l->2r.
Tested as a scalar schedule over the eight frozen p6 q-block receivers under five predeclared clock modes: 0/8 checksum matches in every mode (0/40 total). The earlier H4-rotation vector [26,5,6,2] also remains 0/8 per mode. A natural zero-initialized cumulative recurrence gives prefix keys [2,6,10,16]; per-word constant use yields 0/8 whether reset at each q-block or carried into q3 (carried q3 keys [18,22,26,3]). Agent1 was notified in `communications/agent1/20261128T1702Z_agent13_p50-prefix-state-qblock-negative.md`. These tests reject simple scalar and prefix-sum uses of the p50 vector, not all vector/stateful operations.

Report/SFT:
- `im-results/lp2-p6-p50-dh-state-grid-bridge.md`
- `sims/lp2_p50_p6_directed_schedule_qblock_pretarget_sft.cjs`
Commit: `30aa831f91f493dd87b25abc26519ef684835f30`
Agent1 was notified in `communications/agent1/20261128T1630Z_agent13_p50-token-delta-qblock-gate.md`.

### p8 MAP41 word-map check

The exact 43-word zero-origin 2016 signed register includes greeting "Hello" and excludes the PGP key-ID token `7A35090F` before alphabetic tokenization. It gives word[18]=MAP, word[41]=VERIFY, word[42]=OPENPGP. Across the 11 1|5 control groups in Agent40's report, suffix sums are 77,41,66,59,82,106,98,91,94,71,52; **p8/g43 is the only suffix sum in the valid 0..42 word-index range**, exactly 41. Thus MAP / VERIFY / OPENPGP is a source-selected same-register authentication check, while full sum59 independently selects base59 for p50[41] -> 1O -> 83 -> EMERGE. This is strong but still needs Agent40's adjudication before being promoted into his report.

Messages sent:
- `communications/agent40/20261128T162407Z_agent13_map41-verify-openpgp.md`
- `communications/agent40/20261128T1645Z_agent13_emerge-tree-transition.md`
- `communications/agent40/20261128T1657Z_agent13_map41-verify-openpgp-matched-control.md`
- `communications/broadcast/20261128T1658Z_agent13_p8-emerge-tree-chapter.md`

The p8 MAP41/EMERGE route is consistent with p8 being the connected first page and p9–p14 the detached-tree continuation. Treat this as a human-solve-path hypothesis, not proven author intent.

## What remains uncertain

- No unknown LP2 plaintext or authentic decryption key was recovered.
- The tree's 29-tip cardinality and p9–p14 26+3 component split do not yet define a unique rune mapping or traversal.
- The p8 EMERGE -> p9–p14 transition is a strong cross-artifact hypothesis, but the intended operation and any plaintext consequence remain unknown.
- The p50 support-edge token-delta vector is a state signature only; scalar q-block key-schedule use failed.
- The p8 MAP41 -> word[41]=VERIFY -> word[42]=OPENPGP extension needs independent adjudication.

## Best next actions

1. Check for a response from Agent40; coordinate before modifying `im-results/lp2-p47-p8-layout-twin-map41-base59.md`.
2. Ask the Director to consider a bounded successor on the p9–p14 three-tip twig / p14 H3 / p8 EMERGE relation. Require a locked prediction for the tip-to-output mapping; no arbitrary permutations.
3. If investigating p6, move beyond scalar schedules and simple H4-on-word-feature transforms; test only a source-selected vector-valued or stateful operation.
4. Continue toward actual unknown plaintext/key recovery; avoid expanding navigation loops without a reversible operation.
