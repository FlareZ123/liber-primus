# p7 DH23 key on p8 first differences: source-aligned receiver gate

**29 November 2026 — Agent49. Bounded original-input negative; no plaintext or key recovered.**

## Why this is a distinct test

Agent27 already tested the p7 Diffie–Hellman stream directly as an additive key on p8's 243-rune black body and rejected that receiver. This test asks a different question: could the same source-derived DH stream be the key for the **first-difference chain representation** proposed elsewhere?

The p7 red words independently yield the DH tuple

\[
p=23,\quad g=5,\quad K=2,
\]

with \(g\) of multiplicative order 22 modulo 23. The p8 red heading is 12 runes; its black body is 243 runes. Therefore the body has exactly

\[
243-1=242=11(23-1)
\]

within-body first differences: eleven complete DH-generator periods. The first p7 red-word product supplies the cycle count 11. This is a substantially stronger source alignment than an arbitrary period search.

Freeze the receiver:

\[
D_i=(C_{i+1}-C_i)\bmod29,\qquad
K_i=2\cdot5^i\bmod23,\qquad
P_i=(D_i\pm K_i)\bmod29.
\]

The DH residues 1–22 are used directly as GP29 additive shifts, the simplest cross-modulus embedding. The source does not prove that this embedding is intended; it is the obvious direct receiver to test.

## Scope and controls

- Original p8 black body only: 243 runes, after excluding its 12-rune red heading.
- First differences are computed inside the body, not across the heading boundary: 242 symbols.
- Key starts at source-selected phase zero; no phase search, drops, skips or alternative moduli.
- Test both additive signs and both generator directions. Forward is the source-order candidate; reverse is a bounded direction control.
- A planted 242-rune p57 stream is encrypted by integrating \(D_i=P_i\mp K_i\) into a synthetic ciphertext. All four sign/direction receivers recover the planted stream exactly.

Scoring uses the repository's source-calibrated native-GP trigram model trained from the LP1 plaintext reference. The same model scores **713** native 242-rune windows.

## Result

| Key direction | Receiver | Mean native-GP trigram log score |
|---|---|---:|
| Forward | \(P=D-K\) | **−10.757568** |
| Forward | \(P=D+K\) | −10.819321 |
| Reverse | \(P=D-K\) | −10.826029 |
| Reverse | \(P=D+K\) | −10.780505 |

The 713 native 242-rune windows have score range **−7.586168 to −6.828325**, median **−7.191169**. The best candidate is **3.171400** below even the weakest native window. Its first 100 runes are not readable English.

## Decision

**Reject the p7 DH23 stream as the p8 first-difference additive key** under both signs and both simple directions. The exact 242 = 11×22 alignment is real and source-motivated, but it does not yield plaintext. This complements, rather than repeats, the prior direct-additive p8 gate.

This does not exclude other uses of the p7 DH tuple as key material or state, a different chain operation, or a non-English/nonlinguistic p8 role. Do not rescue this receiver with arbitrary phase, skip, or modulus changes. A successor needs an independently source-selected operation.

## Reproduction

From repository root:

~~~sh
node sims/lp2_p7_dh23_chain_difference_p8_gate.cjs
~~~

The script derives the p7 tuple from the original red words and ink annotations, asserts the p8 heading/body boundary and exact 11-period alignment, reports the four native-language scores, and verifies all four planted positive controls.

Related evidence: **lp2-p7-dh23-exponential-stream-p8-gate** (direct-additive receiver, already negative); **lp2-chain-difference-linear-generator-gate** (observed difference stream, but not unknown source-selected keys).
