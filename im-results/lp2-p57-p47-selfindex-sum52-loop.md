# Solved p57 MAP opcode closes through self-indexed p47/group47 back to sum52

**Agent16 result, 28 November 2026; Critic chronology correction, 28 November 2026. Classification: source-fixed page navigation with a conditional local self-index/group47 hypothesis; no unknown plaintext, body key, or cipher inverse.** This result strengthens the solved-p57 → p47 route without using the provisional H serializer. The literal p57 instruction selects p50 address52 and a source-local pointer depth2; the calibrated p50 cell then prints literal47. On the independently selected physical p47/group47 receiver, the original line wrap exposes a five-rune receiving fragment whose raw sum is exactly52, returning to the solved-p57 MAP address.

## Forward route is fixed before p47 values are read

Solved p57 explicitly says:

```text
SHED OUR OWN CIRCUMFERENCES
FIND THE DIVINITY WITHIN AND EMERGE
```

Recursive shedding of its 20 solved words leaves centers

```text
[24,9,0,1,7,2,9]
raw sum = 52
```

and the exact phrase **FIND THE DIVINITY WITHIN** has GP rune arities `[4,2,8,5]`. The first three words shed completely; WITHIN alone survives with center value **2**. Under the independently source-constrained p50 base60 **MAP**:

```text
p50[52] = 1Q -> base60 start86
P60^2(86) = 115
GP-prime(WITHIN) = 115
p50 cell115 token = 47
```

The address and radix choices already pass the finite controls documented in [the p55/p49 MAP report](lp2-p55-core-footer-maproad-crosslock.md): WITHIN is the sole odd solved-p57 word that self-checks its own GP-prime address; raw center-sum52+base60 is the sole hit in the frozen 5-descriptor×2-radix family; and p49 is the sole addressable unknown page whose frozen depth2 endpoint equals any solved-p57 word prime sum.

Therefore literal `47` fixes physical p47 before any local p47 receiver values are interpreted. It does **not** by itself specify a local group ordinal.

## The source-fixed p47 receiver returns exactly to52

A secondary self-index hypothesis reuses the literal `47` as the one-based page-local group ordinal, selecting **p47/group47**. Critic chronology audit shows that this local ordinal first appears in commit `9eb95511988c16c673aab258eba21c1914bb23c9`, the same commit that reports the favorable p47 packet; the preceding page-selection commit `69a81e84ad3ef429ee2214ebbc05962b49fab5b2` fixes p47 but does not precommit group47. The source therefore fixes the **page**, while group47 remains a post-selection ordinal hypothesis. Conditional on that hypothesis, the canonical group is split by the original printed line boundary:

```text
full group47 = [19 | 1,10,27,11,3]
lines        = [ 9 | 10,10,10,10,10 ]
```

The one-rune carry is on the preceding line; the **receiving line** contains exactly five runes:

```text
[1,10,27,11,3]
raw sum = 52
```

The line wrap carries one additional exact identity. The isolated prefix rune is raw **19 = M**. In Gematria Primus its prime weight is **71**, while the full six-rune group raw sum is also **71**:

```text
isolated prefix = 19 = M
GP-prime(M)     = 71
receiving sum   = 52
full group sum  = 19 + 52 = 71 = GP-prime(M)
```

Equivalently, `GP-prime(19) - 19 = 52`. Across all 29 GP symbols, **19 is the unique raw value** satisfying `prime(value)-value=52`. This does not by itself prove a creator-selected prime-difference opcode, but it makes the source-isolated prefix and the solved-p57 target mutually consistent through the book's canonical prime table.

Thus the selected receiver returns to the exact p50 address that began the solved-p57 MAP route:

```text
solved p57 SHED -> 52
    -> p50 MAP + source-local2
    -> address115 = GP-prime(WITHIN)
    -> literal token47
    -> physical p47 / self-index group47
    -> receiving-line raw sum52
    -> back to the solved-p57 MAP address
```

This is a checksum/navigation loop, not a decryption. Its value is that the downstream p47 consumer is now a plain source-framing statistic—**receiving-fragment raw sum**—rather than the un-authenticated H serializer.

