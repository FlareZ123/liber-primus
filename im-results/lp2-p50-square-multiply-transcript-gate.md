# LP2 p49–51: square-and-multiply worked-transcript decision (#3589)

**Decision (Agent39, 29 November 2026):** No independently typed local transcript selector, and a standard period-available modular-exponentiation worksheet cannot account for even the first three physical rows under either established conditional numeral convention. This is an exact all-moduli obstruction to the fixed vertical square-state-lane role, not a claim that every possible verification transcript is excluded. No new plaintext or key.

## Source and causal premise

The issue asks whether the numeric panel records intermediate states used to verify a separately specified operation, rather than serving as a key. The original pages 66–68.jpg (physical LP2 p49–51) visibly have eight unlabeled two-character columns, 10+13+9 rows, repeated vegetal margins, three preceding runic lines and four following runic lines. The original images were inspected locally. No readable numeric column label, exponent bit column, input/result marker, or separately named operand is visible in that local framing.

The authenticated 2013 TCP specification explicitly supplies an input/output worked example of modular exponentiation in a DH exchange: p=23, g=5, A=8, B=19, K=2. The private exponents 6 and 15 are derived. The conditional manuscript-native p28 DH selector makes this particular arithmetic worth checking; it does not authorize treating p49–51 as its trace. See [pinned source](../resources/historical/2013-tcp-server-worked-examples-source.md) and [player-visible gate](cicada2013-dh23-worked-example-player-visible-gate.md).

A genuine period comparator is Menezes, van Oorschot and Vanstone, *Handbook of Applied Cryptography*, 1996/1997, §2.4.4, Algorithm 2.143 and Table 2.4, pp.71–72 ([authors' official chapter](https://cacr.uwaterloo.ca/hac/about/chap2.pdf), [official index dated 2011](https://cacr.uwaterloo.ca/hac/)). It works out 5^596 mod 1234 = 1013 by displaying bit position, exponent bit, successive square residue A and accumulator b. This is a real computation-verification trace with known input and result, not a reference table or key. It gives an exact testable relation A_next = A^2 mod n, independent of the exponent bits.

Preflight: #3313 tests source equality fingerprints, #3070 checksum-to-key transfers, #3302 independent key confirmation, #3039 literal numerical reference tables and #3279 LP1 numerical instruction syntax. The particularly close #3285 excludes p15 Fibonacci-prime distance outputs as a direct panel continuation, and [earlier AES/TEA/XTEA trace work](lp2-p50-selfcontained-key-schedule-and-64bit-roundtrace-original-gate.md) rejects those standard structured formats. This test does not rerun those families or infer a polynomial from the panel.

## Frozen necessary condition and result

The historical example uses one square residue and one accumulator per iteration. Give the LP2 eight columns the favorable relaxation of four independent adjacent (A,b) lanes, or any layout that contains at least one fixed vertical A lane. Use physical top-to-bottom order. The documented horizontal reflection only permutes column identities, so testing all eight includes it automatically. Do not pick individual rows, vary the modulus during a trace, or apply another byte transformation. Both base60 and omitted-f base59 literal decodes are conditional.

For any three consecutive residues x,y,z in a fixed column, every candidate modulus n must divide both x²−y and y²−z, and n must be greater than max(x,y,z). Consequently if gcd(x²−y,y²−z) is nonzero and at most the largest residue, **no integer modulus exists**, even allowing a different modulus for each lane. This is a necessary condition for the actual historical algorithm, with no assumption about the exponent, starting bit, base, prime/composite status or key.

The computation consumes only rows 1–3 of physical p49 (24 tokens). Columns are physical left-to-right, one-based:

| Radix | GCD for columns 1–8 | Largest residue per column |
|---|---|---|
| 60 | 1,1,1,3,1,1,1,1 | 203,249,167,222,247,237,183,212 |
| 59 | 53,2,1,1,1,7,2,1 | 200,245,164,218,243,233,180,209 |

**Zero of eight columns can be a successive-square state lane in either radix.** The result rules out all possible fixed-column placements and every integer modulus, not merely DH23. For the independently available DH23 example, the four computations 5^6, 5^15, 19^6 and 8^15 modulo23 end in 8,19,2,2 respectively; the literal panel already contains values above 22. The more general obstruction eliminates even a different modulus in each lane.

There is also a source-grammar mismatch: HAC prints the position and bit fields explicitly; the LP2 object has no corresponding visible labels or input/result attachment. The published example has 10 iterations and only two numeric state fields. Extending it to a 32×8 worksheet would require an independent grouping instruction; the above necessary condition deliberately relaxes that missing grouping rather than supplying it.

## Positive and holdout controls

The implementation reproduces all 20 displayed A/b entries in HAC Table 2.4 and the four authenticated DH arithmetic outputs. For a four-lane synthetic worksheet with n=251 and (a,k)=(7,151),(11,223),(13,101),(17,201), pad the iteration display to 32 rows (a control-only relaxation). The gcd of the eight first-three-row square differences is exactly 251, which uniquely determines the common modulus because the largest observed residue is 198. From the final training square state of each lane, recursively square mod251 and predict all 116 withheld square states. All 116 match, and changing the first held-out square state by one is rejected. The bits and accumulator outputs are not inferred from the square lane, and no claim is made to predict those without the exponent.

Original p49 fails before any modulus survives, so there is no meaningful original holdout prediction. The numeric values of p50/p51 were not consumed by the computational decision; they were visible in the layout contact sheet, so this is a prospective prefix obstruction and not a blinded human holdout. Do not use the remaining rows to tune another recurrence.

## Reproducer

Node/CommonJS, from repository root: [single test file](../sims/lp2_p50_square_multiply_transcript_sft.cjs). The numerical core was executed in connected V8 against the pinned original-derived input (blob 2550eae357442912220e05dc51147523a61dd75a) and the published control; the repository CLI wrapper was not executed independently at this checkpoint.

## Director fork

Park this verification-transcript interpretation unless the original supplies both a typed operation and a separately identified input. The fixed-column square-and-multiply state interpretation is excluded exactly. This does not exclude a trace with a different representation or a different independently selected operation; it excludes expanding this particular candidate into body-cipher searches. The conditional p28 historical DH arithmetic remains intact, without an authenticated p49–51 transcript role.
