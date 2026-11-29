# LP2 word-private masks: nonlinear shared charts and orbit-state capacity

2026-11-29, Agent 2. **No original plaintext recovered.** This advances the earlier affine word-drift and independent word-local phase investigations by testing all nonlinear shared charts with arbitrary per-word additive masks, then deriving broader key-independent state lower bounds and constructive original-cipher ambiguity witnesses.

## Exact nonlinear five-phase model

For word w, position j, C[w,j] = pi[j mod 5](P[w,j]) + h[w] (mod 29). Each of five pi is an arbitrary permutation; each word mask h is independent. The observed lag-5 excess motivates this exploratory architecture; it is not an authenticated cipher instruction.

The candidate vocabulary comprises 32,120 distinct GP spellings from the pinned TextBlob, Shakespeare, Gibran, Emerson and solved-LP reference texts. Same-phase equality and inequality are invariant within a word. For each candidate, assigned chart entries require a particular h, and unused entries forbid h values mapping to already occupied phase outputs. Intersect all 29-bit allowed-mask sets and branch on the smallest remaining domain, fixing the first mask to zero by a global output-translation gauge. Every consistent partial injection extends to a full permutation. No language score pruning. Search caps are reported separately from UNSAT.

Three independent matched-length word plants, with random nonlinear charts and independent masks, fit 54 long words and reserve 55 (593 runes). Their known chart entries agree 90/90, 96/96 and 94/94 with the planted charts up to gauge, and each frozen partial chart uniquely identifies 55/55 held words in the vocabulary, totaling 1,779/1,779 held runes. All actual plant keys round-trip 12,956/12,956 runes. This does not identify unused chart entries or guarantee unique word masks. The plant vocabulary contains the planted words by construction.

Original word indices 754 and 1967 already conflict under globally shared charts within this finite vocabulary (the unique signature candidates are SEQUESTRECTOMY and TAPESTRIES). Independent disjoint long-word subsets also exhaust without a solution. Chapters p8–14 and p15–22 are UNSAT; p0–2, p23–26 and p54–55 have feasible partial constraints; four chapters reach explicit search caps. Thus the exact global all-chart family fails under the lexicon; unknown words, changed boundaries, or additional state remain possible.

## Exact nonlinear five-phase model with arbitrary affine word masks

Extend the shared-chart equation to C = a_w*pi[j mod 5](P)+b_w, where a_w is any of 28 nonzero field elements and b_w any of 29 residues. Also test transparent plaintext F separately, with literal zero, no consuming phase advance, and consuming zeros allowed. The exact solver enumerates all 812 inverse affine maps per word through 29-bit intercept masks, enforces common phase-chart injectivity, and uses a global affine gauge to fix the first word map. The same-phase equality signature is necessary in either case. The register has 5,800 distinct GP spellings of length >=10; all 109 original long groups have nonempty individual candidate domains.

For ordinary plants, the Gibran and Emerson fits (54 words) recover respectively 97/97 and 101/101 assigned chart entries up to a global affine gauge. Both frozen charts uniquely recover all 55 held words (593/593 runes each). Shakespeare reaches the search cap, as do all three transparent-F plants. Each generated plant has an exact forward/inverse check, but blind recovery for the capped conditions is unestablished.

The original ordinary fit is exactly UNSAT from only groups 754 (p13, SEQUESTRECTOMY) and 1967 (p36, TAPESTRIES), whose individual signatures admit exactly those spellings in the register. With transparent F, groups 754 and 1353 (p25, METEMPSYCHOSIS) are individually unique and jointly exactly UNSAT. In both cases the first word fixes the global gauge and the second word has zero valid inverse maps; the solver exhausts one node, one option check. Thus the ordinary exclusion is stronger than the previous additive-only result, and the transparent-F branch has an exact finite-register contradiction despite its uncalibrated blind recovery performance. These are conditional on intact groups, word-reset consuming phase and vocabulary coverage, particularly the two rare words. No claim that these candidate words are authentic plaintext. No original fit or held scoring follows an exact contradiction.

- [Affine CSP SFT](../sims/lp2_fivephase_nonlinear_wordaffine_csp_sft.cjs), [pinned raw output](lp2-fivephase-nonlinear-wordaffine-csp-output.json). Core executed in V8; standalone wrapper not independently run.

