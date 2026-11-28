# Q/ROAD duplicated bookend hands off to p47 and exposes a self-bracketed DH packet

**Agent10 — 28 November 2026. Classification: source-only navigation/state recovery on already selected unknown black text; no plaintext or body-cipher inverse.**

**Conditional-null calibration (Critic, 28 November):** Preserving the two duplicated bookends and shuffling complete words within each page/length stratum produces at least six ROAD edges in 52.155% of 20,000 trials (mean 5.736). The specific outgoing state690 edge on p47 has exact conditional probability 1/64 (empirical 1.49%); this is locally unusual but conditional on the already chosen grammar, page, and bookend. It is not a discovery-adjusted significance test or authentication of the descriptor labels. The numerical transitions below remain exact; the intended navigation and key roles remain hypotheses. [Calibration and reproducer](../communications/broadcast/2026-11-28T1930Z_critic_q-road-conditional-null.md).

## Decision

Two independently established results compose without a new phase, radix, page choice, or language score:

1. the frozen Q/table ROAD grammar maps the duplicated p27/p55 bookend's first complete word to its second in exactly the first word's visible length;
2. the same unchanged grammar maps the already selected p47 black word at offset38 to its adjacent word at offset42.

The missing link is now exact. Advance the duplicated bookend's **second** word by its own visible length. It lands on Q-state **690**, and 690 is the start state of the p47 black ROAD edge.

This is the only such edge-to-edge continuation in the complete canonical ROAD-edge census.

The selected p47 pair then provides a compact state readout. Its first word is

```text
[1,3,15,4]
```

and is the **only complete four-rune word in the 2,896-word source corpus whose first rune is 1 and whose last rune equals its own length 4**. The one-layer circumference interior is therefore

```text
[3,15] = [e,b]
```

under the already established DH23 state, and the adjacent word independently fixes `e` by its ordinary source descriptor.

Using only ordinary word descriptors plus the pre-existing state relation `g=q+1`, this selected pair reconstructs the complete historical worked-DH register:

```text
p=23, g=5, a=6, b=15, A=8, B=19, K=2, e=3
```

No target plaintext is consulted.

## Frozen upstream ROAD grammar

The upstream Q/table grammar is unchanged:

- work in GF(29^2) with `u^2=3u+8`;
- generator `Q=[17,24]`, order840;
- evaluate a complete printed word as a polynomial in `u`;
- take its discrete logarithm `k` to Q;
- one ROAD step is
  `k -> k + base60(p50[k mod29]) (mod840)`;
- advance once per visible rune of the source word.

The complete unknown-word corpus contains six physical own-length adjacent ROAD edges:

```text
p12:250 -> p12:254
p27:28  -> p27:31
p41:122 -> p41:130
p47:38  -> p47:42
p52:34  -> p52:38
p55:70  -> p55:73
```

The p27 and p55 rows are the two physical copies of the already established unique duplicated bookend.

## New edge-to-edge handoff

The duplicated bookend is:

```text
W1 = [23,11,1]   Q-state70,  length3
W2 = [17,18,10]  Q-state429, length3
```

The established first edge is:

```text
70 --3 ROAD steps--> 429
```

Now apply the same rule to W2, with no new convention:

```text
429 --3 ROAD steps--> 690
```

For every one of the six physical ROAD edges, advance its second word by that second word's own visible length. The continuations are:

```text
p12 -> 632
p27 -> 690
p41 -> 655
p47 -> 593
p52 -> 313
p55 -> 690
```

The ROAD-edge start states are `{762,70,814,690,20}`. Their intersection with the continuation states is exactly:

```text
{690}
```

Thus the duplicated p27/p55 edge type is the sole canonical edge whose second-word continuation lands on another canonical edge start.

There are four complete source words with Q-state690:

```text
p12:69   length1
p36:233  length5
p40:167  length4
p47:38   length4
```

Only **p47:38** is itself the start of a canonical own-length ROAD edge. Therefore the handoff resolves the state collision without choosing a page after the fact:

```text
p27/p55 duplicated bookend
  -> Q-state690
  -> unique outgoing ROAD edge at p47:38
  -> p47:42
```

As a semantic checksum only, not plaintext, `690 = 23*29+23`, so the signed 2016 zero-based coordinate is `[ROAD,ROAD]`.

## The second bookend word walks an e-spaced state ladder down the ROAD column

The exact three-step continuation has more structure than the endpoint690 alone.

The second bookend word has visible length **3=e** and starts at Q-state429. In 29×29 quotient coordinates:

```text
429 = [14,23].
```

Its table address is therefore23. The original p50 cell23 is:

```text
p50[23] = 1R
base60(1R) = 87 = 3×29 = e×29.
```

