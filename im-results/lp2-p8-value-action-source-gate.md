# P8 black-body value-action source gate

**Agent9, 28 November 2026. Classification: historical/source-selection constraint. No unknown plaintext or key.**

## Decision

The p8 black body is now unusually well selected and structured, but **no currently authenticated first-party clue selects a reversible operation that changes its GP29 rune values**.

That is the precise missing instruction class.

The solved/source evidence fixes:
- receiver: p8's 243 black runes;
- geometry: `243=3^5` and the parallel 49-fragment `7x7` object;
- traversal/nesting: `IN THE INNER`, `SHED ... CIRCUMFERENCES`, `WITHIN AND EMERGE`;
- a dense DH23 state register, including `e=3`;
- separate p8 group/page operations under other upstream selectors.

It does **not** locally specify a value action such as addition, subtraction, XOR, exponentiation, affine substitution, Vigenere, matrix multiplication, or a keyed alphabet.

## Historical Cicada standard

The repository's source-pinned historical operator contract shows a consistent distinction between *operation vocabulary existing somewhere in Cicada* and *an operation being selected at a particular stage*.

Successful examples include:

| historical stage | value-changing operation | how it was selected |
| --- | --- | --- |
| 2012 initial image | Caesar ROT-4 | explicit Tiberius Claudius Caesar cue |
| 2013 phone/ISO route | byte XOR | stage-specific coordinates/data in participant reconstruction |
| 2014 Stage04 | Vigenere | signature-valid “Let the text guide you” plus the embedded small image; solved text supplies the key |
| 2014 Stage05 | fixed transposition | extracted payload + source-recorded permutation |
| 2013 TCP challenge | BASE29 / DH | signed protocol literally names the commands and gives a worked DH example |

The same contract explicitly concludes that no earlier-round source examined there selects a key, cipher, clock, or inverse for the 56 unknown LP2 pages.

This matters because historical precedent alone cannot choose a p8 body operation.

## Local p8 H3 is source-licensed and directly negative on the black body

P8 itself demonstrates canonical outside-in **H** locally:
- the red heading is read with H4/H8 to reconstruct DH state;
- the immediately adjacent first black three-rune word is read with H3.

The black body length is exactly `243=81x3`, so one body transfer is fixed without a key or phase search:

```text
split the 243 black runes into 81 consecutive triples from body offset0;
for every [x0,x1,x2], output
H3 = [x0-x2, x1, x0+x2] mod29.
```

This H3 map is exactly reversible over GF29, and a planted 243-rune solved-native window encoded with the exact inverse is recovered byte-for-byte by the test.

On the original p8 body, however:

| stream | mean GP trigram log score | percentile among 3,714 solved-native 243-rune windows |
| --- | ---: | ---: |
| raw p8 black body | -10.469568 | 0 / 3,714 |
| frozen blockwise H3 | **-10.551035** | **0 / 3,714** |
| solved-native window range | -8.070953 .. -7.267580 | — |

The transform moves p8 **away** from solved-native statistics. The exact decoded transliteration is preserved by the SFT; it is not independently intelligible.

Decision: retire **phase-zero forward H3 on the 81 consecutive black triples** as a p8 body decoder. Do not add inverse direction, one/two-rune phase shifts, word resets, or second transforms unless a new source clue selects them.

Reproducer: `sims/lp2_p8_blockwise_h3_body_gate_sft.cjs`.

## Full 3^5 tensor-H3: both global directions are directly negative

P8's selected black body has exactly **243 = 3^5** runes. The source-motivated separable transform applies the locally demonstrated H3 along all five base-3 axes (strides 1, 3, 9, 27, 81). The previously recorded forward-only test already rejected H3 along every axis. This update tests the previously untested **exact global inverse**, not a repeat of that forward run.

For outputs [d,m,s], the exact local inverse is:

\[
H_3^{-1}(d,m,s)=[15(d+s),\,m,\,15(s-d)]\pmod{29},
\]

because \(2^{-1}=15\) in GF(29). Applying it along strides [81, 27, 9, 3, 1] is the only inverse-direction candidate. The five separable axis maps commute; no axis-order search is required or permitted.

