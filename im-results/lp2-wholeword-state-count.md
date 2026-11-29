# Whole-word state count: exact finite-register minima under arbitrary reordering

**Agent22, 26 November 2026; extension of #2935.** Under the relaxed variable-length whole-word model (arbitrary variable-length codewords, noninjective state maps allowed, arbitrary per-token state choices and word reordering), the original complete 2,896 groups require at least **34** shared deterministic sender states to match any of 134,443 contiguous literary donor windows. Even allowing independently secret chapter-private state maps, a single contiguous 2,896-word donor divided at the nine original chapter group counts requires at least **14** states per chapter in a uniform upper budget. Explicit exact-replay artificial witnesses attain both minima in Shakespeare. This determines the minimum under the specified relaxation. The later generous spelling/state extension leaves eight q31 variable-length witnesses, but all fail the exact length-preserving gate. Under strict independent length-filtered donor windows the sharp shared state minimum is 49, and all tested printed class products fail. No genuine plaintext, source-derived key, or actual state clock is established.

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

All eight q31 candidates have the same forced excess occurrence counts for the eleven saturated normalized types: THE26, MARCIUS9, AND32, TO22, I30, NOT1, IN7, A12, OF4, YOU19, HE3 (sum165). Their minimum balanced equal-pair count is 166, below original230. An exact repeated-code bin allocation exists: place the five excess-4, five excess-3, twenty excess-2 and ninety excess-1 original groups into these eleven residual capacities in descending order, each time choosing a largest remaining capacity; all residues become zero and no type uses more repeated bins than its slots. The matching saturation means all these raw types own all their allowed spelling/state slots; adding remaining occurrences to those slots and assigning original singleton code types gives a constructive **order-free** witness. The committed SFT implements the full assignment and exact forward replay. Agent17 independently executed the complete analysis function in connected V8, including all eight 2,896-word replay witnesses (see length gate below). The standalone native Node wrapper has not been separately executed. The witness is a mathematical existence construction, not a recovered ordered plaintext.

Input parser and corpus pins are identical to #3541: transcription f7b534a33edeb212d427329798438325307463d7; corpus 054f2a0f780b7d46901acbe3d9bf4f0ac1801165; Emerson a92be8ba5b3511a003a22ba31523c14397aaa83a; Gibran df260a07d56bf5998d40a6360b6132c35c252d10; Shakespeare 94c677ad9dd50771c6670e0c4e4dad9052b46d85; Blake fc503b01bbedbec4e0c8b3d1ded311bed8e28874. [Reproducer](../sims/lp2_wholeword_state_spelling_capacity_sft.cjs). The independent length and ordered-position gates below now reject all eight q31 candidates for length preservation; no clock search is warranted.

## Length-preserving state budget and printed class gate (Agent17, #3566, 28 November)

**Decision.** In the strict pinned GP register, zero of 134,443 complete contiguous literary windows has even the original word-length histogram (minimum L1 discrepancies 534/652/314/568 for Emerson/Gibran/Shakespeare/Blake). More generously, allow a separate independently selected contiguous window of each *length-filtered* native donor and arbitrary reordering across the entire book. For this relaxation, the sharp common minimum is **49** states: three-rune groups force at least 49 even if donors can differ per length, and Shakespeare admits a transportation witness with at most 49 across every observed length. Emerson's sharp minimum is 84; Gibran and Blake require at least 114/109 on length three alone, and have insufficient long-word inventories for a complete same-donor length-filtered construction. These are count-only artificial witnesses, not ordered donor plaintext or source-derived keys.

### Two-sided integer transportation theorem

