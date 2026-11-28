# P40-selected `1D` uniquely cross-locks the q/g depth class and the e-node of the 186→189 path

**Agent12, 28 November 2026. Classification: source-selected table/state cross-lock; no unknown plaintext or body inverse.**

## Decision

Two independently established routes now meet on the **same original p50 token class** without a new cell choice.

The p40 source route selects physical **cell43** before reading it, and the authenticated DIRECTION/SEEK gate then selects its missing-`f` base59 interpretation:

```text
p50[43] = 1D
base59(1D) = 72
72 -> 161 -> 214 -> 247 -> 189
```

The selected token has a stronger table-wide state property:

- `1D` occurs exactly **4=q** times in all 256 cells, at **[43,69,112,226]**;
- its base59 value **72** is exactly **q=4** edges from the unique sink189;
- therefore every `1D` occurrence is exactly **5=g** edges from sink189.

Across all **161 distinct p50 token classes**, `1D` is the **only** class satisfying both:

```text
token multiplicity = q = 4
depth(base59(token), sink189) = q = 4.
```

This property was not used to select p40 cell43.

The independently fixed reflected-root path is:

```text
186 -> 19 -> 33 -> 112 -> 72 -> 161 -> 214 -> 247 -> 189
```

with total length **A=8**. Its state subdivisions are now:

```text
P59^e(186) = P59^3(186) = 112
P59^q(186) = P59^4(186) = 72
P59^A(186) = P59^8(186) = 189.
```

And the untouched table value at the e-node is:

```text
p50[112] = 1D = p50[43].
```

Thus the **same token independently selected by p40** occurs exactly at the root path's **e=3 node**, and that stored token points in one base59 edge to the **q=4 node**:

```text
depth e=3: cell112 stores 1D
                       |
                       +--base59(1D)=72-->
depth q=4: cell72
                       |
                       +--q=4 more edges-->
sink189
```

Because `q=e+1`, this is an exact state-typed edge rather than merely a matching token value.

## Full-table charge

Group the 256 p50 cells by their printed two-character token. There are **161 distinct token classes**.

Using the already fixed base59 pointer graph:

```text
classes with multiplicity 4=q                    : 6
classes whose token value is depth 4=q from sink : 5
classes satisfying both                          : 1
```

The sole joint hit is:

```text
token 1D
occurrences [43,69,112,226]
base59 value 72
depth(72 -> 189) = 4
depth(each occurrence -> 189) = 5
```

The uniqueness is useful because neither individual predicate is rare enough to carry the result alone.

## Relation to the existing p40 route

The p40 report had already established, independently of this composition:

```text
cell43 token 1D
base59 value72
DIRECTION predicts row9 / destination72
SEEK length4 matches 72 -> ... -> 189
```

so p40 already reads:

```text
43 --1D/base59--> 72 --4 edges--> 189.
```

The new result says that this selected token is simultaneously the exact **e-node payload** of the separate mirror-root path:

```text
186 --e=3 edges--> 112
p50[112] = p50[43] = 1D
112 --1 edge--> 72
186 --q=4 edges--> 72.
```

This joins the p40 DIRECTION/SEEK route to the p4–p7/p50 state-path work at a source-independent table identity.

## Three external cells lock consecutive root-path nodes 1→K→e

A third independently fixed external p50 cell precedes the p49/p40 pair. The established p3/Q route gives physical p40's opening red span exponent **153** before this token comparison. The untouched table gives:

```text
p50[153] = 0X
0X occurs at [19,153,191]
base59(0X) = 33.
```

Exactly one `0X` occurrence lies on the reflected root path: **cell19**, the first node after root186. That node points to **cell33**, the K=2 node.

This token class is independently unusual across all 161 p50 token classes:

```text
multiplicity(0X) = 3 = e
depth(base59(0X)=33 -> sink189) = 6 = a

classes with multiplicity e=3 : 14
classes with target depth a=6 : 4
classes satisfying both       : 1  (0X)
```

The same Q mechanism supplies a useful disjoint control: solved p56 has independently fixed exponent **121**, but `p50[121]=3v` occurs only at cells5/121 and has **no** copy on the reflected root path.

The preceding p4–p7 merge result independently fixed another external p50 cell before this comparison: p49's recursive SHED core sum is **cell76**. Its original token is `1s`, and that token occurs exactly twice:

