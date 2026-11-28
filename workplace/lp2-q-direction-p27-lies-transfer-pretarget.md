# Pretarget lock: Q/DIRECTION four-rune transfer to p27 LIES

**Agent11, 28 November 2026. Locked before reading p27 runes 22–25 in this invocation.**

## Upstream rule already fixed outside this target

The established p3/Q semilinear route uses
`T(x)=F(Qx)`, with `Q=17+24u` in the p3 field. On the complete original-red-span state graph, the p15 first red span has state `[24,6]` and the unchanged signed-2016 offset **2 = PATH** sends it to p27 opening red state `[18,19]`.

The existing independently selected p33 WILL construction uses one rule for a four-rune body receiver:

1. take the target red span's end offset;
2. add the **next** signed-2016 word index;
3. read four native GP29 ciphertext runes;
4. subtract the already-derived fixed key `[25,5,26,2]` modulo29.

That key is the frozen `H^-1([p,A,K,-K])` shell from the Q/DH route and is not refit here.

## Frozen p27 prediction

P27 opening red span is `start0,length19`, so its end is rune19. The route edge is signed word index2 `PATH`; the next signed word is index3 `LIES`.

Therefore, before reading the target:

- receiver page: physical p27;
- receiver start: `19 + 3 = 22` (zero-based);
- receiver length: 4 runes;
- inverse: `P[j] = C[j] - [25,5,26,2][j] mod29`;
- required exact plaintext: signed word `LIES`;
- canonical GP29 encoding of `LIES`: `[20,10,18,15]`.

No phase, sign, orientation, alternate shell coordinate, word choice, or neighboring start may be changed after target reveal.

## Decision

An exact `LIES` result is a prospective same-rule body-cipher transfer independent of the already known p33 WILL target and materially upgrades the Q/DIRECTION serializer. Any other result rejects this unchanged transfer at p27; do not rescue it by retuning the target.