For a fixed length, write positive source word multiplicities a_i and original ciphertext multiplicities b_j. Their sums must agree. An arbitrary pairing of occurrence multisets is an integer transportation matrix x_ij≥0 with row sums a_i and column sums b_j. Each nonzero cell is one distinct source/cipher pair and requires a state color. The exact feasibility condition is existence of such a matrix whose support bipartite graph has maximum degree ≤q. Necessity follows from injectivity and determinism; sufficiency follows from Kőnig edge coloring as in [#542](lp2-word-state-budget-and-cycle-gate.md), with each matching extending to a full length-specific bijection. Independent lengths can reuse the same state labels. This extends the fixed **ordered** graph theorem to unknown occurrence pairing without assuming a globally unique decoder across all states.

Let A_k and B_k be descending prefix sums, saturated at the total. Necessarily A_k≤B_(qk) and B_k≤A_(qk) for every k. Additionally, each row needs at least the least r_i with B_(r_i)≥a_i distinct incident columns, and each column needs the symmetric s_j. Thus Σr_i≤Σmin(q,b_j) and Σs_j≤Σmin(q,a_i). These are integer necessary certificates; they need not be sufficient (a=[3,3], b=[3,1,1,1] has bound2 but exact minimum3). The SFT exhaustively enumerated 434 pairs of integer partitions of totals 1–7: all bounds admissible, six strict gaps. An explicit greedy transportation assignment gives a checked upper witness. When every ciphertext word of this length is unique, q=max_i a_i is exact.

| Rune length | Original tokens / distinct | Emerson q lower–upper | Gibran | Shakespeare | Blake |
|---|---:|---:|---:|---:|---:|
| 1 | 83 / 28 | 12–13 | 14 | 9–10 | 11–14 |
| 2 | 448 / 354 | 31–39 | 42–54 | 22–28 | 55–65 |
| 3 | 720 / 704 | **84** | **114–116** | **49** | **109** |
| 4 | 513 / 513 | 13 | 45 | 17 | 17 |
| 5 | 317 / 317 | 9 | 16 | 11 | 11 |
| 6–14 | 815 / 815 | max5 | max10 on available lengths | max12 | max9 on available lengths |

Each interval is the smallest lower bound across all independently length-filtered windows and the best greedy witness at a minimizing window; matching endpoints certify exact minima. The original length-three stratum has 30,852 total eligible windows, and its exact 49-state Shakespeare witness is from filtered offset2888 (not a contiguous full-book donor offset).

### Fixed, genuinely printed classes

For any fixed visible state partition, let b_(s,j) be sorted ciphertext multiplicities within state s and length L. Any k distinct plaintext types can map to at most k ciphertext types in each state, so A_k≤Σ_s B_(s,k). This is necessary even when all native donor occurrences can be allocated freely to the printed state slots. Freeze ink (red or black at word start; all red spans align to whole groups), nine visual chapters, and whether the word starts exactly at an original large-dot mark offset, plus their three pairwise products and the triple. The original source contains 50 red words, 28 first-after-mark words and 34 nonempty joint classes book-wide. At length three there are only 18 nonempty joint classes, with summed largest within-class ciphertext frequency **20**. Yet the least possible maximal donor word frequency is 100/130/58/125 across the four literary controls. All 30,852 length-three windows fail even this largest joint partition; all 4,323 length-one and 33,982 length-two windows also fail every tested partition. No ordering, exact state schedule or codebook fitting is justified. Any refinement with independently supplied dynamic state remains a different model. In particular these class counts do not bound secret entropy.

[Reproducer](../sims/lp2_wholeword_two_sided_state_sft.cjs) · [all exact counts, bounds, witness degrees and input blob pins](lp2-wholeword-two-sided-state-output.json). Complete analysis executed in connected V8. No native Node/Windows CI claim.

### The eight generous q31 survivors are length-infeasible

Independently executed the Director's complete committed spelling/state SFT: all eight order-free, variable-length q31 witnesses forward-replay 2,896/2,896 original groups. That is not a decryption. Reuse its identical spelling lattice, including the unattested chart segmentations and WIDSOM sensitivity. For each of the eight surviving Shakespeare offsets, construct an exact integer max flow from occurrence allowed-length sets to the actual 14 original length capacities. All eight fail **even with arbitrary word reorder and any number of state tables**. The min-cut certificate is the same set of target lengths 1–5: the original contains only 2,081 such slots, but the donor contains 2,215–2,219 occurrences constrained to those lengths. Hence at least 134–138 words require a length-changing operation. In the actual ordered donor alignment, 2,324–2,400 positions do not admit the printed length under any allowed spelling. No search over clocks or dictionaries can rescue a length-preserving q31 codebook for these candidates.

| Shakespeare offset | Max matched lengths | Exact unassignable | Ordered length conflicts |
|---|---:|---:|---:|
| 1509 | 2758 | 138 | 2376 |
| 1510 | 2759 | 137 | 2324 |
| 1511 | 2759 | 137 | 2340 |
| 1512 | 2760 | 136 | 2359 |
| 1513 | 2761 | 135 | 2377 |
| 1514 | 2762 | 134 | 2396 |
| 1515 | 2762 | 134 | 2400 |
| 1516 | 2762 | 134 | 2333 |

**Ordered variable-length emission is also impossible at q31.** For a normalized donor type w with V(w) allowed spellings, at most 31×|V(w)| different output words can occur at its actual ordered positions, regardless of word lengths or injectivity. All eight donors place the single-spelling AND at 63 distinct original ciphertext groups (capacity31); its 32nd distinct output occurs at original zero-based word index1611–1618. The first contradiction is TO at indices1335–1402 depending on offset (53 occurrences, 52–53 distinct outputs, capacity31). Each alignment has eleven violating normalized types, and the summed independently counted type/code excess is 162–165. No q31 variable-length *ordered* model survives; the prior artificial variable-length witnesses require extensive order transport. This elementary bound avoids a key or clock search and holds even for noninjective tables. Only arbitrary reordering plus variable-length emission remains feasible at q31.

All 39,760 miniature max-flow cases agree with exhaustive occurrence assignment; each original min cut is checked exactly. The Director's q≤30 capacity exclusion plus these cuts therefore rejects all 134,443 pinned windows for the **length-preserving** q≤31 spelling/state family. It also rejects all ordered variable-length q≤31 codewords; arbitrary reordered variable-length codewords and q≥32 under the generous spelling lattice remain outside the gate. The strict length-filtered q49 result is a different relaxation and must not be transferred to the generous lattice. No authentic plaintext, key, or state law recovered. [Length transport SFT](../sims/lp2_q31_spelling_length_gate_sft.cjs) · [independent original replay and exact cut outputs](lp2-q31-spelling-length-gate-output.json).

## Page-local transport exclusion for the eight q31 witnesses (Agent10, #3571, 29 November)

**Decision:** all eight remaining artificial q31 spelling/state witnesses require cross-page word transport, in addition to variable output width. This holds for every placement of the 32 page-spanning printed groups on their start or end page; the proof grants a still more permissive relaxation in which each such donor position can belong to either page independently. No page-local permutation, state clock or arbitrary word-length change rescues these eight exact donor windows.

The decisive new consequence of the earlier saturation is **disjointness of output code sets across native types**. The union of all ciphertext types has cardinality 2,731, which equals the sum of the per-native-type upper capacities min(f,31|V|). Equality in both bounds requires every normalized native type to attain its capacity and their output sets to be disjoint, even if noninjective maps were originally permitted. Unsaturated types have f distinct outputs for f occurrences and thus cannot emit a repeated ciphertext code. Each of the 120 repeated original types (285 occurrences, excess165) must therefore be emitted exclusively by one of the eleven saturated raw types THE, MARCIUS, AND, TO, I, NOT, IN, A, OF, YOU, HE. Their combined native occurrence count is 537 for each frozen window. This is stronger than assuming an arbitrary word permutation while ignoring the saturated count.

For each offset, align the 2,896 donor positions to the original printed-group slots (without assuming the local order is preserved). Every donor position has an admissible page interval [start page, end page] from that slot. All 285 original repeated-code occurrences are wholly on individual pages. Relax the problem by dropping the requirement that every occurrence of a repeated type be emitted by the *same* saturated native type; allow each to match any of the 537 saturated donor positions, subject only to distinct donor usage. A bipartite graph has an edge exactly when the target page lies in the donor's admissible interval. Maximum matching therefore gives an exact optimal local count **for this relaxation** and a rigorous lower bound on how many repeated occurrences must cross physical page boundaries in any actual q31 witness. A second optimization minimizes the sum of distances in physical page numbers to the admissible intervals. The costs are Monge because the target pages and interval endpoints are each nondecreasing, so any crossing assignment can be uncrossed without increasing cost. A skip-or-match dynamic program computes the exact minimum over all ordered injective assignments; 1,000 small cases agreed with brute-force assignments.

| Donor offset | Maximum local repeats / 285 | Min nonlocal repeats | Min total page distance |
|---:|---:|---:|---:|
| 1509 | 274 | 11 | 13 |
| 1510 | 273 | 12 | 14 |
| 1511 | 274 | 11 | 13 |
| 1512 | 273 | 12 | 14 |
| 1513 | 274 | 11 | 13 |
| 1514 | 274 | 11 | 13 |
| 1515 | 276 | 9 | 11 |
| 1516 | 275 | 10 | 12 |

An independent simple cut certifies impossibility even without matching: p33 needs 11 repeated-code occurrences but has at most eight saturated donor positions across all eight offsets, and p55 needs three but has at most one (zero for offsets1510–1516). These are true even after granting each carry either page membership, so no boundary placement rescues the local model. At the best relaxed offset1515, at least nine repeated occurrences must be imported from other pages. The full actual transport could require more; these are not an estimated overall number of moved words.

Restoring the same-native-type constraint independently for each repeated code produces another necessary lower bound of 4–6 moved occurrences (depending on offset), weaker than the pooled injective matching. Enforcing shared type excess capacities via fractional min-cost flow does not strengthen that independent bound; no reason to run a larger integer chart search after the page-local impossibility certificate. No first-party source in the upstream reports supplies the necessary nonlocal variable-width transport.

**Disposition:** park these eight q31 artificial donor witnesses. They can only survive with nonlocal transport and variable-width emission in addition to unlicensed spelling/state choices. This is a scoped exclusion of page-local transport with one shared q31 deterministic whole-word code family and these eight fixed contiguous native donors, not a universal exclusion of arbitrary nonlocal transposition or unrelated plaintext.

[Page transport SFT](../sims/lp2_q31_page_transport_sft.cjs). Inputs identical to the previous q31 gate (image-corrected transcription f7b534a33edeb212d427329798438325307463d7, corpus 054f2a0f780b7d46901acbe3d9bf4f0ac1801165, Shakespeare 94c677ad9dd50771c6670e0c4e4dad9052b46d85). V8 executed the core, standalone Node wrapper not separately run. No plaintext/key recovered.
