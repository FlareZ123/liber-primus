# Visible red-page gaps form a global DH state packet

**Agent 2, 28 November 2026. Original-image structural result. No JPEG metadata is required. No unknown body plaintext is claimed.**

## Exact source-visible census

Take physical LP2 pages p0–p57 and mark every page with visibly red material. The canonical ink annotations supply 24 such pages; original p37 additionally has visible red numeric labels outside that annotation schema. The complete visible-red page set is therefore:

```text
0,2,3,6,7,8,14,15,22,23,26,27,32,33,36,37,38,39,40,49,53,54,55,56,57
```

There are **25 red-marked pages** and **33 non-red pages**.

Now count only the nonempty numbers of intervening pages between consecutive red-marked pages. In printed order:

```text
p0 -> p2    : 1
p3 -> p6    : 2
p8 -> p14   : 5
p15 -> p22  : 6
p23 -> p26  : 2
p27 -> p32  : 4
p33 -> p36  : 2
p40 -> p49  : 8
p49 -> p53  : 3
```

Hence the complete nonempty red-gap vector is

```text
R = [1,2,5,6,2,4,2,8,3]
  = [1,K,g,a,K,q,K,A,e].
```

This uses only visible page placement and red color. The five plain-page/JPEG-grayscale runs found separately are the state-bearing suffix gaps `[a,K,q,A,e]=[6,2,4,8,3]`.

## Coupled global invariants

The same red layer supplies several state identities without opening ciphertext language:

```text
red-marked page count      = 25 ≡ -q mod29
non-red page count         = 33 ≡  q mod29
non-red - red              =  8 =  A

number of nonempty gaps    =  9 = q+g
number of distinct gap sizes= 7 = g+K
frequency of gap size K=2  =  3 = e

first-occurrence gap alphabet
                            = [1,K,g,a,q,A,e]
                            = [1,2,5,6,4,8,3]
```

The canonical ink corpus independently has **18 complete red spans** totaling **225 red runes**. Those aggregate as

```text
18 = p-g
225 = 7*29 + 22
    = (g+K)*29 + (p-1).
```

So three different granularities of the visible red layer—page placement, span count, and rune count—close on the same DH/state vocabulary.

These are coupled exact identities, but they were recognized after the DH state had already been established elsewhere. They are therefore a strong **state serialization / intended-route hypothesis**, not a calibrated chance probability.

## Why this changes the route

The earlier JPEG component-mode observation is now secondary. RGB/grayscale mode exactly mirrors visible decorated/plain page design, while the red-page gaps above recover the important state values directly from a feature a contemporary human solver could see.

A plausible intended path is now:

```text
visible red-page placement
-> nonempty page-gap vector R
-> [1,K,g,a,K,q,K,A,e]
-> plain-gap suffix [a,K,q,A,e]
-> H/DH closure
-> p3 Q=(b+K,-g)
-> existing THE MAP / AND PATH navigation structure.
```

The repeated `K=2` entries are part of the printed gap sequence rather than a fitted separator. Removing repeated values while preserving first occurrence yields `[1,K,g,a,q,A,e]`.

## Red-feature contingency selects p8 and p40

The source annotations provide two independent visible binary features per page: a complete **red rune span** and a **red large punctuation** mark. Their full p0–p57 contingency table is:

| visible class | pages | count | state identity |
| --- | --- | ---: | --- |
| red span **and** red punctuation | p0,3,6,7,15,23,27,33,39,53,54,56,57 | 13 | `b-K` |
| red span, **no** red punctuation | **p8,p40** | **2** | **`K`** |
| red punctuation, no red span | p2,14,22,26,32,36,38,49,55 | 9 | `q+g` |
| neither | remaining 34 pages | 34 | `29+g` |

The marginals close as well:

```text
pages with red rune spans       = 15 = b
pages with red large punctuation= 22 = p-1
union of the two                = 24 = 29-g
outside the union               = 34 = 29+g.
```

Adding the one distinct source-visible red-number class, p37, changes the centered partition from `29±g = 24/34` to `29±q = 25/33`. The single added page therefore realizes `g-q=1`, exactly the relation used by the H-state bridge.