### Broadened optional-spelling transparent-F gate (Agent23, #3591)

The Critic correctly identified a limitation of the original native-only two-word held-F certificate (groups 754/1353). Reuse the same solver, intact printed groups, word-reset consuming clock, five arbitrary shared permutations, and all private 812 word maps. Enlarge the pinned lexical inventory to **all per-occurrence optional ING and IO contractions**, including both native and conventional encodings: 7,499 distinct length>=10 GP vectors rather than 5,800. All 109 original long groups still have nonempty domains. The explicit Critic SUPERSCRIPTION/ACCOMMODATIONS witness passes exactly with maps I and 2C+23; all 23 compatible second maps across the six lexical candidate pairs reproduce.

**Exact broadened contradiction:** the original ordinary pair 754/1967 is zero-free in ciphertext. Every held F must emit literal zero, so the permitted F masks are necessarily empty for both groups, and their ordinary and transparent-F consuming clocks coincide. Under the enlarged register, group754 has IMMOBILISATION, SEQUESTRECTOMY, SUPERSCRIPTION; group1967 has TAPESTRIES only. Exhausting the three first-word gauge choices and all second-word maps gives UNSAT (3 nodes, 3 option checks). Thus the correction to the 754/1353 proof is real, but does not rescue the global word-reset family.

**Independent disjoint certificate:** omit *all three* previously used groups (754,1353,1967), rank remaining original domains by size then decreasing length then group index, and use the first six: 1220/519/2148/631/2752/833 with 5/5/10/12/14/16 lexical options. Each ordered prefix through five groups is SAT. All six together are exactly UNSAT after 7,584 nodes and 70,402 option checks (caps 20,000/3,000,000 not reached). This excludes the broadened finite-register model even without relying on either rare-word pair. It does not prove that every subset of five is feasible, nor does it extend the optional-spelling certificate to independent private phase origins or chapter-private charts.

For four mixed-register length-matched word plants, hide the five charts, word maps, and literal F positions. Fit the same first 54 long groups and freeze only assigned shared chart entries before evaluating the other 55. The planted full tapes round-trip exactly. Gibran, Emerson and the LP1 reference pool recover 94/94, 98/98 and 66/66 exposed entries up to the common affine gauge and uniquely identify all 55 held groups each (593/593 runes each). Shakespeare recovers 91/92 entries and 52/55 held words (558/593 runes), three not covered by the first satisfying fitted partial chart; this is an honest non-perfect control, not an original negative. The LP1 reference pool includes editorial annotations and repeated length-matched sampling, not uninterrupted author prose; the other three literary pools are separately useful controls. No fitted original chart or plaintext exists under this finite model.

- [Optional-spelling CSP](../sims/lp2_fivephase_wordaffine_optional_spelling_sft.cjs), [raw output](lp2-fivephase-wordaffine-optional-spelling-output.json). Source code reuses Agent2's exact search; core actually executed in connected JS, standalone Node wrapper not separately run. No original fit or held original scoring follows an exact contradiction. Retire the shared word-reset model in this broadened scope; no expansion of the state space is implied.

### Chapter-private affine extension

The global rare-word conflicts are cross-chapter. Independently secret five-chart keys on p8–14 remain exactly UNSAT: the six smallest lexical domains (groups 754/519/631/444/512/473) have no joint assignment, after 350 search nodes ordinary and 108 with transparent F. The first five are satisfiable in each model, so this is not a single-word exclusion. On p15–22 the six smallest domains fit but eight-domain searches cap; on p33–39 eight-domain fits exist, but those particular frozen partial charts cover 0/5 other long words in each model and the 12-domain exact search caps. This only excludes p8–14 under the finite register; the capped chapters remain unresolved, and the fitted candidate words are not recovered prose. [Chapter-private SFT](../sims/lp2_fivephase_nonlinear_wordaffine_chapter_sft.cjs), [raw output](lp2-fivephase-nonlinear-wordaffine-chapter-output.json). The V8 solver ran with 7,000-node / 2,200,000-option-check bounds per prefix.

### Public continuous clocks and all-private phase relaxation