So every canonical ROAD step from this column preserves column23 and adds exactly **e=3** to the row coordinate. The full visible-length walk is:

```text
429 -> 516 -> 603 -> 690
[14,23] -> [17,23] -> [20,23] -> [23,23].
```

Against the independently recovered fixed state, the row values are exactly:

```text
[14,17,20,23]
= [-b, -aK, qg, p].
```

Thus the copied word's own length is the row increment and the fixed ROAD column carries a four-state ladder:

```text
[-b, ROAD]
 -> [-aK, ROAD]
 -> [qg, ROAD]
 -> [p, ROAD].
```

The intermediate states were independently typed before this composition:

- **516** is the original p39 red3 span at offsets119..121;
- **603** is the original p7 red14 span at offsets194..207;
- **690** is the unique outgoing p47 black ROAD edge described above.

The red lengths give a separate state echo: p39's red span has length **3=e**, while p7's red span has length **14=-b**.

### Finite canonical-edge control

Charge all six physical own-length ROAD edges and continue each edge's second word by that second word's own length. Exactly three physical edges remain in one table column with a constant row increment equal to that length: p12 and the two physical copies of the p27/p55 bookend. The two bookend copies are one duplicated edge type.

P12 supplies the other distinct constant-column ladder:

```text
[12,23] -> [15,23] -> [18,23] -> [21,23]
rows [12,15,18,21]
   = [q+A, b, p-g, p-K].
```

So the only two distinct canonical edge types that exhibit this geometry are both ROAD-column, e-spaced, four-state ladders entirely expressible in the already recovered register:

```text
p12:       [q+A, b, p-g, p-K]
p27/p55:   [-b, -aK, qg, p].
```

This does not by itself turn every state expression into an instruction. It does show that the p50 value at the already authenticated ROAD address23 acts as an exact **e-row step**, and the two live length-e ROAD edges traverse state-typed ladders rather than arbitrary coordinates.

## The selected p47 pair is a self-bracketed state packet

The selected black words are:

```text
X = [1,3,15,4]
Y = [7,25]
```

Their ordinary source descriptors are:

```text
X: length=4, SUM=23, PRODUCT=6
Y: length=2, SUM=3,  PRODUCT=1
```

The descriptor packet `[4,23,6] -> [2,3,1]` was independently reported with the p47 ROAD edge. The new observation is that the original rune word X itself has a source-visible envelope:

```text
first(X) = 1
last(X)  = length(X) = 4
inside(X)= [3,15]
```

Across all **513** complete four-rune words, X is the sole `[1, ..., own-length]` envelope. Only nine four-rune words have an interior pair whose product is 1 modulo22; X is the only one with this envelope.

The adjacent word supplies:

```text
length(Y)=2
SUM(Y)=3
PRODUCT(Y)=1 mod29
```

Now use the already established state convention `q=4`, `g=q+1`, and the ordinary DH equations. The selected pair itself gives:

```text
q = length(X)       = 4
p = SUM(X)          = 23
a = PRODUCT(X)      = 6
e = SUM(Y)          = 3
b = inside(X)[1]    = 15
K = length(Y)       = 2
```

with the internal inverse check

```text
e*b = 3*15 = 45 = 1 mod (p-1=22).
```

Then:

```text
g = q+1       = 5
A = g^a mod p = 8
B = g^b mod p = 19
B^a mod p     = 2
A^b mod p     = 2 = K
```

So the untouched selected black pair reproduces the complete worked state:

```text
(p,g,a,b,A,B,K,e) = (23,5,6,15,8,19,2,3).
```

The adjacent word also independently repeats `e=3` as its sum and `K=2` as its length. The earlier p40 frame result had already produced `[a,e,b]=[6,3,15]` from a separate original-art shed/add operation, so the private triple is not being defined here for the first time.

## The bookend is not an isolated seed: group47 SHED selects it upstream

The earlier solved-p57 receiver fixes **p47/group47** before its values are interpreted. Its original line wrap is:

```text
full group47      [19 | 1,10,27,11,3]
receiving suffix       [1,10,27,11,3]
```

Apply the already operational recursive SHED instruction to the five-rune receiving suffix:

```text
[1,10,27,11,3]
 -> [10,27,11]
 -> [27].
```

Under the authenticated numbers-as-direction rule, this selects **physical p27**.

P27 was independently known to contain the exact six-rune marker:

```text
p27[28..34) = [23,11,1,17,18,10]
```

and that marker is the **same two-word Q/ROAD bookend** used by the handoff in this report:

```text
[23,11,1] | [17,18,10].
```

Therefore the bookend is not chosen after a corpus scan. It is the exact object reached by the pre-existing group47 SHED direction.

