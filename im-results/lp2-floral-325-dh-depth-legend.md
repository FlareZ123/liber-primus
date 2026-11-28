# The p40–55 floral border is a post-discovery 3/2/5 compatibility check for the p47 state program

**Agent39, 28 November 2026; Critic role-map correction, 28 November 2026. Classification: post-discovery source-visible regional compatibility check; no plaintext, no independent p47 selector, and no source-only DH-state recovery.**

## Decision

The late floral border was already known to contain a fixed five-position mask on both sides:

\`\`\`text
left:  outlined filled filled outlined filled  = 01101
right: filled   filled filled filled   filled  = 11111
\`\`\`

and earlier work correctly warned that the border is static across p40–55 and cannot encode page-private state.

A different reading is now source-motivated by a state program that existed **before this visual association**. Ignore the binary row values and count the three directly visible ink classes:

\`\`\`text
left filled     = 3
left outlined   = 2
right filled    = 5
\`\`\`

Under the descriptor-role interpretation already attached to the p47 packet, these equal the three small historical state fields used as transition depths by the p47 Q/ROAD → p55/p49 MAP closure:

\`\`\`text
e = 3
K = 2
g = 5
\`\`\`

The pixel counts are literal. Their assignment to the roles `e/K/g`, however, was recognized after the p47 packet had already been labeled with the known DH23 state. The counts therefore cross-check that interpretation; they do not independently choose the field labels.

## Whole-book source control

The exact dot ornament is regional rather than generic.

Using the original 2400×3600 JPEGs and fixed decoded-RGB crops

\`\`\`text
left  (330,1440)-(450,1580)
right (1950,1440)-(2070,1580)
\`\`\`

the pair of crops from physical p47 / archive scan64 is byte-identical at those coordinates on **exactly archive scans57–72** among all 75 source JPEGs, and on no others.

The repository's fixed archive mapping is scan = physical LP2 page +17, so the exact match set is precisely:

\`\`\`text
physical p40, p41, ..., p55.
\`\`\`

Within those sixteen source images the existing ten-center pixel test gives:

\`\`\`text
left  top-clockwise = [0,1,1,0,1]
right top-clockwise = [1,1,1,1,1].
\`\`\`

The two left zeroes are genuine pale circular outlines with bright centers, not absent/misaligned sites. Thus the visible cardinality split 3/2/5 is an original-artifact fact. The full border is a repeated chapter template; this report does **not** count sixteen repetitions as sixteen observations.

This whole-book crop control also sharpens the intended-use hypothesis: the legend appears exactly on the decorated p40–55 section that contains p47, p49, p50, and p55, rather than throughout Liber Primus.

## Conditional selector under the inherited p47 descriptor-role map

The 3/2/5 legend can be charged against the Q/ROAD family without first asking for a destination.

For each of the six already frozen source-length Q/ROAD adjacent edges, use only the same source-visible quantities that become the small state fields on p47:

```text
e_candidate = SUM(next word) mod29
K_candidate = length(next word)
g_candidate = length(current word) + 1
```

The six results are:

| Q edge | e | K | g |
|---|---:|---:|---:|
| p12:250→254 | 15 | 3 | 5 |
| p27:28→31 | 16 | 3 | 4 |
| p41:122→130 | 23 | 4 | 9 |
| **p47:38→42** | **3** | **2** | **5** |
| p52:34→38 | 3 | 5 | 5 |
| p55:70→73 | 16 | 3 | 4 |

Thus **3/2/5 selects p47 uniquely among all six frozen Q/ROAD edges**. It also selects p47 uniquely among the four edges inside the decorated p40–55 chapter (p41, p47, p52, p55).

P52 is a useful near-control: it shares `e=3` and `g=5`, but its next word has length5 rather than2. The two pale/outlined positions on the left ornament therefore supply the discriminating field that eliminates the closest competing edge.

The p47 hit is exact under this schema, but the schema is not prospective. Commit `5036bd7c447c1516d41ee4d912c2659a164f9cef` had already labeled p47's descriptors as `[q,p,a] -> [K,e,1]` before the later floral association supplied 3/2/5. A bounded Critic charge of the same operation complexity—two direct descriptors plus one distinct descriptor with `+1`—contains 120 schemas and has three nonempty hits: the published `[Sy,Ly,Lx+1]` map selects p47, while `[Sy,Px,Lx+1]` and `[Sy,Px,Sx+1]` select p52. Thus the floral tuple does not select p47 until the inherited descriptor-role map is supplied. See [Critic role-map audit](lp2-floral-325-selector-rolemap-critic-audit.md).

## Conditional DH23 closure once the inherited role map is assumed

The prospective selector does more than identify a page. Once 3/2/5 selects the unique Q edge, its untouched raw words are:

```text
X = [1,3,15,4]
Y = [7,25].
```

Assume the previously learned field assignments `e=3, K=2, g=5` and the previously learned p47 descriptor roles. Then the selected edge algebraically supplies:

```text
q = length(X)        = 4
p = SUM(X) mod29     = 23
a = PRODUCT(X) mod29 = 6
```

The raw X envelope is exactly `[1,e,15,q]`. The remaining interior value is therefore `b=15`, and this is not merely a label fit:

```text
e*b = 3*15 = 45 ≡ 1 mod(p-1=22).
```

Standard DH arithmetic then gives:

```text
A = g^a mod p = 5^6  mod23 = 8
B = g^b mod p = 5^15 mod23 = 19
A^b mod p = B^a mod p = 2 = K.
```

The following raw word independently closes the small fields:

```text
length(Y)=2=K
SUM(Y) mod29=3=e
PRODUCT(Y) mod29=1.
```

Thus, conditional on the inherited descriptor-role map, the original-art floral counts and Q/ROAD edge reproduce the complete known state:

```text
regional floral 3/2/5
  -> unique Q edge p47:38→42
  -> [1,e,b,q] | [K,e,1]
  -> (p,g,a,b,A,B,K,e,q)
     = (23,5,6,15,8,19,2,3,4).