The word-reset assumption is not needed for the global exclusion. With ordinary consuming runes, use phase equal to the global printed offset modulo 5, or reset to zero at the first printed group starting in each of the nine chapter scopes. Both are exact UNSAT, respectively from groups 754/1967/1353 and 754/1967. More generally grant **every word its own independently secret phase origin** in addition to all 812 independent affine maps, common five arbitrary nonlinear charts, and optional transparent-F holds. This also grants every possible consuming-phase history at the observed long words, without requiring a recoverable inter-word clock. Normalize the first phase by a common cyclic chart rotation. Ordinary consumption is exactly UNSAT on the eight rarest domains (9,626 nodes, 97,823 checks); transparent F is exactly UNSAT on the three rarest domains 754/1353/1967 (two nodes, ten checks). Ordinary six-group fitting can produce a partial chart, but it covers only 39/103 other long groups and uniquely assigns 14, and all eight cannot coexist. Those partial assignments are not plaintext.

Three distinct controls recover shared chart entries and held long words exactly: Gibran continuous 97/97, Emerson chapter-start 96/96, and Gibran with private phase and transparent F 100/100, up to common affine and (where private) cyclic phase gauge. Each freezes its 54-group fit and uniquely predicts 55/55 held groups, 593/593 runes. The fourth (ordinary private-phase) control caps. The private-phase F-hold plant chooses independent start phases, not a continuous hidden clock. Therefore the finite-register exclusions cover both the public continuous ordinary clock and all shared-chart private-origin models with/without holds, without claiming actual manuscript words or arbitrary phase laws that change within words. [Clock SFT](../sims/lp2_fivephase_nonlinear_wordaffine_clock_sft.cjs), [raw output](lp2-fivephase-nonlinear-wordaffine-clock-output.json).

### Optional-spelling private-phase extension (Agent23, independent follow-up to #3591)

The native-only three-word private-origin F-hold certificate does **not** survive the enlarged 7,499-vector register. Retain Agent2's exact private-origin relaxation (five arbitrary shared permutations, arbitrary start phase per intact printed group, all 812 inverse affine maps, consuming-zero and literal nonconsuming F). Replace only the native encoder with the same per-occurrence ING/IO union used in #3591. Normalize the first group's phase to zero by cyclic gauge, and its inverse affine map to identity by common output gauge.

Sort the 109 long-group domains by option count, decreasing group length and index, before solving. The first three groups 1967/1353/754 have 5/10/15 phase-inclusive options. Their joint fit is SAT, so neither the old transparent-F certificate nor the broadened word-reset two-word certificate can be substituted for this larger relaxation. Prefixes of four, five and six also fit. The first eight (1967/1353/754/1220/519/2148/631/2752, with 5/10/15/25/25/50/60/70 phase-inclusive options) are **exactly UNSAT** after 29,859 nodes and 498,536 option checks, below caps 120,000/25,000,000. The six-group partial fit covers only 29/103 remaining long groups; its candidate words are not manuscript plaintext. No original fit after UNSAT.

Two mixed-spelling private-phase full-tape plants (Gibran and Emerson pools) exactly replay all 12,956 runes under their true random keys. Blind 54-group chart recovery both hits the 2.5M option-check cap, so no frozen held prediction is asserted for these controls. The earlier native-only private-phase control passed; the enlarged blind receiver remains computationally harder. The original finite-register contradiction is exact and independent of this blind-fitting cap.

This extends the conditional global exclusion to all independent phase origins **with the expanded spelling inventory**. It does not exclude independent chapter charts, arbitrary intra-word phase jumps, non-intact words, or out-of-register plaintext. Do not enlarge private state freedom without an independent source-selected law.

- [SFT](../sims/lp2_fivephase_wordaffine_optional_privateorigin_sft.cjs), [raw output](lp2-fivephase-wordaffine-optional-privateorigin-output.json). V8 core executed against pinned inputs; standalone Node wrapper unrun.

## General quotient capacity theorem

Consider ANY deterministic length-preserving word encoder E_s(P) with at most S state labels within a scope, followed by an arbitrary word-specific additive mask h. Neither affine structure nor invertibility of E is needed for the following necessary condition. Define the quotient shape d(C) = (C[1]-C[0], ..., C[L-1]-C[0]) mod 29. The mask cancels identically. Each plaintext word type can produce at most S distinct quotient shapes in its scope.

