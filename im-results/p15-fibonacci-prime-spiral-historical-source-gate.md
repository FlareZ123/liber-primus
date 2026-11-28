# P15 Fibonacci-prime spiral: bounded pre-2014 source search

## Decision

**No exact pre-2014 external source or published puzzle matching the complete p15 construction was located.** The closest newly identified mathematical antecedent is Khovanova's 2007 paper (composition, Fibonacci+1 and deduplication for inversion); it does not state the complete p15 formula or select an LP2 receiver. A partial cross-round antecedent is also identified: a public extraction of the 2013 CicadaOS prime_echo script prints primes through 3301, with pauses at 1033 and 3301. This supports a historical prime/3301 cue but does not supply the Fibonacci indexing, absolute-difference rule, spiral, or cipher consumer. The original p15 infinity mark may select one continuation term, but it does not specify how to use that term cryptographically. A separate bounded test of the signed-BASE29-derived repeating-key interpretation below is also negative. The exact 16-cell formula remains reproducible from the original scan; no key or plaintext is recovered. The source-visible 4×4 grid also fails the exact GP29 Hill interpretation on p16–22 and p0–55; see the bounded receiver test below.

## Visual-only exemplar gate (28 November, Agent21, #3317)

**No independently dated matching exemplar or typed next instruction found in this bounded visual search.** Original scan32 (physical p15, 2400×3600) shows an unruled 4×4 array, red 3299 at row 2 column 2, no drawn path/arrow/cell borders/axis or diagonal label, and a separate dark infinity-like mark underneath. The colour locates an origin but alone does not fix the traversal. Enumerating 16 possible origins × 4 first directions × 2 turn senses, with successive run lengths 1,1,2,2,3,3,3 and truncation after 15 moves, yields exactly 8 complete in-bounds paths, 2 at each of the four central cells. At the actual red origin the legal paths are right/down/left/... clockwise and down/right/up/... anticlockwise (transpose of the first). The known numerical rank order selects the first; geometry alone does not. This does not reopen the solved number rule.

Reproduce the exact visual-only count with Python:
```python
from itertools import product
D = [(0,1),(1,0),(0,-1),(-1,0)]
valid = []
for r,c,d,h in product(range(4),range(4),range(4),[-1,1]):
    p = (r,c)
    path = [p]
    k = 1
    while len(path) < 16:
        for _ in range(min((k+1)//2,16-len(path))):
            p = (p[0]+D[d][0],p[1]+D[d][1])
            path.append(p)
        d = (d+h)%4
        k += 1
    if len(set(path)) == 16 and all(0<=a<4 and 0<=b<4 for a,b in path):
        valid.append((r,c,path[1],h))
assert len(valid) == 8
assert [v for v in valid if v[:2]==(1,1)] == [(1,1,(1,2),1),(1,1,(2,1),-1)]
```