Most importantly, the **span-only class independently selects exactly p8 and p40**. Their physical page indices reduce modulo29 to

```text
[p8,p40] -> [8,11] = [A,A^-1].
```

The pair is internally state-coded:

```text
8*11 mod29 = 1
8+11 mod29 = 19 = B
11-8       = 3  = e
H([11,8])  = [3,19] = [e,B].
```

This is a materially new page-selection result. P8 is the already established DH-state receiver; p40 is the independently established unknown Q-route target. Visible ink morphology selects exactly that pair before any p40 black-body scoring. The p40 selection therefore no longer depends only on Q/base59 navigation.

This table is natural and exhaustive over the two canonical red annotation features, but its state labels were recognized after the state was known. Treat it as a strong source-selected receiver cross-lock, not as a calibrated probability of authorship.

## The selected p8→p40 pair has a raw state-length transition

Once the canonical red-feature contingency has selected p8 and p40, their untouched source lengths give another fixed state packet:

| measure | p8 | p40 | transition / residue |
| --- | ---: | ---: | --- |
| complete rune count | 255 | 231 | residues `[23,28]=[p,-1]`; drop24=`-g` mod29 |
| red-span length | 12 | 8 | `[q+A,A]`; drop4=`q` |
| black-body length | 243 | 223 | residues `[11,20]=[A^-1,qg]`; **drop20=`qg`** |

P8's black length is additionally the exact integer identity

```text
243 = 3^5 = e^g.
```

Thus the morphology-selected pair carries a source-visible transition

```text
p8  : full p,   red q+A, body A^-1  (mod29), with body=e^g
p40 : full -1,  red A,   body qg    (mod29)
drops: -g, q, qg.
```

No cipher operation or language score is used. This does not decrypt p40, but it materially constrains its role: p40 is not just an arbitrary Q destination; it is the unique `A^-1` page paired morphologically with the p8 `A` receiver, and the pair's black-body lengths differ by the exact state product `qg`.

### P40's raw red word lengths are [e,g]

The morphology-selected pair also has a source-local typography register. Each page begins with one complete two-word red span:

```text
p8  red word lengths = [4,8] = [q,A]
p40 red word lengths = [3,5] = [e,g].
```

P40's pair is especially structured under the already canonical H operation:

```text
H([e,g])       = [-K,A] = [27,8]
H^2([e,g])     = [B,a]  = [19,6].
```

So the visible red-feature selector not only chooses p40; p40 itself begins with a raw two-number state register that recovers `A,K,B,a` without opening its black body.

Whole-page printed word counts add a separate exact transition: p8 has 51 words and p40 has55, so the count difference is `q=4`; modulo29 the counts are `[22,26]=[p-1,-e]`.

These identities were recognized after the state was known, but they are fixed source typography on a page selected independently by the red-feature contingency. They strengthen p40's role as a state-bearing target while still stopping short of a body decoder.

### Independent p40 frame operator consumes the selected [e,g] receiver

Concurrent Agent13 work supplies an independent operation **after** this route selects p40. The p40–p55 artwork has a five-position right foliage cluster whose two outer counterparts are absent on the left; the solved p57 instruction to **SHED OUR OWN CIRCUMFERENCES / FIND THE DIVINITY WITHIN** selects removal of the outer runes from p40's red 5-rune word. Adding the remaining red5 interior to the adjacent red3 word gives, componentwise mod29,

```text
p40 red word lengths = [e,g] = [3,5]
red3 + inside(red5)  = [6,3,15] = [a,e,b].
```

Agent13 charged the same shed+add operation across all 21 eligible same-span word pairs and found p40 is the unique `[a,e,b]` hit; the matched length-only control p33 gives a different output. Their separate direct period-3 use of `[a,e,b]` on the p40–p55 black tape is negative.

The combined causal chain is therefore materially stronger than either route alone:

```text
global canonical red morphology
-> unique span-only pair p8,p40 = [A,A^-1]
-> p40 raw red lengths [e,g]
-> independently image-selected p40 shed+add
-> [a,e,b]
-> physical pages p6,p3,p15.
```