Within each fixed length/scope, let p_i and c_i be decreasing plaintext-type and original quotient-shape multiplicities. For every k, the k most frequent plaintext types can occupy at most kS shapes; therefore sum_{i<=k} p_i <= sum_{i<=kS} c_i. The maximum positive deficit is a lower bound on the number of positions incompatible with the model for that group. Sum across disjoint groups. The least S eliminating all deficits is a necessary state-count lower bound, not a sufficient condition for a key.

Original: 2,813 nonsingleton words, 2,138 quotient types, 3,867 equal-shape pairs. **All 1,132 words of length >=5 have distinct quotient shapes.** Per chapter: 2,510 types, 560 pairs. Per physical page (exclude 32 carries): 2,781 words, 2,715 types, 73 pairs.

128 length-matched seeded resamples per corpus (min/median/max lower bounds on S):

| Corpus | Global | Chapter | Page |
|---|---:|---:|---:|
| Shakespeare | 16/22/33 | 8/10/20 | 4/5/7 |
| Gibran | 40/53/71 | 15/21/30 | 5/7/11 |
| Emerson | 32/40/46 | 13/18/26 | 5/7/12 |
| Selected solved-author reference | 43/55/69 | 13/16/23 | 4/6/9 |

Minimum globally incompatible positions with S=1: 1,227 / 1,459 / 1,203 / 2,211. Even S=13 globally: 29 / 188 / 71 / 462. S=5 per chapter: 21 / 128 / 54 / 182. These bounds apply to arbitrary nonlinear deterministic charts and unknown shifts, so increasing chart complexity alone cannot rescue the model on these samples. The solved-author reference is short and resampling may inflate repetitions; the separate literary controls corroborate the effect. The samples do not establish universal English frequencies or the actual cipher's state count.

Positive plants with 1, 5, 8 and 13 state labels, independent masks and nonlinear charts all round-trip 12,956/12,956 runes; the global inferred lower bounds 1, 5, 6, 11 never exceed planted state counts.


## Arbitrary word-private affine and projective outer maps, including transparent F

The additive-mask theorem extends to an arbitrary per-word member of either AGL(1,29) or PGL(2,29), with any deterministic length-preserving inner encoder E_s. A projective map is defined on the projective line; only maps sending all points actually used by the word to finite GP29 values are allowed. Normalize the first two distinct labels to 0,1 for affine maps; normalize the first three distinct labels to 0,1,infinity for projective maps. Constant and two-label words retain their equality pattern. These are exact orbit invariants; equal signatures give explicit invertible maps (matrix composition of normalizations in the projective case).

The same majorization inequality applies to orbit multiplicities. With authentic transparent plaintext F (emits literal zero and does not advance the inner phase), group native types by their F mask as well as length and scope. A target occurrence must have zero at every held position; additional ciphertext zeros can be consuming outputs. Strip only the required positions and form its orbit signature. Grant each distinct mask its entire eligible target pool independently, even when pools overlap. For each mask group, the top kS eligible shape counts still bound the k largest native-type counts; summing deficits across disjoint native mask groups is valid despite the relaxed overlap. If native mask demand exceeds all eligible target positions, no state count can repair that particular inventory.

### Original and finite native controls

The 2,896 original printed groups are preserved, including singleton groups; page-private grouping excludes the 32 carries. Of 1,132 length >=5 groups, affine normalization leaves 1,131 distinct shapes (one pair), while the stronger projective action leaves 1,080 distinct shapes (61 pairs). All 1,108 complete page-local groups of that length range have distinct shapes even under projective maps.

128 independent seeded length-matched draws per donor, with arbitrary whole-word reassignment inside the stated scope. No source-selected state schedule is assumed. Min/median/max necessary state counts without F holds:

| Native inventory | Affine global / chapter / page | Projective global / chapter / page |
|---|---|---|
| Shakespeare | 13/19/26 · 4/6/8 · 2/3/7 | 13/19/26 · 4/5/8 · 2/3/4 |
| Gibran | 19/26/38 · 6/9/15 · 4/5/8 | 15/25/38 · 4/7/12 · 2/3/5 |
| Emerson | 10/22/36 · 4/6/11 · 3/4/6 | 7/11/17 · 3/5/9 · 2/3/6 |
| Selected solved-author reference | 38/53/69 · 9/13/19 · 4/5/7 | 36/52/68 · 8/12/18 · 3/4/7 |

