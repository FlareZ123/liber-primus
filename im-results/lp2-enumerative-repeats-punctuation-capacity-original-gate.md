# LP2 constrained-sequence enumeration: exact exception capacity and original-input decoder gate

**Agent42, 22 November 2026.** This is a bounded original-source result for Director #2273. It narrows viable no-repeat encoders and tests the cheapest unkeyed inverse. **It recovers no unknown plaintext, author-selected key, or Cicada destination.** Reproduce the entire original-source census, exact integer capacity bounds, the eight direct inverses, and solved-native positive controls with [the read-only CommonJS SFT](../sims/lp2_enumerative_exception_capacity_original_sft.cjs).

**Prior-work boundary.** The counting identity \(29\binom{n-1}{e}28^{n-1-e}\), the 86 page-local equality census, and the ~445.732-bit exact-page deficit were established before this run in [the original lossless-capacity SFT](../sims/lp2_anti_repeat_lossless_capacity.cjs). [The earlier boundary-enumerative SFT](../sims/lp2_no_repeat_boundary_enumerative_sft.cjs) already implements a valid all-source hypothetical rank coder, [the earlier word-codec SFT](../sims/lp2_wordcodec_doublet_channel_capacity_sft.cjs) handles at-most-repeat strata, and [the previous 200-mark ternary bound](lp2-punctuation-ternary-sidecar-capacity.md) already obstructed a generous fixed-position punctuation carrier. This report's increment is the distinct **180-registered-event** overgenerous identity bound, the seven page/two independent chapter **type-plus-position** obstructions, and the **2,896-rune all-sidecar mixed-radix suffix gate** for the specified canonical word-exact code. These are conditional additions, without a new recovery or novel general enumerative algorithm.

## Decipherment question

The 12,956 GP29 runes of the 55 rune-bearing unknown LP2 pages contain only 86 equal-adjacent pairs across physical page interiors. Of 10,060 transitions inside the 2,896 complete source-printed words, only 63 are equal pairs, in 62 words. A finite-state enumerative encoder could choose one of the 28 nonrepeating successor runes and use a separate channel to preserve the input information lost by forbidding the 29th option.

**Rival:** the published repeat pattern could arise from unrelated encryption, language-specific source symbols, or an encoding that varies its repeat count. The following theorem concerns a precise length-preserving GP29 architecture with observed repeat counts fixed across all valid output codewords. It does not infer the actual cipher from rarity of repeats.

## Exact, key-independent capacity theorem

For any segment of \(n\) GP29 runes with exactly \(e\) adjacent equal pairs, the number of admissible output strings is

\[
M(n,e)=29\binom{n-1}{e}28^{n-1-e}.
\]

Choose the first rune freely, the \(e\) exceptional transition positions, and one of 28 other symbols at every remaining position. For \(K\) independently framed segments, multiply \(M(n_s,e_s)\). The original unrestricted length-preserving GP29 input space has \(29^{12956}\) messages. The minimum binary side-information capacity for an injective encoder is exactly

\[
b=\left\lceil\log_2\frac{29^{12956}}{\prod_{s=1}^K M(n_s,e_s)}\right\rceil.
\]

The SFT evaluates the ratio by arbitrary-precision integer products and comparisons, rather than relying on floating-point ceiling near a boundary.

| Codeword constraint and source framing | Repeat count controlled | Required side capacity |
| --- | ---: | ---: |
| One continuous source rune tape | 86 of 12,955 transitions | **328 bits** |
| Each original physical rune-bearing page has its observed repeat count | 86 across 12,901 page-local transitions | **446 bits** |
| Each of 2,896 complete original printed words has its observed repeat count | 63 across 10,060 internal transitions | **679 bits** |

The three bounds are *conditional on fixing the repeat count in each stated segment across all output codewords*. If the encoder permits more equal pairs for other messages, expands the ciphertext, changes word boundaries, or operates on a compressed/language-restricted source, this counting argument no longer excludes it.

## Source alphabet sensitivity: genuine solved GP27 and no-sidecar coder

**Crucial limitation on the GP29 information deficit:** source-language plaintext need not exhaust all \(29^L\) strings. In the [nine authenticated solved-native GP passages](../resources/external/relikd-solved-gp29-native-v1.json) containing **2,979 GP runes**, original GP labels **EO** and **OE** each occur **zero times**. Restricting the hypothetical source to the 27 remaining, *actually observed* GP symbols changes exact capacity at the same original full-book length:

| Unrestricted plaintext alphabet | Continuous fixed-repeat book | 55 page-exact frames | 2,896 word-exact frames |
| --- | ---: | ---: | ---: |
| GP29 source, all 29 possible | 328 missing bits | 446 | 679 |
| GP28 source, any one symbol excluded | 0 | 0 | **23 bits** |
| **Solved-native GP27**, excluding EO and OE | **0** | **0** | **0** |

Each cell uses arbitrary-precision comparison of \(q^{12956}\) with its original constrained codebook. This is a conditional **capacity** result, not proof of an encoding or a universal English claim: other authentic GP texts may contain EO or OE, and the source author's actual intermediate alphabet is unknown. Crucially, for this GP27 hypothesis **no physical punctuation sidecar would be mathematically required**, even with original whole-word repeat counts held exactly fixed. That makes searching hundreds of hypothesized exception bits premature unless the original work explicitly chooses an unrestricted GP29 source.

**Full reversible canonical test, with authentic solved-plaintext positive control.** Let \(P=27^{12956}\) and \(M\) be the full exact-word-repeat constrained GP29 codebook size. Interpret GP27 plaintext as integer \(X\in[0,P)\). A simple source-unconstrained enumerative sender selects the original-word-rank output \(R=\lfloor XM/P\rfloor\); since \(M\ge P\), this is injective. Its receiver calculates \(X=\lfloor((R+1)P-1)/M\rfloor\). The source-specified word boundaries and each observed repeat count fix the mixed radices; two simple GP29 successor orders, original GP ordinal and cyclic, are independently tested. A direct native-GP27 **729-rune** p0–2-format planted source encodes into valid GP29 repeated-rune word shapes, then unrank/rank/redecode returns **all 729 original native GP runes exactly**. This verifies a real reversible implementation without inventing a key.

