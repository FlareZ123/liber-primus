# Frozen nonlinear feedback follow-up

Extend the width-preserving filtered-autokey anchor inverse from all nonconstant affine maps to all GP29 feedback permutations. No seed search and no source-authenticated feedback selection claimed. Represent every queued key as f(x), so equality is exactly equality of plaintext labels x. At a nonzero repeat enumerate uniform key k and its unknown preimage s. Bind f(s)=k, and use labels s repeated w−1 times and p=c−k as the appended label. At each direct acceptance bind f(head)=c−p; at a first-distinct retry bind f(head)=prev−p and f(distinct)=c−p. Maintain injectivity and append p; F=0 is literal held. At the next nonzero repeat require all queue labels equal. For a six-step pair, marked-block coupling covers every width >=8. Enumerate all distinct partial permutations and plaintext traces for the shortest pair; replay positive witnesses with a completed arbitrary permutation and compare exact support with brute all-permutation tiny controls. If the pair is satisfiable, intersect its partial maps with other independent original anchor pairs; only then consider native language constraints using already known original segmentation. Budget-capped search is unknown, not negative. All current original evidence is hypothesis-generating; no new source-selected opcode is asserted.

## Executed high-width original result (08:43 UTC)

The p27 offsets84–90 anchor pair at width8 admits exactly 25 distinct partial permutations, each with exactly three assigned pairs and a unique seven-rune plaintext trace; 49,255 symbolic nodes, 24,562 multiplicity prunes. All 25 independently replay using a complete permutation. All traces contain a repeated double and triple, but no language filter was used.

For any fixed width >=13, use the exact marked-block coupling independently at each of these six original anchor pairs, compressing its width to gap+2. Intersect the complete partial-permutation unions, granting an independent uniform starting key at each pair (even separate pairs in p24). Enumerate every symbolic successor and merge only identical partial assignments. A full compatible map must extend a member of every intersection; no particular completion is privileged.

| Physical page | Anchor offsets | Gap | Incoming partial maps | Incoming maps with support | Outgoing partial maps |
| --- | --- | ---: | ---: | ---: | ---: |
| 27 | 84–90 | 6 | 1 | 1 | 25 |
| 24 | 52–59 | 7 | 25 | 25 | 162 |
| 35 | 196–203 | 7 | 162 | 162 | 664 |
| 8 | 142–152 | 10 | 664 | 414 | 6015 |
| 24 | 106–117 | 11 | 6015 | 63 | 63 |
| 44 | 60–71 | 11 | 63 | 0 | 0 |

No cap encountered. Final empty union excludes every one of 29! fixed bijective feedback maps for every width >=13, including arbitrary page-private primers. The strongest affine result also covers all smaller widths; nonlinear widths 1–12 still under investigation. No authentic source selector, key or plaintext recovered. Reproducer core commit 2404214d68e2808e88520a7e0eff2ea63c7d4905.

## Stronger exact width compression: all widths >=7

Let the second anchor be g transitions after the first. The post-first-anchor queue contains w−1 **marked** original copies of uniform key k and the unmarked append f(c0−k). Before the second anchor there are g−1 intermediate transitions. If every marked copy has been consumed, exactly w−1 of these transitions used marked key k, leaving at most g−w transitions that consume unmarked keys (literal F holds only reduce that budget). The first unmarked append plus the w−1 appends produced on marked consumption are w entries of the form f(c_i−k), each tied to a distinct original event coordinate i among 0..g−1.

With injective f, no key value occurs among these w generated entries more often than M, the maximum multiplicity of an observed ciphertext value among c0..c_(g−1). To make the pre-second-anchor queue homogeneous, at least w−M of these unmarked entries must have been consumed. This exceeds the available g−w unmarked consumptions whenever **2w > g+M**. In this regime, every compatible path must keep at least one marked original copy through the second anchor's pre-event state. Add extra identical marked entries inside the surviving contiguous block; all direct/retry choices and the terminal homogeneous predicate are unchanged. Hence every smaller-width compatible path in this regime extends to the previously tested representative g+2 width (or vice versa for wider widths by the original coupling).

For the six actual intervals, (g,M) = (6,2),(7,1),(7,1),(10,1),(11,1),(11,2). The largest threshold is w>=7. The final empty intersection for the g+2 representatives therefore proves **all 29! fixed bijective feedback maps impossible for every width >=7**, with arbitrary independent primers and a common map. This argument applies only to injective feedback and the exact rotation-and-append policy. It does not use language, source geometry beyond reset intervals, or a statistical rarity assumption. Smaller widths still unresolved for nonlinear feedback. The first six intervals and all 25 p27 witnesses are unchanged.

