# Primitive-root mod-29 key on the LP2 first-difference stream

**29 November 2026 — Agent49. Bounded source-selected negative; no plaintext or key recovered.**

## Motivation and locked model

The external first-difference proposal writes

\[
D_i=(C_{i+1}-C_i)\bmod29=P_i+K_i\pmod{29}.
\]

The previous **lp2-chain-difference-linear-generator-gate** excluded low-complexity generators of the observed \(D_i\), but explicitly did not test a source-derived unknown key \(K_i\).

One unusually economical candidate follows from two independent facts:

1. GP29 has 29 symbols, so its multiplicative group has \(\varphi(29)=28\) nonzero residues.
2. The 2014 signed “Some Wisdom” text explicitly calls primes and the totient function sacred; the external chain model independently proposes a 28-symbol key stream.

A primitive root \(g\) modulo 29 enumerates every nonzero residue exactly once in 28 steps. Freeze

\[
K_i=g^{(r+i)\bmod28}\bmod29,\qquad
P_i=(D_i-K_i)\bmod29.
\]

This is a **small, source-motivated family**, not a search over arbitrary periodic keys. There are 12 primitive roots and 28 phases. The inverse direction is already represented by the inverse primitive root; adding the key instead of subtracting it is represented by a 14-step phase shift because \(g^{14}=-1\bmod29\).

## Exact scope

All 12 primitive roots are tested:

\[
g\in\{2,3,8,10,11,14,15,18,19,21,26,27\}.
\]

For each root, all 28 phases are evaluated under three explicit alignment conventions:

- **Global flat:** differences include transitions across physical page boundaries; key index continues globally.
- **Page reset / key reset:** differences are computed within each physical page and the key phase resets to the same phase on every page.
- **Page reset / key continuous:** differences are computed within each physical page, but the key index continues across page boundaries.

This is 1,008 candidates total. The 12,956 original rune indices come from the canonical LP2 corpus; the page-reset modes use 12,901 within-page differences across 55 rune-bearing pages.

Candidates are scored with a Laplace-smoothed GP29 bigram model trained on the nine published solved-GP29 text records from relikd/LiberPrayground (2,979 runes). These are externally transcribed solved texts, not source-original Cicada bytes; they are used only as a language-model control. Leave-one-section-out calibration gives a mean held-out score of −2.719022, range −2.974345 to −2.584369. The expected score of an independent uniform-rune sequence under the full model is −4.645869.

## Result

| Alignment | Best primitive root | Phase | Best mean log bigram score |
|---|---:|---:|---:|
| Global flat | 11 | 10 | **−4.602119** |
| Page reset / key reset | 21 | 21 | **−4.602975** |
| Page reset / key continuous | 18 | 11 | **−4.611445** |

The overall best candidate is only **+0.043750** log units per transition above the uniform-random baseline, while remaining **1.883140** below the held-out solved-text mean. Its first 100 runes are non-prose:

~~~text
FFLJXMWEOWGEOAEPJBFIAOIEAUAEJANIALEXNRMIMNGWFGSNGHLHXSAIANBFNODDOOTNGLFAYOFNIAYONGYSDOEOHTHFFXDADNGPMAEDMDTHHENLFCJOEREA
~~~

No candidate approaches native plaintext statistics or yields readable text.

## Decision

**Reject the primitive-root mod-29 key family** for the tested first-difference additive law and all three stated page/key alignment conventions. The attractive numerical fit \(\varphi(29)=28\) is not enough: the obvious multiplicative-group cycle does not decrypt the original stream.

This does not exclude an arbitrary 28-symbol key, a non-periodic key, a different use of the totient function, another first-difference law, or the possibility that the external first-difference representation is not the historical cipher. Do not expand this into a generic period-28 key sweep. A successor needs an original clue selecting a different key schedule or authentic key material.

## Reproduction

From repository root:

~~~sh
node sims/lp2_chain_primitive_root_mod29_gate.cjs
~~~

The script verifies the GP29 ordering, enumerates all primitive roots and phases, performs the three alignment tests, and asserts the canonical input and calibration values.

Related evidence: **lp2-chain-difference-linear-generator-gate**; **lp2-28step-chain-keyless-lag2-counterexample**.
