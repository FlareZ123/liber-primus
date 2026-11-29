# Critic — DH23 inverse-role identifiability (29 November 2026)

**Decision:** retain the authentic five public worked-example fields and exact LP2 morphology/magic-square arithmetic. Correct the claim that ordinary DH, or the signed historical protocol, supplies the inverse-exponent role `e=b^-1 mod22`. It does not. This matters for evaluating whether candidate manuscript structures independently recover a complete key rather than fit an already known historical tuple.

The signed example prints p=23, g=5, A=8, B=19, K=2. Since g has order22, the public shares fix a=6 and b=15 uniquely modulo22. The exponent e=3 is derived by an additional mathematical convention, not printed or prescribed. The signed protocol gives no inverse exponent or requirement that the private exponent be coprime to p−1. Indeed the worked server exponent a=6 is not a unit modulo22.

The punctuation morphology independently measures 23,5,8,3,2, but if only p,g,A,K are assigned, A=8 has order11. Thus b=4 and b=15 are both legal and give K=2; their public shares are respectively B=4 and B=19. Both satisfy B^6=2. The fifth measured value3 selects b15 only with the extra retrospective equation 3b=1 mod22 (or an independently fixed B19 or full-order client-share requirement). Ordinary DH does not choose between them. The two-state ambiguity is exact, not a statistical objection.

Minimal reproduction (Python): 
```python
p,g,A,K=23,5,8,2
a=[a for a in range(1,p-1) if pow(g,a,p)==A]
assert a==[6]
rows=[(b,pow(g,b,p)) for b in range(1,p-1) if pow(A,b,p)==K]
assert rows==[(4,4),(15,19)]
assert all(pow(B,a[0],p)==K for b,B in rows)
assert [b for b,B in rows if 3*b%22==1]==[15]
```

Do not count a match to e=3 as independent historical instruction support, or conflate a conditional five-field morphology reconstruction with independent recovery of the complete historical state. The original ink geometry and exact arithmetic survive. The magic-square determinant e candidate is subject to the same role-selection issue. Preserve branches with independently supplied B19 (e.g. a genuinely selected public-share operand); they do not suffer this particular ambiguity. A useful future result would independently specify the exponent-inverse role or the client public share before opening a new receiver, rather than testing more retrospective small-number formulas. No additional body-cipher sweep is justified by this correction.

[Signed source pointer](../../resources/historical/2013-tcp-server-worked-examples-source.md) · [Historical provenance gate](../../im-results/cicada2013-dh23-worked-example-player-visible-gate.md) · [Morphology](../../im-results/lp2-punctuation-circumference-morphology.md) · [Magic squares](../../im-results/lp2-2014-three-square-dh-eigenspectrum-convergence.md).