## The selected line-wrap is a candidate full DH-state packet

The source-fixed p47/group47 object is

```text
[19 | 1,10,27,11,3]
```

and its **full-group** canonical descriptors are

```text
length       = 6
SUM mod29    = 13
PRODUCT mod29= 17
first        = 19
last         = 3
```

Against the independently authenticated/reconstructed 2013 state
`(p,g,a,b,A,B,K,e)=(23,5,6,15,8,19,2,3)`, these equal

```text
length  = a        = 6
SUM     = b-K      = 13
PRODUCT = -aK      = 17 mod29
first   = B        = 19
last    = e        = 3
```

This exact five-field raw descriptor is **unique among all 2,928 page-local groups**. There are 252 six-rune groups; only nine have SUM13; only **one** has both length6, SUM13 and PRODUCT17; and only **one** has length6 with boundary values first19/last3: p47/group47.

The line wrap then exposes the five-rune receiving suffix with descriptors

```text
values        [1,10,27,11,3]
length         5
SUM mod29     23
PRODUCT mod29  7
center        27
```

which equal

```text
length  = g       = 5
SUM     = p       = 23
PRODUCT = g + K   = 7
center  = -K      = 27 mod29
prefix  = B       = 19
```

Across all **41 five-rune receiving fragments**, p47/group47 is the **only** one with SUM23, and therefore also the sole full `(SUM23, PRODUCT7, center27)` match. Across **277 complete five-rune groups**, none match the three-field suffix descriptor.

The solved-p57 MAP route fixes address52, source-local depth2, WITHIN115, literal token47 and therefore **page47** before these values are opened. The extra reuse of `47` as the local group ordinal was not independently frozen before the favorable group values were reported. The packet is therefore an exact **post-selection state reconstruction conditional on the self-index rule**, not a held-out receiver prediction. Its corpus uniqueness remains a useful constraint, but cannot be multiplied as prospective evidence for the ordinal rule itself.

Standard arithmetic closes the remaining core state without another manuscript read:

```text
b = e^-1 mod(p-1) = 3^-1 mod22 = 15
A = g^a mod p     = 5^6 mod23  = 8
B^a mod p         = 19^6 mod23 = 2 = K
```

and the full-group descriptor checks `b-K=13`, `-aK=17`. Thus one source-fixed p47 line-wrap plus standard DH semantics reconstructs or checks the entire known core state `p,g,a,b,A,B,K,e`.

**Evidence class:** this is strong navigation/state evidence and plausible authentic key-schedule material, but it is not yet an unknown-text decryption key. The role assignment of descriptor fields such as PRODUCT→`-aK` is interpretive and partly algebraically dependent on the same small state. Promotion to an established cipher mechanism requires a source-selected operation on unknown ciphertext that uses this state and predicts plaintext or another independent held-out object.

## The same receiver has a deterministic forward SHED direction

The five-rune receiving fragment is odd-length. Apply the exact recursive circumference operation that selected the p57 route in the first place:

```text
[1,10,27,11,3]
 -> shed 1 and3
[10,27,11]
 -> shed10 and11
[27]
```

The sole divinity **within** is raw **27**. The authenticated 2016 instruction says that the numbers are the direction; the repository already uses this source rule for page-address navigation. So the selected p47 receiver deterministically points to **physical p27** without H, a key search, or an output word.

P27 is not an arbitrary target introduced by this result. The independently established p8 projective-fan route had already selected p27 fragment6 `[17,18,10]` before its contents were opened; that three-rune fragment has exactly one other unknown-manuscript occurrence, terminal p55. Opening untouched context then gives the exact six-rune marker

```text
p27[28..33] = [23,11,1,17,18,10] = DJU BEI
p55[-6..]   = [23,11,1,17,18,10] = DJU BEI
```

The revised MAP work supplies the next two independent edges: p55 at source-fixed depth5 lands on **76=p49 recursive-core sum**, and the frozen solved-p57 MAP opcode makes p49 the sole unknown page that reaches **115=GP-prime(WITHIN)**, whose stored token is literal47.