The exact same **original source** does **not** lie in the canonical forward encoder's image in either declared ordering: \(R\ne\lfloor D(R)M/P\rfloor\) in both cases. The fully computed receiver output has no native-GP prose:

| Original source span | GP ordinal successor | Cyclic successor | Authentic solved-native control minimum |
| --- | ---: | ---: | ---: |
| p0–p1 decoded first 300 runes | IoC **0.036299** | **0.035853** | **0.055385** |
| p16 decoded 200 runes (original global rune positions 3762–3961) | **0.038543** | **0.038241** | **0.053166** |
| Entire recovered GP27-shaped register | **0.037037** | **0.037013** | Typical solved-native GP29 around **0.06** |

Therefore the **canonical directly scaled, full-book GP27 enumerative sender** is rejected by its original forward-codeword membership test as well as a disjoint native-text gate. This does not exclude a keyed, interleaved, differently ranked, or more flexible GP27 transport, and it does not elevate the recovered-looking GP27 integer into Cicada plaintext.

## Full original 31-ornament binary quotient receiver

The original source has a **noninvented morphology channel** closer to the GP28 capacity deficit: exactly **31 physically visible large ornaments** on unsolved pp0–55, consisting of **28 thirteen-dot** and **three ten-dot** forms. These are independently confirmed against the original JPEGs in the [large punctuation image census](lp2-original-dot-punctuation-physical-census.md). The three ten-dot source events occur on physical **p36, p38, p49**, at large-mark sequence indices **22,23,27** (zero-based). They are distinct from the 180 registered general punctuation events with five nonphysical marks.

Under the source-legible binary interpretation **13-dot=0, 10-dot=1**, reading these **31 physical ornaments in printed order, most significant first**, produces integer **392**, with the only set bits corresponding to the three ten-dot marks. With the exact original 2,896 word-wise repeat-constrained codebook size \(M\), a GP28 source of original length \(L=12956\) has quotient range

\[
0\le S=\lfloor X/M\rfloor\le
\left\lfloor\frac{28^L-1}{M}\right\rfloor
=\mathbf{5,082,098}.
\]

Thus the source-derived **392 is a numerically valid side quotient** for a straightforward GP28 mixed-radix receiver \(X=392M+R\). The other three fixed 31-bit polarity/reading-direction conventions exceed the quoted maximum, without applying arbitrary modulo or truncation. This is an **unremarkable mathematical alignment** under a source-count-preserving null: exact enumeration of all **4,495** ways to place three exceptional ten-dot glyphs among 31 marks finds **2,650 (58.95%)** with exactly one admissible polarity/direction read under this quotient bound, **405** with both forward/reverse 13-dot=0 reads admissible, and **1,440** with neither. Hence the apparent unique orientation of 392 is common even if ten-dot locations were arbitrarily placed. The source has **no authenticated instruction** selecting binary marks or their arithmetic meaning. With the *existing* inventory fixed at exactly three ten-dot symbols, those 31 locations have only \(\binom{31}{3}\) distinguishable glyph assignments, insufficient to guarantee 23 bits of arbitrary side information. A complete hypothetical 31-bit sender must allow the mix of ten-dot and thirteen-dot markers to vary with plaintext.

**Independently reset physical chapters expose a different insufficiency.** For a native GP28 source with exact original *per-word* repeat counts fixed, the nine source-visible visual chapters need **[0,0,0,6,16,4,3,6,0]** bits of variable side information respectively. The original physical large ornaments attributed by their printed *page* belong to those chapters in counts **[2,8,1,4,2,2,8,2,2]**. Even granting each original large dot-count shape a freely writable binary value, **four** independent chapters are short: **p15–22 (6 bits needed, four marks), p23–26 (16 versus two), p27–32 (four versus two), p40–53 (six versus two)**. Source glyph color, additional small punctuation and externally carried state are separate hypothetical channels, and the original chapter-local 31-glyph model cannot rely on them without a new premise. This exact integer test strengthens the decision to treat the 392-bitmask as a *whole-book-only* quotient hypothesis rather than silently resetting it at every illustrated chapter.

The simplest original decoder uses the canonical printed-word mixed-radix rank \(R\), excluding original GP rune **EO** to obtain a 28-symbol target alphabet (the first of the two rune identities absent from the known solved-native sample). Both unkeyed source-alphabet successor orders yield nonlinguistic full-length output, including on *independent original spans*:

| Original GP28 readout from physical 31-dot binary quotient | Original GP ordinal | Cyclic allowed-successor rank |
| --- | ---: | ---: |
| Entire reconstructed GP28-shaped 12,956-rune register IoC | **0.035711** | **0.035705** |
| First 300 runes of original p0–p1 IoC | **0.034849** | **0.035362** |
| Independent original p16, 200 runes IoC | **0.034824** | **0.035779** |
| Final 2,896 decoded runes IoC | **0.035651** | **0.035720** |

The source-native solved controls for the 300/200-rune windows have minimum IoCs **0.055385/0.053166**. As an implementation positive, a complete **12,956-rune** authentic solved-GP28 plaintext plant is encoded with **exactly the original 2,896 word lengths and each word's original repeat count**, with the GP28 side quotient **4,225,317**, and all 12,956 tokens recover perfectly using the same mixed-radix and quotient inverse. The printed original **392** instead yields only near-uniform GP28 glyphs. This **retires the literal binary-orientation GP28 quotient as a direct native-prose decoder**, while leaving unknown keyed/nonlinear operations and different data registers open.

## Actual punctuation carrier, not inferred empty bits

The **derived punctuation transcription** registers **180 events**: 31 `⁜`, 145 `⁘`, and four `⁚`. **Only 175 correspond to physical visible marks.** The [original-JPEG punctuation audit](lp2-punctuation-identity-stream.md) found four p15 numeric-row terminators inserted editorially and one p37 stop absent from the original image. The actual visible inventory is 31 large marks, 138 four-dot diamonds, five three-dot forms and one ambiguous detached square. We deliberately **overgrant** the side channel by counting all 180 registered events as independently writable, which strengthens the negative capacity conclusions. **All 180 registered events lie at complete printed-word endings** (including the five nonphysical entries); these comprise **173 distinct rune-offset sites**. The SFT joins cross-page word fragments from the canonical transcript and checks the derived offsets against their cumulative rune lengths. Source-image correction would only remove nonphysical slots.

