# Length-private anagram chart exact donor gate (#3547)

## Result
For the source-selected cuneiform chapter p33–39 (378 words, 1680 runes), even granting each word length an independent secret GP29 permutation, arbitrary word reordering, arbitrary within-word permutation and independent donor offset, no contiguous length-filtered donor window matches the native multiset inventory for lengths 2, 3 or 4. The prior whole-word-length gate already excludes contiguous chapter donors; this is a stronger independent-length relaxation rather than a re-run of that gate. No original plaintext or key recovered.

## Mechanism
For a fixed word length l, let B(P) be the multiset of unordered plaintext word multisets, with duplicate words retained. For any letter bijection S_l, the ciphertext multiset is S_l(B(P)). Neither order of words nor order of runes within words affects B. Necessary invariants under arbitrary letter relabeling are:
1. histogram of within-word multiplicity shapes (e.g. aab has shape [1,2]);
2. histogram of **anagram type occurrence counts stratified by shape**: all words with the same rune multiset map to the same cipher rune multiset, and distinct multisets cannot merge;
3. sorted per-letter total rune frequency and word incidence;
4. sorted pair co-occurrence counts.

The exact chart solver jointly refines letter-vertex colors using per-word shape/letter multiplicities and weighted co-occurrence profiles. Backtracking only between equal-color vertices rejects mismatching already-assigned pair counts. At every assignment, compare complete bags of the projected word multisets on the assigned labels. Full projection equality is necessary and sufficient for a bijective active chart. Inactive letters can be arbitrarily matched (factorial gauge). The search reports capped cases unresolved, never treats them as exclusions. The positive controls below exercise the actual solver, not only the invariants.

## Frozen original scope and relaxed donor model
Use canonical image-corrected complete words with 32 carried boundaries intact. p33–39 is independently delimited as the cuneiform chapter. Its largest length class is length3 (96 words); additionally test lengths2 (62) and4 (60). Each donor is filtered by the relevant length first, then every contiguous window in that subsequence is tested. Thus unrelated word lengths may be omitted and each class may draw from any offset, independently of the other classes. This includes every genuine contiguous chapter candidate but grants much more freedom. Banks: Gibran, Shakespeare, Emerson, Latin Vulgate and each of nine solved native rune sections (the solved sections individually have no sufficiently long windows for these classes). Fixed native mapping uses the established QU/CW, V/U, KQ/C, Z/S and ING/IO conventions.

| Length | Target words | Filtered donor windows | Within-word shape passes | Anagram multiplicity passes | Exact chart passes |
|---:|---:|---:|---:|---:|---:|
| 3 | 96 | 39,548 | 2,712 | 0 | 0 |
| 2 | 62 | 43,122 | 3,420 | 0 | 0 |
| 4 | 60 | 29,709 | 72 | 0 | 0 |

All 112,379 tested windows fail the necessary anagram-multiplicity invariant before graph solving. This excludes the fixed length-private chart on these native donor registers even with the independent-length relaxation. It does not exclude arbitrary newly authored prose or arbitrary noncontiguous word sampling, spelling variation, homophones, insertion/deletion or decoy groups.

## Blind positive and ambiguity
Plant with deterministic seed 0x3547a91, random independent GP29 chart and both word-order and within-word shuffling. Solver and locator see only shuffled encrypted inventories and the fixed bank.

- Gibran 96 length3 words at filtered offset100: scan 39,548 windows. Exactly two compatible windows, offsets100 and101, both with the same word multiset and unique active chart. Recover 20/20 planted active mappings, 9 unused letters (9! gauge). Adjacent source offsets are intrinsically indistinguishable when the departing and entering words have the same anagram type.
- Authentic solved `0_koan_1`, all 66 length3 words: scan 39,669 windows. Exactly one compatible donor offset, two active chart automorphisms, 8 unused letters (8! gauge). The first returned chart happens to equal all 21 planted active labels; uniqueness is not claimed.

Even if a chart and source multiset are identified, arbitrary word and rune shuffling prevents unique order recovery without independent evidence. The Gibran plant has the exact multinomial number of distinct unordered-word-type orders recorded in the raw output (98 digits); the authentic solved plant has 60 digits. These are lower bounds on full text order ambiguity when internal anagrams are also allowed. The control establishes key/multiset recoverability, not recovery of native word ordering from an arbitrary shuffle.

## Reproduce
`node sims/lp2_length_private_anagram_chart_sft.cjs` and JSON argument `{"mode":"controls"}`. Exported experiment executed in connector V8 on original and both plants. Standalone Node wrapper not separately run. [Original](lp2-length-private-anagram-original.json), [controls](lp2-length-private-anagram-controls.json). Code 0179b00e, controls a869e71b, original e18e9b8d.