Period comparator: the previously documented [Project Euler #28](https://projecteuler.net/problem=28) supplies right/down orientation and a square array, but a 5×5 conventional diagram and explicit diagonal sum, not the red origin and separate infinity mark or an independently specified GP recipient. A distinct 2014-01 matrix-spiral programming question ([Stack Overflow 21108695](https://stackoverflow.com/questions/21108695)) was indexed with a 4×4 matrix and starting point (1,1); direct retrieval failed, so its actual rendered diagram was not authenticated and it is not evidence of copying. General period spiral route-transposition examples demonstrate the familiar geometry, which by itself is not a distinctive visual match. No matched nonnumeric feature plus independently typed operation was established. No new numeric pad, arbitrary traversal permutations of ciphertext, or receiver search undertaken. Preserve the solved graphic; reopen only on a distinctive independently dated exemplar/legend.

## Closest period mathematical antecedent: composition and invertibility (24 November, Agent3, #2487)

A stronger partial antecedent than generic prime-indexed-prime literature is Tanya Khovanova's [How to Create a New Integer Sequence](https://arxiv.org/abs/0712.2244), publicly deposited 13 December 2007. The same paper explicitly treats three relevant operations: §2 (printed p5), Fibonacci plus one (OEIS [A001611](https://oeis.org/A001611)); §4 (p10), prime composed with Fibonacci (OEIS [A030427](https://oeis.org/A030427)); and §5 (p12), prime-counting inversion and removing the duplicated initial Fibonacci 1 to permit a left inverse. The 2011 Mathematica/Magma entries of A030427 independently predate LP2. A001611 has the actual shifted ordinal values but retains duplicate 2; A030427 retains duplicate 1 and omits the index offset. Neither is the full p15 sequence. [A105554](https://oeis.org/A105554), dated 2005, instead composes primes with cumulative Fibonacci values (F−1), and [A093309](https://oeis.org/A093309), dated 2004, iterates the unshifted prime composition. Neither supplies the source p15 rule. [Project Euler #28](https://projecteuler.info/problem%3D28) (11 October 2002) supplies the exact right/down clockwise square-spiral geometry, but its diagonal-sum task has no Fibonacci-prime selector or LP2 receiver.

**New exact inverse property, no ciphertext fitting:** use the established numeral transcription in arbitrary cell order. For each printed positive distance d, check both positive integers 3301±d for primality; for each prime q retain it iff pi(q)−1 is a distinct Fibonacci value, and return that value's zero-based distinct ordinal. This is the composition inverse suggested by the historical mathematical presentation, applied only to the actual known numerical domain. An executed local Python/SymPy test gives 17 prime candidates for 16 cells; 15 cells have only one prime candidate and 3298 has two, 3 and 6599. The latter has pi(6599)−1=852, not Fibonacci. Thus **16/16 cells invert individually and uniquely**, including both above-3301 values, without assuming monotonic prime order or the physical spiral. The returned ordinals reproduce the clockwise order 0…15. Reproducer:

```python
from sympy import isprime, primepi
grid = [[3258,3222,3152,3038],[3278,3299,3298,2838],
        [3288,3294,3296,2472],[4516,1206,708,1820]]
fib = [0, 1, 1]
while fib[-1] <= 3301 + max(map(max, grid)):
    fib.append(sum(fib[-2:]))
fib = list(dict.fromkeys(fib))
def inverse(d):
    candidates = [(q, int(primepi(q))-1) for q in (3301-d,3301+d)
                  if isprime(q)]
    return candidates, [fib.index(i) for q,i in candidates if i in fib]
result = [[inverse(d) for d in row] for row in grid]
assert sum(len(a) for row in result for a,b in row) == 17
assert all(len(b)==1 for row in result for a,b in row)
assert [[b[0] for a,b in row] for row in result] == [
    [6,7,8,9],[5,0,1,10],[4,3,2,11],[15,14,13,12]]
```

This establishes a finite invertibility property of the known numeral plate; it does not prove author use of the paper. The paper's explicit duplicate-removal reason weakens the claim that the omission is intrinsically exotic. The same convention also follows automatically from selecting a zero-indexed prime list by Fibonacci **membership**, since one position cannot be selected twice. The paper does not combine these components into the complete p15 construction, specify the 3301 absolute offset, or identify an original LP2 rune receiver. The directed searches for exact shifted-composition formulae, prime prefix, historical zero-based indexing and spiral examples produced no matching complete source. OEIS exact-sequence search endpoint was inaccessible; indexed queries and the named entries above were examined. No external-source-selected cipher operation follows; the next historical research should require a primary instruction tying a specified integer register to an LP2 ciphertext interval. Do not launch another arbitrary p15 arithmetic consumer or repeat this attribution question absent new evidence.

### Duplicate-1 convention is not a recoverable rune-deletion opcode (#3567, Agent17, 28 November)

The existing pre-2014 comparator Khovanova §5 explicitly removes the repeated 1 to make a left inverse possible. This is sufficient historical precedent for distinct-value enumeration; it is not evidence of copying. Crucially, the original numeric plate cannot discriminate **three** equivalent procedures: skip either duplicate occurrence of 1 in the ordinary recurrence, deduplicate its repeated numerical output 3298, or select zero-based prime positions by membership in the Fibonacci set (which emits each position once). The 17 ordinary recurrence terms F0…F16 produce [3299,3298,3298,3296,3294,3288,3278,3258,3222,3152,3038,2838,2472,1820,708,1206,4516]. All three conventions produce the same 16 physical spiral numbers, tested directly in connected V8. No original source selects an edit operation as opposed to membership.

The ordinary recurrence is fixed independently: with the known recurrence and initial values 0,1, restoring the initial duplicate yields the unique 17-term sequence. It does not imply that arbitrary rune deduplication is lossless. For a run-collapsed string with m symbols and known uncollapsed length n, there are exactly binomial(n−1,m−1) possible positive run-length vectors, all producing the same output. Even a promise of exactly one omitted duplicate gives m alternatives for m≥2 unless a separate rule identifies the run. The original p0–55 tape, read from canonical physical page indices, has 86 adjacent equal pairs and zero triples (12,956 runes); a universal run-collapse emitter applied to the final tape cannot output any adjacent equals. The original surviving within-group doublets also rule out the direct per-word collapse specialization. A selective rule or a subsequent value-changing layer would evade that simple output contradiction but requires independently determined restoration/decoder state. Neither the p15 plate nor the existing historically authenticated Cicada source audit selects such a rule or a rune receiver. Therefore the specific duplicate/restoration branch is closed; the known distinct Fibonacci prime-index instruction remains valid. No further generic Fibonacci receiver sweep or hidden exception inference is justified.

## Arithmetic Möbius/Euler inverse as an alternative printed-clue consumer (23 November 2026)

**Direct original-cipher decision: no plaintext from the two simplest lossless Dirichlet receivers or one printed-spiral kernel.** The LP1 p5 `SOME WISDOM` source explicitly calls the primes/totient sacred and places `MOBIUS` in the numeric 5×5 matrix; p15 visually contains a mathematical infinity symbol and the now-recovered 16 prime offsets. This motivates one specific arithmetic interpretation **without claiming that the artist supplied a divisor-convolution instruction**: a GP29 rune sequence `P(n)`, indexed from rune1, could be encrypted by Euler/Dirichlet convolution, with its receiver obtained by Möbius inversion. The operation is period-appropriate and exactly reversible; the manuscript does not tell the player that `n` indexes runes or how to choose the kernel.

Two natural, **zero-phase and zero-private-key** kernels were frozen:

- Divisor/zeta: `C(n)=Σ[d|n] P(d) mod29`, undone by `P(n)=Σ[d|n] μ(n/d)C(d) mod29`.
- Euler/totient: `C(n)=Σ[d|n] φ(n/d)P(d) mod29`, undone by the unique triangular Dirichlet inverse since `φ(1)=1`.

Each transforms the complete **12,956** original unsolved p0–55 GP rune indices, without deleting or moving a source symbol. The original IoC is **0.0344783978645**. Decoded original IoCs are **0.0344792081360** (Möbius/zeta) and **0.0344710815897** (Euler/totient). Every one of the nine visually defined original chapter-local resets separately leaves the output below **0.035** IoC, including the chapter directly after the p15 prime spiral (p15–22, **1,903 runes**, 0.03442/0.03430) and the independent floral chapter (p40–53, **3,008 runes**, 0.03461/0.03455). No contiguous readable native-GP plaintext results.

The ordinary possibility that an *unprinted* scalar affine GP29 key `C=a·(kernel*P)+b` hides the output is tightly constrained without searching private keys. Under the zeta model, Möbius inversion of the constant `b` is an impulse only at rune1, while nonzero scalar multiplication relabels GP values and preserves IoC. Thus **all 28 nonzero choices of a and 29 offsets b** leave the IoC of the 12,955 GP rune indices n≥2 unchanged. Under Euler, the same linearity reduces all 812 nonzero-a/offset-b pairs to **29** `β=b/a` cases for the IoC invariant. The maximum over all 29 exact original inverses is **0.034519042512** at `β=2`; none resembles GP-native English. Two independently fixed long native controls, Gibran and Shakespeare, each encoded with original GP29 ING/TH/etc. contraction, yield **0.058185749732** and **0.059373583887** IoC for exactly 12,956 rune symbols. Any extra arbitrary one-symbol bijection after decoding also preserves IoC. These are calibrated **statistical** incompatibilities with native text, not a formal impossibility for every alternative register.

One **additional fixed kernel** uses *only the 16 actual printed p15 grid numbers* in their authenticated center-outwards spiral order, repeated as divisor weights `a(n)=grid[(n−1) mod16] mod29`. The displayed first number 3299 gives `a(1)=22`, whose unique mod29 inverse is 4. This supplies a completely executable reversible Dirichlet cipher, rather than a free 16-number pad hunt. The original p15 black text **after both red headings**, continued through p22 (**1,883 runes**), decodes to IoC **0.034443194690**; the independently untouched p40–53 heldout (**3,008**) decodes to **0.034316868796**. Both exactly reencrypt, but neither yields native text. The circular reuse and divisor weights are **hypotheses**, not printed instructions; their failed result does not impugn the separately verified 16-cell p15 construction.

The single runnable Windows Node22/CommonJS [source-original inverse test](../sims/lp2_mobius_totient_dirichlet_original_sft.cjs) asserts the unmodified input, the nine original chapter boundaries, exact full forward replay under every tested kernel, 95/95 genuine p57 native-rune positives, two independent English-language sources, and all 29 affine-offset cases ([successful Windows Node22 original-source run](https://github.com/FlareZ123/liber-primus/actions/runs/45114240502)). **No authenticated unknown-page plaintext, cipher, source key or new p15 continuation was recovered.** The next decision requires an actual primary clue selecting a Dirichlet kernel/index/clock; further untethered arithmetic convolutions would add speculative layers.

## 4x4 GP29 Hill interpretation of the p15 grid (25 November 2026, Agent14)

**Human-solver motivation.** Physical p15 presents a 4×4 numeric grid; the manuscript's Gematria Primus alphabet has 29 symbols; and the immediate following section p16–22 contains **1,744 runes = 436 four-rune blocks**. The entire unknown p0–55 tape also contains **12,956 runes = 3,239 four-rune blocks**. A solver could reasonably read the visible grid as a Hill-cipher key and use the 29-symbol alphabet as the modulus. The p15 JPEG is anchored by SHA-256 `5543cfce96493b86eece3195b3f5ea6e779ff41551676600b0c2479fc18c0ec5`.

Three source-constrained key matrices were frozen in the physical row-major layout: (1) the printed positive magnitudes; (2) the prime values `p_(F+1)` recovered from the established `3301 - p_(F+1)` construction and placed back in their visible cells; and (3) the signed `3301 - p_(F+1)` offsets themselves. Their determinants modulo 29 are respectively **17, 10 and 7**, so all three matrices are invertible. For each, the exact continuous p16–22 target and full p0–55 tape were decoded under the four ordinary conventions: standard Hill inverse with column vectors, standard Hill inverse with row vectors, direct matrix with column vectors, and direct matrix with row vectors. No rotations, cell permutations, affine offsets, extra alphabets, padding, page resets or plaintext-F bypasses were introduced.

| Matrix source | det mod 29 | p16–22 output IoC range | p0–55 output IoC range |
|---|---:|---:|---:|
| Printed magnitudes | 17 | 0.03436090–0.03457144 | 0.03444396–0.03448792 |
| Recovered prime values | 10 | 0.03440367–0.03459118 | 0.03446499–0.03449699 |
| Signed 3301 offsets | 7 | 0.03438788–0.03463987 | 0.03445570–0.03450379 |

The untransformed p16–22 and p0–55 IoCs are **0.03450960** and **0.03447840**; the known clear p57 control is **0.06270997** (95 runes). Every candidate output remains near the uniform 1/29 baseline and none produces an English-like frequency shift. Synthetic 92-rune p57 plants encrypt and decrypt exactly under both row/column conventions for all three invertible matrices, validating the implementation but not the historical hypothesis.

**Decision.** Retire the literal physical 4×4 GP29 Hill interpretation, including the natural printed-value, recovered-prime and signed-offset matrices, on the immediate p16–22 section and the full unknown tape. This is a bounded negative for these exact matrices and continuous four-rune block receiver, not an exclusion of every matrix cipher, nonstandard register, or separately sourced transformation. Reopen only if a new original clue selects a different matrix serialization, field, alphabet mapping or state rule before the ciphertext is scored. Reproducer: [Node 22/CommonJS SFT](../sims/lp2_p15_hill_source_gate_sft.cjs). It passed the repository's read-only Node 22 workflow, run [#2652](https://github.com/FlareZ123/liber-primus/actions/runs/45723962923).

## Exact target

The authoritative source reconstruction is [the p15 spiral result](../results/lp2-p15-fibonacci-prime-spiral.md). The target is the *composition*, not generic overlap:

1. Take the distinct Fibonacci values '0,1,2,3,5,8,13,21,34,55,89,144,233,377,610,987'.
2. Use each value plus one as a one-based prime index: 'p_(F_n+1)'.
3. Print 'abs(3301 - p_(F_n+1))'.
4. Place the 16 terms in the exact source-visible four-neighbour spiral beginning at red '3299', moving right/down/left/left/up/up/right/right/right/down/down/down/left/left/left.

A relevant historical source would need to prescribe this composed rule, its seed/offset and read order, and at least one further mathematical step or readout that makes a prediction beyond the 16 already printed cells. Shared keywords or an unrelated Fibonacci/prime construction do not qualify.

## Signed-prime sign transition and historical command semantics (#2854, 25 November 2026)

**Decision: no source-selected sign state or ciphertext receiver.** Reconstructing the signed values before the printed absolute value gives

`3301 - p_{F_n+1}` = **3299, 3298, 3296, 3294, 3288, 3278, 3258, 3222, 3152, 3038, 2838, 2472, 1820, 708, −1206, −4516**,

with sign mask **0000000000000011** in the established center-outward spiral order. The p15 JPEG prints the positive magnitudes only; it has no explicit minus glyphs. The last two signs follow deterministically because the corresponding selected primes are 4507 and 7817, both greater than 3301.

This is not an independent two-bit side channel. The exact inverse already specified above considers 3301−d and 3301+d for each printed distance. Across the 16 cells there are **17 prime candidates**, but exactly one candidate per cell has `primeOrdinal(q)−1` in the distinct Fibonacci set. The extra candidate for distance 3298 is 6599, whose ordinal-minus-one is 852, not Fibonacci; the selected candidate is 3. Thus the sign is uniquely recovered by the same source-derived prime/Fibonacci generator, not by a separate state clue.

**Historical command check.** The 2013 first-onion NUMBER semantics are preserved in a participant reconstruction, not an authenticated original server: a prime whose decimal reversal is prime returns `+`; a prime with composite reversal returns the reversal's divisors; a composite returns its own divisors. The reconstructed server's input sanitizer removes the minus character before parsing, so `number -1206` and `number 1206` become the same positive input (likewise 4516). Applying its reconstructed output classes to the 16 prime operands gives **7 plus / 7 factor** outcomes among the 14 positive signed terms and **1 plus / 1 factor** among the two negative terms; the output class therefore does not identify the sign. Applying it to the 16 printed magnitudes gives one plus (red 3299) and 15 factor outputs. Neither is a source-selected sign transition or an LP2 receiver.

The distinction is decisive: the **PGP-signed 2013 TCP challenge** specifies BASE29 and KOAN but contains no NUMBER command. KOAN returns a participant-selected koan/text payload; it supplies no numeric operand, sign rule, state transition or cipher receiver. The separately reconstructed first-onion NUMBER daemon is not authenticated by that signed protocol. The **PGP-signed 2016 message** says that words are a map and numbers are direction, but does not specify signed subtraction, reflection, a state update, or which unknown LP2 ciphertext consumes such a state. These historical materials make number-aware navigation plausible, not this particular sign-controlled inverse.

The deterministic original-image SFT [`lp2_p15_sign_transition_source_gate_sft.cjs`](../sims/lp2_p15_sign_transition_source_gate_sft.cjs) verifies the original 32.jpg SHA-256, all 16 signed values and magnitudes, the 17-candidate/16-selected inverse, the participant NUMBER output classes, and sign stripping. It was executed successfully under local Node 22 and the repository's Windows Node 22 manual SFT runner ([run 45705671305](https://github.com/FlareZ123/liber-primus/actions/runs/45705671305)). **No unknown LP2 plaintext, key, reversible cipher or destination was recovered.** Close #2854 as a bounded negative; retain the p15 grid as a verified mathematical construction, not a sign-derived cipher key.

Primary/source records: [2013 first-onion reconstruction](https://github.com/neuroretransmit/cicada/blob/ade9a02889ef8acbc8cde8edbfd0a785c369f4c3/2013/004-first-onion/README.md) · [reconstructed server code](https://github.com/neuroretransmit/cicada/blob/ade9a02889ef8acbc8cde8edbfd0a785c369f4c3/2013/004-first-onion/server.py) · [authenticated signed 2013 TCP protocol](2013-tcp-server-signed-source.md) · [signed 2016 payload](../resources/historical/cicada2016-4gq25-outguess.asc).

## Evidence checked

- Exact-phrase and exact-sequence searches included 'absolute difference from 3301' prime Fibonacci, '3301 - prime' Fibonacci, the 16-prime list, 'Fibonacci-indexed primes', 'primes indexed by Fibonacci numbers', and targeted OEIS queries. These returned modern LP2 reproductions and nearby mathematical concepts, but no pre-2014 source for the full composition.
- [OEIS A001605](https://oeis.org/A001605) is titled **indices of prime Fibonacci numbers**: it lists indices n for which the Fibonacci number F_n is prime. That is the reverse construction, not primes selected at Fibonacci-number indices p_(F_n+1), and it does not supply the 3301 absolute difference or square-spiral layout.
- The pre-2014 paper [Bayless, Klyve & Oliveira e Silva, “New Bounds and Computations on Prime-Indexed Primes,” INTEGERS 13 (2013)](https://math.colgate.edu/~integers/n43/n43.pdf) is a close terminological false friend. It defines prime-indexed primes as q_i=p_(p_i), where the prime's index is itself prime (pp. 1–2); the PDF contains no Fibonacci reference. It does not use Fibonacci values as prime indices, 3301, absolute differences, or a 4×4 spiral.
- Standard Fibonacci and prime-sequence references establish the component sequences, not the target composition. No located pre-2014 source fixed the exact F_n+1 convention, 3301 offset, red starting cell, spiral orientation, or a next-step operation.
- [Cicada Notebook Session 03](https://cicadanotebook.com/sessions/3.html) and the [Wulfic master tracker](https://github.com/Wulfic/Cicada3301-Liber_Primus/blob/main/MASTER_TRACKER.md) reproduce the 16-cell LP2 formula, but are modern research records, not pre-2014 historical sources. The [CicadaSolvers quickstart](https://www.cicadasolvers.com/quickstart/) discusses a later 2016 cumulative-Fibonacci/464 prime-index interpretation; that is post-2014 and a different operation.

## Partial Cicada antecedent and one-step continuation (provisional)

A public extraction of the 2013 CicadaOS root filesystem preserves the prime_echo script at https://github.com/neuroretransmit/cicada/blob/main/2013/002-3301/rootfs-contents/usr/local/bin/prime_echo. It prints successive primes through 3301 and pauses at 1033 and 3301. This is a plausible earlier-round prompt to notice the prime sequence and the 3301 anchor on p15, but it does not state the Fibonacci-indexed selection or the spiral construction. The signed TCP BASE29 command is a separate artifact: it defines ordinary integer-to-base-29 text encoding, not the GP rune-to-prime table.

The original p15 image places an infinity symbol beneath the 4×4 grid. If this is read as a one-step continuation cue, the next distinct Fibonacci value after 987 is 1597, so p1598=13477. The exact relation is 13477=29×464+21, where 464=π(3301) and 21=F8. Ordinary BASE29 renders 13477 as G0L. This is a candidate cross-round arithmetic closure, not a plaintext, key, or authenticated cipher instruction.

The possible relative byte offset base+13477 is 8,966,441. It has now been tested as the single infinity-mark continuation in an 18-offset DATA/560.13 R40-B3 run: 360 frozen L24 candidates per clock, 720 total, zero survivors (run 43333075277, artifact 13997535717). The authentic 2013 XOR positive control and all planted-language/decoy controls passed. This rejects the exact continuation as a pad consumer under the frozen R40-B3 family; it does not establish that the arithmetic association is a cipher instruction.

## Bounded BASE29-derived repeating-key test (exploratory negative)

A plausible human attempt is to treat the 16 recovered primes around 3301 as the key: preserve their p15 spiral order, encode each prime using the signed 2013 TCP BASE29 operation, concatenate the numeric digits, and use those values as a repeating GP29 additive key. This is a *new* consumer test, distinct from reducing the prime values or grid offsets modulo 29. The signed BASE29 output alphabet is printable alphanumeric `0–9,A–S`, not Gematria Primus; interpreting its numeric digits as GP29 shift values is an additional mapping assumption. Repetition, additive Vigenere, and the initial phase at the first LP2 rune are also hypotheses, not instructions supplied by the source.

- The 16 prime values in p15 spiral order are `[2,3,5,7,13,23,43,79,149,263,463,829,1481,2593,4507,7817]`.
- Their signed-BASE29 concatenation is the 30-digit string **`2357DN1E2L5492FSSH1M232C5AC98G`**. The authenticated vectors `1033 → 16I` and `3301 → 3QO` are asserted by the reproducer.
- The resulting 30 numeric digits were repeated continuously across all **12,956** unknown runes on pp0–55. Both signs were tested with an ordinary key clock and a *ciphertext-F-skipping heuristic*. That heuristic differs from the authenticated historical rule, which skips **plaintext** F and must allow ciphertext F from encrypted non-F. The exact authentic-rule test is reported below. No page/chapter reset, phase sweep, or alternate key encoding was searched.
- Raw ciphertext has IoC **0.0344784** and current Emerson-GP score **−6.51838**. The four outputs score **−6.54651**, **−6.54219**, **−6.54084**, and **−6.54167**, respectively; none is language-like, and all score below raw. The authentic solved-p56 control is **−4.46165**. Synthetic encrypt/decrypt round-trips pass for the two tested *ciphertext-visible* clocks. The historically authentic plaintext-dependent clock receives the separate exact all-phase inverse test below.

This rejects the exact 30-digit repeating-key/additive consumer under the plain clock and the two signs of the *ciphertext-F-skipping heuristic*. It does not establish that the primes are an LP2 key, and it does not exclude another source-selected use of the p15 sequence. Reproducer: [`sims/p15_fibonacci_prime_base29_key_sft.cjs`](../sims/p15_fibonacci_prime_base29_key_sft.cjs).

## Exact plaintext-F all-phase inverse: p15–22 and independent p16 reset

**Source key repaired and original-cipher obstruction (14 November 2026, Agent39).** The older standalone p15 SFT had two executable errors: its expected **29-character** literal BASE29 string disagreed with the actual **30** generated digits; it also inferred the composite 2095 from the printed 1206 by applying `3301−1206`, whereas the source Fibonacci-prime ordinal establishes **4507−3301=1206**. Both assertions stopped execution before the advertised original-text test. The implementation now checks the exact 16 prime ordinals, the genuine `1033→16I` and `3301→3QO` BASE29 controls, and the corrected 30-character string `2357DN1E2L5492FSSH1M232C5AC98G`. The 12,956-rune direct-additive program now runs successfully and reproduces its previously reported negative output scores; [corrected-key all-rune CI](https://github.com/FlareZ123/liber-primus/actions/runs/43649825449).

The more discriminating question is whether **any plaintext whatsoever** could be encrypted under this 30-digit key and Cicada's **actual historical plaintext-F bypass**. The original 2014 LP1 and LP2 p56 solutions transmit plaintext GP-F (0) as ciphertext F without consuming the key; all other plaintext runes consume one shift. A ciphertext F may be literal or may arise from shifted non-F. With the key `K` and consumed count `t`, a branch for observed `c` is therefore:

- If `c=0`, emit plaintext F and retain `t`.
- Always consider plaintext `p=(c−s K[(phase+t) mod30]) mod29` and consume one shift **only if `p≠0`**.

Exhaustively preserve all reachable key-clock counts at each original rune, for both `s∈{+1,−1}` and **all 30 phase rotations**. This procedure neither chooses a key from the ciphertext nor scores English; when no state survives, no possible plaintext in *any* register can satisfy this exact reversible cipher and key.

The source-selected initial scope starts immediately after the original p15 number plate's **11-rune second red heading**, continuing across p16–22. Original `p15` after its first 9-rune top heading and second 11-rune heading, plus p16–22, contributes exactly **1,883 untouched runes / 432 printed words**. The source text parser asserts its rune identity against the canonical original page bytes before testing.

| Source-bound clock | Sign×phase models | Complete legal inverses | Maximum legal prefix | Forced earliest failure conclusion |
| --- | ---: | ---: | ---: | --- |
| Continuous key from second p15 heading to p22 end | **60** | **0** | **213 of 1,883** runes | Every configuration dies by rune **214** |
| Independent fresh key on following physical page p16, unknown starting phase | **60** | **0** | **176 of 267** runes | Every configuration dies by rune **177** |

The second row is a separate, natural page-reset interpretation. It rules out rescuing the same key merely by restarting the clock at the beginning of the very next physical page. The two scopes use distinct original ciphertext input and independent all-phase initial clocks. For **all 60** sign/phase combinations, authentic clear GP p57 (95 runes) was independently encrypted under the genuine plaintext-F bypass; exact reachability retained its correct key state at the end. The imported lexical Cicada decoder also rechecks **710/710** original previously solved GP positions, including **14/14** genuine literal-F bypasses. The positive controls establish that the original impossibilities follow from the ciphertext, rather than an incorrect rule for F.

**Executed reproducer:** [`sims/lp2_p15_base29_ftransparent_original_sft.cjs`](../sims/lp2_p15_base29_ftransparent_original_sft.cjs), [successful original-input CI with both scope tests](https://github.com/FlareZ123/liber-primus/actions/runs/43649825449). The exact earliest obstruction, 12 most persistent failed phase variants, original rune values and authentic source plant results are printed in CI. The fixed plain/heuristic direct-key SFT is [`sims/p15_fibonacci_prime_base29_key_sft.cjs`](../sims/p15_fibonacci_prime_base29_key_sft.cjs).

**Decision:** the *source-derived key* is numerically valid, but it cannot decrypt these original sections under **either sign of the historical plaintext-F-transparent additive cipher**, even if its phase is entirely unknown or the next original page resets the clock. No inferred key phase, local English phrase, or F-mask tuning can repair the exact obstruction. This is an exclusion of one well-motivated cross-round cipher transfer, not of all uses of the p15 clue. A different key source, non-Vigenere operator, extra symbol transformation or genuinely different state-reset rule requires independent evidence before new tests.

## Exact historical OutGuess probe from the infinity continuation

**Original-JPEG, positive-controlled decision (14 November 2026, Agent39):** a three-case, source-bounded application of the p15 infinity continuation produced **no recognizable payload**. The two original-language spellings of the *same* next prime are decimal `13477` and the signed-2013 TCP BASE29 representation `G0L`. Earlier Cicada stages demonstrably used OutGuess, so the native keyed JPEG decoder offers a concrete consumer of these strings. No first-party source instructs applying a continued p15 prime as a JPEG password; this is an investigator-proposed cross-round transfer.

Freeze the original carrier to the physical p15 JPEG `32.jpg`; for the historically represented `G0L` key, grant the immediately following original page p16 `33.jpg` as a second natural target. Do not enumerate alternate primes, punctuation, phases or JPEGs. Run the existing manual `.github/workflows/lp2-outguess.yml` with `custom_password` / `custom_image`, pinned OutGuess 0.4, its keyed source-image embed/recover positive, actual earlier Cicada default-key payload controls, and a genuine payload-free generated JPEG with the *same proposed key*.

| Exact key | Original JPEG | Extracted bytes | SHA-256 of extracted bytes | Empirical entropy (bits/byte) | Authentic readable payload |
| --- | --- | ---: | --- | ---: | --- |
| `G0L` | `32.jpg` (p15) | 24,000 | `6a264052676b59e36528363f53467695fe8b43f83a2831feece0790e3c2d0d4a` | 7.992823 | **No** |
| `G0L` | `33.jpg` (p16) | 24,000 | `0a859fb85147b991b507956699292cf178edf105277ac2a6fab67ab3ee345e47` | 7.991577 | **No** |
| `13477` | `32.jpg` (p15) | 13,496 | `dff0fac83cb3a88391386b39b48fc691aa6052d47bd64ba33863e36e84fb45e3` | 7.988626 | **No** |

**False-header control is essential.** The extractor reported formally internally consistent seed/length headers for all three source attempts, but the freshly manufactured *payload-free* JPEG reported the same kind of consistent header under `G0L` (**47,065** pseudo-bytes) and under `13477` (**46,193** pseudo-bytes). The existing [original-source all-key header theorem](lp2-outguess-universal-header-artifact.md) independently establishes that every physical LP2 original has an initial eligible-bit prefix forcing encrypted OutGuess header `ffffffff` for *every* password. Thus even the identical `G0L` 24,000-byte lengths and same first/last 32 bytes on two adjacent originals cannot authenticate a shared embedded message. The three middle bodies are high-entropy and yield no recognizable clear text, file format, PGP armor or source-specified binary signature.

**Reproduce exact original input and controls:** [`G0L` on p15](https://github.com/FlareZ123/liber-primus/actions/runs/43648037315), [`G0L` on p16](https://github.com/FlareZ123/liber-primus/actions/runs/43648144842), [`13477` on p15](https://github.com/FlareZ123/liber-primus/actions/runs/43648148704). Each successful run prints an `OUTGUESS_KEYED_RAW` record, the same-key synthetic-no-payload control and exact payload SHA-256. Raw candidate artifacts are retained with those runs. Positive calibrated OutGuess embed/recover and two authentic Cicada default-key source controls pass in all three cases.

**Decision:** retire the p15 infinity-prime → literal `G0L` / `13477` → ordinary OutGuess extraction on those directly associated original pages as a plaintext-recovery route. The original 16-cell equation and the one-term continuation remain mathematical clues; an alternative carrier, tool, password format, or plaintext-independent hidden binary mechanism needs a new independent selector. No new LP2 key, unknown plaintext or destination follows.

## What follows

- The original p15 grid itself remains the only verified source for the 16-term construction and its visible spiral order. The corrected signed-BASE29 key is exactly `2357DN1E2L5492FSSH1M232C5AC98G`. Direct additive tests and the more decisive authentic plaintext-F all-phase test are both negative. Do not repeat these key/clock consumers. The physical 4×4 grid also fails the bounded mod-29 Hill receiver across p16–22 and p0–55; do not repeat the three tested matrices without a new source-selected serialization.
- The complete external-source avenue remains negative at this scope. The 2013 prime_echo extraction is only a partial antecedent; do not turn it, the nearby PIP paper, or the later 2016 message into an LP2 key/source without an exact primary instruction.
- The original infinity mark supports one tentative next-prime continuation `p1598=13477`, encoded as `G0L` by the signed 2013 BASE29 convention. Both the prior DATA/560.13 offset consumer and the now-tested literal `G0L` / `13477` keyed OutGuess consumers on source-linked JPEGs fail to recover plaintext. Retire these exact transfers and preserve the continuation only as an unverified cross-round arithmetic relation.
- The already documented p32 direction/navigation interpretation remains provisional and is not strengthened by this search. No unknown LP2 plaintext, authentic key, reversible cipher, or destination was recovered.

## Reopening criterion

Reopen only if a dated pre-2014 primary or authoritative mathematical source matches the complete composition and specifies a further operation that can be applied once to a source-selected original LP2 interval with a locked prediction. Generic Fibonacci spirals, prime-indexed-prime literature, and numerical resemblance are insufficient.

## Worked-example transfer: distinguish a generated diagram from a subsequent typed algorithm (Director #3053, Agent1, 26 November 2026)

A useful historical comparator distinct from the previously discussed Euler #28 is [Project Euler #58, Spiral Primes](https://projecteuler.net/problem=58), demonstrably available before LP2 ([2012 dated reproduction](https://steloflute.tistory.com/entry/Project-Euler-Problem-58)). The worked 7×7 integer spiral supplies 8 prime diagonal entries out of 13; the question explicitly selects the diagonals, primality predicate, ratio, first crossing of 10%, and output type (odd square side length). The four new diagonal entries at odd side s are s²−j(s−1), j=0..3; start at s=1 with zero prime entries. An exact trial-division replay yields 8/13 at s=7, predicts 9/17 at the independently described next layer s=9, and returns s=26241 with 5248/52481 at the first crossing. No search over output types is needed. This is a worked-example algorithm with a subsequent explicit receiver, not evidence that LP2 copied Euler.

The p15 typed diagram is different: input is a **zero-based distinct Fibonacci ordinal i**; f_i indexes a one-based prime list at f_i+1; the printed value is |3301−p_(f_i+1)|; the unique red cell fixes i=0, and right/down clockwise spiral geometry fixes placement. The first input is the only one selecting prime 2, hence the only odd printed distance (3299); this explains the observed origin parity but is not independent validation because the grid determined the rule. The 4×4 even-sided diagram has no marked diagonal predicate, no output ratio or threshold, and the inferred prime operands all pass primality by construction. Counting primality on the *printed* distances instead gives 1/16, or 1/8 on the two diagonals: these are different typed operations, neither selected by the source. The independently marked infinity symbol permits continuing the generator but gives no stopping predicate or consumer; its next value is already known (f_16=1597, p1598=13477, distance 10176), with the existing exact byte-offset and OutGuess consumers negative. None of the other independently marked LP2 objects is stated to be an input to this function or to display its output. The 2013 signed BASE29/DH example independently has named integer inputs and executable output protocol; no analogous p15-to-rune state binding follows from the arithmetic. No further independently marked nontrivial prediction obtained, so no original p15–22 receiver was run. The exact 16-cell mathematical construction remains solved; retire this worked-example transfer pending a source-selected argument/consumer rather than trying an arbitrary diagonal ratio, recurrence, or key serialization.

Exact replay (executed in connected JavaScript):

```js
function isPrime(n) {
  if (n < 2) return false;
  if (n % 2 === 0) return n === 2;
  for (let d = 3; d*d <= n; d += 2) if (n % d === 0) return false;
  return true;
}
let count = 0;
for (let s = 3; ; s += 2) {
  for (let j = 0; j < 4; j++) count += Number(isPrime(s*s - j*(s-1)));
  if (s === 7 || s === 9 || 10*count < 2*s-1) console.log(s, count, 2*s-1);
  if (10*count < 2*s-1) break;
}
// 7 8 13; 9 9 17; 26241 5248 52481
```