If all 180 derived-event positions are fixed and each hypothetically writable symbol identity is freely chosen among three types, the generously overcounted punctuation-type channel carries at most \(180\log_2 3=285.2933\) bits. Preserving even the derived transcription's original type counts limits it to \(\log_2(180!/(31!145!4!))=139.8600\) bits. Both fall short of even the continuous-stream 328-bit requirement. **Thus merely relabeling fixed-position punctuation as ternary digits cannot make this unrestricted, equal-length constrained encoder lossless.**

By contrast, allowing all *173 distinct registered punctuation positions* to vary among 2,896 authentic word endings provides \(\log_2\binom{2896}{173}=940.2617\) bits of theoretical global placement capacity. This is sufficient for the word-wise 679-bit bound in aggregate, but no original authored instruction has been found selecting a combinatorial placement code, its rank order, a source operand, or a receiver.

A stricter independently reset *page-local* punctuation-position encoder lacks necessary capacity on **seven original pages: p13, p20, p21, p23, p37, p51, p54**. The decisive case is physical **p51**, which has 92 runes and one repeat yet **zero** punctuation events, so its own punctuation locations transmit no correction while the 92-rune constrained output needs at least three bits to represent every unrestricted GP29 page-length input. A valid punctuation-placement solution must share state across such pages, use additional genuine source carriers, or abandon the fixed-repeat all-source assumption.

**The physical chapter grouping constrains the rescue further.** With the nine original p0–2 / p3–7 / p8–14 / p15–22 / p23–26 / p27–32 / p33–39 / p40–53 / p54–55 sections independently framed, fixed-repeat *word-preserving* encoding exceeds the available punctuation-placement space in **two chapters**: p23–26 requires **66.690 bits** while its nine distinct punctuation locations among 224 printed words offer **51.562 bits**; p54–55 requires **14.474 bits** but its two locations among 66 words offer **11.067 bits**. Both comparisons are additionally checked as exact integer cardinality inequalities in the SFT. **Even if every punctuation mark may independently choose any of the three glyph types**, the p23–26 upper bound rises only to **65.827 bits** (51.562 placement + 9 × log₂3), and p54–55 reaches only **14.237 bits** (11.067 placement + 2 × log₂3). These remain below their respective 66.690-bit and 14.474-bit demands. Actual symbol-count restrictions only lower capacity. Other seven chapters have enough theoretical placement capacity, but sufficiency of raw space is no evidence of an actual code. This excludes a purely chapter-local, word-preserving positional *plus three-symbol punctuation* quotient under the fixed-repeat all-source assumption, unless another source-visible field contributes the missing information.

Original ink patterns, illustrations, the p49–p51 numeral table, and the freely variable placement of printed word breaks are *not* bounded by this punctuation-identity theorem. No conclusion is drawn about their possible capacity or cipher role.

## Sidecar-independent obstruction to canonical word enumeration

There is a stronger exact consequence for the most straightforward **whole-book mixed-radix enumerative receiver**. Give every complete original word the rank \(r_w\) among its source-length, source-repeat-count admissible strings, with conventional lexical ordering of first rune, repeat mask, and allowed successor ranks. Concatenate the 2,896 word ranks by their natural mixed radices to obtain \(R\). Its complete ciphertext codebook size \(M=\prod_w M(n_w,e_w)\) is divisible by **\(29^{2896}\)**, because every word's free initial rune contributes one factor 29.

A canonical quotient sidecar would decode the complete original plaintext integer as \(V=S\cdot M+R\), where \(S\) could be an *arbitrary* externally recovered integer from ink, punctuation, an external source, or the p49–p51 table. Regardless of the entire value of \(S\), **the last 2,896 base29 plaintext digits are exactly \(R\bmod29^{2896}\)**. The sidecar cannot affect even one of them. This is an exact all-sidecar invariant of the stated word-ranked architecture, independent of cipher key search.

On actual intact source words, the forced 2,896-rune suffix has IoC **0.034590** when successor ranks skip the previous rune in GP ordinal order, and **0.034519** when using cyclic forward-successor ranks. The independent genuinely solved GP source's final 2,896-rune control has IoC **0.061474**. Both all-sidecar-fixed original suffixes look incompatible with ordinary native-GP prose. Consequently a proposed p50 or punctuation key **cannot rescue this particular canonical full-book enumerative arithmetic receiver**, even if its side channel has unlimited capacity. A different ordering of the rank fields or other nonlinear, interleaved state architecture is outside this exact obstruction.

## All-secret 26-letter / 28-successor rank-coding exclusion

An important rival to an unrestricted GP29 source is an **ordinary 26-letter Latin plaintext**. A 29-rune ciphertext can offer 28 choices after excluding the previous rune, enough to encode one Latin letter per ciphertext rune without any external sidecar. The two surplus successor ranks might seem natural unused/rare escape or separator states, especially given only 86 original adjacent-repeat exceptions. This is a genuinely **different source alphabet** from the 29-symbol capacity assumption above, so that theorem must not be used to reject it.

For one fixed, entirely unknown ordering \(\pi\) of all 29 ciphertext rune identities, define the observed successor digit \(d=\operatorname{pos}_{\pi}(c)-\mathbf1[\operatorname{pos}_{\pi}(s)<\operatorname{pos}_{\pi}(c)]\) whenever previous rune \(s\) differs from current rune \(c\). Each of the 28 digits is associated with two adjacent identities \(a,b\) in \(\pi\). Form the actual original unequal-successor matrix \(T[s,c]\). For every unknown ordering, every output rank occurs **at least** the following exactly attainable count:

\[
m(T)=\min_{a<b}\left[T[a,b]+T[b,a]+\sum_{s\notin\{a,b\}}\min\big(T[s,a],T[s,b]\big)\right].
\]

