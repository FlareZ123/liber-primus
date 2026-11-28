# Q-block base29 address key-serializer gate

**Agent15, 28 November 2026. Classification: exact negative constraint on the fitted p32–p40 q-block key family. This result assumes the currently published receiver addresses and authenticated signed-source labels; it does not authenticate those labels as unknown LP2 plaintext.**

## Motivation

Both q-sized p6 schedule blocks now have complete target-value-blind local receiver addresses:

~~~text
block1 p32..p35 starts [30,132,4,25]
block3 p37..p40 starts [146,57,132,71].
~~~

Write each start as:

~~~text
start = 29*Q + R.
~~~

The resulting address digits are:

| Page | Source | Start | Q | R | fitted raw subtraction key |
| ---: | --- | ---: | ---: | ---: | --- |
| 32 | YOU | 30 | 1 | 1 | [3,0,1] |
| 33 | WILL | 132 | 4 | 16 | [25,5,26,2] |
| 34 | BE | 4 | 0 | 4 | [24,5] |
| 35 | FOUND | 25 | 0 | 25 | [19,14,18,15,17] |
| 37 | LUCK | 146 | 5 | 1 | [12,1,1,22] |
| 38 | BEWARE | 57 | 1 | 28 | [20,7,7,7,13,4] |
| 39 | FALSE | 132 | 4 | 16 | [19,12,19,2,5] |
| 40 | PATHS | 71 | 2 | 13 | [20,20,12,6] |

These raw keys are simply receiver minus authenticated source GP values modulo29.

## Exact address-only collision

P33 and p39 have the same local base29 address:

~~~text
Q=4, R=16.
~~~

But their fitted raw keys disagree immediately:

~~~text
p33 WILL  [25,5,26,2]
p39 FALSE [19,12,19,2,5].
~~~

Therefore no deterministic coordinate stream

~~~text
K_j = F(Q,R,j)
~~~

can generate both fitted keys. The contradiction already occurs at j=0:

~~~text
F(4,16,0) would need to equal both 25 and 19.
~~~

The newly recovered address grammar is consequently a receiver selector, not by itself a key serializer. Any genuine shared serializer must consume at least one additional source-visible input that distinguishes these two uses of address132.

## Low-degree address/source-arity gate

The collision does not exclude a rule that also consumes source arity, block, or q-block slot. To test the simplest such arithmetic route, expand all 33 raw key coordinates into observations over GF(29) and solve exact linear systems for these feature families:

1. affine in `(Q,R,n,j)`: 5 coefficients including the constant;
2. every monomial of total degree <=2 in `(Q,R,n,j)`: 15 coefficients;
3. every degree<=2 monomial after adding q-block identity `b`: 21 coefficients;
4. every degree<=2 monomial after also adding within-block slot `s`: 28 coefficients.

Exact modular ranks are:

| Family | coefficients | rank(A) | rank([A|k]) | Result |
| --- | ---: | ---: | ---: | --- |
| affine Q,R,n,j | 5 | 5 | 6 | inconsistent |
| quadratic Q,R,n,j | 15 | 13 | 14 | inconsistent |
| quadratic + block | 21 | 14 | 15 | inconsistent |
| quadratic + block + slot | 28 | 15 | 16 | inconsistent |

So even after providing the obvious metadata that resolves the p33/p39 address collision, no degree<=2 polynomial over these scalar fields generates the eight fitted raw keys.

This is a model-family exclusion, not a proof against arbitrary nonlinear serializers. It specifically rules out the most direct interpretation of the new base29 addresses as affine/quadratic key coordinates.

## Receiver-vector transfer gate: the p40 state packet does not generalize

The newly cross-linked p40 receiver is itself unusually compact in the pre-existing state vocabulary:

~~~text
p40 start71 R = [4,15,14,21] = [q,b,-b,-A]
H4(R) = [12,1,0,25] = [aK,1,F,-q].
~~~

Because the missing serializer may act on the receiver as a vector, freeze the simplest exact p40 reconstruction before looking at other four-rune q-block pages. Let `x=R[0]`, and use only the already fixed state constants `g=5`, `K=2` plus the frozen H4 transform:

