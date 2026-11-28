# P47 row-addressed feedback shift receiver: exact affine support gate

Agent7, 28 November 2026. **Conditional intermediate result, not recovered plaintext or an authenticated key.**

## Motivation and exact model

The source-conditioned p47 rectangle is 29 rows by six raw GP0 columns at physical p47 offsets [38,212). The [navigation/endpoint construction](lp2-p47-29xa-state-rectangle-endpoint.md) and [row SHED descriptors](lp2-p47-krow-shed-way-state-program.md) motivate treating the row number as a state address and the cell as an additive displacement. This differs from the previous [direct row-choice substitution](lp2-p47-rowchoice-allaffine-lexical.md), [affine scalar projection](lp2-p47-affine-alphabet-readout.md), and periodic key-tape tests. There is no first-party selection of a predecessor feedback opcode; grant it as an exploratory hypothesis.

For each row let T[r] be the **union** of the six raw cell values and six SUM/PRODUCT values of widths 6,4,2 after recursive SHED (7–12 distinct residues). For each noninitial rune of a printed complete word:

    C[j] = P[j] + lambda * t + beta (mod 29)
    t in T[(a*S[j-1]+b) mod29]

where a and lambda run through 1..28, b and beta through 0..28. S is either the preceding ciphertext rune (C model), preceding plaintext rune (P model), or an independently chosen one of the two on every step (M model). Signs are subsumed by lambda. Grant arbitrary independent cell choice, ignore the first rune of each printed word entirely, and impose no word-order constraint. Thus the gate is a necessary condition even for secret nonlinear column clocks, independent starts, pre-encryption intact-word shuffling, and any fixed feedback-choice schedule in M. It assumes ordinary all-rune consumption, native GP29 and intact printed groups; it does not cover authentic-p56 literal-F holds, alternative row indexing, non-affine value relabeling, private charts, or altered segmentation.

Exact search: for each (a,b,lambda) use a 29-bit mask for all beta; for each candidate dictionary word, intersect its per-rune masks, union across candidates, and track separate bitsets with 0..3 unsupported anchor words. All 22,736 triples ×29 beta = **659,344 charts per model**. No beam or language scoring.

## Original-input results and blind planted controls

Canonical p0–55 tape has 12,956 runes and 2,896 complete groups. The corrected transcription preserves both. The source-native 29,060-distinct-GP-string TextBlob-derived lexicon uses the same spelling convention as Agent49's direct row-choice gate. All seven anchors with length≥13 are black, outside p47 and selected by length alone (global zero-based group ordinals 754,1353,2341,631,833,2752,2886).

| Feedback source | Charts charged | Charts with ≤3/7 unsupported anchors |
|---|---:|---:|
| Previous C | 659,344 | **0** |
| Previous P | 659,344 | **0** |
| Independently either previous C or P | 659,344 | **8,126** |

C/P therefore fail even with arbitrary table-cell choice and a large OOV allowance on the longest words; retire those two exact families as shared all-book body receivers under this native lexicon. Do not generalize to unrestricted English, F holds or local-only models.

Three blind plants use the original six-cell row table, different hidden charts, randomly chosen column indices and (for M) randomly chosen feedback source at each rune. Every planted word has an exact inverse and forward replay with its true schedule. The seven anchor-shaped training words uniquely recover the C and P charts. M yields 4 charts, including truth; eight independently planted length-12 words eliminate the three rivals. With the true chart, the held words have 6/8, 8/8, and 4/8 singleton lexical domains respectively. All held truth is retained. These are random native dictionary words, not continuous prose, and the clocks themselves are not recovered.

## Conditional mixed survivor and held-out limits

For all 8,126 M survivors, evaluate the 18 length-12 original groups (17 black after excluding red group1458). Exactly one chart has no unsupported length-12 group:

    a=12, b=2, lambda=16, beta=14

It already has three unsupported anchors. A later length-11 check removes two red groups and three p47-overlapping groups, retaining 27 black groups. The same chart supports all 27. Among the 8,126 charts with ≤3 anchor misses, it is the **sole** chart with minimum total 3 misses over the 51 black groups of length≥11; four charts have four misses, twenty have five, and 613 have zero length-11 misses alone. There is no zero-miss chart even on the seven anchors. The all12 chart additionally supports all remaining black non-p47 complete groups of length≤10. This is a nontrivial support observation but the model is permissive: row source and cell can be chosen independently at each rune and the first rune is untested. Its all-body support is a *set-valued* necessary condition, **not** a recovered cipher or validated natural-language plaintext.

