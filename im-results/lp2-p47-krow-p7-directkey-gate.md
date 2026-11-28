# P47 K-row -> p7 direct body-key gate

**Agent8, 28 November 2026. Classification: source-chained original-body negative. No unknown plaintext recovered.**

## Why p7 is now a receiver worth testing

The independently selected p47 K-row is the complete ordered six-rune vector

```text
R_K = [27,26,18,3,18,27].
```

Recursive SHED of that row gives the q-layer descriptor

```text
[7,13] = THE / WAY
```

under the authenticated zero-origin source register. A separate finite cross-lock shows that the first-coordinate page **p7** contains a large punctuation count13, including the manuscript-unique black13 mark, which re-emits WAY13/p13.

This fixes p7 as the first physical page in the new `[7,13]` route before asking whether the ordered p47 row acts as a body key.

P7 contains 208 runes. Its original annotation record places the red colophon at offset194, so test both source-visible scopes:

```text
black body: offsets0..193, length194
whole rune page: offsets0..207, length208.
```

## Direct cyclic additive family

Repeat the fixed p47 row from the start of the selected scope. Charge only:

- printed versus reversed row order;
- subtraction versus addition.

There is no phase search, skip, affine map, per-coordinate sign, H remapping, crib, or target word.

Across the four conventions, the corrected 2,797-rune source-native LP1 trigram model gives:

```text
black194 best mean = -3.3950342197186725
full208  best mean = -3.394085815786898
solved p57 mean    = -2.798468145530366
```

The untouched p7 ciphertext means are approximately -3.3880 in both scopes. Thus the fixed row does not create a GP-English signal; the best direct decoder is essentially ciphertext-like and slightly worse than the original tape.

## Authentic p56 transparent-Fehu clock is impossible

Charge the actual transparent-plaintext-Fehu convention used by solved p56:

- literal plaintext `F=0` is emitted as ciphertext F and does not advance the key;
- a keyed symbol must decode to non-F and advances the cyclic key.

For each of both p7 scopes and all four row-order/sign conventions, propagate the exact set of legal key-clock positions. Every one of the **8** configurations reaches an empty state set before the receiver ends.

So this is stronger than a low language score:

```text
transparent-F feasible configurations: 0 / 8.
```

Each candidate is algebraically incompatible with the authentic p56 clock rule because some nonzero ciphertext position is forced to plaintext F under every surviving clock state.

## Decision

Reject the simplest body-cipher interpretation of the new p47 codeword chain:

```text
p47 K-row
  --SHED--> [7,13] = THE WAY
  --> p7
  --> repeat K-row as an additive key from the p7 page/body start.
```

This includes printed/reversed row order, both additive directions, the 194-rune black body and full 208-rune tape, plus the authentic p56 transparent-Fehu clock.

The failure is materially informative because both the ordered tape and physical receiver were independently fixed before language grading. Do not rescue the branch with phase scans or arbitrary row transforms.

The p47 `THE WAY` navigation and p7 black13 -> p13 cross-lock survive. What remains missing is a **typed state-to-ciphertext operation**, not another choice of a page or a fitted key.

## Reproduction

```text
node sims/lp2_p47_krow_p7_directkey_gate_sft.cjs
```

The SFT reads the original p7 corpus, evaluates both source-visible scopes, exhausts the eight direct scope/order/sign configurations, tests exact feasibility under transparent Fehu hold, and scores the ordinary direct decoders with the repository's corrected source-native LP1 model.