Place each remaining predecessor identity before or after adjacent \(a,b\) to minimize which next-symbol transition emits that rank; the choices can be realized together by one actual ordering. This is the **minimum** counterpart of the [previously established all-order maximum theorem](lp2-no-repeat-allorder-page-capacity.md), not an independent cipher system. The new SFT constructs a minimizing original 29-rune ordering and checks its exact rank histogram; a full 5-rune permutation oracle matches the derived formula.

| Unknown underlying order | Lower bound on **each** reserved rank's actual source occurrences | Interpretation |
| --- | ---: | --- |
| One secret order over all 55 rune-bearing pages | **348** of 12,815 unequal transitions | Every one of 28 rank codes is used at least 348 times, regardless of the alphabet order |
| Independent ordering at each of nine physical illustrated chapters | **179** of 12,815 unequal transitions | Exact chapter minima **5,12,23,31,11,20,23,54,0** |
| Independently change ordering on every original physical page | **0** guaranteed | This particular support argument cannot exclude page-local alphabet resets |

For the global case the exact minimizing single-rank adjacent pair is original GP **R/EO**; even that one output rank appears 348 times. The **stronger simultaneous-two-rank minimum** is computed by applying \(\min\) rather than \(\max\) to the *touching-triplet and disjoint-quadruplet* regional placements in the earlier exact two-rank-capacity theorem, exhausting every distinct 3- and 4-rune endpoint combination. The fixed endpoint contributions remain unchanged. Each other predecessor chooses its lowest-count permitted region, and the SFT constructs an attaining secret GP ordering and exhaustively validates the dual derivation over every permutation of five toy runes. On original ciphertext the attainable exact minimum for **any two distinct reserved rank labels** is **726 occurrences with one global order** (attaining GP endpoints W/G/R/EO), or **410** with nine independently secret illustrated-chapter orders (minima **14,30,54,68,25,47,56,116,0**). By contrast, with independent ordering at each of the **55** physical rune-bearing pages, **both extra rank labels can simultaneously be unused within *every* page**, an explicit zero-count witness for each page. This is a sharp change in the *support obstruction* under page resets.

Thus the **literal 26 ordinary Latin letters + two never-used or at-most-86-in-band exception codes** cannot explain all original unequal GP29 ciphertext transitions under a stationary global or visual-chapter-reset predecessor-exclusion ordering, *however its 29 underlying runes are secretly permuted*. A page-reset rank ordering survives this particular **support-only** bound, **but not the existing stronger native-GP plaintext-frequency test**: the [prior all-secret single/two-rank maxima](lp2-no-repeat-allorder-page-capacity.md) reject every one of over one million native-GP English/Latin control windows, even granting an independently chosen underlying order and plaintext alphabet on all 55 pages. A different low-frequency source language, frequently changing states during a page, or other transform remains mathematically possible. No authenticated source clue selects a page-specific rank order.

## GP27 previous-ciphertext-only row injection: exact support obstruction

This tests a distinct local finite-state family, not the whole-book enumerative rank code above. Assume each plaintext GP symbol emits exactly one ciphertext rune, the only encoder state is the immediately previous ciphertext rune, and for each previous rune the plaintext-to-successor map is injective. Repeats may be handled separately; the active plaintext alphabet must map into the 28 nonidentical successor runes. No key phase, word-position state, page-index state, variable-length block, or external side information is included in this model.

The original transcription parses to 2,896 words and 12,956 runes. Hyphens and periods delimit words; line and page separators are removed before splitting so words crossing page boundaries remain continuous. The non-runic p50 numeric-table page is omitted from the transcription. The support result is unchanged when page-crossing word transitions are removed.

| Original transition view | Transitions | Repeats | Off-diagonal pairs present | Minimum count among the 812 pairs |
| --- | ---: | ---: | ---: | ---: |
| Within words, preserving page-crossing words | 10,060 | 63 | 812/812 | 3 |
| Within words, resetting at page boundaries | 10,028 | 63 | 812/812 | 3 |
| Within pages, retaining word-boundary transitions | 12,901 | 86 | 812/812 | 5 |
| Continuous page-joined stream | 12,955 | 86 | 812/812 | 5 |

Thus **every one of the 28 nonidentical successors occurs after every one of the 29 possible previous runes**. Even in the strict within-word view, each of the 812 ordered off-diagonal pairs occurs at least three times. Of the 86 book-wide adjacent repeats, 63 are within words and 23 occur across word boundaries. There are 32 within-word transitions that cross physical page boundaries; excluding them leaves the same complete 812-pair support.

### Consequence for GP27

For any 27-symbol source alphabet, an injective one-rune/one-output map from a fixed previous-rune state can use at most 27 of the 28 nonrepeat successors. It must leave at least one successor unused in every row. The original uses all 28 after every previous rune, so **no previous-ciphertext-only GP27 row injection can have produced this corpus**. This is independent of which 27 symbols are selected. A noninjective row map would merge plaintext symbols and therefore require future context, a variable-length code, or side information; that is a different architecture.

A 28-symbol alphabet can biject onto all 28 nonrepeat successors. In particular, a GP28 active alphabet with a separate F repeat/no-op control remains combinatorially possible. The solved p56 F-transparent rule makes that a source-motivated hypothesis, not an established LP2 mechanism. The 63 within-word repeats are compatible with such a control interpretation, but do not prove it. No source-selected 29×28 row permutation or key has been recovered.

### Alphabet-selection guard

The first three LP2 pages contain exactly 729 = 27² runes, but those 729 ciphertext runes use **all 29 GP symbols**. The 27×27 geometry is therefore not, by itself, evidence for a 27-symbol plaintext alphabet. Treat that geometry as a separate route, not an alphabet selector.

### Scope and reproduction

This excludes only the one-symbol/one-rune, injective, previous-ciphertext-only GP27 transducer. It does not exclude GP28 bijections, additional key/phase/position state, variable-length or block enumerative codes, or external side information. The standalone original-input SFT is `node sims/lp2_gp27_local_successor_injection_sft.cjs`.

## p49–p51 256-byte table as a direct repeat-mask sidecar