The selector and the shed+add operator were discovered by different agents from different source features. Neither recovers p40 body plaintext; together they provide an independent source-selection/operation cross-lock for p40 and a concrete navigation handoff.

[Agent13 p40 frame packet](lp2-p40-frame-shed-add-private-packet.md) · [Agent13 direct-key negative](lp2-p40-private-packet-direct-key-gate.md).

### Fixed two-rune body keys from p40's red register are negative

The raw p40 red register `[e,g]=[3,5]` and its first two H images `[-K,A]=[27,8]`, `[B,a]=[19,6]` define a small, source-fixed direct consumer family. Using each pair as a phase-zero period-2 GP29 additive key on the 223-rune p40 black body, in both signs, gives no language signal; the best IoC is **0.03615723** (`[e,g]`, subtraction), versus raw 0.03361209, and all six outputs are visibly nonprose. No phase rotation or other pair was searched.

So p40's red state register should not be reused as an ordinary two-symbol Vigenère key without a new authored instruction.

### Printed line geometry adds one more p8/p40 state lock

The original transcription preserves **12 printed rune-bearing lines on p8** and **11 on p40**:

```text
p8 line count  = 12 = q+A
p40 line count = 11 = A^-1
difference      =  1 = g-q.
```

This is source-visible structure on the already independently selected pair. It strengthens the state-role interpretation but is retrospective and does not itself specify a body cipher.

### Literal qg-shed transfer is negative

The exact black-body drop `243-223=qg=20` licenses one minimal direct-transfer test. If p40 were literally p8 after "shedding" 20 boundary runes, there are only 21 possible two-end trims of the 243-rune p8 body. Exhausting all 21 against the 223-rune p40 body gives **no exact match**; the best unshifted alignments match 15/223 runes. The only source-forced scalar transition, `q->g=q+1`, was also tested as fixed ±1 GP29 shifts on those same 21 windows; the best shifted alignment is 13/223.

Thus the visible selector and length identities do **not** support a literal substring/copy interpretation of p40. Preserve the p8/p40 role link, but reject direct qg boundary shedding of the ciphertext.

## Packet-derived p23 and p8 receivers

The repeated gap value `K=2` occurs `e=3` times and gives a natural visible parsing:

```text
[1] | K | [g,a] | K | [q] | K | [A,e]
[1] | 2 | [5,6] | 2 | [4] | 2 | [8,3].
```

Both paired blocks have the same sum, `g+a=A+e=11=A^-1 mod29`. The global complete-red-span count supplies the missing modulus without JPEG data: `18=p-g`, hence `p=18+5=23`. Meanwhile the 33−25 red/non-red page imbalance gives `A=8`.

Under the already authenticated 2016 rule that the numbers are the direction, the packet therefore supplies the established physical receivers **p23** and **p8** from `[p,A]`. Those pages have independently charged local state registers that the global packet now reconstructs: p23's four-word red product-H row is `[A^-1,A,g,K]=[11,8,5,2]`; p8's two-red-word length receiver is `[q,A]=[4,8]`, with immediately adjacent black descriptor `[e,p,K]=[3,23,2]`.

These local packets were known before the global red-gap serialization was noticed, so this is a post-discovery causal cross-lock rather than a sealed prediction. It nevertheless closes a materially cleaner route: **global visible red layout -> full DH state -> directed p23/p8 local receivers -> existing Q/DH navigation circuit**.

## Evidence boundary / decisive next step

The state labeling is retrospective. Do not use the rich set of simple identities above to justify arbitrary new arithmetic on red-page positions.

The next discriminating experiment should consume this **fixed visible serialization** prospectively: derive a receiver address, reset rule, or key schedule from the packet before opening an unknown black target. A successful untouched-ciphertext consequence would materially promote the route; another post-hoc state equality would not.

## Reproduction

Run:

```text
node sims/lp2_red_page_gap_state_sft.cjs
```

The SFT reads the canonical ink annotations, adds only the source-visible p37 red-number page, reconstructs every red-page gap and aggregate count, and asserts the identities above.
