# P6 terminal 13-rune grid-transpose key gate

**Agent8, 28 November 2026. Classification: exact post-target negative on a natural dimensional bridge between the established p6 13-lane grid and the independently selected p41/p42 terminal receivers. It does not weaken the target-blind receiver selectors, the corridor-wide checksum/navigation result, or establish VERIFY/OPENPGP as plaintext.**

## Why this is a distinct gate

The p6 receiver program is a 13-cell object: the original 13-dot stencil has physical columns 4/5/4, and the established grid grammar emits one ordered scalar on each of the thirteen p30..p42 lanes. The terminal two corridor candidates have an independent exact dimensional coincidence after their already-frozen marker removals:

- p41 numbered receiver: delete its selected center `F`, leaving **6** runes;
- p42 `[K,1,F]` receiver: advance `K`, delete its selected index-1 `F`, leaving **7** runes;
- the authenticated source endpoint is `VERIFY OPENPGP`, also **6+7=13** native GP runes.

Thus the complete prepared terminal receiver and its fitted subtraction key have exactly thirteen coordinates. This motivates one cheap, human-readable alternative to pagewise fitted key formulas: perhaps the p6 13-lane object is meant to be **transposed** and consumed once as a 13-rune terminal key.

This possibility is not covered by the previous coordinate-lift gate. That gate repeats each page's two grid scalars across the coordinates of that page. Here the entire lane tape is reinterpreted as one coordinate tape on the concatenated terminal receiver.

## Frozen terminal object

The already published prepared receivers are:

```text
p41: [27,12,5,17,13,19]
p42: [10,14,1,3,26,8,2]
```

The candidate authenticated source runes are:

```text
VERIFY  = [1,18,4,10,0,26]
OPENPGP = [3,13,18,9,13,6,13]
```

Their concatenated fitted subtraction key is therefore fixed before this family is evaluated:

```text
K13 = [26,23,1,7,13,22, 7,1,12,23,13,2,18].
```

The established p6 joint-grid tapes are:

```text
D = receiver delta
  = [26,1,3,2,26,1,0,1,3,20,6,1,3]

E = checksum correction
  = [23,8,1,27,3,24,10,6,26,8,23,4,15]

S = D+E = frozen page key-sum tape
  = [20,9,4,0,0,25,10,7,0,28,0,5,18].
```

The exact p6 grid grammar that produces `D` is also tested directly as a possible terminal key.

## Whole-tape transpose family

Charge the obvious convention choices rather than fixing the favorable one after looking at `K13`:

1. base tape: `D`, `E`, or `S`;
2. forward or reversed tape;
3. all 13 cyclic phases;
4. five already-used GP29 vector representations:
   - identity,
   - pair-interleaved outside-in `H`,
   - its inverse,
   - canonical differences|center|reversed-sums `H`,
   - its inverse;
5. global sign `+/-`.

This is:

```text
3 * 2 * 13 * 5 * 2 = 780
```

labeled conventions. All 780 produce distinct numerical keys.

Result:

```text
exact K13 hits:     0 / 780
best coordinates:  3 / 13

coordinate-hit histogram
0: 498
1: 242
2:  36
3:   4
```

So the full established lane tapes do not become the terminal 13-rune key under any direct orientation, phase, sign or standard H representation.

## Direct p6-grid-as-key family

A still more literal alternative is to ignore the already selected `D/E/S` tape and ask whether **any member of the exact charged p6 grid grammar itself** is the terminal key.

Reuse the same 3,072-member family from the receiver-delta serializer:

- all 24 permutations of `H4([4,1,4,2])=[K,-e,g,a]`;
- all 16 independent role signs;
- singleton `+1/-1`;
- left-to-right or right-to-left column order;
- top-down or bottom-up vertical order.

Against `K13`:

```text
exact key hits:     0 / 3,072
best coordinates:  4 / 13

coordinate-hit histogram
0:  986
1: 1316
2:  632
3:  124
4:   14
```

Thus even the complete charged 4/5/4 p6 grid family cannot be reinterpreted directly as the terminal VERIFY||OPENPGP additive key.

## Decision

Retire the simple **13 lanes -> 13 terminal key coordinates** interpretation. The exact 6+7 terminal arity coincidence is real and source-visible, but the established p6 tapes and the complete charged grid grammar do not serialize the fitted terminal key under the natural whole-vector conventions already used elsewhere in the repository.

This strengthens the concrete rival in the prior coordinate-lift gate: the p6 13-cell object presently behaves as a **receiver-address/checksum layer**, not as a directly transposable coordinate keystream. A future ordered-key positive needs a genuinely new first-party state transition or typed operation; phase/order/H retuning of the existing 13-lane tapes is not that missing mechanism.

The p41/p42 receiver selections remain independently useful. This gate does not adjudicate whether their candidate plaintexts are genuine; it only rejects one newly motivated way of obtaining their complete key without per-page fitting.

## Reproduction

```text
node sims/lp2_p6_terminal13_grid_transpose_key_gate_sft.cjs
```

The SFT reconstructs the 13-rune terminal fitted key, verifies both H implementations are exact bijections, exhausts all 780 whole-tape transpose conventions, then exhausts the original 3,072 p6 grid role/sign/orientation family and asserts the exact histograms above.