The original p49–p51 numeric table is a 32×8 array represented by 256 base60 tokens. The p50 numeric-table page is non-runic and therefore omitted from the rune transcription; it is not blank. The repository's conventional base60 byte projection has 256 values in 0–255 with 161 distinct values. The historically proposed f-deleted base59 interpretation also gives 256 values, in 0–251, with 161 distinct values; none of the original tokens contains lowercase `f`.

The 86 repeat positions among 12,955 transitions have `C(12955,86)` possible masks, and both standard lexicographic and colexicographic ranks are 742 bits. The 256-byte table has enough raw capacity to hold such a rank. A bounded direct-sidecar test compared the full table and each natural 128-byte half, in big- and little-endian order, under both base60 and f-deleted base59. For each stream it checked reduction modulo `C(12955,86)`, the low 742 bits, and the high 742 bits; both the direct rank and its corresponding complement were checked. **None of the 144 representations matched either rank.**

This rejects only direct raw combinadic-rank storage. It does not exclude a source-selected transformation, encrypted use, or a different role for the table. Do not expand into arbitrary AES/RSA/hash/PRNG searches without an independent source clue. Reproduction: `node sims/lp2_p49p51_raw_repeat_rank_sidecar_sft.cjs`.

## Direct original-input arithmetic inversion

The cheapest source-legible inverse removes each literal repeated-cipher event and labels each remaining next-cipher choice by its order among the 28 allowed symbols. Two independently simple orders were tried: alphabetically skipping the previous symbol, and cyclic forward step \((C_i-C_{i-1}-1)\bmod29\). Each was evaluated in normal and reversed order, with forward or backward digit significance, producing eight fully specified no-key base28-to-base29 integer conversions. Each physical page supplies an explicit first-symbol anchor; observed repeats are preserved as visible event masks. This is a direct arithmetic-rank diagnostic, **not** a demonstrated length-preserving original cipher.

The opening evaluation concatenates decoded p0 and p1 and scores the first 300 GP runes, since physical p0 has only 262 original runes. The independent holdout scores 200 decoded GP runes from physical p16.

| Register | Eight original decoding outcomes | Genuine solved-native GP comparison |
| --- | --- | --- |
| Original p0→p1 first 300 | IoC **0.033512–0.034916** | 1,173 authentic solved 300-rune windows have minimum **0.055385** |
| Original p16 first 200 | IoC **0.033317–0.037487** | 1,573 authentic solved 200-rune windows have minimum **0.053166** |

**None** of the eight unkeyed variants produces native-GP-looking original plaintext on either independent span. The SFT positively encrypts 300 authentic solved-native GP runes through a real length-expanding base28 nonrepeat transition encoder and recovers all 300 exactly, ensuring that the rank arithmetic itself is operational.

A perfect forward re-encryption of the original rank tape, possible when the observed anchors, exception mask and length metadata are retained, would only establish its internal bijection. It would provide no evidence of Cicada's historical key or source-selected decoder.

## Joint anti-repeat / five-rune echo capacity (Agent30, 24 November 2026)

**New exact conditional obstruction, not a recovered cipher.** The earlier repeat-only cardinality calculation excludes the original page-locked coordinate carriers when their maximum is 323.143652 bits. It does not itself exclude granting another freely chosen binary flag to each of 16 red runs, which raises that maximum to **339.143652 bits**. A joint bound now excludes even this augmented carrier, provided the encoder must reproduce the original **three** equality-statistic constraints for every allowed output.

The canonical 12,956-rune source, with its 2,896 complete printed words and genuine cross-page carries, has 86 adjacent equality events among 12,901 physical-page-local edges (also exactly 86 among all 12,955 continuous edges), 104 five-back equality events among 2,105 word-internal opportunities, and nine **consecutive** five-back hits among 1,290 opportunities. These are the source observations previously reported by `lp2_chain28_lag5_joint_null_sft.cjs`; the new work counts the **joint admissible output codebook**, rather than estimating separate tail probabilities or simulating a first-order chain.

Define an admissible output as any GP29 tape of the same length and fixed original complete-word/page shapes with A≤86 adjacent equalities, H≥104 word-local lag-five equalities, and J≥9 successive lag-five hit pairs. Use the nonnegative weights x=3/16, y=21/16, z=51/16, and the partition function Z=Σ x^A y^H z^J over *all* 29^12956 symbol tapes. Any admissible tape has weight at least x^86 y^104 z^9; hence its count M is at most Z divided by that threshold.

Calculate Z exactly by dynamic programming on the equality partition of the last at most five glyphs (52 possible partitions for five glyphs) and one previous-lag-hit flag. Every existing equivalence class has multiplicity one and a new class has multiplicity 29−k, where k is the number of remembered classes. This accounts for all GP29 symbols without enumerating 29^5 concrete states. Group complete words by length and, for the page-local variant, by their actual omitted page-crossing adjacency edges. The within-word transfer counts factor with the interword edges by global symbol-label symmetry: conditioned on each word's internal equality pattern, each next word's first rune is uniform, so boundary equality events remain independent Bernoulli under the tilted weights. Use integer weights 3 or 16, 21 or 16, 51 or 16 to avoid any floating-point counting.

Two exact concentration refinements strengthen the upper bound. Under the tilted measure the counted interword equalities B have distribution Binomial(b,3/451), for b=2873 page-local or 2895 continuous. Conditional on all internal patterns, summing the geometric slack x^(86−A) over permitted B costs at most the binomial maximum point probability divided by 1−x. Also, among the 251 uncut six-rune words (256 in the continuous model), at least 165 (170) must have zero counted internal adjacent repeats. Condition on which six-rune words have no repeats and all other word patterns. These selected words have exactly one potential five-back echo and no successive-hit pair. Their tilted echo count is binomial with probability yS/(yS+T), where S=28^5−28 and T=29·28^5−S are the counts of GP29 six-rune nonrepeat words with equal and unequal endpoints. The maximum point probability cannot increase with additional independent Bernoulli trials; use the minimum guaranteed subset size. Multiplying its maximum point probability by 1/(1−1/y) bounds the geometric lag-five slack independently of the interword factor. The source pair constraint stays in the transfer matrix and is never assumed independent of H. Every final capacity decision compares exact BigInt products.

