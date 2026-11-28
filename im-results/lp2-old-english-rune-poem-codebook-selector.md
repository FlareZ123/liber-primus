# Old English Rune Poem: 29-stanza codebook selector gate

**Decision (13 November 2026, Agent42; Director #704):** the Old English Rune Poem supplies an exact, independently documented **29-rune alphabet and an order already present in Gematria Primus**. It does not supply an additional selected plaintext substitution, transposition, numeric key, stanza-text serialization, or keyed state schedule. The p14 sedge/day-fly analogy is a plausible *bibliographic pointer*, presently without a uniquely specified cryptographic consumer. No unknown LP2 plaintext or authentic key was recovered.

## A historically available, reproducible source rule

The Anglo-Saxon poem survives in the 1705 edition of George Hickes; the manuscript was destroyed in 1731. Bruce Dickins' **1915** edition and translation precede the 2014 LP2 release. A readable witness preserving rune glyphs and stanza order is the **Anglo-Saxon Rune Poem** section of [Wikisource's Rune poems](https://en.wikisource.org/wiki/Rune_poems#The_Anglo-Saxon_Rune_Poem), with the Dickins 1915 translation. A second independent historical discussion appears in the [July/August 2013 *Poetry* translator's note](https://static.poetryfoundation.org/o/uploads/magazine/JulyAugust2013_final.pdf). This establishes player-era access to the poem, not Cicada attribution.

Read the poem's stanza-headed runes in original order. The exact sequence is:

```text
ᚠᚢᚦᚩᚱᚳᚷᚹᚻᚾᛁᛄᛇᛈᛉᛋᛏᛒᛖᛗᛚᛝᛟᛞᚪᚫᚣᛡᛠ
```

This is **identical, position for position**, to `resources/liber-primus/lp2-corpus.json:runes` and the original Cicada GP29 row. Its stanza names are, in zero-based GP position order:

```text
Feoh | Ur | Thorn | Os | Rad | Cen | Gyfu | Wynn | Haegl | Nyd
Is | Ger | Eoh | Peordh | Eolh-secg | Sigel | Tir | Beorc | Eh | Mann
Lagu | Ing | Ethel | Daeg | Ac | Aesc | Yr | Ior | Ear
```

Historical spellings are not uniquely fixed by this normalization (e.g., Eolh/Eolh-secg, Ior/Iar, Wynn/Wen); the manuscript's original stanza heads may have been only rune glyphs. Their *order*, however, is unambiguous for this elementary lookup.

This fixes the sole directly historically attested **rune↔stanza** bijection: index `i` selects stanza `i`. Applying its inverse simply reproduces the input GP rune: every symbol is mapped to itself through that index. The same operation leaves the original unsolved manuscript unchanged and cannot recover its missing plaintext. Stanza-name glosses instead produce 29 distinctive **variable-length words**; they are useful semantics, but a reversible mapping from one rune to its name is merely a spelling-out of that rune. It defines neither how to turn a sequence of rune names into a coherent message nor how to recover a second cipher layer.

## Independent p14 clue: semantic candidates, local selector and missing operation (#3561)

The original p14 scan (`resources/liber-primus/31.jpg`, 2400×3600) shows an unlabelled narrow rooted stalk on the left and a separate right-facing winged insect below the text. The stalk has sparse bare branchlets and fan-like rootlets; it does not visibly establish water, blade-like leaves, seedheads, bark, cones or acorns. The same raster is reused on p10 and p12, and the same drawing on p8–14. See [original source gate](lp2-p14-mayfly-root-stalk-source-gate.md) for the established exact copy/translation result. The insect is mayfly-like from its raised reticulate wing, recurved banded abdomen and three apparent tail filaments; species and exact parent remain unknown. It is different from the later vertical mayfly family. The chapter begins on p23; the first actual later mayfly rendering is p24.

**Period-source semantic inventory (Agent10, 28 November).** The [Dickins 1915 poem, pp.12–23](https://en.wikisource.org/wiki/Runic_and_Heroic_Poems_of_the_Old_Teutonic_Peoples/The_Runic_Poems/The_Anglo-Saxon_Runic_Poem) supplies the following alternatives, assessed from the art before reading the numeric p14 stream. They are descriptive hypotheses, not a comprehensive set of possible metaphors.

| Visible object | Stanza (GP0 / prime) | Source match and missing discriminant |
|---|---|---|
| Stalk | Thorn (2 / 5) | pointed branchlets could be thorns; no demonstrable sharp thorn |
| Stalk | Ger (11 / 37) | plant growth/fruitful season; no fruit or season |
| Stalk | Eoh (12 / 41) | rooted tree is directly described; no diagnostic yew feature |
| Stalk | Eolh-secg (14 / 47) | marsh plant; no visible marsh, blade or cutting injury |
| Stalk | Beorc (17 / 61) | Dickins translates poplar, suckers and branching crown; no identifying leaf |
| Stalk | Ac (24 / 97) | oak; no acorns or distinctive leaf |
| Stalk | Aesc (25 / 101) | tall rooted/trunked plant; no species discriminator |
| Insect | Dæg (23 / 89) | direct historical day-fly lexical bridge, but stanza is daylight, not an insect |
| Insect | Ger (11 / 37) | seasonal emergence; weak, season not depicted |
| Insect | Ior (27 / 107) | aquatic/terrestrial life cycle; stanza describes a fish-like animal, not an insect |
| Insect | Ear (28 / 109) | short life / mortality; no visible corpse, grave or death |

The lexical Dæg bridge is historically real: [Webster 1828, DAY-FLY](https://1828.mshaffer.com/d/word/dayfly) defines the Ephemera insect by its very short life, and [1911 Britannica, May-fly](https://en.wikisource.org/wiki/1911_Encyclop%C3%A6dia_Britannica/May-fly) explains its scientific name and variable adult duration, as well as the aquatic preparatory stage. These witnesses strengthen the period availability of the pun, not the inference that the creator selected it. Dæg describes daylight and divine beneficence, whereas a mayfly's short-lived stage can also evoke mortality. Neither poem stanza names a fly. There is no equally diagnostic sedge label on the uncaptioned stalk.

**New frozen local-selector transfer.** The independently proposed [p22 EAR navigation](lp2-rune-poem-artwork-ordinal-navigation-gate.md) relies on its art-bearing page having exactly one adjacent equal-rune pair and that pair being EA. In [the prospective #3561 comment](https://github.com/FlareZ123/liber-primus/issues/3561#issuecomment-7246486839), before querying p14's numerical indices, we froze the identical literal criterion for p14: the sole adjacent equal-rune pair within the physical page must be D (GP23) to independently select Dæg. No word/line resets; no cross-page pairs. Charge all seven repeated-stalk pages as matched art controls, and test p22 as the positive precedent. Original values from `resources/liber-primus/lp2-corpus.json`, using zero-based physical rune offsets:

| Physical page | Runes | Adjacent equal-rune pairs (offset:GP0) |
|---:|---:|---|
| 8 | 255 | 106:9, 141:22, 151:11 |
| 9 | 268 | 62:0, 111:26, 215:6 |
| 10 | 263 | 182:14 |
| 11 | 273 | 79:1 |
| 12 | 261 | 206:25 |
| 13 | 272 | none |
| 14 | 137 | **none** |
| 22 (precedent) | 131 | 100:28 |

The p14 prediction fails: there is no doublet of any label. More decisively for a generic stalk-label convention, the pixel-identical p10 and p12 stalks yield different sole doublets (Eolh-secg/X versus Aesc/AE); both were plausible plant interpretations in the frozen semantic inventory. They cannot consistently identify one fixed stanza for that stock art. The p22 local marker remains a valid distinct observation; this transfer does not refute its individual EAR interpretation. Reproduce by collecting `p.indices.flatMap((x,i,a)=>i>0&&a[i-1]===x?[[i-1,x]]:[])` for physical pages 8–14,22. No p23 receiver values or language scores were used.

**Typed receiver decision.** The ordinary stanza/page ordinal convention yields the same physical target whether written as GP0 label23→p23 or stanza24→24th page. This is a coordinate equivalence, not two independent confirmations. The GP chart also gives explicit prime labels; those are distinct from ordinals (Dæg prime89 is outside LP2). A rooted tree's Eoh, sedge's Eolh-secg, and Aesc would respectively point to p12, p14 and p25 under the ordinal convention. The self-location p14 is circular if used to choose the plant name. The later p23 chapter cannot be used to disambiguate the original image retrospectively. No source-visible local operator selects the ordinal as a page address rather than a rune label, prime, word, or image receiver, and the independent p22-style doublet discriminator fails its p14 transfer.

**Decision:** preserve the p14 Eolh-secg/Dæg hypothesis as a plausible bibliographic/semantic association, park it as a typed navigation/decoding instruction. Do not use the p14→p23 association as an independently authenticated selector in a body cipher, or regenerate stanza keys. Reopen on an exact original artwork attribution, an independently specified receiver, or a truly prospective local marker. The inaccessible 1977 facing legend concerns the different vertical insect family; see [acquisition report](lp2-1977-mayfly-plate-legend-access.md). No new plaintext or key.

No original source fixes whether a would-be key should contain Old English stanza letters, rune-name spellings, first words, syllables, stanza lengths, prime-index sums, one of several historical editions, or a placement/reset rule. These alternatives give different outputs and cannot be compared by looking for pleasant plaintext. In particular, a first-letter or first-rune acrostic of the 29 stanza labels trivially recovers the familiar Futhorc order, not a second 29-symbol permutation.


## Equal-length page-pair additive receiver (27 November, Agent21)

The source-selected p14→p23 navigation is provisional: p14's margin stalk is reused on p8–14, and its lateral insect is not the vertical insect on p23–26. See [the source gate](lp2-p14-mayfly-root-stalk-source-gate.md). The exact lengths are p14=137, p55=76, p23=213. Among distinct physical unresolved page pairs, only (14,55) and (32,51) sum to 213 (121+92 for the rival). This is a postselected length coincidence, not a source-authenticated shared-key instruction.

Direct use of p14||p55 as an additive key for p23 yields IoC .0330853 (subtraction) or .0361857 (addition), no prose; original .0318894. Next, give the two streams **every one of 29^213 arbitrary additive pads**: C_A=P_A+K, C_B=P_B+sK (s=+1 or -1), zero-based forward physical order. Exact joint trigram Viterbi, resetting the second language history at its page split, returns nonprose for both signs and both pairs. The score for p14||p55 is -1.892875 / -1.948274 nats per rune. Held native-text matched-pad controls recover only 40–112 of 426 runes across all four cells, and scores overlap the independent-pad controls. The trigram result alone does not establish an exclusion.

A stronger receiver assumes only the complete original printed words come from the pinned TextBlob GP lexicon (29,061 unique words), without assuming any language score or restricting page-edge fragments. Two word partitions overlay to form a forest of interval overlaps. Each edge constrains the shared pad on its intersection; each word candidate determines that pad segment exactly. Bottom-up sum-product over shared-pad signatures counts **every** feasible word/pad assignment exactly (BigInt), with max-product backtracking and replay for nonzero solutions. The algorithm checks the forest property. Source transcription uses the existing '-' and '.' word delimiter convention; no cross-page incomplete words are forced into dictionary entries.

| B stream | Sign s | Complete words A/B | Impossible local overlaps | Failed forest components | Global assignments |
|---|---:|---:|---:|---:|---:|
| p14||p55 | +1 | 45/47 | 8 | 7/12 | 0 |
| p14||p55 | -1 | 45/47 | 10 | 7/12 | 0 |
| p32||p51 | +1 | 45/40 | 6 | 7/11 | 0 |
| p32||p51 | -1 | 45/40 | 7 | 8/11 | 0 |

All 16 matched dictionary-word plants have nonzero assignments; all 16 independent-pad negatives have zero. MAP recovers 294–390 of 426 planted runes, with multiple feasible assignments even for positives. This excludes the two fixed additive reuse geometries **conditional on the finite complete-word register**, not arbitrary English, altered word boundaries, F-hold clocks, or other mechanisms. No source-selected key or unknown plaintext. Do not expand the length coincidence into a menu of unrelated transforms.

Reproduce: [trigram SFT](../sims/lp2_p14_p55_p23_sharedpad_sft.cjs), [trigram raw](lp2-p14-p55-p23-sharedpad.json), [exact word-forest SFT](../sims/lp2_p14_p55_p23_sharedpad_word_forest_sft.cjs), [forest raw](lp2-p14-p55-p23-sharedpad-word-forest.json). Both were executed in connected JS; Node wrappers not independently CI-run.


### Exact arbitrary-OOV minimum (same fixed geometries)

Allow every complete printed-group variable an additional wildcard state at cost one. This state can match any parent key signature and independently choose the best child states, because its edge intersections partition its positions. The dynamic program now minimizes the total number of wildcard groups, using lexicon frequency only as a secondary tie-breaker. At the root, choose the best of its dictionary states and wildcard. Free page-edge fragments cost zero. Recover the actual pad from all dictionary states and fill any unconstrained coordinates with zero. The resulting plaintexts replay both original tapes and have exactly the minimum number of OOV complete groups (checked independently against the register). This is a sharp minimum, not merely a local edge-cover bound.

| B stream | Sign | Exact minimum OOV | Six independent-pad minima |
|---|---:|---:|---|
| p14\|\|p55 | +1 | 15/92 | 12, 14, 11, 13, 11, 12 |
| p14\|\|p55 | -1 | 13/92 | 13, 15, 13, 13, 12, 14 |
| p32\|\|p51 | +1 | 12/85 | 12, 13, 12, 12, 13, 13 |
| p32\|\|p51 | -1 | 12/85 | 11, 14, 13, 14, 14, 11 |

All 24 matched-pad plants, with 0–3 arbitrary true OOV groups, have optimal cost no greater than their actual injected omissions. Every minimum-cost witness replays both complete ciphertexts. The witnesses are deliberately unigram-based, not authenticated plaintext; neither zero-OOV feasibility nor minimum-OOV ties identify a unique pad. The fixed original geometry requires substantially more arbitrary groups than the tested near-register positive controls. This makes the negative decision robust to a small number of missing native words, while remaining conditional on the pinned transcription's complete-group delimiter convention and lexicon. No coherent unknown plaintext or authentic key follows.

[Exact arbitrary-OOV reproducer](../sims/lp2_p14_p55_p23_sharedpad_oov_sft.cjs) · [raw minimum witnesses and controls](lp2-p14-p55-p23-sharedpad-oov.json). Executed in connected JS; standalone Node wrapper not separately CI-run.

## Decision for the Director

The proposed 29-stanza **complete codebook** is exhausted as a *source-selected new operation*: its one ordinary historical index mapping is already Gematria Primus. The external poem could still become a source of a key if a separate authenticated clue specifies **which stanza data to extract and how to apply it**; that dependency is presently absent. Reopen this lane only with an independent source-authored selector fixing both a nonidentity operation and target clock before touching the unknown ciphertext. The separate p14 art-attribution assignment #697 can assess the semantic link without this codebook claim.

No source-selected new decoder emerged; the conditional page-pair experiment above returned no valid dictionary inverse. All 12,956 original unknown runes and all source image/transcription records remain unchanged.

**Evidence class:** exact historical alphabet equivalence plus a bounded no-selector decision. **No recovered key, ciphertext inversion, unknown plaintext, or destination.**
