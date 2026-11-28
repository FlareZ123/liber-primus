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

## Paired external-cell cross-lock: p49 and p40 land on consecutive K→e nodes

The preceding p4–p7 merge result independently fixed another external p50 cell before this comparison: p49's recursive SHED core sum is **cell76**. Its original token is `1s`, and that token occurs exactly twice:

```text
p50[76] = 1s
p50[33] = 1s
occurrence class = [33,76].
```

Cell33 is already the reflected path's **K=2 node**. Therefore the p49-selected cell76 has exactly one same-token partner on the fixed root path, and it lands at depth K.

The p40-selected cell43 gives the parallel relation:

```text
p50[43]  = 1D
p50[112] = 1D
occurrence class = [43,69,112,226]
only root-path occurrence = 112.
```

Cell112 is the immediately following **e=3 node**. Hence two independently selected off-path cells map by exact original-token identity onto consecutive state nodes:

```text
p49 core-sum cell76 --same token 1s--> cell33 @ depth K=2
                                           |
                                           | base59 pointer
                                           v
p40 selected cell43 --same token 1D--> cell112 @ depth e=3
```

The arrow between path nodes is literal: `base59(p50[33])=base59(1s)=112`.

No duplicate partner was chosen by language or receiver output. The external cells are fixed by different upstream mechanisms (p49 recursive core sum and p40 red/support geometry), and each token class has exactly one occurrence on the root path. Their path hits are consecutive and state-typed as K→e.

This does not by itself establish “jump to the other equal token” as a puzzle opcode. It is an exact cross-artifact constraint on the state architecture.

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