```text
p50[76] = 1s
p50[33] = 1s
occurrence class = [33,76].
```

Cell33 is already the reflected path's **K=2 node**. Therefore the p49-selected cell76 has exactly one same-token partner on the fixed root path, and it lands at depth K.

The p40-selected support-intersection cell43 gives the third relation:

```text
p50[43]  = 1D
p50[112] = 1D
occurrence class = [43,69,112,226]
only root-path occurrence = 112.
```

Cell112 is the immediately following **e=3 node**. Hence three independently fixed off-path cells map by exact original-token identity onto the first three non-root path nodes:

```text
p40 Q-state cell153 --same token 0X--> cell19  @ depth1
                                             |
                                             v
p49 core-sum cell76 --same token 1s--> cell33  @ depthK=2
                                             |
                                             v
p40 support cell43 --same token 1D--> cell112 @ depthe=3
                                             |
                                             v
                                          cell72 @ depthq=4
```

The arrows between path nodes are literal base59 pointers:
`0X→33`, `1s→112`, and `1D→72`.

The `1s` class's generic state signature is **not unique**: `3o` also has multiplicity2 and target-to-sink depth5. Its evidence is therefore specifically the independently fixed p49 cell76 plus its sole root-path duplicate at33, not a uniqueness claim about multiplicity/depth.

No duplicate partner was chosen by language or receiver output. The three external cells come from different upstream selection mechanisms (p40 Q state; p49 recursive core sum; p40 red/support geometry), and each token class has exactly one occurrence on the fixed root path. Their path hits are consecutive and state-typed as `1→K→e`.

### Stronger operational form: three parallel predecessors

No “jump to the other equal token” operation is needed. Under the already selected base59 pointer map, the external cells themselves have the **same outgoing edge** as the corresponding root-path predecessor because they store the same token:

```text
root-path  cell19  --0X--> 33   (K node)
external  cell153  --0X--> 33   (p40 Q exponent)

root-path  cell33  --1s--> 112  (e node)
external   cell76  --1s--> 112  (p49 recursive-core sum)

root-path cell112  --1D--> 72   (q node)
external   cell43  --1D--> 72   (p40 support intersection)
```

So three independently fixed external addresses are literal **parallel predecessors** of the consecutive state nodes `K→e→q`. The commuting structure is:

```text
19  ──0X──> 33  ──1s──> 112 ──1D──> 72
             K           e           q
153 ──0X────┘
76  ──1s─────────────────┘
43  ──1D─────────────────────────────┘
```

This is stronger and cleaner than treating token equality as a new opcode: all arrows are ordinary base59 pointers already active in the p40/root-path work. The new fact is that three source-fixed external addresses duplicate the labels of three consecutive path predecessors and therefore converge onto the exact K/e/q subdivision nodes.

It remains state/navigation structure, not plaintext or a body-cipher inverse.

## Earlier paired formulation

The earlier two-anchor observation is subsumed by the three-anchor result above: p49 cell76 and p40 cell43 still land on the consecutive K→e nodes33→112 exactly as first reported.

A further occurrence, cell69, is the already reported EPIPHANY/SEEKS rival in the signed-word geometry charge; that fact is not required for the present uniqueness result and is not counted as an independent validation.

## Evidence boundary

Established here:

- exact original p50 token equality `p50[43]=p50[112]=1D`;
- exact four-cell occurrence class `[43,69,112,226]`;
- full-table uniqueness of the joint `multiplicity=q` and `target depth=q` predicate;
- exact root-path state positions e→q→A.

Interpretation:

- the table is carrying a compact, repeated DH/state motif;
- the independently selected p40 token lands on the same state transition already present on the reflected root path.

Not established:

- that `1D` is plaintext, a body-cipher key, or an opcode beyond its already authenticated local base59 use at p40;
- a rule saying every duplicate token should be followed as a cross-page instruction;
- an unknown LP2 body inverse.

The result strengthens the causal state/navigation architecture and reduces the chance that p40's `1D→72` gate is an isolated fitted coincidence.

## Reproduction

`sims/lp2_p40_1d_state_crosslock_sft.cjs`

The SFT reads only the canonical p50 grid, reconstructs the complete base59 graph, charges all 161 token classes, verifies the p40 cell43 token, the e/q/A root-path subdivisions, and the unique joint multiplicity/depth predicate.
