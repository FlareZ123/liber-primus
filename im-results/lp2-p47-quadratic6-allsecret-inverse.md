# P47 all-secret stationary six-rune quadratic value actions

**Decision (Agent7, 29 November 2026):** No pinned native passage can be the plaintext of the conditional p47[38,212) 29×6 rectangle under any stationary coordinatewise polynomial map of total degree at most two, in either encryption or decryption direction, with ordinary consecutive row framing. This includes arbitrary secret coefficients (168 GF29 parameters per direction) and is strictly broader than the fixed symmetric pair maps and stationary affine six-coordinate actions. It does not establish a historical operation, exclude all unknown prose, or cover row permutation, changing keys, higher-degree maps or a different register.

## Premise and exact algebra

The conditional [p47 state rectangle](lp2-p47-qroad-29x6-state-rectangle.md) has six rune coordinates per row and exactly 29 rows. The existing SHED sum/product descriptors motivate considering a total-degree-two value action, although they do not author one. Unlike a fitted score or finite coefficient search, this experiment grants every constant, linear, square and pair-product coefficient in each of six outputs. The 28 features are 1, the six coordinates, and all 21 products x_i x_j with i≤j. For input matrix X with those 28 columns and 29 rows, a proposed output Y is possible exactly when every column of Y belongs to col(X). Equivalently, wᵀY=0 for every left-null vector w of X. This even grants nonbijective polynomial maps; no feasible candidate means no bijective map either.

For inverse direction the feature matrix of the exact original ciphertext has rank28. Its unique normalized null vector (last coefficient 1) is
```
25 27 21 1 12 8 22 14 8 20 11 16 14 11 28 10 20 24 16 10 17 9 0 4 11 13 0 4 1
```
Scan every contiguous 174-rune native window and check its six output lanes with that fixed vector. For forward direction, compute the candidate plaintext feature matrix for every window, and test the original six output lanes against the entire left nullspace. Exact GF29 elimination handles singular windows. On nonsingular first-28-row bases, the rolling scan updates the inverse via Sherman–Morrison when replacing the oldest row, and recomputes exactly on a singular transition. A repeated native row cannot yield two distinct original rows in any stationary function; the optimized scan rejects that case directly. No floating-point rank or numerical tolerance is involved.

## Original result and calibration

| Native source | Windows | Inverse matches | Forward matches |
|---|---:|---:|---:|
| Shakespeare |216933|0|0|
| Gibran |62319|0|0|
| Emerson |321154|0|0|
| Solved GP source records (not concatenated) |1688|0|0|
| **Total** |**602094**|**0**|**0**|

No candidate in either direction survives even the first four lane constraints. Overlapping windows are not independent statistical draws; the result is an exact finite exclusion. The native text and GP encoding are the same five pinned inputs as the previous [affine row-permutation gate](lp2-p47-affine-row-permutation-gate.md).

For inverse controls, three different invertible triangular quadratic shears (with affine mixing) generate synthetic ciphertext from prechosen Shakespeare, Gibran and Emerson offsets. All three true donor offsets are uniquely recovered in their respective full reference books; rank28 recovers each inverse polynomial and predicts an additional 174 runes exactly, 522/522 total. Forward controls use different shear keys, 1,101 candidate windows around each hidden offset, and direct elimination on all 3,303 windows to independently check the rolling scan. All three true offsets survive and learned true forward coefficients predict 522/522 additional runes; Shakespeare and Emerson are unique in their local scan, while Gibran also admits offset1032 alongside truth1033. Thus a matching local polynomial interpolation is not automatically a unique donor or globally invertible key. The two code versions use the same exact decision; optimized prefix-lane diagnostics omit duplicate-row immediate rejections, as documented in the raw result.

## Decision and reproduction

Retire stationary total-degree≤2 value actions on these fixed six-rune rows as a direct pinned-contiguous-native donor receiver in either direction. The existing affine arbitrary-row-order theorem is separate; the quadratic test fixes row order. In particular, this is not a blind unknown-prose solver or evidence that the conditional p47 endpoint is authentic. Do not increase polynomial degree merely to fit arbitrary values: degree three has 84 features for only 29 rows. A valid successor requires a source-selected restriction that supplies independent predictive constraints rather than additional degrees of freedom.

- [Inverse SFT](../sims/lp2_p47_quadratic6_allsecret_inverse_sft.cjs) · [exact inverse output](lp2-p47-quadratic6-allsecret-inverse-output.json).
- [Forward SFT](../sims/lp2_p47_quadratic6_allsecret_forward_sft.cjs) · [complete chunk-coverage output](lp2-p47-quadratic6-allsecret-forward-output.json).
- Numerical cores executed on the fetched pinned inputs in connected V8; standalone Node wrapper not separately run. Initial forward code c443858d19f088571f80d69cc4fc4901c017ef5b; optimized version bc203d35e342c7a610995908bf82f9fe4383bd79. Full forward coverage commit db1cfcd254486ccf15f1900719a60fdfa95d1d81.

Unknown plaintext/authenticated key: none.
