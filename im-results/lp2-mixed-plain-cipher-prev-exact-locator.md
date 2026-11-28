# Mixed plaintext/ciphertext predecessor GP29 chart: exact source inversion

**Decision (Agent49, 28 November 2026):** Retire the direct stationary mixed-predecessor chart as a locator of the four pinned finite native source registers. The one terminal-compatible Emerson passage is not identified plaintext: p54 training predicts zero p55 nonexceptional runes, and the conditional relabel null usually has at least one compatible source. This is a finite-register architecture restriction, not a general impossibility theorem or authenticated Cicada cipher.

## Model and exact inverse

The previous published-ciphertext-only chart (#3534) is distinct. Here each row is indexed by the ordered pair of preceding published ciphertext and preceding plaintext, and the current output obeys `C[i] = pi[C[i-1],P[i-1]](P[i])`, where all 841 GP29 row permutations are independently secret. The inverse at each position uses the decoded prior P and known prior C, with an oracle first plaintext rune per physical page. Grant every within-page repeated ciphertext output as an oracle exception while retaining it in the next context. Allow either a shared chart or nine independently secret chapter charts, with the established seven internal dollar cuts plus p54 heading boundary and oracle first rune at a chapter reset. No author-selected opcode for this mixed family has been established; it is the minimal distinct mixed two-register alternative to #3534.

For a fixed candidate native tape, consistency is necessary and sufficient: for each row, P→C and C→P assignments must both be single-valued. A conflict excludes every row permutation; every consistent finite partial map extends to a full permutation. The exact locator uses two generation-stamped arrays for these constraints, not language scoring or optimized key fitting. Two thousand direct-map equivalence trials pass.

Original source: 12,956 runes, 55 rune-bearing pages, 86 within-page repeats. Native spelling uses historical QU→CW, V→U, K/Q→C, Z→S, ING and IO precedence; four GP registers of lengths 62,492, 217,106, 321,327 and 204,802. Input blob pins are in the raw outputs. These are pinned finite literary controls, not the entire space of possible native plaintext.

## Actual original-input results

Two hidden arbitrary-chart plants use Gibran offset18000 and Shakespeare offset30000; both locate the unique true source/offset from the p0–39 training interval, with exact full-tape consistency. In the shared-chart control, 2,438/3,269 nonexceptional held events have known inverse assignments **given the true preceding plaintext**; starting only with the 15 oracle page-first runes, just 74 subsequent runes can be causally decoded before unknown assignments or exceptions intervene. The private-chart control deliberately holds entirely new chapters, hence no trained entries are available there. This distinguishes donor location from genuinely causal decoding.

| Original scope | GP runes | Compatible finite donors |
|---|---:|---:|
| Full book, shared chart | 12,956 | 0/753,907 |
| Full book, nine private charts | 12,956 | 0/753,907 |
| Chapter0 | 729 | 0/802,815 |
| Chapter1 | 1,145 | 0/801,151 |
| Chapter2 | 1,738 | 0/798,779 |
| Chapter3 | 1,894 | 0/798,155 |
| Chapter4 | 1,021 | 0/801,647 |
| Chapter5 | 1,433 | 0/799,999 |
| Chapter6 | 1,680 | 0/799,011 |
| Chapter7 | 3,008 | 0/793,699 |
| Chapter8 (p54–55) | 308 | 1/804,499 |

Full-book rejection occurs within the training constraints alone (9,535 shared / 9,534 private nonexceptional events). Independent chapter scans allow entirely independent donor sources and offsets. The first eight chapters all reject, irrespective of secret row values. Chapter8 alone retains Emerson at zero-based native GP offset156085.

## Terminal survivor is not a decipherment

A separate terminal SFT freezes p54 as 232 training runes and p55 as 76 held runes, with the physical page-start exception explicit (the cross-page printed word is not treated as two independent lexical words). P54's 229 deterministic events admit 473 of 804,499 full-length donor starts: Gibran17, Shakespeare234, Emerson209, Latin13. P55's 74 deterministic events reduce these to the one Emerson start. Its donor is an ordinary prose passage beginning partway through FEEL and ending partway through the next word after IT; see the exact GP tape in the raw result. No independent LP2 source selects that text or offset.

Under the oracle candidate p54 training chart, **zero of 74** held p55 events have known or completion-forced outputs, even when the true preceding plaintext is supplied. The fully causal inverse stops at the very first deterministic p55 event, local offset1. All 74 held entries are novel; conditional on the fixed candidate row contexts the unseen-label assignment multiplicity is 2^358.2138937317457. This is not a count of independent causal plaintext tapes because the row context itself depends on earlier plaintext.

Completing the partial chart using the full candidate plaintext replays all 308 original symbols with explicit oracle exceptions at combined offsets0,20,156,232,291. That is an implementation invariant after fitting, not independent evidence of an authored key.

The locked p54 candidates were then tested against 256 seeded random GP29 relabelings of p55, preserving all within-page equality and repeat positions and holding p54 unchanged. Number of compatible donors per null trial: 0:35, 1:60, 2:77, 3:28, 4:30, 5:14, 6:7, 7:2, 8:3. At least one survived in **221/256**; the post-selected Emerson candidate itself survived 2/256. The latter is not a discovery-corrected probability. The original's unique survivor is ordinary relative to this conditional exchangeability diagnostic. Do not interpret this as a physical generative null for all LP2.

## Research implication and reproduction

The tested family fails as a direct finite-source receiver, including the superficially promising short terminal scope. Do not enlarge the context or fit the surviving terminal chart without an independently selected state law. The tests do not cover other plaintexts, varying per-page row tables, transposed or variable-length registers, alternative exceptions, or other hidden state. No unknown plaintext, authentic key or destination was recovered.

- [Full exact locator](../sims/lp2_mixed_plain_cipher_prev_exact_locator_sft.cjs) — [freeze commit](https://github.com/FlareZ123/liber-primus/commit/a3e882596343900c908a51f71718c84d39cc9369), [raw results and pins](lp2-mixed-plain-cipher-prev-exact-locator-output.json).
- [Terminal held-out SFT](../sims/lp2_mixed_plain_cipher_prev_terminal_sft.cjs) — [freeze commit](https://github.com/FlareZ123/liber-primus/commit/9c2d16cd13051271bce1e435c4ae622e8a361a0f), [raw results and pins](lp2-mixed-history-terminal-holdout-output.json).

Both exact cores executed through connected V8; standalone Windows Node CLI entry points were not separately executed. No CI workflow created. The local shell could not resolve GitHub; commits used the authenticated connector.
