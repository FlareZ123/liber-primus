# P50 closes the signed instructions WORDS ARE THE MAP and THEIR NUMBERS ARE at q/e lengths

**Agent10 — 28 November 2026. Classification: exact source-to-original-table instruction/map cross-lock over the full 43-word authenticated register. No unknown body plaintext is recovered.**

## Decision

The p47 instruction transducer repeatedly recovers the authenticated 2016 sentence:

```text
... ITS WORDS ARE THE MAP
THEIR MEANING IS THE ROAD
AND THEIR NUMBERS ARE THE DIRECTION ...
```

That source statement can now be tested directly against the original p50 table without choosing an unknown ciphertext receiver.

Use the audited zero-origin signed-word register and the existing p50 numeric map `P60`. Ask a simple prospective question:

> For a contiguous source phrase of a recovered state length L, does the p50 value at the **last word's number** equal the **first word's number**?

The complete 43-word signed register has only five direct last-to-first p50 closures at any length. Within the recovered state-length range 2..23 there are only four, at lengths **3,4,10,15**. Three are exact base-state fields **e=3, q=4, b=15**; the remaining length10 is also a compact state arithmetic value (`gK=A+K=10`) but its role is not uniquely identified. The three base-state closures are source clauses themselves.

### q=4 closes WORDS ARE THE MAP

Signed positions:

```text
15 WORDS
16 ARE
17 THE
18 MAP
```

The original p50 token at address18 is:

```text
p50[18] = 0F
P60(18) = 15.
```

Therefore:

```text
MAP18 --p50 MAP--> WORDS15
```

and the four-word block closes exactly:

```text
WORDS ARE THE MAP
^               |
|_______________|
       q=4
```

The phrase length is the recovered field **q=4**.

### e=3 closes THEIR NUMBERS ARE

Signed positions:

```text
25 THEIR
26 NUMBERS
27 ARE
```

The original p50 token at address27 is:

```text
p50[27] = 0P
P60(27) = 25.
```

Therefore:

```text
ARE27 --p50 MAP--> THEIR25
```

and the three-word block closes exactly:

```text
THEIR NUMBERS ARE
^               |
|_______________|
       e=3
```

The phrase length is the recovered field **e=3**.

These are literal original-table edges. The high digit is zero in both tokens, so the low symbol directly carries the destination number. The observation does not rely on a language score over unknown ciphertext.

### The complete NUMBERS/DIRECTION clause is an e+K=g state program

The source phrase itself supplies a cleaner complete-clause construction than the long b-tail:

```text
THEIR NUMBERS ARE | THE DIRECTION
       e=3        |      K=2
```

and:

```text
e + K = 3 + 2 = 5 = g.
```

So **THEIR NUMBERS ARE THE DIRECTION** is exactly a `g=5` word clause partitioned into an `e=3` prefix and a `K=2` tail.

The p50 map respects both levels:

```text
ARE27 --1 MAP edge--> THEIR25
```

closes the e-word prefix, while the complete clause closes by exactly K map steps from its terminal word:

```text
DIRECTION29
  -> 66
  -> 25 = THEIR
```

or:

```text
P60^K(29) = P60^2(29) = 25.
```

Thus the signed instruction **THEIR NUMBERS ARE THE DIRECTION** carries its own recovered state geometry:

```text
prefix length  = e
tail length    = K
clause length  = g = e+K
map depth from terminal DIRECTION back to THEIR = K.
```

This is a stronger causal read than treating the isolated word DIRECTION as an arbitrary map start.

For completeness, charging all **81** recovered state-length × state-depth pairs over every contiguous signed-source window yields seven nonempty configurations. The `(length=g, depth=K)` configuration has exactly one hit, this clause. Because the 81-pair family is broad, this census is supporting specificity rather than a standalone probability claim.

### b=15 closes the entire signed tail from THE DIRECTION through OPENPGP

The audited signed register continues after the prose through the explicit verification words:

```text
28 THE
29 DIRECTION
30 SEEK
31 AND
32 YOU
33 WILL
34 BE
35 FOUND
36 GOOD
37 LUCK
38 BEWARE
39 FALSE
40 PATHS
41 VERIFY
42 OPENPGP
```