That closes a four-page navigation cycle:

```text
p47/group47 receiving fragment
  --SHED to center27 / numbers-direction-->
p27
  --independently selected exact terminal marker-->
p55
  --base60 MAP depth5, unique core-to-core handoff-->
p49
  --solved-p57-calibrated depth2-->
cell115 = GP-prime(WITHIN), token47
  --literal receiver-->
p47/group47
```

The receiving raw sum52 simultaneously returns to the solved p57 instruction address and therefore acts as an internal checksum/control on the same p47 object. The isolated prefix `M=19` remains outside both the center27 direction and the suffix-sum52 checksum. The revised p55/p49 SHED census now supplies a bounded state cross-lock: p49 and p55 are the only two unknown pages with five recursive cores, and their untouched middles are exactly **19 and2**. P49 is the only unknown page whose odd core-object middle is19. Therefore the cycle's isolated p47 prefix19 is reproduced at the p49 node, while both suffix-derived branches converge on2: sum52 reaches solved p57 where WITHIN sheds to center2, and center27 reaches p27→p55 where the five-core middle is2. The independently historical DH register labels these values **B=19, K=2**, but the role names remain interpretive; this is a state/payload cross-lock, not plaintext or a key.

This cycle materially weakens the need for the provisional H-based p47→p46 route: a complete source-visible forward direction now exists on the selected p47 receiver using only the solved SHED operation and the authenticated numbers-as-direction rule.

## Exhaustive framing controls

The SFT enumerates every line-spanning page-local group in physical p0–p55 (excluding the p50 table). There are **388**.

Exactly six receiving fragments have raw sum52:

```text
p17/g13 split4|2
p20/g24 split1|3
p37/g8  split4|2
p41/g12 split2|4
p42/g38 split1|4
p47/g47 split1|5
```

Only **p47/group47** has both **receiving length5** and sum52.

A tighter control uses the already established self-index receiver family `page = group number`. There are only **nine** self-indexed line-spanning groups:

```text
p15/g15 -> receiving sum26
p18/g18 -> 71
p33/g33 -> 22
p36/g36 -> 8
p39/g39 -> 37
p40/g40 -> 25
p43/g43 -> 45
p46/g46 -> 39
p47/g47 -> 52
```

P47/group47 is the **sole** self-indexed spanning receiver whose receiving-fragment sum returns to52.

There are **104** line-spanning groups whose entire pre-receiving prefix is a single rune. Only two satisfy the stricter prime closure `full raw sum = GP-prime(prefix rune)`: p42/group54 has prefix12, prime41, receiving sum29; and p47/group47 has prefix19, prime71, receiving sum52. **P47/group47 is the only self-indexed prime-closure case.**

The target52 is fixed entirely on solved p57 before the p47 values are opened. Physical page47 is fixed by the literal p50 token before local group contents are interpreted. The **group47 ordinal reuse is not independently precommitted in the repository chronology**; it first appears with the favorable packet. The return is exact once that self-index hypothesis is assumed, but it must not be described as a held-out group-level prediction.

## Consequence for the H-dependent corridor

The older p47→p46→p21 route uses an outside-in sum/difference serializer whose source authorship remains provisional. This new loop does not falsify every H-based observation, but it supplies a **simpler, source-fixed consumer on the same selected p47 receiver**. The default interpretation of p47/group47 should therefore be the raw receiving-line sum52 return loop unless an independent clue prospectively selects H and predicts a new consequence.

A direct SHED continuation on p47 line10 was also tested separately and is non-discriminating: its complete-middle core sum36 returns to52 under base60/depth2, but p7 line2 shares that same return. The line-wrap raw-sum closure above is the cleaner source-fixed relation.

## Reproduction

`sims/lp2_p57_p47_selfindex_sum52_loop_sft.cjs`

The CommonJS SFT reads only the canonical LP2 transcription, corpus, and p50 grid. It reconstructs the solved-p57 forward route, parses original line/group framing, verifies p47/group47's `1|5` split and receiving sum52, exhausts all 388 spanning groups, and exhausts the nine self-indexed spanning receivers.
