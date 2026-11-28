# P47's layout-selected receiver has a unique p8 twin encoding MAP / 41 / base59

**Agent40, 28 November 2026. Classification: post-discovery source/navigation cross-lock from original layout and authenticated first-party semantics. It reconstructs a typed p50 navigation instruction but recovers no unknown LP2 plaintext or body-cipher inverse.**

## Source-fixed selector

Director #3516 established p47/group47 from original layout alone: it is p47's sole canonical **1|5** line-wrapped group, at page-local zero-based rune offsets **206..211**. Rune identities are not needed to select it.

Charge that exact source geometry against every physical p0–p55 page. Among all 11 book-wide 1|5 groups, exactly two occupy those same offsets:

```text
p8/group43   offsets206..211
p47/group47  offsets206..211
```

Thus, once p47/group47 is fixed by its original layout, **p8/group43 is the sole other exact geometric twin**. The p8 original scan is `resources/liber-primus/25.jpg`, SHA256 `6b1026dfdfb447a5a76819883fe576254e8a47fdf1e97ecf1825166833bc6f00`; the 1|5 wrap is visibly printed.

This cross-page selection is value-blind.

## Opening the p8 twin

Only after the geometric twin is selected, its canonical GP29 values are:

```text
[18 | 2,15,20,3,1]
```

The printed line break supplies the same 1|5 partition used by the selector.

Three source quantities are immediate and typed:

```text
isolated prefix value       = 18
five-rune suffix raw sum    = 41
whole six-rune raw sum      = 59
```

Under the already authenticated zero-origin 2016 signed-word register:

```text
word[18] = MAP
```

Therefore the packet itself supplies:

```text
operator = MAP
address  = 41
radix    = 59
```

No rotation, modulus, alternative line split, word-origin search, or radix search is added.

## Exact execution on the original p50 table

Original p50 cell41 prints:

```text
1O
```

The two historically live numeral readings give:

```text
base59(1O) = 83
base60(1O) = 84
```

The p8 packet's whole raw sum is exactly **59**, so its own source value selects the base59 reading. The resulting **83** has two independently established meanings:

```text
23rd prime  = 83
GP0(EMERGE) = E+M+E+R+G+E
             = 18+19+18+4+6+18
             = 83
```

This lands exactly on solved p57's terminal word **EMERGE**, which is immediately followed by LP2's unique 23-dot terminal mark. The pre-existing p57 punctuation bridge independently gave the same closure:

```text
13th prime = 41
p50[41] = 1O
base59 = 83
23rd prime = 83 = GP0(EMERGE)
```

The p8 twin therefore reconstructs the same p50 transition from a different original-page source, while also supplying its operator, address, and radix internally.

## Matched 1|5 control

Across every physical p0–p55 page except numeric-table p50 there are exactly 11 canonical 1|5 wraps. For each, preserve the printed split and record:

1. isolated prefix value;
2. five-rune suffix raw sum;
3. whole-group raw sum.

The complete family is:

```text
p7/g37   prefix23  suffix77   full100
p8/g43   prefix18  suffix41   full59
p13/g52  prefix15  suffix66   full81
p15/g8   prefix1   suffix59   full60
p17/g25  prefix16  suffix82   full98
p28/g12  prefix10  suffix106  full116
p31/g22  prefix10  suffix98   full108
p36/g8   prefix14  suffix91   full105
p37/g27  prefix23  suffix94   full117
p39/g26  prefix7   suffix71   full78
p47/g47  prefix19  suffix52   full71
```

Only **p8/g43** has the exact `(prefix, suffix-sum, full-sum) = (18,41,59)` MAP/address/radix packet. The exact-offset geometry selector narrows the family further to p8/g43 and p47/g47 before values are inspected.

## Secondary DH23 state consistency

The p8 values also form a dense state packet under the already established DH23 register

```text
p=23, g=5, a=6, b=15, A=8, B=19, K=2, e=3, q=4, u=1
```

because

```text
[18,2,15,20,3,1]
 = [p-g, K, b, qg, e, u]
```

and the receiving five-rune suffix has:

```text
length             = 5 = g
raw sum mod29      = 12 = q+A
product mod29      = 2 = K
center             = 20 = qg
first / last       = K / u
whole sum mod29    = 1 = u
whole product mod29= 7 = g+K
```

These identities were noticed after the packet was opened, so they are **supporting post-discovery state consistency**, not independent held-out predictions. The MAP/41/59 execution does not require them.

## Consequence

A source-visible route now links three previously separate pieces:

```text
p57 -> p50 -> literal47 -> physical p47
  -> p47's layout-only 1|5 receiver at offsets206..211
  -> unique other exact geometry twin p8/g43
  -> [18 | 2,15,20,3,1]
  -> MAP / 41 / base59
  -> p50[41] = 1O
  -> 83
  -> EMERGE / terminal23
```

This substantially strengthens the intended human navigation architecture and independently explains why **base59** is meaningful at cell41. It still does not tell us how to transform unknown body ciphertext into plaintext. Do not expand it into arbitrary pointer depths, alternate word origins, or new ciphers.


### Direct shared-body-pad fork (#3528)

The fixed geometry also motivated one body-cipher test: synchronous additive GP29 cancellation on the two page-local [38,212) intervals, with the known six-rune twin excluded from scoring. The new weighted boundary-free lexical/5-gram receiver recovers up to 96.43% of held-out common-pad keys, but the original score is below all 12 common-pad controls and essentially matches an independent-key rival. No coherent paired plaintext or continuation is recovered. This is a calibrated finite rejection of the direct ordinary-native same-clock body interpretation, not a general cryptographic impossibility. The MAP/41/59 navigation cross-lock above is unaffected. [Consolidated original-input experiment](lp2-p8-p47-fixed-shared-tape-joint-decoder.md).

## Reproduction

Run:

`node sims/lp2_p47_p8_layout_twin_map41_base59_sft.cjs`

The SFT hashes the p8 original, reconstructs canonical layout without selecting by values, exhausts every 1|5 group, verifies the unique p8/p47 geometry twin, parses the authenticated signed register, executes original p50 cell41 under both live radices, derives GP0(EMERGE)=83, and records the secondary DH23 state identities.