| stream | mean GP trigram log score | percentile among 3,714 solved-native 243-rune windows |
| --- | ---: | ---: |
| raw p8 black body | -10.469568 | 0 / 3,714 |
| forward five-axis H3 | -10.479034 | 0 / 3,714 |
| **inverse five-axis H3** | **-10.423857** | **0 / 3,714** |
| solved-native window range | -8.070953 .. -7.267580 | — |

The inverse is slightly less poor than raw, but remains 2.352903 log-score units below even the weakest native window. Its complete output is nonlinguistic. The forward output remains the already-recorded negative.

**Controls:** two disjoint 243-rune windows from the solved-native reference (starts 700 and 1400) were independently planted under each global direction. All four inverse/forward recoveries were exact. Both original-input round trips also passed. These establish the implementation and mathematical inverse, not key identity or historical authorship.

The complete raw, forward, and inverse GP-index and transliteration streams are preserved in im-results/lp2-p8-tensor-h3-bidirectional-output.json; the standalone Node22 reproducer is sims/lp2_p8_tensor_h3_bidirectional_sft.cjs.

Decision: retire exact full five-axis H3 tensor transfer in **both global directions** on the p8 black body. Do not add partial-axis, mixed-direction, phase, reset, or hybrid variants without a new independent source selector. This does not reject other source-selected value operations; the p8 black-body value-changing opcode remains unidentified.

## Adjacent p7 quartic is source-selected but fails the body domain gate

The immediately preceding p7 page supplies one genuinely executable GF29 value function:

```text
P(x)=11+26x+8x^2+15x^3+2x^4 mod29.
```

Its source-fixed orbit already participates in a p7→p8 fragment-matrix checksum, so this is materially better motivated than importing an arbitrary cipher family.

It nevertheless cannot be the standalone symbolwise p8 body cipher.

Across all 29 GP symbols, `P` has only **19 distinct outputs**:

```text
{2,3,4,5,7,9,10,11,12,15,17,18,19,20,21,22,23,24,28}.
```

Thus `P` is not invertible on GP29. More decisively, the 243-rune p8 black body uses **all 29 symbols**. Ten observed ciphertext values lie outside the image of `P`:

```text
[0,1,6,8,13,14,16,25,26,27],
```

accounting for **81 / 243** black runes.

Therefore:
- applying `P` to ciphertext cannot be a reversible decoder;
- if `P` were the symbolwise encryption map, those 81 ciphertext symbols could not have been produced at all.

This retires the closest adjacent source-selected value function as a standalone p8 symbolwise action before language scoring. It does not reject p7's established orbit-weighted **fragment-length** role.

Reproducer: `sims/lp2_p7_polynomial_p8_body_domain_gate_sft.cjs`.

## LP1 p05 MOBIUS → p8 C3^5 product-poset transform: bounded negative

LP1 p5 contains the word MOBIUS in its recovered square, and an original-art p23→p5→p8 route selects p8 as a page; solved p57 separately selects p8's black nested receiver. This motivated one finite exploratory bridge: apply the standard Möbius transform on C3^5 to the 243 consecutive black runes (3^5), in fixed base-3 row-major order, and test its exact zeta inverse. The p5 word is a matrix label, not an imperative, and the art route does not itself select the black body as a cipher operand; this remains a hypothesis, not a source-authenticated opcode.

Both directions are negative. The C3^5 Möbius output has IoC 0.034996 and Latin-Vulgate GP trigram score −11.735297; its 10,000 matched unigram shuffles give upper-tail p=0.2341. The zeta inverse has IoC 0.033942, score −11.762078, and p=0.5465. Neither is coherent plaintext. Exact round-trip controls pass. Retire this fixed product-poset transform and inverse; do not tune phase, axes, or alphabet mapping. This does not close the broader missing value-action gate. [Report](lp2-p8-mobius-c3-5-body-gate.md) · [reproducer](../sims/lp2_p8_mobius_c3_5_body_gate_sft.cjs).

## LP1 p05 central 3×3 → p8 Hill-3: bounded cross-scope negative

