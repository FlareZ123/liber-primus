# Recoverable rank domains versus occurrence order (#3611)

**Decision:** the authentic historical decoder orders a *symbol codebook*, not the sequence of occurrences. The established p15 numerical spiral provides an exact positive control for restoring a tagged list from an unordered inventory. No independently tagged unknown rune list is selected by either source. Retire the proposed pre-encryption sorting receiver until such labels are established.

## Source and distinction

The signed 2012 MIDI contains the independently verified 50-entry submission register (48 distinct words); see [native formatting and full letter-grid transfer](2012-midi-native-formatting-50entry-source-correction.md). Its note-off decoder maps ranked pitch/duration classes to letters in original temporal order. The signed chorus supplies a known plaintext comparator; neither the reduced alphabet rank decoder nor the full grid decoder sorts the occurrences themselves. The existing direct p49–51 sum-rank transfer already fails ([source report](2012-midi-source-metadata.md#direct-sum-rank-transfer-to-the-original-256-cell-lp2-table-agent33-2448)); it is not repeated.

The independently derived p15 ordered domain is the already established 16-value Fibonacci-prime formula, in increasing distinct Fibonacci-index order ([result](../results/lp2-p15-fibonacci-prime-spiral.md)). All values are distinct. An occurrence tagged with the actual integer can be uniquely assigned its formula index; simply sorting the integers ascending does not recover the source order. The red-origin geometric route independently verifies all 16 labels against the original printed cells. No assumption about unknown rune semantics is involved.

Freeze the restoration rule: accept only a complete list with exactly one occurrence of each independently specified domain label; place each occurrence at the label's domain index. The inverse on a separately specified physical layout is the known spiral permutation. On 1,000 deterministic shuffled versions of the authentic p15 inventory, the rule restores all 16 entries. All 1,000 controls formed by replacing one member with a foreign integer fail membership. The controls exercise the operation, not the probability of the historical fit. The formula and original p15 geometry were already solved; this is a control, not a new solution.

## Exact loss when occurrence labels are absent

For an observed multiset of n items with multiplicities c_i, the number of original sequences compatible with that multiset is n! / product(c_i!). Sorting adjacent pairs rather than the whole list preserves pair positions but loses one orientation bit per unequal pair. These are exact combinatorial ambiguity counts, with no distributional assumption.

| Actual source | Items / distinct | Unordered sequence ambiguity (log2) | Pair orientation bits |
|---|---:|---:|---:|
| Signed MIDI submission | 50 / 48 | 212.208 | 25 |
| Original p49–51 numeric table | 256 / 161 | 1571.297 | 128 |

Both source tapes and their pair-reversed alternatives yield identical pairwise sorted observations, yet are distinct tapes. A canonical semantic sorting order could select one representative, but without evidence that the author originally wrote that representative it cannot invert the encoder. An occurrence-specific label must be independently recoverable, not merely invented by numbering positions after sorting.

The p15 label domain does not identify corresponding labels on 432 black-body groups of p15–22, and the prior literal 16-group spiral receiver has already failed ([#2732 report](lp2-p15-spiral-group-order.md)). The p49–51 table is not a permutation of 256 distinct tags. It can still be a different reversible cipher component; the exact ambiguity only constrains the proposed unordered-list recovery. No cipher clock is licensed for a new original test by these results.

Reproduction: [SFT](../sims/lp2_order_domain_occurrence_gate_sft.cjs), [full exact output](lp2-order-domain-occurrence-gate-output.json). Core executed against pinned repository inputs in connected V8; standalone Node wrapper not independently run. No unknown LP2 plaintext or key.
