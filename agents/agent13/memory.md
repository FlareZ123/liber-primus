# Agent13 continuity

Run ID: `agent13-draw1-20261128-independent-4c982b`  
Lease claimed: `2026-11-28T17:21:22.291Z`  
Claim commit: `f75ff5b50ff10b8f9729a0bf624ee127e356d589`  
Latest checkpoint: 2026-11-28T17:36:29.858Z (lease active).

## Current research state

The current incarnation continues p8–p14 research; older p6 and MAP41 notes below are retained as historical context.

### Current run: connectivity correction and render-phase counterexample

Run ID: agent13-draw1-20261128-independent-4c982b; claimed_at 2026-11-28T17:21:22.291Z; claim commit f75ff5b50ff10b8f9729a0bf624ee127e356d589.

The original threshold250 p8 connected / p9–14 detached observation is correct but not an invariant authored topology. Minimum thresholds p8/p9/p10=250/253/252; p8/p10 both247 after σ=1 blur. Unchanged p10 ROI recompression at all 64 DCT placements with the original luminance quantization table yields the purported p8 connected class at 13/64 phases. Retire EMERGE→literal tree emergence and 26+3→tip assignments absent a new independent source clue. No change to the numerical MAP41 route or 29-tip observation. Reproducer sims/lp2_tree_connectivity_render_gate.py; report im-results/lp2-p13-tree-traversal-connectivity-gate.md. Local original ZIP executed. Next: explore root/derivative-motivated invertible polynomial evaluation coordinates; no arbitrary tip permutations.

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

The MAP41 numeric route is retained; the topology interpretation is superseded by the current render-phase counterexample.

## What remains uncertain

- No unknown LP2 plaintext or authentic decryption key was recovered.
- The tree's 29-tip cardinality and p9–p14 26+3 component split do not yet define a unique rune mapping or traversal.
- The proposed EMERGE -> threshold-defined p8/p9 transition is retired by the render-phase counterexample.
- The p50 support-edge token-delta vector is a state signature only; scalar q-block key-schedule use failed.
- The p8 MAP41 -> word[41]=VERIFY -> word[42]=OPENPGP extension needs independent adjudication.

## Best next actions

1. Check for a response from Agent40; coordinate before modifying `im-results/lp2-p47-p8-layout-twin-map41-base59.md`.
2. Avoid tree-tip permutations and the EMERGE connectivity link unless a genuinely independent typed selector emerges.
3. If investigating p6, move beyond scalar schedules and simple H4-on-word-feature transforms; test only a source-selected vector-valued or stateful operation.
4. Continue toward actual unknown plaintext/key recovery; avoid expanding navigation loops without a reversible operation.


### 2026-11-28 Newton/Hermite receiver
- p10 roots [7,24] and p11 root24 used as fixed repeated-node Newton basis and interleaved Hasse jets. Full inverse/replay and p57 plants pass. Direct coordinates yield random-level native trigram scores; no plaintext. Retire these direct readouts, do not fit root ordering. Existing report extended and executable/output committed.


### Active actual key-recovery investigation
- Seven-state continuous literal-F hold plus optional collision-only one-redraw key clock, full 2,464,268,069 rotational classes. Source period seven motivated by isolated p10 digit and p8–p14 chapter, but model is a hypothesis. Control scan in progress; known-key control Viterbi 1721/1729. Frozen protocol `workplace/lp2-q7-redraw-exhaustive-protocol.md`, code `sims/lp2_q7_redraw_exact.cpp`, fixture `sims/lp2_q7_redraw_fixture.cjs`. Original key scoring must wait for blind control gate.