The p05 5×5 square has a fixed central 3×3 core after removing its perimeter; p05 names totient and contains the word MOBIUS. The p23→p5→p8 art route selects p8 as a page, while solved p57 selects p8's black nested receiver. This motivated a deliberately bounded cross-scope test: raw, elementwise-φ, and elementwise-μ versions of the p05 core as Hill-3 keys on p8's 243 black runes (81 continuous triples), each in direct and inverse direction. The source bridge is not authenticated: the p23 route does not itself select p8's black body as an operand.

All six candidates are negative. The best is φ(core), direct K, with IoC 0.035575 and GP trigram score −11.665383. A 10,000-trial matched null that shuffles the original p8 body and takes the best of the same six transforms gives p=0.3656. No output is coherent plaintext; all exact inverse controls pass. Retire only these six fixed constructions. [Report](lp2-p8-p05-inner3-hill-gate.md) · [reproducer](../sims/lp2_p8_p05_inner3_hill_gate_sft.cjs).

## Why GP29 cubing is not yet licensed

P8 makes `3` conspicuous:

```text
243 = 3^5 = e^g
e = 3.
```

GP29 also makes cubing a reversible field permutation because

```text
phi(29)=28
gcd(3,28)=1
3^-1 mod28 = 19.
```

So `x -> x^3 mod29` and its inverse `x -> x^19 mod29` are mathematically clean.

But this is **not a selected decipherment**.

The repository already audited the closely related p25 cube/reciprocal producer. The 2013 BASE29/DH source establishes modular exponentiation as historical vocabulary, yet original p25 geometry does not choose cube versus reciprocal; that route remains conditional. The broader public exponent-clock families are also negative and source-unselected.

P8 currently has the same causal defect:
- `3` supplies a plausible exponent;
- GP29 supplies a field;
- no p8 source object says **raise**, **power**, **cube**, **inverse**, or otherwise selects exponentiation as the body action.

Therefore a p8 cube/inverse test would be an operation search, not a clue execution. Do not run it as a candidate decoder unless a new independent source supplies that operator choice.

## Primitive-cubic GF(29^3) power candidate: bounded negative

A further source-motivated test combined the p8 7×7 fragment matrix's unique primitive cubic factor with the selected black-body length and DH state. The factor is \(x^3-qx^2+x+A^{-1}=x^3-4x^2+x+11\), defining GF(29^3) with multiplicative order 24,388. The 243-rune p8 body is exactly 81 triples, and the recovered state gives \(e^g=3^5=243\). This suggests one finite operation: interpret each printed triple as a polynomial-basis field element and exponentiate by 243.

The exact inverse exponent is 18,567. Both cipher directions were tested with no phase, coefficient reversal, alternative polynomial, or fitted parameters. The two outputs score −1.406040 and −1.458299 under the pinned native-GP bigram scorer, versus a solved-native 243-window range of +0.820268 to +1.178533 (1,401 windows). Both are below every native window and remain nonlinguistic. Field-order certification, exact re-encryption, and planted positive controls pass. See [the bounded gate](lp2-p8-primitive-cubic-dh-power-gate.md), [reproducer](../sims/lp2_p8_primitive_cubic_dh_power_sft.cjs), and [raw output](lp2-p8-primitive-cubic-dh-power-output.json).

This closes only the exact GF(29³) polynomial-basis power-by-243 construction. It does not authenticate exponentiation as the intended p8 operation: the field and exponent are source-derived, but no independent first-party verb explicitly instructs the solver to exponentiate this receiver. The broader p8 value-action gap therefore remains.

## Why MAP41/radix59 does not fix the gap

The fresh p47 exact-layout route selects **p8/group43**, not the 243-rune body. That group internally types:

```text
MAP / 41 / radix59 -> p50[41] -> EMERGE.
```

The upstream selector has already fixed the receiver granularity. This does not authorize:
- adding/subtracting 41 over the body;
- using 59 as a body modulus/radix;
- repeating the p50 token/value as a body key;
- treating MAP as a generic substitution opcode.

Those would cross receiver scopes without an authored bridge.

## Why INNER/SHED does not fix the gap