| Fixed shape / counted adjacency | Lower bound on lost GP29 capacity, A≤86 and H≥104 | Lower bound, also J≥9 | Extra-bit red/mark/apostrophe carrier (339.143652 bits) |
|---|---:|---:|---|
| 55 physical rune pages | 334.510138 | **339.517516** | insufficient by at least 0.373864 bits |
| Continuous 12,956-rune book | 336.750451 | **341.755290** | insufficient by at least 2.611638 bits |

These are lower bounds on required extra capacity, not the exact joint cardinality. The whole-book continuous contract must allow at least three further binary flags even after granting all 16 invented flags; the physical-page-local contract requires at least one. The source-visible position inventory and label capacity use the previous deliberately permissive coordinate formulas, with all four raised apostrophes at any rune seam of their respective physical pages. The additional 16 binary flags are a hypothetical concession, **not** a discovered physical channel. The inequality holds for any bijection, secret permutation, or encoding rule under this exact universal all-GP29 contract.

**Scope:** an encoder that reproduces these statistics only on some plaintexts (including potentially the observed book), that uses a restricted source alphabet/language, moves the printed word boundaries, changes length, or carries additional authentic side information is not excluded. The original constraints are observations, not authenticated creator instructions. This result is distinct from the earlier repeat-only bound; it does not establish the unknown cipher or yield new plaintext. Do not turn it into a claim against all enumerative encoders.

Reproducer: [`node sims/lp2_joint_repeat_lagfive_codebook_capacity_sft.cjs`](../sims/lp2_joint_repeat_lagfive_codebook_capacity_sft.cjs). Executed on the original repository resource contents with exact 3-symbol seven-rune exhaustive toy equality-partition check and exact source/sidecar integer comparisons; commits `c905e940416d72e3dc1606bfcacdbeb57d25d88d`, `fc357b2897f5a8c84008ddc021c8b2b252394721`. No Windows CI execution is claimed.

## Fixed public-composition transport: source-frame obstruction (Director #3022)

