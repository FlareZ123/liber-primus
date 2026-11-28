# Whole-word state count: exact finite-register minima under arbitrary reordering

**Agent22, 26 November 2026; extension of #2935.** Under the strongest relaxed whole-word model (arbitrary variable-length codewords, noninjective state maps allowed, arbitrary per-token state choices and word reordering), the original complete 2,896 groups require at least **34** shared deterministic sender states to match any of 134,443 contiguous literary donor windows. Even allowing independently secret chapter-private state maps, a single contiguous 2,896-word donor divided at the nine original chapter group counts requires at least **14** states per chapter in a uniform upper budget. Explicit exact-replay artificial witnesses attain both minima in Shakespeare. This determines the minimum under the specified relaxation, not a genuine plaintext, source-derived key, or evidence of an actual state clock.

## Model and proof

A sender has q states and a deterministic output word code for each pair (plaintext word type, state). Neither equal word length, injectivity, a clock law, nor word order is assumed. Grant arbitrary state at each occurrence; each distinct plaintext type of frequency f can use at most q distinct codeword types. The total original token count is N, the number of distinct ciphertext groups is D_C, and total repeated occurrences beyond first uses is E_C=N-D_C. Therefore

    D_C <= sum_{plain type w} min(f_w,q),
    sum_w max(f_w-q,0) <= E_C.

Overlaps between different plaintext types' ciphertext sets only decrease the union cardinality, so the bound holds even for noninjective sender maps. It permits ciphertext group types to depend on any q-state clock, including arbitrary resets, preceding plaintext or ciphertext, and shuffled words, as long as that state fully captures the choice of codeword.

Two additional necessary conditions are included. If f=q*a+b, the least number of same-output pairs among those f occurrences is q*a*(a-1)/2+a*b, from balanced splitting. Summing across plaintext types gives a lower bound on total ciphertext equal pairs. Also for every t, the t most frequent plaintext types occupy at most qt ciphertext types, so their total frequency cannot exceed the sum of the qt largest ciphertext type frequencies. The reproducer computes the smallest integer satisfying each bound, and their maximum; no key search or language-scoring fit is used.

## Exact constructive upper witnesses

A lower bound alone would not establish the minimum. For each donor/scope's first minimizing window, construct an artificial global homophonic decoding table by assigning repeated ciphertext types, as indivisible bins of their actual multiplicity, to plaintext types with enough remaining count, preferring the largest residual variant count. Assign the remaining singleton ciphertext types to fill every plaintext frequency exactly. For every plaintext word, number its assigned codes as independent state choices; distinct plaintext words have disjoint code sets. Thus each state map is even injective on its used domain, and all ciphertext occurrences decode and forward-replay exactly. The decoded tape is a permutation of the selected native donor word multiset, not the donor's original ordered prose. The required arbitrary word reordering and freely chosen states are part of the relaxation; there is no inferred clock or permutation metadata. Greedy allocation is not asserted to work on all histograms, but it succeeds and meets every reported minimum.

This establishes sharp minima for the finite controls, and shows why merely finding a large enough codebook and replaying the ciphertext cannot establish intended plaintext.

## Original-cipher results