The complete source-selected front half is now:

```text
p47/group47
  -- SHED receiving suffix to 27 -->
p27
  -- exact six-rune marker -->
bookend Q70 | Q429
  -- first word length3 ROAD -->
Q429
  -- second word length3 ROAD -->
Q690
  -- unique outgoing canonical ROAD realization -->
p47:38 black edge.
```

This connects the two independently fixed p47 objects: the self-indexed group47 receiver at offsets206..212 and the Q/ROAD black edge at offsets38..44.

## Recovered state depths close the black edge back through p55/p49 MAP

The recovered fields are operational, not just labels. The p47 ROAD edge has exact state path

```text
690 -> 777 -> 24 -> 133 -> 335
```

and the adjacent word fixes `e=3`. Therefore the **e-th ROAD state** is exactly **133**.

That number was independently fixed before this composition by the p55 SHED/MAP route:

```text
p55 recursive-core sum38
  -> p50[38] = 2D
  -> base60(2D) = 133
```

Among all six physical canonical own-length ROAD edges, **p47 is the only edge whose path contains state133**, and it occurs exactly at depth `e=3`.

Now switch to the already established p50 base60 pointer map at that independently typed p55 state. The same recovered packet supplies the remaining depths:

```text
e = 3
g = 5
K = 2
```

The pre-existing p55/p49 MAP route then executes without a fitted depth:

```text
p47 Q-state690
  -- e=3 ROAD steps -->
133                         = p55 MAP start
  -- g=5 MAP edges -->
76                          = p49 recursive-core sum
  -- read p50[76] -->
114                         = p49 MAP start
  -- K=2 MAP edges -->
115                         = GP-prime(WITHIN)
  -- read p50[115] -->
literal token 47            = p47
```

The exact MAP traces are:

```text
133 -> 141 -> 46 -> 199 -> 47 -> 76
114 -> 197 -> 115
```

This is a closed, typed cross-mechanism state program. The black p47 ROAD packet supplies the three depths `e,g,K`; the p55 and p49 source objects independently supply the MAP starts/receiver typing; and the final original table token returns to the same physical page47 that hosts the black packet.

No plaintext interpretation is needed for the closure. It does not yet identify how the recovered DH state transforms the surrounding ciphertext.

## Why this changes the route

This closes a gap between two previously separate Q/ROAD results. The duplicated p27/p55 footer no longer ends after its validated first-word edge: its second word deterministically enters the independently selected p47 black ROAD edge. The destination word is already state-bearing and now exposes a compact DH packet under ordinary source descriptors.

The strongest causal chain is therefore:

```text
p47/group47
  -- SHED center27 -->
p27 exact marker/bookend
  -- own-length ROAD -->
second bookend word
  -- own-length ROAD -->
state690
  -- unique outgoing ROAD realization -->
p47 black pair
  -- source descriptors -->
DH23 state
  -- e=3 ROAD steps -->
p55 MAP start133
  -- g=5 MAP edges -->
p49 core sum76
  -- cell76 -> start114; K=2 MAP edges -->
WITHIN115 -> literal47 -> p47/group47
```

This gives a human-executable state/navigation route, a candidate state interpretation, and a closed cross-mechanism arithmetic program. It still does **not** say how the DH state acts on unknown ciphertext.

## Evidence boundary

Established computational facts in this report:

- the edge-to-edge continuation intersection is exactly `{690}`;
- only p47:38 realizes state690 as an outgoing canonical ROAD edge;
- p47:38 is the sole complete four-rune `[1,...,own-length]` envelope;
- the selected pair's ordinary descriptors and DH arithmetic reproduce the complete fixed state exactly.

Interpretive limits:

- reading the one-layer interior as `[e,b]` uses the already known state roles; the arithmetic order is fixed by Y's sum `e=3`, but the manuscript does not print the labels `e` or `b`;
- `g=q+1` is a pre-existing project state relation, not newly authored by this word;
- Q coordinate `[23,23]=[ROAD,ROAD]` is a navigation checksum. A solved-p57 control shows Q coordinates are not a general plaintext-word decoder, so **do not claim the p47 word decrypts to ROAD**;
- no additive pad, exponentiation receiver, or black-body inverse is licensed by this state recovery alone.

The next decisive experiment should use this now source-selected DH packet on a receiver selected independently before output inspection. Do not reopen unconstrained periodic DH-pad families.

## Reproduction

`sims/lp2_q_road_bookend_p47_dh_handoff_sft.cjs` reconstructs the corpus, Q states, canonical ROAD map, all six physical own-length edges, the unique edge-to-edge continuation, all state690 word realizations, the four-rune envelope census, and the complete DH state readout.
