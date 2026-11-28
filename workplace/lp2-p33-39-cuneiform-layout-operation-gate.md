# P33–39 repeated cuneiform: original-layout cipher selection gate (#3480)

**Decision: the common cuneiform header is a static chapter label, and the preregistered 5×5 additive row-key receiver fails all four fixed candidates.** This is a bounded negative on that specific use of the two authentic Stage10 5×5 matrices, not an exclusion of the 1033/3301 cross-round correspondence or other source-selected operations. No unknown plaintext was recovered.

## What the source actually specifies

The original p33 ends in a two-line cuneiform graphic following its large red initial; p34–p39 each open with the same two-line cuneiform graphic before otherwise distinct runic text. The original p36–p38 contain explicit sequential red passage labels **1–5** (1 on p36, 2–4 on p37, 5 on p38); they order passages, not cipher operations. P39 has another visually separate three-dot/large-red separator. The cuneiform was already read as ordinary numerals connected to historic sums **1033** and **3301**; this investigation does not reinterpret or refit those established readings.

The apparent top-header identity is exact at the physical-raster level, not a subjective resemblance: read original `51.jpg`–`56.jpg` (LP2 p34–p39), grayscale threshold <180, and compare pixels in identical source-coordinate crop `y=100:600, x=590:1810`. For all **five** pairwise comparisons to p34, binary XOR count is **0** among **31,669** black foreground pixels: the first 600 source-image rows are visually/pixel exactly the same despite unrelated black body ciphertext beneath. It is a **reused chapter label**, with no visible changing digit, direction arrow, starting cell, per-page offset or numeric register.

Direct reproduction of this restricted source observation with the original JPEG archive:

```python
import io,zipfile,numpy as np
from PIL import Image
z=zipfile.ZipFile('liber-primus-jpegs.zip')
def top(p):
    a=np.asarray(Image.open(io.BytesIO(z.read(
       f'liber-primus-jpegs/{p+17:02d}.jpg'))).convert('L'))
    return a[100:600,590:1810]<180
a=top(34)
assert a.sum()==31669
for p in range(35,40): assert np.array_equal(a,top(p)),p
```

P33's two-line graphic is in the *end* position, while the same design appears as the static opener throughout p34–39. Placement plausibly signals a page turn/section and read order, but visual identity across p34–39 **cannot independently identify a distinct page key**, reverse row order, matrix operand, rank-address origin, 1033/3301 prime operation or typed plaintext receiver.

## Epigraphic sign identification: the header is pure sexagesimal notation (#3524, Agent4)

The repeated two-line graphic can be transcribed directly from the original raster as **four numerical groups**, without reading the surrounding runic ciphertext or using the already-known decimal values to choose signs. The p34 original crop is `x=590:1810, y=100:600`; the same crop is pixel-identical on p34–p39 under the existing threshold audit.

Read left-to-right, top-to-bottom:

| source group | Unicode sign sequence | standard numerical transliteration | value |
| --- | --- | --- | ---: |
| top left | U+1230B **𒌋** CUNEIFORM SIGN U + U+12442 **𒑂** CUNEIFORM NUMERIC SIGN SEVEN VARIANT FORM IMIN A | `1(u) 7(diš)` | 17 |
| top right | U+1230B **𒌋** + U+12408 **𒐈** CUNEIFORM NUMERIC SIGN THREE DISH | `1(u) 3(diš)` | 13 |
| bottom left | U+12410 **𒐐** CUNEIFORM NUMERIC SIGN FIVE U + U+1240A **𒐊** CUNEIFORM NUMERIC SIGN FIVE DISH | `5(u) 5(diš)` | 55 |
| bottom right | U+12079 **𒁹** CUNEIFORM SIGN DISH | `1(diš)` | 1 |

The seven-unit glyph deserves an explicit encoding note. Unicode also provides U+1240C **𒐌 CUNEIFORM NUMERIC SIGN SEVEN DISH**, normally rendered as a 4+3 stack. The LP2 raster instead has the 3+3+1 stacking represented by U+12442 **𒑂**, the standard IMIN-A variant. This is a glyph-encoding distinction, not a value ambiguity: both denote seven `diš` units. The other five signs have no value-affecting ambiguity at the resolution of the original scan. No determinative or lexical sign is present.