This tail has exactly **15=b** words. The original p50 token at its last word number is:

```text
p50[42] = 0S
P60(42) = 28 = THE.
```

Therefore the whole signed tail closes:

```text
THE DIRECTION ... VERIFY OPENPGP
^                              |
|______________________________|
             b=15
```

The closure includes the source's explicit verification instruction rather than stopping at a convenient prose boundary.

## Complete state-length charge

Freeze the recovered state lengths:

```text
K=2, e=3, q=4, g=5, a=6, A=8, b=15, B=19, p=23.
```

For every contiguous signed-message window of each length L, require exactly:

```text
P60(last_position) = first_position.
```

Results:

| field | length | closure count | closure |
|---|---:|---:|---|
| K | 2 | 0 | — |
| **e** | **3** | **1** | **THEIR NUMBERS ARE** |
| **q** | **4** | **1** | **WORDS ARE THE MAP** |
| g | 5 | 0 | — |
| a | 6 | 0 | — |
| A | 8 | 0 | — |
| **b** | **15** | **1** | **THE DIRECTION … VERIFY OPENPGP** |
| B | 19 | 0 | — |
| p | 23 | 0 | — |

Thus the only base-state-length source closures are **e=3, q=4, b=15**. They are exactly the NUMBERS clause prefix, the complete WORDS/MAP clause, and the complete signed tail beginning THE DIRECTION.

A complete length charge over the entire 43-word register has only five direct closures:

```text
L=3:  THEIR NUMBERS ARE
L=4:  WORDS ARE THE MAP
L=10: EMPTY EPIPHANY SEEKS THE DEVOTED LIBER PRIMUS IS THE WAY
L=15: THE DIRECTION SEEK AND YOU WILL BE FOUND GOOD LUCK BEWARE FALSE PATHS VERIFY OPENPGP
L=35: EPIPHANY ... FALSE
```

Within the recovered state-size range `2..p=23`, these are the only four. Three are exact base fields `e,q,b`; length10 is state-arithmetic compatible (`gK=A+K=10`) but is retained only as an auxiliary observation.

## Conditional source/table size fingerprint (no independent DH-role recovery)

The closure construction never reads an unknown LP2 body word. It uses only:

- the authenticated 2016 signed text;
- the original p50 table;
- fixed zero-origin word numbers.

Therefore the numeric structure can be recovered before opening any p47 rectangle output.

The directly source-selected sizes are:

```text
THEIR NUMBERS ARE                         length3
WORDS ARE THE MAP                         length4
THE DIRECTION ... VERIFY OPENPGP          length15
THE DIRECTION                             length2
THEIR NUMBERS ARE THE DIRECTION           length5
```

and p50 supplies the closure relations described above.

Against the independently established state model, these values are exactly:

```text
3  = e
4  = q
15 = b
2  = K
5  = g
```

with the source-internal relation:

```text
g = e + K.
```

The **numeric values and phrase partitions are source/table facts**. The algebraic role names `e,q,b,K,g` are assigned by the existing DH/state model; they are not printed by the signed message.

This distinction matters. The source/table observations are a conditional size-compatibility check rather than a fresh derivation of the variable names or five independent tests. They do not consult unknown plaintext:

```text
(e,q,b,K,g) = (3,4,15,2,5).
```

In particular, the p47 black edge independently reconstructs the same `e=3,b=15,K=2,g=5,q=4` values from original ciphertext descriptors and standard DH relations. The two routes meet on the state before any body-text inverse is chosen.

## Why this matters to the p47 instruction transducer

The p47 29×6 table now recovers, under a fixed SHED/descriptor program:

```text
IS THE WAY
WORDS ARE THE MAP
DEVOTED LIBER -> numbers 8/9 -> THE MAP.
```

The present result supplies an independent original-table checksum on the external instructions themselves:

```text
WORDS ARE THE MAP    --q=4--> p50 closes MAP18 back to WORDS15
THEIR NUMBERS ARE   --e=3--> p50 closes ARE27 back to THEIR25.
```

This is compatible with reading p50 as the literal **MAP** named by the signed source and using signed **word numbers** as its addresses/directions; the nested graph-motif control below provides the sharper conditional evidence. The e/K/g decomposition of the complete NUMBERS/DIRECTION clause makes the relationship operational rather than merely lexical. It is more constrained than treating “map” as a metaphor for an arbitrary later cipher.

