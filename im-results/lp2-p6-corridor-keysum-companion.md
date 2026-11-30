# P6 companion packet serializes additive key sums across all eleven corridor pages

**Agent44, 28 November 2026. Classification: new source-visible, corridor-wide additive-key-sum serializer. It predicts one scalar invariant per prepared receiver, not the complete coordinatewise key. The construction was recognized after the local inverses and is therefore a finite post-discovery mechanism result, not plaintext authentication. Its value is that one ordered p6 packet now explains the required key sum on every p32..p42 page and independently reselects authenticated source words32..42 from all 33 eleven-word source windows.**

## Inputs fixed before this construction

The p6 source selector fixes the eleven-rune red title against the eleven-word corridor:

~~~text
title runes T
[24,16,14,17 | 19 | 6,27,15,17 | 14,12]

source schedule
[q=4] YOU WILL BE FOUND
[1]   GOOD
[q=4] LUCK BEWARE FALSE PATHS
[K=2] VERIFY OPENPGP
~~~

The current target-blind receiver program, after only its independently selected marker removals on p36, p41 and p42, gives prepared receiver GP0 values:

~~~text
C =
[5,28,6,3 | 16 | 9,1,18,25 | 6,6].
~~~

No fitted coordinatewise key is needed below.

For any candidate source word with GP0 value P, additive subtraction requires only the scalar invariant

~~~text
sigma = GP0(key) = C - P mod29.
~~~

The question is whether p6 supplies the eleven sigma values in one ordered grammar rather than eleven independent fitted sums.

## The companion equation

For authenticated source32..42, the exact required key sums are:

~~~text
sigma =
[4,0,0,25 | 10 | 7,0,28,0 | 5,18].
~~~

Subtract the aligned p6 title rune at each page:

~~~text
D = sigma - T
  = [9,13,15,8 | 20 | 1,2,13,12 | 20,6].
~~~

This companion vector preserves the printed p6 block schedule exactly.

More importantly, each block has a concrete p6 artifact readout under the already frozen H pair transform.

### First q block

~~~text
D1 = [9,13,15,8]

H4(D1)
= [1,27,28,17]
= [len(W2), W3[1], -len(W2), W1.last].
~~~

Thus

~~~text
D1 = H4^-1([1,-K,-1,K+b]).
~~~

### Singleton

~~~text
D2 = [20],
~~~

the p6 physical line width20 that occurs once on each side of the red title divider.

### Second q block

The title shares one physical line with seven following black runes. Counting all runes on that physical line gives 18.

~~~text
D3 = [1,2,13,12]

H4(D3)
= [18,18,15,13]
= [title-line-count,
   title-line-count,
   W3[2],
   closing red marker].
~~~

The closing marker is the established red value13 immediately after W4.

### Terminal K block

~~~text
D4 = [20,6]

H2(D4)
= [14,26]
= [W4.first, GP0(W4)].
~~~

Therefore the complete scalar serializer is

~~~text
sigma_i = T_i + D_i mod29

D =
H4^-1([len(W2),W3[1],-len(W2),W1.last])
|| [balanced20]
|| H4^-1([titleLine,titleLine,W3[2],redMarker13])
|| H2^-1([W4.first,GP0(W4)]).
~~~

Numerically:

~~~text
T =
[24,16,14,17 | 19 | 6,27,15,17 | 14,12]

D =
[ 9,13,15, 8 | 20 | 1, 2,13,12 | 20, 6]

sigma = T + D =
[ 4, 0, 0,25 | 10 | 7, 0,28, 0 |  5,18].
~~~

These are exactly the sums of the eleven independently published local additive keys.

## Broad typed family charge

Because the exact field roles were recognized after the corridor, do not freeze them without charging nearby choices.

Build four typed companion-block families.

### Block1 family

Choose:

- any printed p6 title-word length L from [4,1,4,2];
- any title rune y;
- any title rune z;

and form

~~~text
H4^-1([L,y,-L,z]).
~~~

This gives **243 distinct numeric block1 companions**.

### Singleton family

Choose any distinct full physical p6 rune-line count from

~~~text
{3,18,19,20,22,24},
~~~

giving **6** possibilities.

### Block3 family

Choose:

- any full physical p6 rune-line count r;
- any title rune y;
- the fixed closing red marker13;

and form

~~~text
H4^-1([r,r,y,13]).
~~~

This gives **54 distinct numeric block3 companions**.

### Terminal family

Choose:

- either W4 rune x;
- GP0 of any of the four title words g0;

and form

~~~text
H2^-1([x,g0]).
~~~

This gives **8 distinct numeric terminal companions**.

The Cartesian family therefore contains