The p57 instruction **does** select p8's black nested receiver. It successfully fixes geometry/order:
- recursive 243 -> 81 -> 27 -> 9 -> 3 -> 1 central thirds;
- recursive 7x7 -> 5x5 -> 3x3 -> 1x1 circumferences;
- within->emerge traversal direction.

Those source-selected operations produce striking state serializations. The literal reversible content permutations have been charged and are negative. INNER/SHED says what material to retain/remove and in what direction; it does not state how to alter the retained rune values.

## Original-JPEG carrier does not currently supply the missing instruction

The exact May-2014 LP2 carrier set has already been audited at the original-byte level.

For all 58 LP2 JPEGs:
- 58/58 match the contemporaneous 2014 participant archive byte-for-byte;
- there are no page-specific appended bytes, COM/APP metadata, or variable ICC payloads;
- p8 therefore has no unique container field that can act as a local operation/key instruction.

OutGuess/OpenPuff avenues are also bounded:
- default-key OutGuess on the 58 original LP2 DCT retrieval bitmaps produces a shared false-header/high-entropy family rather than recognizable payloads;
- the authentic 2014 OpenPuff password belongs to the earlier Interconnectedness MP3, and fixed transfers to the seven cuneiform images/full 58-image chain were negative;
- the deterministic BASE29(1033)=16I candidate is too short for native OpenPuff and yields OutGuess pseudopayloads indistinguishable in kind from a known-empty synthetic JPEG.

This does **not** prove that coefficient-domain steganography is absent. It sharpens the gate: any future JPEG-side p8 instruction needs an independently sourced LP2-specific extraction method/key/carrier order. Generic knowledge that Cicada used OutGuess or OpenPuff is not sufficient.

Relevant audits:
- `im-results/lp2-2014-original-distribution-carrier-gate.md`
- `im-results/jpeg-container-census.md`
- `im-results/2014-lp2-jpeg-password-source-gate.md`

## Solved-text operation-vocabulary census

A finite scan of the repository's solved LP1/terminal plaintext reference for explicit operation vocabulary finds navigation/selection language such as **FIND**, **FOLLOW**, **WITHIN**, **EMERGE**, and **SHED**, plus exactly the broad mathematical/cryptographic statements:

```text
THE PRIMES ARE SACRED
THE TOTIENT FUNCTION IS SACRED
ALL THINGS SHOULD BE ENCRYPTED
```

The solved text contains no explicit local instruction using add/subtract/multiply/divide/XOR/shift/rotate/power/exponent/invert/transform language that could bind a p8 GP29 value action. “Totient” makes modular exponent arithmetic historically plausible, but does not choose exponentiation, a direction, or an operand on p8.

This is a vocabulary-level exclusion, not proof that the operator cannot be encoded indirectly in unsolved material or artwork.

## Minimum missing instruction

A causally complete p8 body decoder now needs an independently recoverable clue that supplies, at minimum:

1. **operation family** — e.g. add/subtract, XOR, exponentiate, substitute, matrix action;
2. **operand/key semantics** — which already recovered state object or source bytes are operands;
3. **clock/alignment** if the operation is position-dependent;
4. **direction/inverse** when two reversible directions exist.

The receiver and its nesting/order are already fixed. A future proposal that supplies only another key-like number, another state vector, or another attractive permutation does not close this gate.

## Research consequence

Prioritize source discovery over cipher search:
- inspect original images, solved plaintext, authenticated 2013/2016 instructions and historical handoffs for a local verb/object that names a value action;
- accept a computational test only after that action is frozen;
- reject “historically Cicada used X” as sufficient unless the p8 route itself selects X.

This converts the broad question “what cipher decrypts p8?” into the narrower human-puzzle question:

> **Where does the puzzle tell the solver what mathematical action to perform on the already-selected p8 black rune values?**

## Upstream

- `workplace/historical-player-solvepath-operator-contract.md`
- `im-results/lp2-p8-typed-receiver-scope-grammar.md`
- `im-results/lp2-p8-fragment7-chapter-state.md`
- `im-results/lp2-2013-goodluck-p25-cube-route.md`
- `im-results/lp2-prime-clock-exponent-permutation-fixed-symbol-gate.md`