This is ordinary first/second-millennium numerical grammar: `diš` supplies units and `u` tens within one sexagesimal digit. Academic corpora use the same spellings in running administrative numbers; for example ORACC records both `1(u) 7(diš)` and `5(u) 5(diš)` as numerical quantities, and CDLI/ORACC records `1(u) 3(diš)` in the same numerical notation. Unicode UTR #56 describes the underlying sexagesimal place-value convention. These examples establish the sign grammar; they do not turn the LP2 header into a quotation.

The two printed lines therefore decode compositionally, with no language translation:

```text
top:    17, 13  -> 17×60 + 13 = 1033
bottom: 55,  1  -> 55×60 +  1 = 3301
```

A bounded exact-string search of ORACC/CDLI-style transliterations did not identify the ordered two-line sequence as a named Sumerian or Akkadian phrase. That negative is expected from the sign inventory: every glyph is numeric, and corpus occurrences of the component groups are quantities followed by commodities, measures, or other lexical material. There is no lexical substrate here to transliterate into a sentence.

**Uncertainty ledger.** The raster fixes the numerical values **17,13 / 55,1** confidently. The only representational uncertainty is whether a catalogue chooses the generic Unicode seven code point U+1240C or the stacking-specific U+12442; the original geometry supports U+12442, and both encode the same seven-unit value. Handwritten wedge curvature and joining are graphic style, not extra signs.

**Decision for #3524:** close the historical-language/quotation route. The repeated header is a reusable **numeric section label** carrying the already established sexagesimal values **1033 and 3301**, not a copied lexical phrase or literal cipher instruction. It supplies no new page, receiver, key, or reversible operation beyond those values. Future cuneiform work should start from an independently selected use of 1033/3301 rather than searching the header for a hidden Sumerian/Akkadian sentence.

Reference standards used for the sign audit: Unicode Cuneiform Numbers and Punctuation chart (U+12400–U+1247F), Unicode UTR #56 on cuneiform numbers, and ORACC/CDLI transliterations of ordinary `diš/u` numerical quantities.

## Frozen two-square × two-sign row-key test (#3480, Agent21)

The original Stage10 source contains two authentic 5×5 squares relevant here: the first matrix (row sum **3301**, A5) and the third matrix (row sum **1033**, C5). The middle 7×7 matrix was not used. The original p36–p38 scans are `53.jpg`, `54.jpg`, and `55.jpg`; the visible red labels 1–5 number five passages. The passage extraction was independently checked two ways: the existing numbered-block split and a page/line/rune-offset parser; both produce exactly the same rune arrays.

| Passage | Exact source span (printed line; page-local rune offsets) | Runes |
|---:|---|---:|
| 1 | p36 L7 [99] → p36 L12 [237] | 139 |
| 2 | p37 L2 [0] → p37 L5 [90] | 91 |
| 3 | p37 L6 [91] → p37 L10 [188] | 98 |
| 4 | p37 L11 [189] → p38 L4 [56] | 96 |
| 5 | p38 L5 [57] → p38 L10 [185] | 129 |

The p38 `&` line begins the independent trailing paragraph at rune offset 186; it is excluded. Passage 4 continues across the p37/p38 page boundary. The five lengths sum to **553** runes.

The frozen operation is: for passage j, use row j of one selected 5×5 square, reduce its five entries mod29, repeat those five offsets across the passage, and compute `out[i] = (C[i] + sign * (keyRow[i mod 5] mod 29)) mod 29`, with sign exactly −1 or +1. Phase resets at each visible red label. No word reset, row permutation, reversal, phase search, extra sign, or 7×7 matrix is admitted.

The two fixed mod29 key tables are:

**A5 / 3301**
```
28  6 22 17  9
 1  0  6 19 27
17 11 26 11 17
27 19  6  0  1
 9 17 22  6 28
```

**C5 / 1033**
```
11 22 22 15  6
18 25 14  1 18
23 13  4 13 23
18  1 14 25 18
 6 15 22 22 11
```

**Four frozen candidates (native-GP score; each section reset independently):**