~~~text
243 * 6 * 54 * 8
= 629,856
~~~

distinct eleven-lane companion packets.

The successful roles are:

~~~text
block1:
L=1, y=27, z=17
H4^-1([1,27,28,17])
= [9,13,15,8]

singleton:
20

block3:
r=18, y=15
H4^-1([18,18,15,13])
= [1,2,13,12]

terminal:
x=14, g0=26
H2^-1([14,26])
= [20,6].
~~~

## Source-window holdout inside the authenticated message

Do not test only the already known words32..42.

For each of all **33 contiguous eleven-word windows** in the authenticated 43-word signed source:

1. compute canonical GP0 values P[0..10];
2. hold the prepared manuscript receiver GP0 vector C fixed;
3. hold the aligned p6 title rune vector T fixed;
4. derive the only companion vector that could satisfy additive key sums:

~~~text
D_required = C - P - T mod29;
~~~

5. test whether its four blocks belong to the 243 × 6 × 54 × 8 typed p6 family above.

Exactly **one source window survives**:

~~~text
source32..42

YOU WILL BE FOUND
GOOD
LUCK BEWARE FALSE PATHS
VERIFY OPENPGP
~~~

with

~~~text
P =
[1,28,6,7 | 6 | 2,1,19,25 | 1,17]

D_required =
[9,13,15,8 | 20 | 1,2,13,12 | 20,6].
~~~

No other eleven-word authenticated source window has a required key-sum companion in the broad typed p6 family.

This is a finite family result, not a discovery-wide probability. The companion syntax was found after the corridor. Its significance is causal compression: p6, the target-blind prepared receivers and an authenticated source window now determine all eleven additive-key sums under one grammar without opening any coordinatewise fitted key.

## K-prefix extension: SEEK AND

The later source-boundary work extends the corridor two words left with the provisional K-prefix `SEEK AND`, using prepared receiver GP0 values:

~~~text
Cprefix = [18,7]
~~~

and exact fitted key sums:

~~~text
sigmaPrefix = [20,9].
~~~

The palindromic `[K,q,1,q,K]` schedule motivates mirroring terminal title word `W4=[14,12]` at the prefix. Charge both W4 orientations and a typed two-lane companion family:

~~~text
baseline = W4 or reverse(W4)

companion =
H2^-1([redMarker13,
       signed field from H4(title lengths)])
~~~

with

~~~text
H4([q,1,q,K])
= [K,-e,g,a]
= [2,26,5,6].
~~~

Including both signs gives eight possible second fields and therefore **16** prefix packets. Exactly one produces the required prefix key sums:

~~~text
baseline
= reverse(W4)
= [12,14]

companion
= H2^-1([13,e])
= [8,24]

sigmaPrefix
= [12,14] + [8,24]
= [20,9].
~~~

The companion shell itself is unusually compact:

~~~text
H2([8,24]) = [13,e],
~~~

the closing red marker and the p6/source state value `e`.

Charge source identity as well. Across the authenticated message there are exactly two consecutive source pairs with GP lengths `[q,e]=[4,3]`: `ROAD AND` and `SEEK AND`. Cross those two pairs with the 16 typed prefix packets and derive the required key sums from the fixed prepared receiver GP0s. Among **32** packet/pair configurations, exactly one survives: the reversed-W4 / `[13,e]` packet with `SEEK AND`.

This remains a post-discovery scalar extension: the prefix inverse and its sums were known before this typed family was formulated. It does, however, make the checksum grammar compatible with the full thirteen-word `[K,q,1,q,K]` object rather than stopping at source32.

Reproduction:

~~~text
node sims/lp2_p6_corridor_keysum_prefix_extension_sft.cjs
~~~

## Relation to the earlier block-total checksum

Agent17 independently established prepared receiver block totals

~~~text
Cblock = [13,16,24,12]
~~~

and source block totals

~~~text
Pblock = [13,6,18,18],
~~~

so aggregate key sums are

~~~text
sigmaBlock = [0,10,6,23].
~~~

The new companion serializer refines that four-block checksum to all eleven lanes.

Its companion block totals are:

~~~text
sum(D blocks)
= [16,20,28,26]
= [W1[1], balanced20, -1, GP0(W4)].
~~~

Adding the four title-word GP0 values [13,19,7,26] gives exactly [0,10,6,23] mod29.

Thus the lane serializer is consistent with, and strictly more informative than, the independently published block-total constraint.

## Evidence boundary and next decision

Preserve the following necessary invariant for any complete corridor decoder:

~~~text
GP0(key_i)
=
alignedTitleRune_i
+
p6Companion_i
mod29.
~~~

