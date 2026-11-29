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