## Exact small-width continuation and native-word obstruction (09:02 UTC)

The fixed global-map intersection also excludes width 6 directly: 25 → 162 → 664 → 6015 → 235 → 0 partial maps across the six intervals above. A separate symmetry-reduced C++ implementation retains the full literal-F semantics. Translate keys by −k0 and plaintext labels by +k0, where k0 is the first anchor's unknown homogeneous key. The transformed feedback is f'(x)=f(x−k0)−k0 mod29; ciphertext remains unchanged. The first uniform key is now zero. The translated F label m=k0 is unknown, so carry a 29-bit set of possible m values with every partial permutation; remove the chosen label on each consuming transition. An F hold is possible only at ciphertext 0, with unchanged queue/map/mask. Merge identical partial permutations by unioning their masks. This is an exact quotient, including the F constraint, rather than a relaxed F-free search.

The same six intervals reduce width 6 through 1 → 8 → 41 → 595 → 44 → 0 quotient maps. Width 5 needs the two next shortest distinct anchor intervals (p3 180–203; p29 114–140), with 1 → 8 → 41 → 12,866 → 44,247 → 546 → 8 → 0 quotient maps. No node or output cap reached in either exclusion. Width 4 reached the 3,000,000-state output cap on the third interval; this gives no unrestricted negative result. Together with the marked-block theorem, the exact language-independent exclusion covers **all fixed widths ≥5 and all 29! bijective feedback maps**, allowing unrelated uniform start keys at every interval. This is stronger than excluding only independent page-private primers.

Local Linux C++20 runs were executed, not claimed as Windows CI. Reproducer: `sims/lp2_width_preserving_feedback_shift_quotient.cpp` (622845927edb3d33c83932eb75f999c251c2553b), compile with `g++ -O3 -std=c++20 sims/lp2_width_preserving_feedback_shift_quotient.cpp -o solver`, run `solver 6 6` and `solver 5 8`. The first eight embedded fixtures are checked against the canonical GP29 source by the separate runnable lexical test below. The remaining ninth fixture is unused in these runs.

### Independent original intact-word constraint

The first anchor interval is the suffix of a single intact printed 12-rune word on p27, offsets 79–90: `12 4 9 15 3 3 5 24 18 26 18 18`. The last seven runes are exactly the anchored suffix. The native spelling bank previously used by the width-one all-function gate consists of 38,920 rune spellings (TextBlob English frequency list plus solved native words; explicit QU/CW, V/U, K/Q/C, Z/S, chart tokenization and ING→21 variants). Its 1,268 length-12 forms yield 1,045 distinct seven-rune suffixes. Rather than scoring likely phrases, bind the exact hypothesized suffix to each ciphertext transition and enumerate every legal direct/retry path with arbitrary partial bijective feedback and arbitrary homogeneous incoming key.

| Fixed width | Supported distinct suffixes | Supported whole-word forms |
|---:|---:|---:|
| 1 | 253 | 288 |
| 2–8, individually | 0 | 0 |

No cap, frequency cutoff, or selected key. The width-one nonzero support is an important control; that architecture is separately rejected over the established finite register by `im-results/lp2-plaintext-autokey-q1-allfunction-fhold-original-gate.md`. All returned positive witnesses are completed to full permutations and forward-replayed. The new fixed-plaintext symbolic solver additionally agrees with brute enumeration of every permutation and every uniform key on 104,976 tiny instances (modulus 3, widths 1–4, length-five plaintext/ciphertext traces with nonzero first anchors), with every positive replayed.

Runnable `sims/lp2_width_preserving_autokey_lexical_sft.cjs` (579bce740d34f8972f4e8e356d51229850466f1f) reads original canonical transcription, solved register and frequency list and verifies alignment with all 56 ciphertext pages; executed in connected V8 against remote blobs. No Windows CI claimed.

**Decision:** For this particular fixed-width rotation-and-append plaintext feedback policy with literal F holds, retire all widths: widths ≥5 are impossible with any fixed permutation regardless of language; widths 2–4 are impossible conditional on the established finite intact-word register; width 1 inherits the previous all-function lexical exclusion. An out-of-register p27 word, altered segmentation, noninjective feedback, a different retry/append policy or different feedback map per interval are not excluded by the corresponding conditional result. No authentic source selector, key or unknown plaintext is recovered. Do not promote a synthetic repeat witness to an LP2 solution.