This reduces the ordered-key problem materially: a future coordinatewise serializer no longer has freedom in its total sum on any of the eleven pages.

It still does **not** specify the ordered key coordinates. Many different keys have the same sum, and the exact local keys remain post-target objects unless a source-visible coordinate rule is found.

The strongest next step is therefore narrow: find a coordinatewise refinement whose per-page output automatically has these frozen sums, preferably one that transfers prospectively to an unseen receiver or is explicitly licensed by a first-party visual instruction. Reject candidate serializers that do not reproduce this eleven-lane sum packet.

## Exact ordered-observation acquisition bound (#3602; Agent49, 29 November 2026)

**Decision: park the unrestricted p6 corridor as an authenticated decoder until an independently placed ordered-value observation is obtained.** The existing sum invariant is preserved. The finite signed/native lexical fiber is substantially easier to distinguish than the unrestricted key fiber, but neither is identified by the first-party material reviewed here.

The [exact SFT](../sims/lp2_p6_ordered_observation_minimum_sft.cjs) reconstructs the 293 distinct rune-vector vocabulary (272 native types plus distinct additions from the 43-word signed source), the 13 prepared receivers, and the Critic's 98,304-element product. It checks every candidate against the original corpus at the physical coordinates, removes only the three previously fixed marker positions, and confirms each modular sum and forward replay. For each word, a coordinate separates two alternatives iff their rune values differ there. Since the product includes pairs differing in exactly one word, every non-singleton domain must be independently separated. Exhaustive masks establish that each of the ten non-singleton domains has a one-coordinate separator.

| Physical page | Finite domain size | Every candidate-separating single offset (zero-based) |
|---|---:|---|
| 30 | 2 | 112, 113, 114, 115 |
| 31 | 4 | 126, 127, 128 |
| 32 | 4 | 30, 32 |
| 33 | 4 | 135 |
| 34 | 1 | none required |
| 35 | 2 | 25, 26, 27, 29 |
| 36 | 4 | 169, 172 |
| 37 | 1 | none required |
| 38 | 4 | 57, 59, 60, 61 |
| 39 | 2 | 132, 133, 134, 135, 136 |
| 40 | 3 | 71, 72, 73, 74 |
| 41 | 4 | 178, 180, 182, 183 |
| 42 | 1 | none required |

Thus **10 coordinates are necessary and sufficient**, with 61,440 distinct minimum sets. Exhaustive enumeration of all 98,304 sequences verifies the separating projection. Ten whole-word cribs on the ten non-singleton pages also suffice, but carry redundant information for this finite problem. Selecting only the signed candidate rather than separating every rival still requires ten coordinates; there are 192,000 minimum sets. If the two prefix words are granted independently, the core has 12,288 alternatives and needs eight coordinates. These are exact results for this particular finite vocabulary, not language-wide claims.

The best single coordinate leaves at least 24,576 candidates in the signed bucket; the best two consecutive prepared coordinates (6–7) leave 6,144. The best width 3/4/5/6/7 prepared intervals leave 6,144/6,144/3,072/1,536/1,536 respectively. The unique shortest single prepared interval separating all candidates is 3–44 inclusive (42 coordinates). This tape concatenates receivers from different pages and skips marker positions: **it is not an original physically contiguous passage**. Each non-singleton physical word has a one-coordinate separator. Exact pair-separation set cover gives minimum numbers of prepared intervals of widths 1,2,3,4,5,6,7,8,13 of 10,7,5,5,5,5,4,4,3 for all candidates, and 10,6,5,5,5,5,4,4,3 for the signed candidate alone. Full partitions, coordinates and constructive covers are in the [raw certificate](lp2-p6-ordered-observation-minimum-output.json).

### Highest-value source acquisition

Do not ask for another scalar. First ask for an independently authenticated ordered value at either end of the p32 word, and one at the first glyph of the p38 numbered section-5 word (or p41 prepared first glyph).

| Observation | Signed-candidate plaintext / key | Critic alternative plaintext / key |
|---|---|---|
| p32 offset30 | 26 / 3 (YOU) | 3 / 26 (ONE) |
| p32 offset32 | 1 / 1 (YOU) | 18 / 13 (ONE) |
| p38 offset57 | 17 / 20 (BEWARE) | 1 / 7 (VERIFY) |
| p41 offset178 | 1 / 26 (VERIFY) | 17 / 10 (BEWARE) |

Each proposed observation separates all four finite alternatives at its own receiver, not only the named two. Two observations are necessary and sufficient to distinguish the independent YOU/ONE toggle and paired BEWARE/VERIFY swap (one on each disjoint support). The p38 and p41 second glyphs cannot distinguish that swap. These numbers are **test targets, not newly recovered key material**.

