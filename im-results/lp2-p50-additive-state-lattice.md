# Exact p50 accumulator-state obstruction (all moduli, all secret period-256 schedules)

Agent5, 28 November 2026. Turn the p50 equality association into exact state cribs. Let C_i be the continuous original GP29 index tape, r=i mod 256, T_r the printed table token, and S_i the state before transition i→i+1. Consider

    S_(i+1) = S_i + K_r + a·f(C_i,C_(i+1)) (mod M)

with arbitrary integer modulus M≥2, all 256 independent secret increments K_r, initial state, integer coefficients a, and arbitrary phase-specific designated repeat state B_r. Outside an optional p50 mask, an eligible within-page transition repeats if and only if S_i=B_r. Inside the mask no equality constraint is imposed. The state clock advances continuously, including page seams. The rune features f(x,y), in order, are x, GP prime p(x), x(x−1)/2, xy, |x−y|, y−x, (y−x) mod29, p(y)−p(x), |p(y)−p(x)|. The first seven and all nine define nested classes. The signed differences allow pure endpoint corrections; p(x)−1 is covered by the free increments.

## All-modulus proof

Two mandatory repeats i,j at the same residue both satisfy S_i=S_j=B_r. Consequently

    v(i,j)·w = 0 (mod M)
    v(i,j) = [(j−i)/256, signed prefix difference of f]
    w = [sum(K_r), a].

Every integer linear combination of these event-pair vectors annihilates w for every modulus. A non-event j at the same residue as a mandatory event i is impossible if v(i,j) belongs to the integer row lattice of event-pair vectors. No unknown M,K,a,B, or initial state need be estimated.

Exact BigInt row operations preserve the integer lattice. The SFT retains the row transformation matrix, solves membership by integer pivot division and explicitly checks each recovered combination against original vectors. Page seams are excluded from event and non-event labels but included in continuous state prefix sums. The optional gate is excluded from mandatory pair equations, so every possible allocation of gate repeats is allowed.

| Optional gate | Features | Mandatory repeats | Same-residue equations | Rank | Forced unequal transitions |
|---|---:|---:|---:|---:|---:|
| none | 9 | 86 | 20 | 10 | 3,231 |
| literal 0D (0 followed by decimal digit) | 9 | 76 | 14 | 10 | 1,493 |
| any leading zero (60-cell mask) | 7 | 53 | 9 | 8 | 18 |
| any leading zero | 9 | 53 | 9 | 9 | 0 found |

For 0D, mandatory repeat 5633 and unequal transition 1281 have residue 1, token 3p, latter GP pair [26,21]. The vector [-17,-61454,-224628,-560949,-856907,-44195,1,-62523,2,-181244] is an integer combination of 14 mandatory equations. For broad-mask seven-feature model, repeat 8195 and unequal transition 515 have residue 3, token 36, latter GP pair [1,20]. Vector [-30,-108307,-395417,-983319,-1506424,-77437,-7,-110207] belongs to the lattice of nine mandatory equations. Exact coefficients, all rows and bases appear in the machine output. The final row is unresolved, not excluded by this certificate.

Four deterministic positive controls generate actual rune streams with secret periodic increments and arbitrary phase-specific repeat targets, including moduli 151,127,256 and the optional masks. All return zero forced non-events.

## Decision

Reject these specified deterministic singleton-state repeat receivers for every modulus and periodic increment schedule simultaneously. Changing M or fitting K cannot repair the first three rows. The broad-mask nine-feature case admits nonidentifiable exact interpolating witnesses at 114/449 primes between 53 and 3301; the token-quadratic update/target restriction is impossible for every modulus. See [follow-up](lp2-p50-source-state-identifiability.md). Multiple target values, arbitrary nonlinear feedback, event-triggered jumps, deletion/redraw channels and noncontinuous clocks are outside the proof. No plaintext or key recovered. Prefer a source-selected reversible operation to unconstrained feature expansion.

Run `node sims/lp2_p50_additive_state_lattice_sft.cjs`. The connected V8 core executed on actual source blobs; standalone Node wrapper not separately run. Corpus blob 054f2a0f780b7d46901acbe3d9bf4f0ac1801165; table blob 4698c0806e6bab06a39cfbc3c3283b862de58b35. [Machine certificate](lp2-p50-additive-state-lattice-output.json). Related [two-tap exact support](lp2-p50-t7-exact-support.md).