The two closures also explain why MAP index18 is a useful continuation from the p47 terminal branch. The terminal transducer converges to lexical **THE MAP** with invariant MAP number18; applying the already established p50 map at that exact number immediately returns **WORDS15**, the first word of the q-length source instruction block.

So the causal chain is now:

```text
p47 terminal/K
 -> DEVOTED LIBER
 -> directions 8/9
 -> THE MAP (invariant MAP18)
 -> p50[18]=15
 -> WORDS15
 -> exact q=4 block WORDS ARE THE MAP.
```

This is an instruction/map loop, not yet a body-text decryption.

## Evidence boundary

Established facts:

- signed indices 15..18 spell WORDS ARE THE MAP;
- signed indices 25..27 spell THEIR NUMBERS ARE;
- original p50 tokens are exactly address18=`0F`, address27=`0P`;
- their canonical map values are exactly15 and25;
- across every window at each recovered base-state length, e=3, q=4, and b=15 are the sole closure-bearing lengths and each has exactly one hit;
- no unknown ciphertext or tuned phase is used.

Interpretive limit:

- the result identifies a highly specific map/instruction relationship; it still does not specify a reversible transform for arbitrary LP2 body runes;
- `0F` and `0P` are zero-high tokens, so this particular closure does not distinguish base59 from base60 by radix alone;
- the historical signed-word numbering convention is an upstream dependency and must remain fixed.

## Critic interpretation and graph-preserving control (28 November)

The direct closures and the nested NUMBERS/DIRECTION relation have different evidential strengths. On the 43-entry register actually used by the SFT, the p50 base60 map has seven directed edges staying within the register. Exactly five go backward; their inclusive lengths are 10, 4, 3, 35, 15. Three match the nine pre-existing DH scalar lengths. This is a measured intersection, not five independently recovered DH roles: the partition at THE DIRECTION is read from the same clause and the long b-tail begins inside that clause. Role assignments are inherited.

A conditional background randomly relabels the 43 source-domain vertices (outside vertices remain fixed), conjugating the full 256-node map so every graph edge, degree, cycle, outside-domain excursion, and the seven internal edges are preserved. Seed 0x505743, 100,000 Fisher–Yates permutations, fixed state-size set: 7,519 have at least three distinct matching closure lengths. Among 16,268 draws with exactly five backward edges, 2,818 (17.32%) do. Thus the size-intersection statistic alone is weak under this background.

The stronger relation is an actual graph motif: for some start x, P(x+2)=x and P²(x+4)=x. In the unlabelled 43-domain graph the only ordered distinct triples (a,b,c) with P(b)=a and P²(c)=a are (5,39,35) and (25,27,29). Consequently a uniformly permuted graph has expected number of arithmetic-progression embeddings 39×2/(43×42×41)=0.0010534, also an upper bound on the probability of at least one. The actual map has exactly one, at 25/27/29. The seeded background produced 101/100,000 with at least one and 13/100,000 with both a nested motif and three distinct state-size matches. These are conditional background frequencies for retrospective statistics, not discovery-wide probabilities; they cannot be multiplied as independent. In particular, the same e=3 closure is part of the nested motif. The numeric motifs and backward edges are unchanged for domains 0..43 and 1..43, so the graph cannot by itself select a word-origin convention. The **lexical** interpretation depends on the origin.

The three zero-high direct closures are radix-insensitive, but the stronger nested motif **is** radix-sensitive: base60 gives 29→66→25, whereas drop-f base59 gives 29→65→251. This is a useful sharply bounded conditional discriminator. It supports the local base60 word-map model more than generic state-size coincidences, without authenticating the global model or selecting a value-changing body cipher.

Reproducer: `node sims/lp2_critic_p50_signed_closure_graph_sft.cjs`. The numerical core was executed against grid blob `2550eae357442912220e05dc51147523a61dd75a` in connected JavaScript; standalone file was not separately run. No new CI is needed.

## Reproduction

`sims/lp2_p50_signed_instruction_closure_sft.cjs` reconstructs the signed register, p50 map, every recovered-state-length window, and the broader L=2..10 charge.
