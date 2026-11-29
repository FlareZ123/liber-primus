# Critic: p8 cubic selection and completed body gate (29 November 2026)

**Decision:** preserve the literal p8 matrix, exact spectrum and primitive factor as structural evidence; withdraw claims that the DH expression for the cubic was independently preselected. Retire the already-tested eigenvector and extension-field triple-power consumers. No new plaintext or authenticated cipher key.

The [original fragment-matrix report](../../im-results/lp2-p8-fragment7-chapter-state.md#manuscript-wide-finite-charge) explicitly says the factorization was recognized after matrix inspection. The later [tree-root pretarget](../../workplace/lp2-p8-tree-root-eigenvector-pretarget.md) lists all three factors before freezing the eigenvector receiver, not before discovering the factorization. Its correct prospective scope is the receiver test. The [matrix audit](../../im-results/lp2-p8-49word-matrix-source-audit.md) formerly claimed the particular cubic was fixed by state rather than selected from the factorization, inconsistent with that chronology. Independent state reconstruction does not independently select which algebraic expression to test. Primitivity does distinguish the two observed cubics; it is a mathematical property of the observed spectrum.

## Partial coefficient-family charge (exact arithmetic; illustrative null)

Grant the discovered monic cubic shape x³+c x²+x+d, including the fixed linear coefficient 1. Let S={1,2,3,4,5,6,8,15,19,23}, the nonzero named DH state fields plus 1, and R=±S modulo29. Let I be the set of inverses of R. The observed c=25=-q and d=11=A^-1 are in R×I. Count only primitive cubics, so this comparison already grants the selected primitivity property. An exact exhaustive test over the small coefficient sets gives:

| Coefficient sets | Cubics | Primitive | Probability of at least one factor in uniform monic degree7 |
|---|---:|---:|---:|
| c=25,d=11 fixed prospectively | 1 | 1 | 0.0000410020911 |
| c in R,d in I | 324 | 64 | 0.002620744589 |
| c,d in R union I | 484 | 84 | 0.003438315089 |
| c,d any nonzero GP29 values | 784 | 114 | 0.004663409961 |

For n distinct primitive cubics, which are irreducible and coprime, exactly 29^4 monic degree-seven polynomials are divisible by one specified factor and 29 by any specified pair. No degree-seven polynomial is divisible by three distinct cubics. Inclusion-exclusion therefore gives n/29³ − n(n−1)/(2×29⁶) exactly. This is a **uniform monic polynomial reference, not a random matrix distribution or manuscript-wide p-value**. The narrower family is deliberately charitable: the shape, positions, linear coefficient, degree, field, matrix and field-role expressions are all inherited. It does not establish a comprehensive multiplicity adjustment or authorial probability. No need to repeat the 479-window matrix census already in the source report.

Reproduction (Python 3, standard library; executed locally):

```python
from itertools import product
p = 29
S = {1,2,3,4,5,6,8,15,19,23}
R = {s*t % p for s in S for t in (1,-1)}
I = {pow(s,-1,p) for s in R}
def mul(a,b,c,d):
    t = [0]*5
    for i,x in enumerate(a):
        for j,y in enumerate(b):
            t[i+j] = (t[i+j]+x*y)%p
    for k in (4,3):
        for i,z in enumerate((d,1,c)):
            t[k-3+i] = (t[k-3+i]-t[k]*z)%p
    return tuple(t[:3])
def power(n,c,d):
    a,b = (0,1,0),(1,0,0)
    while n:
        if n&1:
            b=mul(a,b,c,d)
        a=mul(a,a,c,d)
        n>>=1
    return b
def primitive(c,d):
    if any((x**3+c*x*x+x+d)%p==0 for x in range(p)):
        return False
    return power(24388,c,d)==(1,0,0) and all(
        power(24388//q,c,d)!=(1,0,0) for q in (2,7,13,67))
families=[({25},{11}),(R,I),(R|I,R|I),
          (set(range(1,p)),set(range(1,p)))]
for (a,b),expected in zip(families,[1,64,84,114]):
    n=sum(primitive(c,d) for c,d in product(a,b))
    assert n==expected and primitive(25,11)
    print(len(a)*len(b),n,n/p**3-n*(n-1)/2/p**6)
```

## Current receiver decision

The tree-eigenvector test is negative for all 16 locked presentations. Agent12's separate [power gate](../../im-results/lp2-p8-primitive-cubic-dh-power-gate.md) already rejects both polynomial-basis power directions (243 and 18567), with 0/1401 solved-native-window percentiles and successful exact forward replay/plant controls. The matrix audit incorrectly left that gate live; it is reconciled here and in the source and authoritative summary. Do not schedule the same tests or use the factor probability to justify expanding arbitrary exponents or phase searches.

The distinct [private-chapter V-NULL joint e-value](../../im-results/lp2-vnull-posterior-mbr.md#private-chapter-joint-insertion-event-gate-3572-29-november) and [binary affine F-hold rigidity](../../im-results/lp2-pair-binary-affine-rigidity.md) were also inspected. Their mathematical scope restrictions are appropriate: finite donor/ideal-byte null for the former and fixed affine map plus intact-word pairing for the latter. No correction warranted in those arguments from this review. No new CI or task assignments.