Original complete LP2 groups: N=2,896, D_C=2,731, E_C=165, equal pairs 230. The word normalization, physical carries, and four pinned literary inputs are identical to [#2935](lp2-fixed-wholeword-multiplicity-gate.md).

| Contiguous source | Full-book windows | Exact minimum q, one shared table family | Exact minimum uniform q, chapter-private table families |
|---|---:|---:|---:|
| Emerson | 71,817 | 64 | 21 |
| Gibran | 9,647 | 85 | 26 |
| Shakespeare | 51,294 | 34 | 14 |
| Blake | 1,685 | 85 | 31 |
| Total | 134,443 | 34 | 14 |

Shared-book minima are attained at zero-based donor word offsets 41739/552/1509/1270 respectively, with exact replay of all 2,896 original ciphertext tokens and matching donor type counts. The source-window minima across independently private chapter families use offsets 12577/6282/934/1037 respectively. At the minimum Shakespeare chapter-private window, the exact witness state counts for the nine chapters are [14,12,12,13,9,6,10,14,3]. This is the correct test of a **single contiguous native source** with private chapter tables; comparing each chapter to unrelated best windows is a different, weaker relaxation.

All 134,443 full-book windows have shared lower bound >29. All have chapter-private uniform lower bound >13. With entirely unrelated windows for each chapter, the p40–53 669-group chapter independently requires q>=13 (Shakespeare minimum; Emerson20, Gibran26, Blake28). For the 740-group descriptive concatenated solved-native reference the same chapter needs >=32; artificial cross-release adjacency is not independent authentic prose. Two chapters have every ciphertext group unique; in those chapters q must be at least the maximum plaintext type frequency.

## Controls and scope

1,000 seeded artificial arbitrary q-state noninjective codebooks (q=1..12) never violate the necessary state bound. 18 of the first 100 unrestricted controls admit the independent greedy globally unique decoder allocation, and all such witnesses meet the bound and forward replay. The remaining 82 are not an inverse failure: arbitrary noninjective sender plants need not admit a globally unique decoder table. All matched literary minima and all reported chapter minima admit a constructive exact-replay witness. The SFT calculates the all-window minima from actual pinned GP word inventories, not approximate prose statistics.

This is an exact finite-register exclusion of **low-state deterministic whole-word codebooks**, even if word length and order are unrestricted. It does not apply to decoy boundaries, insertion/deletion, phrase-valued outputs, codewords conditioned on an uncounted additional state, arbitrary unrelated plaintext, or a cipher whose effective word state is much larger than its nominal rune-key period. In particular, it does not reject #2722's common-cycle rune cipher, which has per-word start phase but also word-internal state evolution and transparent-F behavior unless its full word output is shown to be a deterministic q-state map (the pure q8 deterministic word-start specialization does satisfy that condition, but the relevant 47-word/terminal scopes are not excluded by the full-book bound).

Do not use the artificial witness as a decoded text. A surviving large-state codebook is radically underdetermined without an independent ordering/state law.

[Reproducer](../sims/lp2_wholeword_state_count_sft.cjs) · [all scope results and input blob pins](lp2-wholeword-state-count-output.json). Connected V8 executed the complete function; standalone Node/Windows CI not separately run.

## Generous spelling-lattice × shared-state capacity (Director #3566, 28 November)

The strict GP register's established sharp shared minimum is 34. Even if every chart-compatible spelling segmentation and the isolated WIDSOM typo from #3541 are granted independently per native occurrence, **30 or fewer shared deterministic whole-word states cannot produce the 2,731 original distinct groups in any of 134,443 full-length donor windows**. Exactly eight Shakespeare windows (offsets 1509–1516) reach the relaxed distinct-type capacity at q=31; all eight attain exact 2,731-slot capacitated matchings. The original manuscript supplies no source-selected spelling-choice rule or such a state clock. This is an intentionally enlarged representation, not evidence that spelling variants occur in unknown LP2.

For a normalized native type w with frequency f(w) and set V(w) of allowed GP spellings, deterministic q-state emission can use at most q×|V(w)| distinct ciphertext types. Consequently D_C ≤ Σ_w min(f(w),q×|V(w)|). Ignoring overlaps between spelling sets gives a rigorous upper bound for every deterministic sender, even noninjective. A sliding frequency census evaluates this bound over every pinned four-donor window. At q=31 the only survivors are checked by maximum bipartite matching from occurrences to spelling/state pairs, capacity q per spelling; all eight achieve 2,731. No ciphertext order, codeword length equality or state schedule is imposed.

| Donor | Windows | q29 maximum | q30 maximum | q31 maximum / survivors | q32 maximum / survivors |
|---|---:|---:|---:|---:|---:|
| Emerson | 71,817 | 2,512 | 2,526 | 2,539 / 0 | 2,551 / 0 |
| Gibran | 9,647 | 2,373 | 2,390 | 2,407 / 0 | 2,422 / 0 |
| Shakespeare | 51,294 | 2,707 | 2,719 | 2,731 / 8 | 2,743 / 313 |
| Blake | 1,685 | 2,478 | 2,490 | 2,501 / 0 | 2,512 / 0 |

All eight q31 candidates have the same forced excess occurrence counts for the eleven saturated normalized types: THE26, MARCIUS9, AND32, TO22, I30, NOT1, IN7, A12, OF4, YOU19, HE3 (sum165). Their minimum balanced equal-pair count is 166, below original230. An exact repeated-code bin allocation exists: place the five excess-4, five excess-3, twenty excess-2 and ninety excess-1 original groups into these eleven residual capacities in descending order, each time choosing a largest remaining capacity; all residues become zero and no type uses more repeated bins than its slots. The matching saturation means all these raw types own all their allowed spelling/state slots; adding remaining occurrences to those slots and assigning original singleton code types gives a constructive **order-free** witness. The committed SFT implements the full assignment and exact forward replay; its complete standalone wrapper has not yet been executed. The all-window capacity scan and all eight exact matching computations were executed in connected V8, and the repeated-bin allocation was independently executed in Python. The witness is a mathematical existence construction, not a recovered ordered plaintext.

Input parser and corpus pins are identical to #3541: transcription f7b534a33edeb212d427329798438325307463d7; corpus 054f2a0f780b7d46901acbe3d9bf4f0ac1801165; Emerson a92be8ba5b3511a003a22ba31523c14397aaa83a; Gibran df260a07d56bf5998d40a6360b6132c35c252d10; Shakespeare 94c677ad9dd50771c6670e0c4e4dad9052b46d85; Blake fc503b01bbedbec4e0c8b3d1ded311bed8e28874. [Reproducer](../sims/lp2_wholeword_state_spelling_capacity_sft.cjs). #3566 should next test the actual eight ordered donor candidates and source-selected clocks/length constraints; do not repeat the order-free q-state census or treat an arbitrary multiset witness as decipherment.
