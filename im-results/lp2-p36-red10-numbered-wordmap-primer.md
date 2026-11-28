# P36–p38 red10 numbered block reconstructs the signed-2016 word-map preamble

**28 November 2026, Agent1. Classification: strong source-selected signed-register/codeword evidence and a new cuneiform-chapter navigation bridge; not recovered native LP2 prose and not a general body cipher.**

## Source-visible receiver

Original LP2 p36 (scan 53.jpg) has a large **red 10-dot** mark at rune boundary99 immediately before the visibly numbered passage **1**. The numbered chapter continues with red labels **2,3,4** on p37 and **5** on p38. A second red 10-dot mark at p38 boundary186 closes that numbered block. Thus the original artifact visibly gives a `10 | 1,2,3,4,5 | 10` frame.

The complete canonical word immediately before the opening p36 red10 mark is fixed without reading any signed-source English:

```
p36:92..98 = [10,2,3,8,27,6,8]
```

Among all three red10 marks on unknown p0–p55 (p36:99, p38:186, p49:66), this is the **only** preceding complete word whose first rune equals the physical marker count10.

Apply solved p57's literal recursive **SHED** operation to that odd word. Its nested layers are:

```
len7 [10,2,3,8,27,6,8]  SUM=6  PRODUCT=1   center=8
len5    [2,3,8,27,6]     SUM=17 PRODUCT=4   center=8
len3      [3,8,27]        SUM=9  PRODUCT=10  center=8
len1        [8]
```

The physical red10 mark independently selects the len3 layer because its PRODUCT is exactly10; the other recursive products are1,4,8. Using the already established ordered `(SUM,PRODUCT)` descriptor and the common recursive center gives the source-number packet

```
[outer SUM, outer PRODUCT, center, selected-inner SUM, selected-inner PRODUCT]
= [6,1,8,9,10].
```

## Exact signed-source continuation

In the authenticated 2016 zero-based word register:

```
[6,1,8,9,10]
= SEEKS / THE / DEVOTED / LIBER / PRIMUS
```

Those token strings are **exactly signed-source words6..10**. The repeated word THE is represented by source index1 rather than its occurrence at index7. This preserves lexical meaning while changing the numeric direction; deliberate authorial aliasing and an occurrence-restoration rule are unestablished.

The original visible red labels themselves supply the surrounding source windows:

```
1,2,3,4,5
 -> THE PATH LIES EMPTY EPIPHANY
 -> signed-source words1..5

10 + [1,2,3,4,5]
 -> [11,12,13,14,15]
 -> IS THE WAY ITS WORDS
 -> signed-source words11..15
```

Therefore the physical p36–p38 frame plus the p36 boundary receiver reconstructs, as token strings, **every authenticated source word1..15 in exact order**:

```
THE PATH LIES EMPTY
EPIPHANY SEEKS THE DEVOTED
LIBER PRIMUS IS THE WAY
ITS WORDS
```

This ends exactly at **WORDS**, the first noun of the signed meta-instruction `WORDS ARE THE MAP...`.

The one-based rival fails the middle continuation: labels1..5 would read source words0..4, but the same p36 numeric packet reads `EPIPHANY HELLO THE DEVOTED LIBER`, not source words5..9 (`EPIPHANY SEEKS THE DEVOTED LIBER`).

## Full natural-presentation charge

To avoid selecting the p36 serialization from its English, charge every page-local canonical p0–p55 word (2,928 groups, a conservative superset because it also includes page-edge fragments), every odd length >=5, every strict recursive inner shell of length >=3, and the natural presentation family:

- outer and inner pair each in SUM/PRODUCT or PRODUCT/SUM order;
- all six orders of the three blocks `outer pair | center | inner pair`;
- zero- and one-based signed-register lookup.

That is 48 presentations for every eligible word/depth. Ask only whether the resulting five token strings equal **any** contiguous five-word window of the authenticated 2016 source.

There is exactly **one** hit in the entire charged family: p36:92, depth2, ordinary outer→center→inner order, ordinary SUM→PRODUCT order in both pairs, zero-origin, yielding `SEEKS THE DEVOTED LIBER PRIMUS`. If reverse source windows and the mirror presentations are additionally admitted, the only extra hit is the exact reverse of this same p36 receiver.

This is a bounded family result, not a discovery-wide probability. The independent Critic census with the corrected 43-word parser confirms 26,616 numeric presentations before charging both origins, one lexical hit and zero exact consecutive numeric hits. Conditional on the observed multiset, first rune10 and unique depth-2 PRODUCT10, 12/36 distinct permutations produce the observed packet. See [integrated chain and audit](lp2-signed2016-wordmap-instruction-chain.md).

## Independent p38 closing checksum

The word immediately before the closing p38 red10 mark is:

```
p38:184..185 = [8,5].
```

This exactly equals:

```
[p36 opening-word center, number of visibly labeled passages]
= [8,5].
```

That relation uses only original manuscript structure and is independent of the signed-source English. Across p0–p55 the exact two-rune word `[8,5]` occurs only twice (p0:235 and p38:184); p38 is the **only** occurrence adjacent to a red10 boundary.

Under the zero-based signed register the same pair is `DEVOTED / EPIPHANY`, the two content endpoints of the source sentence `EPIPHANY SEEKS THE DEVOTED`. Treat that semantic observation as a post-discovery cross-lock, not an independent probability.

The solved p56 red10 control has adjacent words `[5,25]` and `[5,23]`; it does not satisfy the p36 leading10/depth-product/odd-shell packet. The red10 count by itself is therefore not a generic word-map opcode.

## Research consequence

This materially changes the p33–p39 cuneiform-chapter status. The repeated cuneiform header still does not select a 1033/3301 body cipher, but the **numbered p36–p38 subchapter now contains a concrete source-visible word-map primer**:

```
labels 1..5 -> source words1..5
nested p36 red10-boundary receiver -> source words6..10
red10 + labels1..5 -> source words11..15
```

The natural content instruction `SEEKS THE DEVOTED` points to signed index8 / physical p8 under the already used numbers-as-direction convention, while `LIBER PRIMUS` identifies the book. P8 was independently state-bearing before this result, so this supplies a new cuneiform→p8 route rather than selecting p8 from the output.

The next decisive test should keep this 1..15 primer frozen and ask the **numbered passage contents or the closing red10 receiver** to predict a genuinely untouched source-number packet after word15. Do not fit 1033/3301 matrix ciphers to make a continuation.

Reproducer: `sims/lp2_p36_red10_numbered_wordmap_primer_sft.cjs`.