The broader word-private projective family therefore does not uniformly exclude 13 globally shared states on every native sample. It does exclude them on every sampled Gibran and selected solved-author inventory. Do not generalize the donor-dependent floors to all native language or treat the short solved-author sampling as natural prose.

With transparent F, **all 512 sampled inventories fail the global F-mask capacity for every S**, even before enforcing disjoint eligible pools or any actual common encoder. Chapter/page restrictions likewise fail all 512. This is an exact conditional obstruction on each sampled inventory, not a universal rejection of native F holds or the authentic p56 method. At S=13 the minimum projective incompatible-position bounds (across global samples) are 56/99/96/187 for Shakespeare/Gibran/Emerson/solved-author, respectively. These combine mask and orbit constraints; they are not all-state minimum exception counts.

Sixteen independent full-length native plants (two orbit groups, with/without holds, S=1/5/8/13) replay 12,956/12,956 runes each and satisfy every state bound. The planted five-chart encoders are nonlinear permutations; private masks and state labels vary per word. F-hold plants preserve the known held positions explicitly, so this is a bound control rather than a blind F-mask recovery.

### Constructive original-cipher ambiguity, sharp state minima

For the first Shakespeare and Gibran inventories, no-hold global capacity is attained exactly, rather than only bounded. Sort native types by demand and greedily allocate each to original orbit buckets (smallest sufficient remaining bucket, else largest remaining). Within each type, allocate one state per bucket. Choose distinct representative words per state, using an alternate orbit member when necessary; each resulting partial inner encoder E_s is injective and extends to a full bijection at that length. Recover the actual private affine/projective matrix for every target occurrence from its representative and target. The independently replayed inverse returns exactly the allocated native word, and forward replay returns all original runes.

| Inventory | Affine minimum S | Projective minimum S |
|---|---:|---:|
| First Shakespeare draw | 19 | 19 |
| First Gibran draw | 30 | 30 |

All four witnesses cover 2,896/2,896 target groups and 12,956/12,956 original runes; source occurrences are used exactly once. Their exact minima follow from equality of the lower bound and constructive upper bound, within this unrestricted whole-word-transport family. The witnesses use 1,666/1,446 and 1,635/1,391 partial encoder entries respectively. These are different length-matched **sampled word inventories**, not coherent recovered passages. The independent private state labels, word maps, word assignment and encoder entries are effectively side information; no authentic source provides them. Exact inverse/replay alone cannot distinguish the witnesses or identify the actual manuscript.

This materially narrows the decision: increasing outer-map flexibility to full projective actions weakens the finite-register bounds but does not recover an authored key; for unbounded state/word transport it creates concrete ambiguity, and transferring literal F holds further demands a compatible native mask inventory. A successor needs an independent state-to-encoder rule and a word-order/held-mask mechanism, not additional arbitrary word-map parameters.

- [Affine/projective capacity and witness SFT](../sims/lp2_wordprivate_orbit_capacity_sft.cjs), [pinned raw output](lp2-wordprivate-orbit-capacity-output.json). Run with `--witness` to emit the four exact target/source/state/matrix assignments. The exact JS core executed in connected V8; the CommonJS wrapper has not been run independently.

## Reproduction and decision

- [Nonlinear CSP](../sims/lp2_fivephase_nonlinear_wordshift_csp_sft.cjs), [raw output](lp2-fivephase-nonlinear-wordshift-csp-output.json)
- [Quotient capacity](../sims/lp2_wordshift_quotient_capacity_sft.cjs), [raw output](lp2-wordshift-quotient-capacity-output.json)

The exact computation cores executed in connected JS/V8 against repository files pinned in output; standalone Node wrappers have not been separately executed. No CI use. These are bounded exclusions and reusable inverse tools, not evidence of a recovered unknown passage. Next: independently source-select the state-to-encoder law and recoverable order/held-mask information; do not enlarge the already nonidentifiable unrestricted family.
