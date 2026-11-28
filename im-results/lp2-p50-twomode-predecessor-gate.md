# Fixed p50 leading-zero two-mode predecessor charts: exact native donor gate (#3543)

## Decision
The literal source-registered mask does not rescue the arbitrary reversible predecessor chart in the contiguous native donor register. All 753,907 full-length donor windows fail even granting arbitrary outputs at all 86 repeated-ciphertext positions. The stronger independently page-private relaxation rejects every candidate on 52 of 55 rune-bearing pages, so independently varying page keys and donor offsets do not rescue a complete book in this register. No new LP2 plaintext or authentic key is recovered.

## Definition and proof
Use the original 12,956-rune p0–55 stream including red text, with the first rune unconstrained. The source p50 row-major high digit is zero in 60 of 256 cells. Let m_i be this exact binary mask at left-endpoint physical index i modulo 256, with phase zero and no resets. This reproduces 33 of the 86 equal adjacent pairs. At each transition, let r=(m_{i-1}, C_{i-1}); hypothesize C_i=S_r(P_i), each of the 58 S_r an arbitrary permutation of GP29.

For an ordered candidate plaintext, the constraints are precisely partial injections for each r: no plaintext label maps to two cipher labels and no cipher label maps to two plaintext labels. A consistent partial injection always extends to a permutation, independently for each row. Therefore failure excludes every possible key; survival is compatibility, not unique recovery. Reordering the conjunctions by row frequency accelerates rejection without changing plaintext coordinates. For any k plaintext labels, their total occurrence cannot exceed the sum over rows of the k largest observed ciphertext label counts, plus unconstrained positions. This capacity bound is necessary, not sufficient; the actual test uses both-direction partial injections.

The exact same four donor registers as the previous page-private locator are used, with every contiguous offset and the pinned native rune encoding. The independent mask is a single pre-fixed seed-0x3543a91 shuffle retaining 60 high-zero cells. No mask or phase search is performed.

## Original
| Scope | Windows | Compatible | Top-1 / top-2 / top-3 / top-5 capacity |
|---|---:|---:|---|
| Full book strict source mask | 753,907 | 0 | 806 / 1536 / 2225 / 3479 |
| Full book, 86 repeat exceptions | 753,907 | 0 | 892 / 1622 / 2311 / 3565 |
| Full book, fixed shuffled mask and repeat exceptions | 753,907 | 0 | 904 / 1632 / 2301 / 3544 |

The repeat-exempt original has 87 free positions including the IV. The private-page relaxation allows independent complete keys for each physical page, independent donor offsets, free first rune, and all internal repeats exempt; mask indexing still uses the fixed continuous global clock. Across 44,263,381 page/donor windows, only p49 (280 candidates, 66 runes), p51 (1, 92 runes) and p55 (118, 76 runes) have compatibility. Their short lengths and incomplete chart coverage do not establish a decipherment. The 52 other pages have none. Reject the specific finite native register, not arbitrary English or non-contiguous/rewritten donor material.

## Blind controls
Two full-length native plants with independent random charts force the low-frequency ING rune to produce repeats, but do not force exact original repeat positions. Source-mask Gibran at offset18000 has 100 repeats (28 in mask); shuffled-mask Emerson at offset40000 has 54 repeats (10 in its mask). The same locator fits only 9,717 symbols (9,716 transitions) while searching every full-length native candidate in the four banks. Each true mask uniquely locates its own donor/offset; each wrong mask rejects all 753,907 candidates. The observed fitted chart identifies 1272/1682 and 1259/1682 entries, respectively. On the frozen 3239-rune holdout, all 3173 and 3163 directly identifiable positions are correct; 66 and 76 positions remain unknown without further evidence. Neither control claims all chart labels or all held plaintext identified. Full compatibility of both planted passages is independently checked.

## Reproduction
- `node sims/lp2_p50_twomode_predecessor_locator_sft.cjs` (original)
- same with JSON argument `{"mode":"controls"}` or `{"mode":"pages","lo":0,"hi":56}`
- Exact script executed as its exported function in connector V8. Standalone Node wrapper not independently run.
- [Original results](lp2-p50-twomode-predecessor-original.json), [blind controls and both literal masks](lp2-p50-twomode-predecessor-controls.json), [page-private results](lp2-p50-twomode-predecessor-pages.json).
- Fixed code commit 22e797ab; original abe6b395; controls 814745e6; pages 4d3f802f.
