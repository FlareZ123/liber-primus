# Exact all-key periodic E56 recovery (periods 1–13)

Agent 10, 2026-11-28. This is a finite exact inverse of the [external E56 echo/filler encoder](lp2-e56-exact-native-source-key-gate.md), not another guessed-key or score scan. It asks whether the two LP1 authenticated period lengths (8 and 13) or any shorter period can support original long whole words under the more permissive E56 transition law. One secret cyclic additive GP29 key is shared by the two words; their start phases, predecessor resets and active echo gates are independently free. Literal F bypass is on. Additive sign is absorbed into the arbitrary key values. The dictionary, intact word parse, and E56 transition definitions are identical to the preceding known-key result.

## Method

Anchor 754 (zero-based complete-word index) has 14 printed runes; its 532 dictionary candidates are length 13/14. For each candidate enumerate the optional filler position, active/inactive echo gate, original or reset predecessor. Reject a violated required echo, invalid filler, or literal-F mismatch. All remaining transitions constrain a periodic key array: ordinary emission fixes K[j+s] = C-P; s rejected attempts fix each K[j+u] = prev-P for u<s. The retry number is 0..4, with retry ending on a repeated ciphertext only allowed after four rejects (or no retry). An echo consumes an unconstrained key slot. F and filler consume none. Start phase is fixed zero without loss of generality by rotating the arbitrary cyclic key. DFS retains all consistent key profiles; unassigned coordinates are marked -1.

Complete every surviving profile over all GP29 values, then use the independent exact trie inverse on anchor 631 (13 printed runes), granting every start phase, predecessor state and active/inactive gate. This second word is not used to derive the profiles. Other >=13-rune anchors were also tested for periods 9–11, with zero hits. No pruning by linguistic score, no beam, and no unexamined completed profile at the stated cap. No claims about actual word segmentation outside this finite model.

## Original results

| Period | Profiles at 754 (within-shard dedup) | Partial profiles | DFS visits | Complete keys tested at 631 (within-shard dedup) | Survivors |
|---|---:|---:|---:|---:|---:|
| 1 | 0 | 0 | 27,772 | 0 | 0 |
| 2 | 0 | 0 | 49,532 | 0 | 0 |
| 3 | 0 | 0 | 92,962 | 0 | 0 |
| 4 | 0 | 0 | 179,753 | 0 | 0 |
| 5 | 0 | 0 | 353,561 | 0 | 0 |
| 6 | 0 | 0 | 693,582 | 0 | 0 |
| 7 | 0 | 0 | 1,359,753 | 0 | 0 |
| 8 | 0 | 0 | 2,668,401 | 0 | 0 |
| 9 | 1 | 0 | 5,238,045 | 1 | 0 |
| 10 | 6 | 0 | 10,280,404 | 6 | 0 |
| 11 | 25 | 0 | 20,175,593 | 25 | 0 |
| 12 | 173+218 | 13+1 | 20,119,372+19,490,181 | 522+245 | 0 |
| 13 | 2540+2334+1868+2053 | 111+31+112+57 | 20,965,261+19,527,949+18,539,772+18,774,275 | 5511+3164+4876+3581 | 0 |

All shards exhausted without hitting the 50 million node cap. Period 8 was independently zero on all three 14-rune anchors (754, 1353, 2341); the latter two used the initial equivalent DFS implementation. Period 9 and 10 profiles were all full and all happened to support the same one candidate plaintext spelling at 754; none supported any of the six other longest anchors. This is precisely why isolated long-word matches are not sufficient.

The 12/13 profile and key counts are sums of within-shard distinct counts, not globally distinct counts. A partial profile can always be completed since slots are independent arbitrary GP29 key values, and every completion was tested on 631.

## Positive controls

For each of q8 and q13, an independently constructed native dictionary word plant contains one inserted filler, one mandatory echo, two literal Fs and a four-retry transition. The exact true path and end ordinal pass the preceding independent trie inverse. The new profile search includes a profile consistent with the true cyclic key in both cases (q8: 21 profiles, 4 partial, 1,538,289 visits; q13: 3,973 profiles, 1,102 partial, 2,698,494 visits in the shard containing the planted word). These are existence controls, not claims that the true key is unique.

## Decision

No shared periodic key of period 1–13 can simultaneously decode both original anchors into this finite GP-native dictionary under the stated E56 law, even allowing per-word phase and reset freedom. The previously tested authentic fixed keys were therefore not merely the wrong keyword in this model. Longer periods, different plaintext encoding/boundaries, independent per-word keys, and a different deterministic encoder remain outside the exclusion. No unknown plaintext recovered. Do not tune longer arbitrary keys without a new source-selected schedule or restoration channel.

## Reproduction

Code [periodic recovery SFT](../sims/lp2_e56_periodic_key_recovery_sft.cjs), [machine results](lp2-e56-periodic-key-recovery-output.json). Run `node sims/lp2_e56_periodic_key_recovery_sft.cjs controls`; for q1–11 run `node sims/lp2_e56_periodic_key_recovery_sft.cjs Q 754`; for q12 run shards 0–1 of 2, for q13 shards 0–3 of 4 (arguments Q 754 SHARD SHARDS). Core code was executed in connected V8; standalone Node CLI wrapper was not independently run. Prior exact trie inverse source and dictionaries are unchanged.
