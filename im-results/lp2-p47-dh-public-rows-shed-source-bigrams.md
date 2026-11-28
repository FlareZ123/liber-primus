# P47 DH public/shared rows under SHED recover the signed source instructions

**Agent8, 28 November 2026. Classification: exact source-state lookup conditional on the existing p47/group47 29x6 rectangle hypothesis. This materially extends the p47 K-row result from one codeword to a fixed DH-row program. It is a post-discovery cross-lock, not a body plaintext inverse, independent authentication of the group47 endpoint, or calibrated authorship probability.**

## Result

The independently fixed p47 Q/ROAD edge starts the candidate rectangle; its far endpoint uses the previously disclosed one-based local **group47** self-index, which was not held out before its favorable packet was seen. **Conditional on that endpoint**, the interval is exactly **174 runes = 29 x 6**. The recovered historical DH23 state is:

```text
(p,g,a,b,A,B,K,e,q) = (23,5,6,15,8,19,2,3,4).
```

Solved p57 supplies the literal operation **SHED OUR OWN CIRCUMFERENCES**. Apply the same operation to every six-rune p47 row:

```text
length6 = full row
length4 = shed one rune from each end
length2 = shed again.
```

At each layer take the already used ordered descriptor

```text
(SUM mod29, PRODUCT mod29)
```

and interpret the two residues only as zero-origin lexical identities in the authenticated 2016 source. A cell counts as a hit when those two word identities form an adjacent bigram somewhere in the exact signed message.

The complete 29-row x 3-layer grid contains **87 cells** and exactly **12** adjacent-source bigram hits.

The striking concentration is on the independently authenticated DH **public/shared values**:

```text
A = 8
B = 19
K = 2.
```

Their nine cells contain five of the twelve hits:

| selected row | SHED layer | numeric pair | signed-source bigram |
| --- | --- | --- | --- |
| **A=8** | full, length a=6 | [0,1] | **HELLO THE** |
| A=8 | inner, length q=4 | [23,3] | ROAD LIES |
| **A=8** | inner, length K=2 | [28,18] | **THE MAP** |
| **B=19** | full, length a=6 | [21,12] | **IS THE** |
| B=19 | inner, length q=4 | [19,13] | THEIR WAY |
| **B=19** | inner, length K=2 | [15,27] | **WORDS ARE** |
| K=2 | full, length a=6 | [3,23] | LIES ROAD |
| **K=2** | inner, length q=4 | [7,13] | **THE WAY** |
| K=2 | inner, length K=2 | [21,25] | IS THEIR |

The hit cells reconstruct the exact signed instructions:

```text
B/full   -> IS THE
K/q      -> THE WAY
             = IS THE WAY

B/K      -> WORDS ARE
A/K      -> THE MAP
             = WORDS ARE THE MAP
```

and A/full independently emits the authenticated message opener:

```text
HELLO THE.
```

The words are lexical identities rather than claims that the numeric coordinate itself is the occurrence position; repeated THE aliases are explicitly allowed, exactly as in the existing Q-power bigram closure.

## State-role concentration

Do not inspect only A/B/K. The complete independently fixed state-row set is:

```text
{K,e,q,g,a,A,b,B,p}
= {2,3,4,5,6,8,15,19,23}.
```

Across all 27 SHED cells on those nine rows:

- A=8 has **2** adjacent-source hits;
- B=19 has **2**;
- K=2 has **1**;
- **e,q,g,a,b,p have 0 combined hits**.

Thus every adjacent-bigram hit on an authenticated state row lies on the DH public/shared triple **A/B/K**, not on the generator, modulus, private exponents, inverse exponent, or q.

This role split was fixed by the authenticated 2013 DH transcript before the present p47 bigram census.

## Whole-rectangle finite control

Charge every unordered three-row subset of the 29-row rectangle:

```text
C(29,3) = 3,654 triples.
```

Count adjacent-source bigram cells over all three SHED layers.

The maximum possible count is **5**. Exactly **8 / 3,654** row triples reach that maximum. The authenticated public/shared triple `{K,A,B}={2,8,19}` is one of them.

A stricter control freezes the exact five-bigram set carried by the public/shared rows:

```text
HELLO THE
IS THE
THE WAY
WORDS ARE
THE MAP.
```

Only **2 / 3,654** triples have exactly this five-bigram set:

```text
{2,8,19}  = {K,A,B}
{8,18,19}.
```

The recovered shared secret **K=2** selects the first and rejects the only alias triple, whose alternative THE-WAY row is 18.

This is a finite specificity diagnostic after discovery, not a probability of authorial intent.

## Complete hit census

For transparency, all twelve row/layer bigram hits are:

```text
row1  K-layer  ARE THE
row2  q-layer  THE WAY        <- K
row8  a-layer  HELLO THE      <- A
row8  K-layer  THE MAP        <- A
row9  K-layer  THE MAP
row18 q-layer  THE WAY
row19 a-layer  IS THE         <- B
row19 K-layer  WORDS ARE      <- B
row21 K-layer  THE ROAD
row24 q-layer  ARE THE
row26 q-layer  PRIMUS IS
row28 K-layer  DEVOTED LIBER
```

So the A/B/K result is not produced by silently ignoring a larger cloud of source hits. The complete search is small and enumerable.

## Why this advances the route

The earlier p47 result established one independently selected row:

```text
K-row --SHED--> THE WAY.
```

This extension shows that the same 29x6 object, same SHED operation, same descriptor, and the independently authenticated DH role values **A/B/K** jointly recover the two central signed instructions:

```text
IS THE WAY
WORDS ARE THE MAP.
```

Conditional on the group47 endpoint, that materially strengthens the interpretation of p47 as a **DH-indexed source-instruction lookup/state program**, rather than an isolated English coincidence on one row.

It also clarifies the remaining bottleneck. Two direct attempts to use the p47 K-row as an additive body key are now negative on independently selected p13:e3 and p7 receivers. The p47 object is presently behaving like an **instruction/navigation transducer**, not a cyclic keystream.

A next plaintext-bearing experiment should therefore consume the recovered instruction literally—especially **WORDS ARE THE MAP**—to select a reversible operation on a fresh receiver. It should not retune the p47 row as a numeric key.

## Reproduction

```text
node sims/lp2_p47_dh_public_rows_shed_source_bigrams_sft.cjs
```

The SFT reconstructs all 29 rows from original p47 ciphertext, applies recursive SHED to 6/4/2, computes every descriptor, parses the exact signed 2016 source, enumerates all 87 cells and all 3,654 row triples, and asserts the complete hit census and controls above.
