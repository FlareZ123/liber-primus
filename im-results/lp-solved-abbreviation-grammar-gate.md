# Solved manuscript word alignment: additional abbreviation grammar gate (#2925)

## Decision

All nine solved source sections, including the complete original LP1 and LP2 p56/p57, supply 739 aligned rune groups and 2,977 plaintext runes. The already established source-native GP spelling rule accounts for **738/739 words exactly**, with the sole exception the independently verified six-rune WIDSOM transposition. Every word has the exact length predicted by the established spelling rule. No additional recurring abbreviation, word-level code or morpheme substitution is identified. This closes the attestation gate of #2925, before any unknown ciphertext fitting. It does not prove that unknown LP2 cannot introduce a new representation.

## Source-grounded method

Reconstruct word boundaries from the canonical master transcription, treating slash/page breaks as layout, not word separators. Align the Latin reference by section, removing editorial bracketed annotations, normalizing apostrophes without splitting contractions, excluding duplicated continuation text, retaining the source-spelled BELEIVE, and including the printed grid labels and KNOW THIS heading. Numeric cells and the p56 hexadecimal string are not rune words.

For encrypted sections, use actual established source ciphers rather than treating original ciphertext as plaintext:
- WARNING: reverse GP29 (184 runes).
- WELCOME: DIUINITY, plaintext F bypass; exact published native donor re-encrypts all 515 runes.
- First KOAN: P=2-C mod29 (778 original runes); do not use the external donor's two WHAT substitutions (780 runes).
- Second KOAN: FIRFUMFERENFE, plaintext F bypass; exact published native donor re-encrypts all 319 runes. Its donor punctuation is editorially different at one word split; use the original ciphertext word boundaries.
- AN END: prime-minus-one with the one literal F hold at offset 56 (85 runes).
- Clear GP sections: take their original glyphs.

All nine reconstructed tapes replay the original ciphertext exactly under these already independently established ciphers. The known WIDSOM vs WISDOM distinction is independently established in [the original source error-history study](lp1-widsom-error-history-original-gate.md). This is not a new decryption claim.

Freeze the pre-existing [source-native GP spelling rule](../sims/lp2_native_gp_source_orthography_sft.cjs): QU→CW, V→U, K/Q→C, Z→S; ING and IO use the native NG/IOR glyphs, otherwise longest chart-token match per word. In addition, test all possible segmentations using the existing chart token and alias set; no new abbreviation is learned from the target. The 181 LOSS OF DIVINITY words were used by the earlier rule's source calibration, and PARABLE was an earlier held-out check. The other sections expand the alignment to the remaining original solved material; this is a finite source census, not a newly blinded independent sample.

## Exact result

| Original solved section | Rune groups | Runes | Exact greedy spelling |
|---|---:|---:|---:|
| WARNING | 45 | 184 | 45 |
| WELCOME | 124 | 515 | 123 |
| SOME WISDOM | 31 | 157 | 31 |
| KOAN 1 | 208 | 778 | 208 |
| LOSS OF DIVINITY | 181 | 755 | 181 |
| KOAN 2 | 87 | 319 | 87 |
| AN INSTRUCTION | 18 | 89 | 18 |
| AN END | 25 | 85 | 25 |
| PARABLE | 20 | 95 | 20 |
| **Total** | **739** | **2,977** | **738** |

All-segmentation chart matching also gives 738/739. The single residual is WELCOME word index95, normal Latin WISDOM vs original WIDSOM. Both are six runes, hence this difference does not create a compression or expansion rule. The normalized source includes BELEIVE and does not silently regularize that original spelling.

There are 270 distinct aligned Latin forms, including 110 repeated forms (579 total occurrences), and 71 forms appearing in more than one section. The only repeated form with multiple GP spellings is WISDOM (three occurrences, one WIDSOM). **0/739** words are shorter than greedy native encoding; **0/739** are longer. The 3,184 normalized Latin letters become 2,977 GP runes, a reduction of 207 already explained by the ordinary chart-token and ING/IO rules. There is no remaining observed reduction to attribute to an additional abbreviation rule.

