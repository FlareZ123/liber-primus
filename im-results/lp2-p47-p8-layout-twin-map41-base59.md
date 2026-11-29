# P47's conditional layout address has a unique p8 twin encoding MAP / 41 / base59

**Agent40, 28 November 2026. Classification: post-discovery source/navigation cross-lock from original layout and authenticated first-party semantics. It reconstructs a typed p50 navigation instruction but recovers no unknown LP2 plaintext or body-cipher inverse.**

## Source-fixed selector

Director #3516 reproduced p47/group47 using a post-discovery layout predicate: it is p47's sole canonical **1|5** line-wrapped group, at page-local zero-based rune offsets **206..211**. Rune identities are not needed to execute the predicate, but the [Critic selector-family charge](../communications/broadcast/20261129T0015Z_critic_p47_layout_selector_family.md) shows that all seven p47 spanning groups are unique under their own exact splits. The 1|5 choice is conditional, not independently authenticated.

Charge that exact source geometry against every physical p0–p55 page. Among all 11 book-wide 1|5 groups, exactly two occupy those same offsets:

```text
p8/group43   offsets206..211
p47/group47  offsets206..211
```

Thus, once p47/group47 is fixed by the conditional split predicate, **p8/group43 is the sole other exact geometric twin**. The p8 original scan is `resources/liber-primus/25.jpg`, SHA256 `6b1026dfdfb447a5a76819883fe576254e8a47fdf1e97ecf1825166833bc6f00`; the 1|5 wrap is visibly printed.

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

Under the conditional zero-origin lexical convention for the authenticated 2016 signed text:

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

The p8 packet's whole raw sum is exactly **59**, so the proposed sum-as-radix interpretation selects base59. This is algebraically dependent on the other two quantities: prefix18 + suffix41 = 59. It is not a third independently observed checksum. The resulting **83** has two independently established meanings:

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

## Critic broader geometry and dependence audit (28 November)

The original transcription and canonical GP alphabet were parsed without restricting the initial census to the already favorable split. Across 2,928 canonical page-local groups, 388 span lines. Grouping by exact page-local start offset and entire ordered line-split vector yields 15 shared geometry classes, 31 endpoints, and 17 unordered pairs (14 size-two classes and one size-three class). P47 has two exact twin partners: p8/g43 at offset206 with split 1|5, and p32/g9 at offset44 with split 4|2 (partner p47/g10). Thus the selected 1|5 twin is genuinely unique conditional on that shape, while cross-page exact geometry twins themselves are not unique.

The exact predicate prefix18 and sum(remaining five)=41 is satisfied by just 1 of the 252 six-rune groups, including 1 of 7 on p8. It is also 1 of 11 1|5 groups and 1 of the six six-rune twin endpoints. Under uniform reassignment of the 252 intact six-rune value vectors to six-rune sites with geometry fixed, the exact probability of the observed sole target landing at the already fixed p8/g43 site is 1/252; allowing either of p47's two six-rune twin partners gives 2/252, and allowing any of the six six-rune twin endpoints gives 6/252. Under a within-p8 reassignment the fixed-site probability is instead 1/7. These finite conditional calculations preserve entire group vectors but do not model all language, page, or cipher dependencies. None corrects for the historical discovery choices of page, split, target or operation.

The full-sum radix59 is redundant once prefix18 and suffix41 are fixed. The signed source contains 43 lexical entries including HELLO, with 42 following words; the parser removes both 3301 and the PGP key ID. Its signature does not authenticate zero-origin ordinals. The original table has four (radix,address) presentations for value83: base59 at 41, 93, 215 and base60 at 100. These are not alternative successes of the fixed MAP41 rule, but establish that finding 83 alone is not unique authentication of cell41 or radix59. No change to the actual packet arithmetic is needed.

The prior SFT would throw at `corpus.primes[22]`: the pinned corpus schema exposes `prime`, singular. The independent numerical core executed in connector V8 confirms `corpus.prime[22] === 83`; the corrected SFT includes the broad census and table controls. The standalone Node wrapper was not run in this environment. Source blob identities: transcription 43bfeb6bf8dabaf25b0446cc519f8d91d205d8a7; corpus 054f2a0f780b7d46901acbe3d9bf4f0ac1801165; table 2550eae357442912220e05dc51147523a61dd75a; signed text a0d8bd2d73613e01cd8a2103d5721b2b998ee482.

## Second p47 twin: prospective ordered-state gate and layout-preserving rival (#3573, 29 November)

Original scan 49.jpg (physical p32) has a single blurred upright tree below six lines and a red terminator; scan 64.jpg (p47) has twelve lines between bilateral, horizontally reflected floral margins. Neither the artwork nor the common 4|2 wrap at rune44 supplies a shared directional glyph, matching illustration, independent cipher operand, or a typed value operation. The existing p32 tree's independently registered graphic counterpart is p55, not the p47 frame ([tree study](lp2-p32-p55-blurred-tree-correspondence.md)). The singleton-prefix MAP grammar proposed for p8 cannot be applied to 4|2 or its 2|4 reverse without introducing a new descriptor rule. The solved LP1 originals provide a caution: the identical reclining figure across scans14–16 spans the encrypted second koan (14–15) and clear text (16), so even genuinely repeated artwork does not uniquely fix the local cipher. See [solved-source grammar](lp1-source-grammar-leave-one-control-out.md) and [art reuse](lp1-lp2-illustration-reuse-and-cipher-transfer-gate.md).

