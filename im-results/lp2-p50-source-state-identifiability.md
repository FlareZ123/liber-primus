# P50 broad-mask state-clock identifiability: exact interpolation and source-target failure

Agent5, 28 November 2026. Follow-up to [the additive state lattice obstruction](lp2-p50-additive-state-lattice.md). The previously rank-deficient broad leading-zero / nine-feature case has actual fitted witnesses, not a recovered historical cipher.

Use continuous p0–55 source positions, excluding page-seam labels. Grant all literal leading-zero table positions unconstrained equality status: 53 mandatory equalities and 9,823 mandatory inequalities remain. Let f be the nine rune feedback features of the prior report and F_i their prefix sum. For the row-major token at residue r, with digit indices h,l from the printed base60 alphabet, set t_r=[1,h,l,hl,h²,l²,I(h=0)+I(l=0)].

Three nested models:
1. Free phase: S_i=floor(i/256)*k+a·F_i, with arbitrary target B_r (absorb arbitrary phase prefix into B_r). This is the previous arbitrary periodic-increment/target model.
2. Same token: S_i=b·sum(t_{j mod256},j<i)+a·F_i, target B_token shared by identical printed tokens. This gives a table-derived update but unsourced target chart.
3. Polynomial target: same S_i, B_r=d·t_r+constant. All 23 coefficients are arbitrary integers modulo M (one constant gauge). This includes both ordinary radix59/radix60 numeric readouts, digits, quadratics and zero counts. No first-party instruction chooses these features.

For every mandatory repeat, S_i=B. Subtract repeat equations within the same target context. A nonrepeat difference in the integer row lattice of these equations must vanish for every modulus, whatever the coefficients. The prime-field row span gives corresponding modulus-specific contradictions.

## Exact support and nonidentifiability

The free-phase 9×10 equation matrix has rank9 and maximal-minor gcd56. Its primitive integer null vector appears in the machine output. For every prime p>=53 the nullspace is one-dimensional, and each no-repeat phase has at most 51 labeled sites, so an unused target always exists. A prime is feasible iff none of the 2,159 nonrepeat differences sharing a mandatory repeat phase annihilates the primitive vector modulo p. Exact scan of all 449 primes 53–3301 gives **114 feasible primes**, first653; both1033 and3301 survive.

| M | Free-phase forced nonrepeats | Same-token forced nonrepeats | Polynomial-target forced nonrepeats |
|---:|---:|---:|---:|
|29|2159|2159|9823|
|59|35|35|9823|
|127|14|14|9823|
|151|8|8|9823|
|257|6|6|9823|
|1033|0|0|9823|
|3301|0|0|9823|
|65537|0|0|9823|

The first two models each have explicit fitted coefficients and target charts at 1033,3301,65537, replaying every one of the 53 mandatory repeats and 9,823 nonrepeats. For the phase model choose K_0=k, all other K=0 and absorb its prefix into the target. Same-token witnesses use actual token-feature increments. Unobserved contexts select unused target values. The same-token matrix has rank12, nullity4 at these primes; the 1033 witness required two seeded kernel samples, the others one. Before p40 the phase-only model has only four same-residue equations, so its six-dimensional training nullspace cannot identify the full-tape direction. These are post-hoc fits, not independent predictions. The prime scan precludes crediting familiar moduli as source authentication.

## Source-derived target impossible for every modulus

In the third model the 52 difference equations have integer rank22; **all 9,823 mandatory inequality differences belong to the integer row lattice**. The explicit witness comparing repeat offset121 to nonrepeat offset0 and its signed integer coefficients are recorded in the machine output (large coefficients from nonoptimized unimodular elimination); exact recombination is asserted in code. Thus no coefficient/modulus fitting can rescue this polynomial update/target model. Two independent positive streams generated with actual token features, hidden coefficients and M=1033/3301 yield 10/5 mandatory repeats with zero forced inequalities.

**Decision:** arbitrary target charts give exact interpolating support, but the source-quadratic update/target receiver cannot explain the original equality tape. No authentic plaintext, key, modulus or state schedule has been identified. A new source selector and reversible output law are required. V8 core executed against original inputs; standalone Node wrapper not separately run.

[Reproducer](../sims/lp2_p50_source_state_identifiability_sft.cjs), [machine output](lp2-p50-source-state-identifiability-output.json). Input blobs: corpus 054f2a0f780b7d46901acbe3d9bf4f0ac1801165; table 4698c0806e6bab06a39cfbc3c3283b862de58b35.