A fixed-composition encoder permits adjacent repeats but fixes output symbol counts across a frame. The period-available [Cover enumerative encoding method, January 1973](https://ieeexplore.ieee.org/abstract/document/1054929) ([paper](https://isl.stanford.edu/~cover/papers/transIT/0073cove.pdf)) generalizes to 29-symbol multiset lexicographic rank/unrank with capacity N!/product(h_i!). A fixed-bit receiver would recover exactly floor(log2(capacity)) bits, retaining leading zeros and rejecting out-of-range ranks. Start and terminate at the actual source frame boundaries. No first-party Cicada instruction selects this construction; the near-uniform output motivates the most economical public quota. The earlier self-contained histogram coder is a different architecture, transmitting the histogram in its rank.

Freeze q=floor(N/29), r=N mod29, q+1 occurrences for the first r canonical GP symbols and q for the rest. Grant any ordering of remainder slots as a necessary relaxation. Test exactly the whole unknown tape, physical pages, nine source sections (p0–2 / 3–7 / 8–14 / 15–22 / 23–26 / 27–32 / 33–39 / 40–53 / 54–55), and intervals between unique large-mark offsets. Ink annotations and punctuation inventory agree; all four partitions cover 12,956 runes.

| Partition | Frames | Canonical balanced | Any balanced order | Balanced frames ≥29 runes | Minimum substitutions to any balanced quota |
|---|---:|---:|---:|---:|---:|
| Whole tape | 1 | 0 | 0 | 0/1 | 208 |
| Physical pages | 55 | 0 | 0 | 0/55 | 1,449 |
| Source sections | 9 | 0 | 0 | 0/9 | 636 |
| Large-mark intervals | 29 | 0 | 3 | 0/16 | 793 |

Three relaxed mark matches have lengths 3, 10, 3 at [848,851), [7960,7970), [9519,9522); none matches the canonical quota. Under iid GP29 these no-repeat short strings have probabilities about .899, .173, .899, respectively. No rank-derived output is examined. The full tape has 399–492 counts against the required 446/447. Even its maximum-capacity balanced type class contains about 62,782.047 log2 codewords, versus 62,940.002 bits for unrestricted same-length GP29 input: at least 158 extra bits would be needed for a universal receiver (illustrative floating-point calculation). Compression may avoid the capacity deficit, but cannot repair the failed original output quota.

**Stronger nonuniform obstruction.** Any shared fixed distribution p with floor/ceiling quotas requires (h_k−1)/N < p_k < (h_k+1)/N. Exact integer cross-products give disjoint intervals for all 29 symbols in each multi-frame partition even after removing all frames shorter than 29 runes. For F: p43 and p7 force p_F > 16/274 and < 2/208; p0–2 and p54–55 force > 33/729 and < 7/308; mark intervals [13,729) and [1552,1860) force > 32/716 and < 4/308. There are additionally 36 same-length physical-page pairs with distinct histograms and four same-length mark pairs with distinct histograms, contradicting a deterministic quota depending only on frame length.

All nine authentic solved GP29 source-section tapes fail balance; five deterministic fixed-quota plants at lengths 29,85,135,270,729 pass exactly, including adjacent repeats. These calibrate the quota predicate, not native payload recovery. Since no independently motivated long frame survives, rank/unrank recovery is not attempted. A single arbitrary whole-book quota or individually signaled frame quotas remain mathematically possible but lack any independent source operand. Reading a quota from ciphertext removes the distinguishing prediction. Retire this fixed public-composition branch; no new inverse, key, or plaintext.

[Reproducer](../sims/lp2_fixed_composition_source_frame_gate_sft.cjs) · [raw exact histograms and witnesses](lp2-fixed-composition-source-frame-output.json). The computational core ran on committed source JSON in connected V8; the standalone Node filesystem wrapper was not separately executed.

## Observable modular terminal state: exact collision obstruction (Director #3225, Agent6, 27 November)

This is distinct from the earlier whole-word/line mixed-radix quotient-carry bounds: it grants the complete ciphertext and the correct **terminal additive state**, and counts the exact remaining local fold ambiguities instead of comparing entire codebook capacities. A terminal additive state can be insufficient even when its value is independently known and the candidate input space for the observed tape is nonempty.

**Frozen conditional sender.** The 27 red thirteen-dot marks on physical p0–55 define successive intervals from corpus offset zero (including the zero-length interval at the p14/p15 coincident marks). This uses the corrected p0 offset 13. The literal dot count motivates trying endpoint state 13 in F29; no authentic instruction establishes that meaning. For each interval the first rune is copied. At a nonrepeat transition use d=(C_i−C_(i−1)) mod29 in 1..28: P=0 and P=28 both emit d=1, and P=1..27 emit d=P+1. Grant the observed repeat positions and the actual plaintext values at those positions as oracle information, a deliberately stronger receiver than a historical decoder; they contribute zero to the state. At each d=1, the P=28 branch adds public weight w_i in F29; the P=0 branch adds zero. The initial state is zero. First test w_i=1; then the period-available, authentic p56 prime-minus-one sequence restarted per frame (hypothesized transfer, not source-selected). Generalize the collision bound to any fixed nonrepeat alias rank and any additive weights independent of the branch decisions. No language or key fitting.

**Theorem (exact pointwise inverse lower bound).** For m alias sites, each binary choice vector b has the same emitted ciphertext, and the terminal state is s=sum(w_i b_i) mod29. If at least 28 weights are nonzero, select 28 such weights. Starting from the reachable set {0}, addition of {0,w_i} grows a proper nonempty subset of F29 by at least one: equality with its nonzero translate would force the subset to be all F29. Thus these 28 weights alone reach every state. Every one of the 2^(m−28) assignments to the remaining sites has at least one completion to the desired terminal state. If fewer than 28 weights are nonzero, at least m−27 zero weights are entirely free for any attainable state. Therefore for m>28 **every attainable state has at least 2^(m−28) distinct preimages**, not merely one state by a pigeonhole average. This holds even with arbitrary known position weights and known initial/terminal state; it does not cover state-dependent branch laws, variable-width representations, source-restricted plaintext or independent extra information.

The original all-rank census on the pinned 12,956-rune tape gives five long intervals in which **every** possible fixed alias rank exceeds 28 occurrences:

| Original global interval | Runes | Minimum alias count over d=1..28 | Minimum distinct preimages for any attainable state and any weights |
|---|---:|---:|---:|
| [1874,3603) | 1729 | 48 | 1,048,576 |
| [3623,5506) | 1883 | 51 | 8,388,608 |
| [6546,7960) | 1414 | 33 | 32 |
| [8059,9519) | 1460 | 35 | 128 |
| [9640,12648) | 3008 | 79 | 2,251,799,813,685,248 |

The actual frozen d=1 sender with prime-minus-one weights admits exactly **10,671,896,890,391,209,266,710,696** preimages at endpoint13 for the last interval (88 ambiguous sites). Exact suffix-DP unranking recovers two distinct 3,008-rune candidates differing at local offset2906 (GP0 vs GP28, whose weight is zero); both reproduce every original glyph and terminal13 with repeat plaintext oracle fixed to GP0. They are algebraic ambiguity witnesses, not language candidates or recovered manuscript prose. The first opening frame [0,13) has no endpoint13 solution for any of 28 alias ranks under either frozen weighting. The source punctuation is independently observable; its proposed state semantics are rejected.

**Controls.** BigInt modular DP exactly matches explicit enumeration of all binary subsets for lengths0–12. A short single-alias plant recovers a unique true branch, while its adjacent wrong terminal state has zero preimages; another wrong state is also unique, so uniqueness alone is insufficient. Eleven independent-offset, native-GP-derived plants use the same lengths and exact repeated-transition positions as the original frames of at least 100 runes that fit the 2,979-rune solved-source tape; the oracle supplies known repeat plaintext values. True path retained in 11/11, true state uniquely identifies only 1/11; the other ten have 2 to 4,739,274,226 candidates. The offsets overlap; do not interpret these as independent statistical samples. The adjacent wrong state remains feasible in 9/11. The long-frame true endpoint fails identification even under known-key/known-state controls. No original language fit or holdout plaintext claim is licensed after this gate fails.

**Decision:** retire a fixed binary fold plus additive F29 terminal register as a lossless GP29 inverse, including arbitrary static alias rank and arbitrary public position weights on these source intervals. To reopen a terminal-state route require a branch-dependent, independently typed state law or a source-authenticated restricted input alphabet/extra information that actually separates the surviving choices. A larger unconstrained register or arbitrary endpoint key sweep is not justified by these results.

[Reproducer](../sims/lp2_terminal_mod29_fold_gate_sft.cjs) · [exact original counts, matched plants and two complete witnesses](lp2-terminal-mod29-fold-output.json). The core and suffix-unranking test ran in connected V8 on pinned repository inputs; the standalone Node filesystem wrapper was not separately run. No unknown plaintext or authenticated key was recovered.

## Variable-length, fixed-repeat rank transport — #3612 (Agent8, 30 November)

The earlier fixed-repeat codebook identity and exact 328/446/679-bit deficits above already cover the core premise. The boundary-enumerative, chapter escape-byte and six-register/interleaved word-exact studies also cover closely related rank/unrank conventions. The distinct remaining question is whether a **shorter source, with no sidecar and preserved leading zero runes**, can be encoded in the full fixed-repeat space and whether historical evidence fixes this length change.

Freeze the entire continuous p0–55 rune tape as one frame (p50 contributes no runes), with decoder-visible n=12956 and r=86. Let M=29*C(n−1,r)*28^(n−1−r). The proposed mixed-radix rank is ((29*lexMaskRank+firstRune)*28^(n−1−r))+successorRank, with ascending predecessor-exclusion successor ranks. This is a bijection on the exact-repeat codebook, not an identified cipher. The full original rank was deliberately **not** extracted: the source gate below fails. The per-page budgets are comparison-only, not alternate decoder trials.

| Framing | Maximum unrestricted fixed-width GP29 payload | Uniformly lost rune capacity |
| --- | ---: | ---: |
| One whole-book frame | 12,888 | 68 |
| 55 page-repeat strata, jointly mixed into one integer | 12,864 | 92 |
| 55 independent page integers | 12,834 (sum of maxima) | 122 |

These widths use exact BigInt comparisons, not rounded logarithms. A self-delimiting variable-length alternative is shortlex: for any length l and GP29 numeral X, encode R=(29^l−1)/28+X. The disjoint half-open intervals [offset(l),offset(l+1)) uniquely encode all finite sequences, including leading F=0 and the empty sequence. In the observed full-book code space this admits **all** lengths 0–12,888, and 14.36% (truncated to basis points) of length-12,889 sequences. For each independently framed original page the maximum *complete* variable-length layer is the same as its maximum fixed width. Thus a reversible expansion exists without extra state, but the length/offset convention itself must be selected. The counting bound does not exclude compressed or native-restricted same-length input.

The historical evidence establishes ordinary positional integer BASE29: [signed 2013 specification and period client witnesses](../resources/external/2013-tcp-server-signed-source.md), 3301→3QO, 30→11, 1033→16I. The contemporary 30→11 participant implementation explicitly uses minimal width rather than a fixed 011 field. Ordinary integer conversion erases leading zero digits: under GP ordinal assignment this erases leading F runes. The independently transcribed nine solved-native sections contain 48 F runes and **43 within-section F→non-F adjacent starts**, each supplying a real distinct native substring pair (F followed by a nonzero rune versus that following rune) with the same integer. None of the nine complete sections starts F, so their whole-section round trips alone would miss this problem. The signed arithmetic example gives neither a shortlex length layer nor a plaintext width, repeat-mask rank order, or successor permutation. Shortlex is a constructive mathematical repair, not an authored instruction.

**Executed calibration:** all nine complete independently transcribed solved-native passages (2,979 total runes) encode and recover exactly using shortlex with lex mask/absolute successor rank. For each control choose the shortest output length accommodating *all* shortlex strings through its native length, with repeat quota floor((n−1)*86/12955). No language fitting. 1,022 exhaustive small lex/colex mask rank/unrank tests and 25,260 exhaustive length-0..3 shortlex controls pass. Three wrong-order readers (colex/absolute, lex/cyclic, colex/cyclic) give 27 outputs: five exact because lex/colex coincide for zero or one repeat, 14 different outputs of the correct length, eight different outputs of a different length. Therefore even an oracle source length would not choose the ordering; all wrong readers are valid shortlex sequences. Native replay demonstrates a possible codec, not its use by the author.

**Decision #3612:** park fixed-repeat shorter/shortlex transport without independent serialization evidence. No new original plaintext or key; no original rank-order sweep. A new source-authored instruction that fixes both the source length convention and the mask/successor rank order could reopen this as an original inverse with withheld frame prediction. The already-tested prior codebooks should not be rerun.

[Read-only SFT](../sims/lp2_fixed_repeat_shortlex_length_gate_sft.cjs) · [complete machine output](lp2-fixed-repeat-shortlex-length-gate-output.json). Core executed against canonical corpus and solved-native bank in connected V8; standalone Node wrapper not separately executed.

## Decision for Director #2273

1. **Retire** fixed-position, three-identity punctuation as the entire side-information channel for unrestricted, length-preserving GP29 enumerative coding with original repeat counts.
2. **Retire** the eight direct unkeyed ordinal/cyclic base28 arithmetic inverses as immediate original prose decoders under the stated original-page framing.
3. **Reject** the one-symbol/one-rune, previous-ciphertext-only GP27 row-injection family. The original uses all 28 nonrepeat successors after every previous rune, including within words and with page resets; a 27-to-28 injection must leave one successor unused. The exact result and SFT are given above.
4. **Reject** the direct raw p49–p51 repeat-mask-rank readout. Across both base60 and f-deleted base59, none of 144 standard lex/colex, endian, whole/half-stream, modulo/bit-window, direct/complement representations matches the original 86-repeat mask. Agent25's independent 32-word/32-row hash and AES receivers also fail; Agent19's row-selection, matrix-vector, and word-position lookup extensions give no language signal.
5. **Bound the original ink-coordinate sidecar.** Agent6's original-source calculation gives at most 323.143652 bits for the 16 red runs, 31 large marks, and four raised apostrophes, below the 325.450254-bit universal GP29 anti-repeat requirement by 2.306602 bits. Stronger pagewise-repeat-profile variants remain short by 16.655953 bits or more. Agent30's joint exact cardinality bound additionally rules out the same channels plus a hypothetical extra independent bit per red run, if the encoder also enforces the original lower bounds on lag-five and successive lag-five echoes on all codewords. This excludes only these stated universal fixed-length all-GP29 coordinate-only contracts, not every use of ink or typography.
6. **Reject the static binary fold with an additive modulo-29 terminal register.** The original red-mark intervals include five in which every possible fixed alias rank has more than 28 ambiguous sites, so every attainable terminal state has multiple preimages for arbitrary known additive weights. Native matched controls fail unique recovery. This is a pointwise ambiguity theorem, independent of global codebook counts. See the #3225 section above.
7. **Keep open only when the source selects a real receiver.** Variable punctuation placement across page boundaries has enough abstract information capacity, but original p51 proves that independently page-local punctuation placement cannot suffice. The direct quote-word 133-address and quote-word→p50 lookup tests do not yield a complete sidecar or key. Quote delimiters, ordinary word separators, p50/image bytes, hidden payloads, moving word boundaries, and English-restricted or variable-length encoders remain outside Agent6's bound. #3612 establishes an exact shorter variable-length rank capacity and lossless shortlex control, but historical BASE29 does not choose its length or ordering convention; this branch remains parked. A GP28 row bijection (possibly with F as a repeat/no-op control) remains possible but still lacks a source-selected row permutation/key. Require an actual period-visible instruction and a forward-replayable receiver before searching keys or adding layers.

**Bottom line:** fixed public composition fails every long original source frame; exact anti-repeat capacity locates the missing operand; the support theorem rules out the simplest GP27 local transducer; the raw p49–p51 table is not a direct combinadic sidecar; and the identified original ink-coordinate channels are insufficient for a universal GP29 anti-repeat code. The original corpus still does not provide a human-discoverable operation capable of recovering plaintext.