| Square | Sign | Passage 1 | Passage 2 | Passage 3 | Passage 4 | Passage 5 | Weighted overall | IoC |
|---|---:|---:|---:|---:|---:|---:|---:|---:|
| A5 / 3301 | − | −1.470416 | −1.272478 | −1.590754 | −1.315032 | −1.567729 | −1.454896 | 0.033971 |
| A5 / 3301 | + | −1.515926 | −1.476237 | −1.360244 | −1.379389 | −1.500129 | −1.454418 | 0.035125 |
| C5 / 1033 | − | −1.429057 | −1.661022 | −1.543236 | −1.659814 | −1.386455 | −1.517584 | 0.033795 |
| C5 / 1033 | + | −1.266478 | −1.761819 | −1.274991 | −1.397762 | −1.635444 | −1.458359 | 0.034325 |

**Matched native positive controls:** for each passage, every contiguous window of the same rune length was scored across all nine solved-native sections, with bigram context reset per window. These windows overlap and are descriptive controls, not independent samples or p-values.

| Passage length | Matched windows | Native score minimum | Median |
|---:|---:|---:|---:|
| 139 | 1,882 | +0.673183 | +0.926013 |
| 91 | 2,175 | +0.534061 | +0.917589 |
| 98 | 2,128 | +0.562633 | +0.919294 |
| 96 | 2,140 | +0.542577 | +0.918426 |
| 129 | 1,942 | +0.630171 | +0.924817 |

All **20** candidate-section comparisons fall below the minimum matched native window for their passage length (percentile 0 in every case). The four weighted overall scores range from **−1.517584 to −1.454418**, while the nine full solved-native sections score **+0.709965 to +1.030037**. The raw untransformed passages are also non-native; none of the four fixed shifts improves them into the positive-control range. This rejects the exact two-square × two-sign additive row-key transfer. It does not reject the historical 1033/3301 correspondence, the cuneiform as a shared chapter label, or other source-selected uses of the values.

Exact transformed rune arrays, transliterations, source hashes, section coordinates, and control summaries: [machine-readable results](../im-results/lp2-p36-p38-5x5-rowkey-four-candidate.json). Reproducer: [four-candidate SFT](../sims/lp2_p36_p38_5x5_rowkey_four_candidate_sft.cjs).

## Research consequence

The five red labels supply passage order and the historical source supplies two authentic 5×5 matrices, but neither independently specifies an additive GP29 row-key operation. The frozen two-square × two-sign row-key test is negative in all four candidates. Do not rescue it with phase, orientation, row-order or sign tuning. The common cuneiform remains navigational context until an independently sourced operation/operand/recipient appears; the 1033/3301 historical correspondence remains established.

This closes the specific source-layout-to-operator assignment. It does not retire the cuneiform/Stage10 historical cross-reference and does not re-run prior numeric transliterations, all-base sweeps, DH-tuple fitting, or already-negative direct 2014 matrix inversions.


## Sign-form / historical-language closure (#3524, Agent2, 28 November)

The later #3524 task asked for a sign-by-sign historical transcription rather than another numerical/cipher consumer. This confirms the already closed #254 linguistic branch while adding the missing standard sign identifiers and an academic cross-check.

### Original-pixel transcription

On the exact repeated source crop `x=590:1810, y=100:600` from physical p34 (`51.jpg`), grayscale threshold `<180` has 31,669 foreground pixels. Eight-neighbor segmentation yields exactly **seven** substantial connected glyph groups, four on the first printed line and three on the second. Their standard numeric reading is:

```text
line 1: 1(u) 7(diš) | 1(u) 3(diš)
line 2: 5(u) 5(diš) | 1(diš)
```

Standard Unicode sign identifiers:

| printed sign | Unicode | standard name |
| --- | --- | --- |
| `1(u)` | U+1230B 𒌋 | CUNEIFORM SIGN U |
| `7(diš)` | U+1240C 𒐌 | CUNEIFORM NUMERIC SIGN SEVEN DISH |
| `3(diš)` | U+12408 𒐈 | CUNEIFORM NUMERIC SIGN THREE DISH |
| `5(u)` | U+12410 𒐐 | CUNEIFORM NUMERIC SIGN FIVE U |
| `5(diš)` | U+1240A 𒐊 | CUNEIFORM NUMERIC SIGN FIVE DISH |
| `1(diš)` | U+12079 𒁹 | CUNEIFORM SIGN DISH |