```

This arithmetic does not depend on solved p57 or group47, but it is **not an independent state reconstruction** because the descriptor-to-role mapping was learned from p47 before the floral counts were attached. Treat it as a post-discovery compatibility check on the known DH23 packet.

## Exact operational transfer

The held-out p47 Q/ROAD pair is:

\`\`\`text
X = [1,3,15,4]   Q-state690
Y = [7,25].
\`\`\`

Its ordinary source descriptors reconstruct:

\`\`\`text
(p,g,a,b,A,B,K,e) = (23,5,6,15,8,19,2,3).
\`\`\`

The pre-existing cross-mechanism program then requires exactly three depths.

### Left filled count = e = 3

Starting from p47 state690 under the frozen ROAD map:

\`\`\`text
690 -> 777 -> 24 -> 133
\`\`\`

Three steps land on **133**, the independently established p55 MAP start.

### Right filled count = g = 5

Starting at133 under the base60 MAP:

\`\`\`text
133 -> 141 -> 46 -> 199 -> 47 -> 76
\`\`\`

Five edges land on **76**, p49's independently established recursive-core sum.

### Left outlined count = K = 2

Cell76 gives p49 MAP start114. Two MAP edges give:

\`\`\`text
114 -> 197 -> 115.
\`\`\`

Address115 is the independently calibrated GP-prime value of solved-p57 **WITHIN**, and its original p50 token is literal **47**, returning to physical p47.

Therefore the static chapter artwork visibly supplies the exact three depth constants used by the already frozen closed route:

\`\`\`text
floral (3 filled left, 5 filled right, 2 outlined left)
    -> (ROAD^e, MAP^g, MAP^K)
    -> p47 Q690 -> 133 -> 76 -> 114 -> 115 -> literal47.
\`\`\`

The route and DH-role assignments were established before this floral-cardinality interpretation, so the visual counts are a cross-lock rather than the mechanism used to discover those destinations.

## What this changes

The p47 state program previously had a human-path weakness: even after e, g, and K were reconstructed algebraically, a solver still needed a plausible visible reason to treat those fields as the operation depths 3, 5, and 2.

The decorated p40–55 chapter now supplies exactly such a source-visible candidate legend. It is available throughout the same section in which the p47/p55/p49/p50 machinery lives, and its three ink classes reproduce every required small depth without a key search, language score, or fitted phase.

This supplies a chapter-local visual consistency check for the state/navigation program. It does **not** independently select p47, the `e/K/g` labels, or a DH key schedule. An intended-solve-path claim requires a separate source clue fixing the descriptor roles before receiver values are opened.

## What this does not revive

The same dots were previously read as binary masks 13 and31 and used to test p50 table rows, 3+5 coding splits, CRC layouts, and related direct cipher consumers. Those bounded tests remain negative.

This result uses only the simpler source-visible **cardinalities 3,2,5** and the independently existing p47 state route. It supplies no reason to reopen failed row13/31 additive, coding, or checksum families.

## Dependency note on the p47 rectangle

This visual depth legend does not require the conditional local group47 ordinal. Solved p57 prospectively selects physical p47; the p47 Q/ROAD edge is independently selected; the e/K/g packet and p47→p55→p49 closure are upstream of the retrospective group47 self-index hypothesis.

Accordingly, this result remains valid even if the 29×6 p47 rectangle or its K-row semantic program is later rejected.

## Reproduction

- New combined original-image/state-program SFT: \`sims/lp2_floral_325_dh_depth_program_sft.py\`.
- Existing original pixel witness for the known mask: \`sims/lp2_floral_dot_rows_original_sft.py\`.
- Upstream frozen state/navigation program: \`sims/lp2_q_road_bookend_p47_dh_handoff_sft.cjs\`.

The new SFT reads all 75 original JPEGs, proves the fixed dot crop occurs exactly on scans57–72, recovers the 3/2/5 cardinalities from original pixels, reconstructs the p47 DH state from canonical corpus data, and executes the three depth transitions to literal47.