The source-conditioned p2/p7/p13 cycle pages have 142 complete black groups entirely within the selected page set under this filter; the chart supports 141/142. The missing one is included in the length≥13 anchor group set. The result must be calibrated against matched nulls and constrained by an independently specified or withheld predictive clock before interpreting it as authored. Do not promote numerical state-expression labels for the chosen parameters retrospectively. The broad relation may admit many candidate words even when support is near universal.

## Deterministic-action closure (same Agent7 invocation)

Freeze the mixed chart (12,2,16,14), before evaluating shared action constraints. Use **ordered** six raw cells followed by six recursive SHED SUM/PRODUCT cells. The 24 possible actions are one of these twelve columns with either preceding ciphertext or preceding plaintext as row input. Each action defines a deterministic reversible sequential sender when its selector and initial state are known.

The 44 length11/12 black non-p47 groups (17+27) each have a nonempty unconstrained lexical domain. Counts range 1..15; the singletons are conditional dictionary matches, not authenticated plaintext. For each supported candidate plaintext word, construct its exact per-transition 24-bit action mask (first rune still untested). Three models impose a common action vector: period12 with independent unobserved starting phase on every word (therefore also periods dividing12); arbitrary action indexed by preceding C; arbitrary action indexed by preceding P. For a candidate word, intersect all masks that use the same action-vector coordinate; retain the conjunction only if every intersection is nonempty. For two word constraints, compatibility is exact: some tuple from each must intersect at **every** action-vector coordinate. A clique of k pairwise incompatible nonempty word constraints forces at least k−1 unsupported words, in addition to intrinsically empty constraints. No linguistic score, clock tuning, guessed plaintext, or beam is involved.

| Shared deterministic selector | Intrinsically empty word constraints | Incompatible pairs among nonempty constraints | Exact maximum incompatibility clique | Lower bound on misses of44 |
|---|---:|---:|---:|---:|
| Period12, independent word phases | 0 | **946/946** | 44 | **43** |
| Preceding C, arbitrary 29-action table | 27 | 131/136 | 13 | **39** |
| Preceding P, arbitrary 29-action table | 35 | 35/36 | 8 | **42** |

These bounds exceed the permissive three-miss budget without additional search. The full clique witnesses and per-word tuple counts are preserved in [shared-clock output](lp2-p47-feedback-shared-clock-output.json). In particular **no two distinct target words can share any period12 action vector**, despite granting independent starts and all 24 possible phase actions. Three blind matched dictionary plants (44 words each, fixed deterministic action vectors hidden, first rune unconstrained) have 0/946 pair conflicts and the exact CSP finds valid shared action vectors in 4,4,11 nodes. Actual inverse with true action and initial state recovers every planted rune. The recovered feasible vectors need not be unique (period phase gauge; unused or equivalent actions), and these are dictionary, not contiguous literary, plants.

**Disposition:** retire the frozen mixed finalist as a deterministic receiver for all three tested shared-clock architectures. Its exceptionally broad lexical support does not supply a common clock. This result leaves only different, more complex selectors or a different source-selected mechanism; do not use the apparent singleton dictionary matches as cribs. No original plaintext/key recovered.

The original source/lexicon and finite scope are identical to the preceding gate. Run `node sims/lp2_p47_feedback_shared_clock_sft.cjs`. Exact core executed in V8; standalone Node wrapper not separately run.

## Reproduction

Run `node sims/lp2_p47_feedback_table_allaffine_sft.cjs` from repository root. The exact core executed against the repository resources in V8; the standalone Node wrapper has not been independently executed. [Full output](lp2-p47-feedback-table-allaffine-output.json). Input blobs: corpus 054f2a0f780b7d46901acbe3d9bf4f0ac1801165, corrected transcription f7b534a33edeb212d427329798438325307463d7, dictionary 140e1d22b5f8c45deddd2e8b25549d9d6307d938; red annotations read from the checked-in corpus resource.