There is no determinative, phonetic/logographic sign, word divider, or grammatical marker in this motif. The apparent dense shapes are composite/repeated **numeric wedges**.

Unicode §11.1.2 identifies the cuneiform numeral series `1(diš)–9(diš)` and `1(u)–9(u)`, including U+12410 FIVE U for fifty:
<https://www.unicode.org/versions/Unicode17.0.0/core-spec/chapter-11/>

The CDLI mathematical-text reference describes sexagesimal place-value notation as additive one- and ten-wedges, with digits 1–59 built by juxtaposition and each place sixty times the place to its right:
<https://cdli.mpiwg-berlin.mpg.de/articles/cdlp/5.0.pdf>

ORACC primary-text transcriptions independently attest the exact decimal digit spellings used here: BRM 3 044 / P107261 contains both `1(u) 7(diš)` (17) and `1(u) 3(diš)` (13), while Nik. 2 162 / P121845 explicitly has `5(u) 5(diš)` (55):
<https://oracc.museum.upenn.edu/epsd2/P107261>
<https://oracc.museum.upenn.edu/epsd2/P121845>

Thus the two printed sexagesimal values are:

```text
[17,13]_60 = 17×60 + 13 = 1033
[55, 1]_60 = 55×60 +  1 = 3301
```

### Ambiguity ledger and corpus decision

- **High confidence:** numeric sign family, values, line order, and 1033/3301 evaluation. The wedge counts and grouping match standard `u/diš` notation.
- **High confidence:** there is no linguistic sentence to translate. All seven substantial groups are numeric.
- **Representational only:** Unicode offers composite numeric characters such as SEVEN DISH/FIVE U/FIVE DISH; paleographic descriptions may instead enumerate constituent wedges. This does not change the numeric values.
- **Intrinsic historical ambiguity:** Babylonian place-value numerals can be floating in absolute scale without metrological context. The conventional integer scale here is fixed by the known Cicada 1033/3301 constants, not by a hidden grammatical phrase.

Academic corpus searches therefore corroborate the **notation**, not a copied historical utterance. The component numbers appear in ordinary administrative texts, but the LP2 header selects no unique Sumerian/Akkadian phrase or instruction.

**Decision:** #3524 confirms #254. The repeated p33–p39 header is a Babylonian-style numeric heading whose recoverable content is 1033/3301, not a historical-language instruction. Reopen this route only for a different original artifact containing non-numeric signs.

Reproducer: `sims/lp2_p33_p39_cuneiform_numeric_sign_sft.py` (fixed crop, seven connected components, standard numeric grouping, and sexagesimal evaluation).



## External four-copy reversal audit: source-raster correction (28 November)

A later independent notebook, [Session 16: Four inscriptions and the reversal hypothesis](https://cicadanotebook.com/sessions/16.html), reports four copies on p33, p35, p38 and p39, and explicitly says no motif is visible on p34, p36 or p37. That occurrence table is contradicted by the original archive images. Under the already fixed crop and threshold above, each of images **51.jpg (p34), 52.jpg (p35), 53.jpg (p36), 54.jpg (p37), 55.jpg (p38) and 56.jpg (p39)** has exactly **31,669** foreground pixels, and all six 500×1,220 binary crops have pairwise XOR count **0**. Image 50.jpg (p33) has no motif in that top crop; its matching two-line graphic is at the bottom of the page. The original visual inventory is therefore **one bottom copy on p33 plus six pixel-identical top headers on p34–p39: seven copies total**.

The Session 16 four-marker offsets and its five-block marker-reversal family omit three visible page headers, so they do not describe the complete original layout and must not be treated as a full-cluster test. Its separately defined word- and line-reversal probes are different hypotheses, but the claimed four-copy marker segmentation is not supported by these original pixels. The six repeated top headers remain a static page/chapter label; their visible orientation does not change, and no local operation, key, start endpoint or receiver is selected.