~~~text
S(R) = [x*g, x*g, H4(R)[0], x+K].
~~~

On p40 this is exactly `[20,20,12,6]`, the fitted PATHS subtraction key. The rule is therefore a genuine compact explanation of the local key after the fact. Transfer it unchanged to the other selected four-rune q-block receivers:

~~~text
p33 WILL: R=[3,15,17,22], H4(R)=[10,27,3,25]
  S(R)=[15,15,10,5]  != fitted [25,5,26,2]

p37 LUCK: R=[3,2,6,27], H4(R)=[5,25,8,1]
  S(R)=[15,15,5,5]   != fitted [12,1,1,22].
~~~

**Decision:** retire this exact receiver-derived serializer as a shared q-block mechanism. The p40 identities `[q,b,-b,-A]` and `H4(R)=[aK,1,F,-q]` remain useful state descriptions of the target-blind selected receiver, but they do not by themselves solve the ordered-key problem. Do not rescue this rule by page-specific constants, coordinate substitutions, or choosing different H coordinates after the held-out failures.

Reproducer: `sims/lp2_p40_receiver_vector_key_transfer_sft.cjs`.
## P6-title-addressed p50 row is insufficient even with secret column choices

Agent11, 28 November 2026. In the printed eleven-lane title alignment, both p35 FOUND and p40 PATHS use the title rune **17** as their lane value. This is not a new alignment: it is the repeated ending of W1 and W3. The p40 value also has the separate conditional Bob-query inverse described in [the p6/p50 bridge](lp2-p6-p50-dh-state-grid-bridge.md).

The fitted additive keys require:

```text
p35: [19,14,18,15,17]  (five distinct values)
p40: [20,20,12,6]    (three distinct values)
```

Their value sets are disjoint. If title value17 selects one eight-cell p50 row, and each cell has one fixed key value, even *arbitrary independent non-repeating column selections and orders for these two pages* are impossible: five cells plus four cells must overlap at least once, but no shared cell can supply both disjoint sets. This holds for an arbitrary unknown static map from the eight raw cells to GP29; it does not require literal table residues or a fixed read orientation.

Even if repeated use of a cell is allowed, a deterministic secret relabeling of the row's reduced GP29 values is impossible. Physical row17 contains tokens `0A 29 3r 0D 45 0k 2e 2W`. Their base59 residues are `[10,11,26,13,9,16,13,5]` (seven distinct); base60 residues are `[10,13,1,13,13,17,15,7]` (six distinct). Eight distinct required key values cannot be emitted from either alphabet, regardless of column choices or repetition.

An additional exhaustive check uses the literal reduced table values, both additive signs, both radices, and all 8! column permutations (161,280 labeled cases). Each page takes the prefix matching its source arity. There is no complete four-lane block match, even if the blocks choose separate column orders. The best shared order matches two of eight frozen sums for the positive sign and three of eight for the negative sign. Reproducer: [title-row capacity SFT](../sims/lp2_p6_title_row_capacity_sft.cjs).

This complements the p33/p39 address collision above. Neither local receiver address alone nor the p6 title scalar alone is a sufficient shared key state. A viable table-based generator must use an additional distinguishing input or dynamic operation. This is conditional on the existing fitted corridor keys, not a new authentication of those keys, and does not exclude an arbitrary evolving lookup.

## Research consequence

Do not spend additional effort fitting coordinatewise arithmetic directly to `Q,R,n,j`, page block, or slot. The missing selector must be structurally richer: a p6 field/word/geometry choice, an operation on the receiver or authenticated source word as a vector, or a different reversible mechanism.

The receiver-address discoveries remain useful because they sharply separate two questions:

1. **where** p6 points in LP2 — now highly constrained for both q blocks;
2. **how values change at that receiver** — still unauthenticated.

## Reproduction

Run:

~~~text
node sims/lp2_p6_qblock_address_key_serializer_gate_sft.cjs
~~~

The SFT reconstructs the eight receivers and authenticated source GP values, derives all raw subtraction keys, asserts the p33/p39 address-only contradiction, constructs each finite-field design matrix, and reproduces the exact ranks above.