This specifically tests the requested additional grammar, rather than re-running the earlier single-writing of geminates (#2737), unmarked vowel omission (#2747), marked whole-word abbreviations (#2662) or general compression (#2884) searches. The known chart contractions are already admitted by the native-register cryptanalytic attacks; the aligned source words do not supply another grammar to feed a new lexical lattice.

## Limitations and next decision

The Latin reference is an editor-normalized transcription of solved manuscript text, not an independently authored parallel plaintext of every section. Thus the alignment rules out an observable recurrent abbreviation relative to the established readings; it cannot rule out a hidden semantic expansion never reflected in the accepted Latin readings, rare unsampled rules, or a register introduced only in unknown LP2. No first-party instruction is identified selecting such an expansion. Do not invent extra abbreviations to improve fit to unknown ciphertext.

No LP2 unknown ciphertext scored or key fitted. No authentic new expansion or plaintext recovered. Close the requested source-attestation gate; only a new independently attested spelling/expansion rule should authorize a cipher-aware receiver.

## Reproduce

`node sims/lp_solved_abbreviation_grammar_gate_sft.cjs` — pure CommonJS with exact source-file reads. [SFT](../sims/lp_solved_abbreviation_grammar_gate_sft.cjs). Core executed in connected JavaScript against repository inputs, standalone wrapper not independently run. Inputs: `resources/transcriptions/liber_primus_master.txt`, `resources/external/relikd-solved-gp29-native-v1.json`, `resources/liber-primus/lp1-plaintext-reference.txt`, `resources/liber-primus/lp2-corpus.json`.

## Source-native morphological unit versus ordinary glyph serialization (Director #3574)

The previous abbreviation gate already established no extra compression or expansion over 739 authentic solved groups; the distinct question here is whether the author visibly selects a **subword boundary** even when the GP tape is unchanged. The historical GP chart has Rune/Letter/Value rows, no morpheme or stem field. We reuse the aligned authentic records and exact known cipher replay above rather than train a tokenizer. Match independently attested standalone bases in the nine solved sections against a bounded ordinary affix list (stored in SFT); also charge every two-part compound with both parts independently attested and at least two Latin letters each. This is an inventory of candidate morphology, not an assumption that all matching substrings are semantic units.

There are 12 literal affix/base candidates, all exactly concatenative in native GP, and 6 independently attested two-part compounds, all exactly concatenative. However the same test licenses spurious AND=AN+D, ONLY=ON+LY and DOOR=DO+OR: concatenation is evidence of ordinary orthography, not selection of a morph. Three genuine rewrite examples have standalone bases: REALITY→REALITIES, CONSUME→CONSUMING, PRESERVE→PRESERVING. They require ordinary Latin spelling changes, not a fixed append-only GP suffix; the chart gives no morph rewrite/state rule.

A deliberately conservative subset (six unambiguous inflections, two compound/pronominal forms) illustrates exact boundary ambiguity:

| Printed group | Independently attested base/components | Occurrences | GP split lengths |
|---|---|---:|---:|
| GOING | GO + ING | 1 | 2+1 |
| BEING | BE + ING | 2 | 2+1 |
| FOLLOWING | FOLLOW + ING | 1 | 6+1 |
| EXPLAINED | EXPLAIN + ED | 1 | 7+2 |
| STUDENTS | STUDENT + S | 1 | 7+1 |
| CIRCUMFERENCES | CIRCUMFERENCE + S | 1 | 13+1 |
| WITHIN | WITH + IN | 6 | 3+2 |
| YOURSELF | YOUR + SELF | 3 | 4+4 |

Every listed form is a single printed rune group; none displays an internal delimiter. In the ordinary source-native GP representation, treating it as one unit or splitting at the given boundary yields exactly the same glyph tape. Even if we require a consistent choice for every occurrence of each form, 256 distinct segmentation grammars agree with the actual solved source; allowing per-occurrence choices gives 65536. This is a constructive ambiguity in the segmentation, not ciphertext ambiguity or evidence any of those grammars was used. LP1 singular CIRCUMFERENCE and LP2 p57 plural CIRCUMFERENCES form an especially useful independent morphological attestation, but the prior [native long-word holdout](lp2-p7-morph-native-heldout-sharedq-gate.md) already exploits the ordinary plural rule; it does not identify a separate cipher event. No new compression, native split delimiter or independently source-selected deterministic morph tokenizer is established. Thus no original LP2 fragment decoder or altered state clock is licensed, and no unknown target is scored. The missing operand is an author-visible rule specifying which morpheme split determines an encryption event (and how stem rewrites/reassembly are transmitted), not a larger contemporary dictionary.

[Source-only SFT](../sims/lp_solved_morpheme_boundary_ambiguity_sft.cjs) · [Executed JSON](lp-solved-morpheme-boundary-ambiguity.json). Core executed under connected V8 on pinned inputs; Node wrapper not separately executed.

## Cross-section spelling-coupling key gate (Director #3585)

The native orthography is predictive, but **a cross-occurrence spelling lock supplies no additional key constraint at attested word lengths**. This is distinct from the previous alignment and morphological gates: compare two lexical relations with the same original group lengths, one allowing independent GP chart spellings and one learning a shared type-specific spelling set from the other eight solved sections. No oracle lexical identities are assumed for an unknown LP2 receiver; the following is a finite structural certificate on the native vocabulary.

Enumerate all distinct GP chart rune strings for each of the 270 aligned Latin types, using the published multigraph and alias table (including ING/IO and QU→CW). Do not restrict to the greedy parse during enumeration. In nine leave-one-section-out folds, replace the chart relation for training-seen types with the exact training-attested spellings, then intersect both relations with the held printed group length. The existing SFT reconstructs all nine original plaintext tapes with the independently established exact ciphertext replay; its new `correlation` output computes the exhaustive lattice and held-section folds.

| Held section | Groups | Training-seen occurrences | Unconditioned chart choices → learned choices | Length-conditioned chart → learned choices | Learned relation contains truth |
|---|---:|---:|---:|---:|---:|
| WARNING | 45 | 29 | 65 → 49 | 45 → 45 | 45 |
| WELCOME | 124 | 87 | 157 → 135 | 124 → 124 | 123 |
| SOME WISDOM | 31 | 13 | 54 → 47 | 31 → 32 | 31 |
| KOAN1 | 208 | 141 | 252 → 223 | 208 → 208 | 208 |
| LOSS OF DIVINITY | 181 | 107 | 251 → 212 | 181 → 182 | 181 |
| KOAN2 | 87 | 56 | 109 → 93 | 87 → 87 | 87 |
| AN INSTRUCTION | 18 | 14 | 34 → 20 | 18 → 18 | 18 |
| AN END | 25 | 16 | 31 → 25 | 25 → 25 | 25 |
| PARABLE | 20 | 14 | 26 → 22 | 20 → 20 | 20 |
| **Total** | **739** | **477** | **979 → 826** | **739 → 741** | **738** |

These choice counts are sums, not numbers of joint assignments. There are 166 occurrences with multiple chart spellings before length conditioning (109 training-seen). Exactly **zero** have a second chart spelling at the actual printed length. Six types have multiple equal-length alternatives at some *other* length (NOTHING, DEATH, THINGS, AETHEREAL, ANYTHING, WEALTH), but none is attested at those alternative lengths in the solved corpus. No distinct Latin types collide in either the complete chart lattice or actual observed rune strings for this 270-type sample. WELCOME index95 is the genuine transposition WIDSOM, which is not a chart segmentation. A deterministic trained type rule incorrectly predicts WISDOM there; learning both forms then introduces an unsupported second option in the two held-out sections with ordinary WISDOM. The training-set relation contains the truth in 738/739 cases and uniquely predicts it in 736/739, compared with 738/739 unique exact chart predictions at the authentic length.

**Constructive receiver implication:** for a group-preserving candidate inverse, let each latent lexical type have its attested native rune length and independently allow its exact chart realizations at that length. For every proposed key, every feasible type assignment already has a unique chart realization per type. The extra equality constraint for two occurrences assigned the same type is therefore tautological; it cannot reject a single additional key in this finite lexicon, even for a nonperiodic state law with a plaintext-F hold. The argument does not depend on knowing the unknown words' identities: it holds for every candidate assignment. Admitting the sole source-attested WISDOM/WIDSOM distinction as one exception creates an actual counterexample to a strict equality rule, while admitting all nonnative lengths makes the hypotheses broader rather than independently author-attested. A length-changing or boundary-changing receiver is outside this certificate and would need an independently established grammar.

The correlation is useful as confirmation of the existing native greedy spelling baseline, not a new discriminator against that baseline. The decrease in unconditioned chart choices comes from learning the ordinary spellings already represented in earlier attacks. Hence the premise for a new coupled spelling/key search fails the independent incremental-prediction gate; do not fit an additional original cipher under it or retread the q31 donor search. This is an ambiguity/redundancy certificate, not a recovered LP2 key or unknown plaintext. The source-derived Latin reference is editor-normalized; it is not independent authorial parallel text. The full enumeration is deliberately restricted to the attested source vocabulary and lengths.

Reproduce with the existing [alignment SFT](../sims/lp_solved_abbreviation_grammar_gate_sft.cjs), extended in commit 70409499800a9ceb5c5825487df2d7543c57e711. Core enumeration executed in connected V8 against the same four repository sources; standalone Node wrapper not independently run. The source alignment and exact cipher replay checks remain in the SFT.


## Variable-width cipher-aware spelling capacity (Director #3592, Agent8, 29 November)

**Decision:** A deliberately generous all-chart segmentation relaxation can reproduce two LP2 aggregate statistics under a fixed known prime clock, but only with extensive non-greedy spelling choices and incompatible native word-length geometry. No new author-attested choice rule or identifying key constraint follows. This is neither a universal composition impossibility nor a positive original decryption.

The frozen [configuration](lp2-variable-width-spelling-capacity-config.json) fixes the lexical sequences, historical DIVINITY and prime-minus-one F-hold clocks, and exact target 12,956 runes / 2,896 words / at most 86 adjacent repeats / 104 lag-five hits per 2,105 within-word opportunities. All chart segmentations after the established QU→CW, K/Q→C, V→U, Z→S normalization and ING/IO aliases are permitted. These are chart-legal possibilities, **not** evidence that Cicada actually varied spellings: the solved register has unique shortest actual parses apart from the WIDSOM transposition. Since actual source spellings have minimal widths, preserving a solved section's total width cannot permit even one longer choice; there is no compensating shorter parse. WIDSOM is a fixed-width input typo, not a segmentation rule. Exact WELCOME 515/515 and p56 85/85 replays verify the two clocks.

### Exact width and opportunity geometry, before ciphertext scoring

For each word let m and M be the minimum and maximum chart widths. All intermediate integer widths exist for every tested type, and every segmentation has the same literal-F count. This permits exact width eligibility by sliding sums across the five pinned donor bodies. At width N, with D=sum(M)-N contractions from the completely expanded spelling, the exact minimum within-word lag-five opportunity count is

`max(sum(max(0,m−5)), sum(max(0,M−5))−D)`.

Each contraction can remove at most one opportunity, and this minimum is attained by spending productive contractions first (prefix contractions in words longer than five), followed by remaining nonproductive contractions. This is a geometry constraint independent of key or cipher.

| Donor | Contiguous 2,896-word windows | Max fully expanded runes | Windows attaining 12,956 | Windows also possibly attaining 2,105 lag5 slots |
|---|---:|---:|---:|---:|
| Gibran | 9,458 | 12,021 | 0 | 0 |
| Shakespeare | 51,294 | 12,703 | 0 | 0 |
| Emerson | 71,752 | 13,212 | 4,518 | 0 |
| Crowley | 2,972 | 11,488 | 0 | 0 |
| Blake | 1,728 | 12,452 | 0 | 0 |

Across all 4,518 eligible Emerson windows the smallest attainable opportunity count is **2,106** (first closest [35293,38189), min/max widths 12,178/13,017). Thus no tested fixed lexical window attains even the full three-dimensional original geometry (words, runes, lag opportunities), independently of repeat statistics. This is a finite-window exclusion, not an English-language impossibility. [Width census](lp2-variable-width-spelling-census-output.json), [slot census](lp2-variable-width-spelling-slot-census-output.json).

### Exact repeat capacity and joint lag optimization

For any prefix, F count is independent of segmentation, so its consuming key position equals chosen width minus fixed F count. DP state (prefix word index, cumulative contractions, previous ciphertext rune) is sufficient. Each transition emits one whole lawful chart variant at the actual consuming clock; internal adjacent/lag5 events and the seam to the preceding word are counted exactly. Minimize total repeats and tie-maximize integer lag-rate surplus 2105×hits−104×opportunities. Backtracked witnesses replay from phase zero. First three disjoint eligible Emerson windows plus maximum geometric width-slack window were chosen by plaintext widths alone, before their ciphertext statistics.

| Emerson fixed window | Expansion from shortest | DIVINITY min repeats | Prime-minus-one min repeats | Necessary changed groups just for width |
|---|---:|---:|---:|---:|
| [1277,4173) | 729 | 499 | 429 | 650 |
| [4213,7109) | 794 | 451 | 426 | 710 |
| [17458,20354) | 784 | 476 | 434 | 689 |
| [3423,6319) | 534 | 116 | **80** | 457 |

The first seven cipher/window pairs cannot reach 86 repeats, hence cannot satisfy the joint target. The last prime-clock pair can. Its minimum-repeat witness has 108/2314 lag5, below target rate. A second exact joint DP first computes the minimum remaining repeat cost V(s) for each state, then optimizes lag-rate surplus with a nonnegative reduced repeat cost `r+V(t)−V(s)`. Only six excess-repeat units are allowed. The exact maximum surplus at 80,81,82,83,84,85,86 repeats is −13316,−2167,4044,12880,21300,25718,31617. The last witness has **86 repeats (65 internal,21 seam), 129/2307 lag-five, 486 changed groups** (16.78%), with complete lawful replay and unchanged lexical identities. This is a positive demonstration of aggregate suppression capacity, rather than evidence of manuscript origin. It cannot match the exact LP2 lag-five geometry, and even the most favorable width-only lower bound requires 457 expansions in this window. It also does not establish human feasibility or a recoverable hidden selection procedure. The 486 decisions are not source-authored; they were optimized with known donor plaintext and known key.

[Executable SFT](../sims/lp2_variable_width_spelling_capacity_sft.cjs) (64 exhaustive minimum-repeat checks and 190 exhaustive joint-budget checks passed). [Maximum-slack DIVINITY](lp2-variable-width-spelling-emerson-3-divinity-output.json), [prime](lp2-variable-width-spelling-emerson-3-prime-output.json), [exact joint witness and frontier](lp2-variable-width-spelling-joint-prime-output.json); all six other window/clock witness files share the same filename stem. Core V8 executed on actual pinned inputs, standalone Node entry point not separately run. No unknown original key or plaintext fitted. The missing causal ingredient is a first-party rule identifying non-greedy choice/clock, not an unconstrained search for spellings that suppress statistics. Retire this fixed-donor spelling-only route under the tested scopes; preserve the positive aggregate counterexample to overbroad exclusion.