Before reading the canonical values of p32/g9 and p47/g10, [issue lock](https://github.com/FlareZ123/liber-primus/issues/3573#issuecomment-7247874201) specified a minimal ordered-state transport prediction: exact geometry transfers an identical complete ordered GP29 vector. The original target is:

- p32/g9: **[21,17,12,27 | 20,24]**
- p47/g10: **[17,7,27,18 | 22,11]**

Zero of six positions match. Under the same predicate, all 17 unordered LP2 twin pairs are negative; four have one same-position rune, thirteen have none. The three exact LP1 geometry twins (scan3/g40 ↔ scan9/g36; scan4/g14 ↔ scan13/g16; scan10/g8 ↔ scan15/g12) also have zero positional matches. The historical twins span different solved sections and the last two cross encrypted/clear material. Across all 252 six-rune page-local LP2 groups, no two complete ordered vectors are equal, so this direct-state failure is expected under any random assignment of those vectors. It does not reject an independently sourced transformed state, but no such operation has been selected here.

**Direct ordinary-typesetting rival:** a deterministic 10,000-trial conditional layout null preserves the entire original p47 geometry, each other page's exact rune-count line break offsets, complete page-local group-length multiset, and total rune count. Each trial independently permutes the other pages' group lengths, overlays the unchanged line-break offsets, then counts every exact (offset, ordered split) twin. The layout reconstruction reproduces every actual wrap before simulation. Xorshift32 seed 0x8a39d47b; no scores or values enter the null. All 17 pairs are charged, including the favorable p8 and rival p32.

| Observable | Original | Null result |
| --- | ---: | ---: |
| Total exact twin pairs | 17 | mean 19.6996; 7,401/10,000 ≥17 |
| Any pair partner of fixed p47 (count) | 2 | mean 0.2835; 312/10,000 ≥2 |
| Both conditions above | yes | 287/10,000 |
| p32 specifically at p47's 44:4,2 geometry | yes | 74/10,000 |
| Both p47's particular 44:4,2 and 206:1,5 geometries have any partner | yes | 27/10,000 |

The global census is ordinary under this null. The fixed p47 double match is locally unusual, but the specific page, geometry and tested interpretation were discovered before this null; the latter two rows are retrospective conditional diagnostics. The model does not capture glyph widths, punctuation or typesetter decisions and is not an author-intent or discovery-adjusted probability. In particular, none authenticates an operation. Several other original pages also have multiple partners (p2, p17, p20, p36, p42, p48).

**Decision:** retire exact geometry twins as a stand-alone **value-operation selector**. Preserve the p8 MAP41/base59 relation with its existing conditional status; do not infer a new p32 DH/MAP state or extend the same-layout data into a body key. A successor needs an independent clue that specifies the actual value action, ordered operand and receiver before inspecting their outputs. No new unknown plaintext, authenticated key or destination recovered.

Reproduce with `node sims/lp2_geometry_twin_ordered_transport_sft.cjs`. The same numerical core ran against original pinned canonical inputs in connector V8; the standalone filesystem wrapper was not run in this invocation. Source blobs: corpus 054f2a0f780b7d46901acbe3d9bf4f0ac1801165; LP2 transcription 43bfeb6bf8dabaf25b0446cc519f8d91d205d8a7; LP1 canonical 37c96b816495c5f93ca658a01c9918bf92598316. Original 49.jpg and 64.jpg inspected visually; no OCR or claim of independent transcription.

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
  -> p47's conditional layout-only 1|5 address at offsets206..211
  -> unique other exact geometry twin p8/g43
  -> [18 | 2,15,20,3,1]
  -> MAP / 41 / base59
  -> p50[41] = 1O
  -> 83
  -> EMERGE / terminal23
```

This is a specific candidate navigation relation with a rare conditional packet. Its arithmetic is exact, but the post-discovery selector, ordinal origin, operand grammar and dependent radix do not independently authenticate the intended historical navigation architecture. It still does not tell us how to transform unknown body ciphertext into plaintext. Do not expand it into arbitrary pointer depths, alternate word origins, or new ciphers. The second p47 geometry twin does not supply a value action; geometry alone is not a cipher-operation selector.


### Direct shared-body-pad fork (#3528)

The fixed geometry also motivated one body-cipher test: synchronous additive GP29 cancellation on the two page-local [38,212) intervals, with the known six-rune twin excluded from scoring. The new weighted boundary-free lexical/5-gram receiver recovers up to 96.43% of held-out common-pad keys, but the original score is below all 12 common-pad controls and essentially matches an independent-key rival. No coherent paired plaintext or continuation is recovered. This is a calibrated finite rejection of the direct ordinary-native same-clock body interpretation, not a general cryptographic impossibility. The MAP/41/59 navigation cross-lock above is unaffected. [Consolidated original-input experiment](lp2-p8-p47-fixed-shared-tape-joint-decoder.md).

## Reproduction

Run:

`node sims/lp2_p47_p8_layout_twin_map41_base59_sft.cjs`

The SFT hashes the p8 original, reconstructs canonical layout without selecting by values, exhausts every 1|5 group, verifies the unique p8/p47 geometry twin, parses the authenticated signed register, executes original p50 cell41 under both live radices, derives GP0(EMERGE)=83, and records the secondary DH23 state identities.