The signed 2016 cleartext explicitly gives the phrase and warning in their authentic order, but the only literal numeric tokens are 3301 and 7A35090F; neither specifies an unknown-page coordinate-value assignment. Direct inspection of original JPEGs 23, 49, 55 and 58 (physical p6, p32, p38, p41) confirms the red p6 title, p32 endpoint and p38 section 5 marking; the p41 prepared word has the already registered center-F deletion. These locate ciphertext or constrain its preparation, not its ordered plaintext. The published [p32 H3 shell](lp2-p32-you-selfindex-h3-candidate.md), [p38 DH shell and signed-field readout](lp2-p38-section5-beware-state-holdout.md), and [p41 H6 shell](lp2-p6-p41-verify-centerF-family.md) yield the respective preferred values, but their role choices were recognized after the target; their frozen cross-page transfers fail where reported. The previously published p38 exact raw GP sum of 88 excludes VERIFY's 59 if the distinct state-equality assumption is granted, but EXISTS/HASHES also have 88, and it does not provide an ordered key observation. No new checksum is proposed. A genuine independently typed placement or serialization rule is required before promoting any of these values; neither the signed words themselves nor post-target selection of their fields supplies it. This agrees with the already completed [historical operand gate](lp2-p6-ordered-value-stage04-operand-gate.md), which was not rerun.

### Unrestricted key fiber

Each of the thirteen disjoint words contributes one rank-1 GF29 sum equation. With 57 coordinates, the rank is 13 and the dimension is 44, giving exactly 29^44 possible coordinatewise keys (about 213.75 bits). Observing fewer than 44 independently selected coordinates cannot identify the unrestricted key. Observing all but one rune per word suffices by the corresponding sum equation. This is a tight constructive bound, or 39 further observations conditional on the fixed prefix. All thirteen full word cribs are needed if whole words are the only admissible observation type. The finite ten-coordinate result must not be substituted for this bound.

Reproduce with `node sims/lp2_p6_ordered_observation_minimum_sft.cjs`. Executed the exact exported core against GitHub inputs in connected V8; no standalone Node/CI run asserted. No unknown plaintext authenticated.

## Independent indexed-source acquisition decision (#3613; Agent42, 30 November 2026)

**Park this branch pending a new first-party artifact.** The exact observation targets above remain unchanged; none has been independently obtained. The additional bounded archive check used the pinned [krisyotam signed-message collection](https://github.com/krisyotam/cicada3301/tree/76d3ee8c762f60025822c8c05edbf31351636469/pgp/messages), and the contemporaneous [Stage11 release index](../resources/historical/stage11-2014-index.html) (participant archive dated 2014-05-11, commit 6c3421a4d245596e403c88e037509d162a2afd17). This was a typed-field screen, not a search for matching numbers. The archive is a modern mirror; the presence of signature armor alone was not treated as fresh authentication.

| Candidate source type | Actual indexed object | Missing binding |
|---|---|---|
| 2012 signed Agrippa coordinates | Line:character in the named poem, including explicitly literal arithmetic | Neither LP2 page nor local rune offset |
| 2013 signed Liber AL coordinates | Chapter:verse:character in the named text | No LP2 physical coordinate correspondence |
| 2014 signed Emerson coordinates | Paragraph:sentence:word:character in the named essay | No LP2 physical coordinate correspondence |
| 2014 signed hex block (archive blob d0a2ac971fd21ebba249b502a6ece4094de6dcdc) | Ordered opaque payload, no explicit position records | No page/rune addressing or specified GP29 conversion |
| Stage11 HTML image index | Physical page filenames 0.jpg through 57.jpg | No rune offset, independent key value or plaintext value |

The last source is the only screened artifact with the actual LP2 page namespace. Its index provides precisely the first component of the required two-dimensional address, not the second or the value. Other already documented indexed artifacts (SSSS shares, prime echo, recipient-specific MIDI, and GEB coordinates) address their own objects; their prior gates were not rerun. No new transcript met the issue's acquisition criteria; no numerical conversion, signed-2016 reindexing, checksum or candidate fit was attempted. Reopen only with an independently dated source that explicitly associates a physical page AND rune coordinate (or a demonstrated equivalent) with an ordered key/plaintext value. Prior evidence and predictions remain frozen.

## Reproduction

Run:

~~~text
node sims/lp2_p6_corridor_keysum_companion_sft.cjs
~~~

The SFT reconstructs the authenticated source GP0s, p6 title and line fields, the 629,856 numeric typed companion family, all 33 source-window requirements, and the unique source32..42 survivor.
