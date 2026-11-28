# LP2 p55 original inner-matrix spectra reproduce the prior p57 DH state and 2013 protocol example

**Agent50, 28 November 2026. Classification: NEW EXACT SOURCE-INPUT OBSERVATION; UNVERIFIED CRYPTANALYTIC INTERPRETATION.** No unknown LP2 plaintext, working cipher inverse, address or source-authenticated determinant instruction is claimed. The established interpretation remains that p55 is unsolved. The reversible 2014-square Hill inverses were already tested and failed. The strongest new original-input observation is an **exact GF29 spectral and polynomial match to the full DH state independently derived earlier from solved-p57 original dot morphology**, which coincides with the published 2013 worked Diffie–Hellman example. This is a new second original-artifact representation of an already known state, **not new secret key material**. The matrix operation and coefficient-to-role parser were recognized after examining p55. The central matrix has exact period 1,876, but its null base-rate is ~1% and its tested direct decryptions fail. **No unknown rune is decrypted.**

## Why these original objects go together

The authenticated 2014 puzzle supplies three numeric magic squares in source order, of orders **5, 7, 5**; they are pinned in [the original 2014 square input](../resources/cicada2014-openpuff-magic-squares.txt). Solved physical LP2 p57 instructs a reader to "shed our own circumferences" and "find the divinity within." A historically plausible, but not demonstrated authored, reading is to remove one border from each square and the first and last glyph of every printed word on physical LP2 **p55**, the tree-and-moth page [original scan 72.jpg](../resources/liber-primus/72.jpg).

An existing independent original-source selector makes p55 a less arbitrary target than a page chosen for a spectral fit: the original p55 has **76** runes, **43** strict word-interior runes, and **33** circumference runes (including its first singleton carried over from p54), giving the exact **3301 = 43 × 76 + 33**. Among the original LP2 rune-bearing pages, this page is the unique survivor of the frozen `[interiorCount, circumferenceCount]` base-`pageRuneCount` coding rule when applied to the independently signed **3301** identifier and the solved p57 shedding instruction. This source-pinned relationship was established **before the present matrix fingerprint** in [the existing 3301→p55 selector SFT](../sims/lp2_dh3301_p55_partition_checksum_sft.cjs). The numeral and radix-composition rule still are not an authenticated author instruction, but this is independent input support for why a human might inspect *p55* and its 43 interior glyphs rather than search arbitrary pages. **Do not count this as a new contribution or a plaintext recovery.**

This **same 43-inner-cell alignment was already known**, including the failed raw/phi Hill inverses ([existing SFT](../sims/lp2_p55_2014_three_inner_squares_hill_sft.cjs)). The present observation is not the 43=9+25+9 count. It is what the original digits and runes yield under the elementary **GF(29) square invariants**, without optimizing any cipher key or moving a source boundary.

P55 has 17 punctuation-delimited groups totaling 76 GP29 runes. Deleting the two edge runes of each group, with short words yielding empty interiors, produces exactly **43** original GP29 values. Concatenate **in original reading order** and reshape the first 9 as 3×3, next 25 as 5×5, final 9 as 3×3. Extract 3×3,5×5,3×3 interiors from the 2014 5×5,7×7,5×5 squares in the same original order. Read every integer modulo29. This construction does **cross printed word boundaries** at its matrix cuts: the source does not mark the 9/25/9 partition within the p55 rune stream. That is the principal selection objection, besides the analyst-selected determinant operation.

## Exact unfitted outputs

| Property, mod29 | Source square cores | Original p55 strict-interior matrices |
| --- | --- | --- |
| Orders | 3, 5, 3 | 3, 5, 3 |
| **Determinants** | **24, 8, 24** | **23, 10, 27** |
| Traces | 26, 4, 25 | **1, 22, 1** |
| Roots of characteristic polynomial in GF29 | {10}, {2}, {24} | **{1,8,21}, {20,27}, {2,5,23}** |

The **complete p55 matrices** in this frozen row-major interpretation are:

    C0 = [19,10,12; 6,23,2; 27,24,17]
    C1 = [ 5,28, 0,14,10;
          19, 1, 5,13, 8;
          21,20,15,23,27;
          13, 8,12,18,10;
           6,14, 6,15,12]
    C2 = [2,2,18; 28,10,19; 5,11,18]

The **complete characteristic polynomial factorizations**, in the source order and GF29, are:

    char(C0) = (x-1)(x-8)(x+8)
    char(C1) = (x+2)(x+9)(x^3 - 4*x^2 + 14*x - 7)
    char(C2) = (x-2)(x-5)(x+6)

The middle cubic is irreducible over GF29. The factors make the root claims executable and also show that the middle 5×5 is **not** a fully split/diagonalizable matrix over GF29. Its visible integer coefficients 4, 14 and 7 can be written in terms of the candidate values K=2, g=5 as K², K(g+K) and g+K, respectively; **that algebraic rewriting is retrospective and is not an independent prediction**.

## A concrete candidate key clock: exact order 1,876

The p55 central 5×5 matrix **C1** is invertible and has **exact multiplicative order 1,876 over GF29**. The two outer p55 3×3 matrices **C0** and **C2** each have order **28**. These are **proven by direct modular matrix exponentiation**, not estimated from sequence lengths. C1 raised to 1,876 is the identity, while its powers at 938, 268 and 28 (1,876 divided by each prime factor 2, 7 and 67) are non-identity. Both outer matrices return to identity at power 28 but not at 14. Thus the period vector is **[28, 1876, 28]**.

The central characteristic polynomial above explains the factor 67: its split roots 20 and 27 have multiplicative orders 7 and 28, and a root of the irreducible cubic has order **469 = 7×67** in GF(29³). Therefore the 5×5 order is **lcm(7,28,469)=1,876=28×67**. **67** is also the Gematria Primus prime-chart value attached to rune **E** (index18), though no author-supplied instruction uses that relation as a multiplier.

A previous **image-based inventory independently established 175 physically visible marks** on the original unknown LP2 pages ([punctuation evidence](lp2-punctuation-identity-stream.md)). Those 56 pages have exactly **12,956 runes**. Therefore

    observed rune events + physical mark events
    = 12956 + 175
    = 13131
    = 7 × 1876 − 1

This is an exact **seven-period-minus-one** source-count congruence. Including one *hypothetical* terminal/closure slot would make exactly seven cycles, **13,132** slots; that extra slot has **not been seen on the artifact**, and the 175 marks do not yet supply an independently selected ordering or clock rule. This could be a purposeful timing sidecar, a mathematical coincidence noticed after extensive exploration, or something else. The congruence alone does not prove that the actual cipher visits C1 matrix powers, or consumes a state for each mark. The seven nominal cycles do **not** align to seven consecutive blocks of eight physical pages.

One natural, basis-independent candidate output rule is the scalar **trace(C1^t) mod29**. A fixed, no-phase-fit test inverted all 12,956 original runes under addition and subtraction of this trace stream, with (i) one tick per rune and (ii) an extra tick at each **legacy** dot in the transcription. All four results had GP29 index of coincidence **0.03445–0.03449**, approximately the original **0.03448**, and **436–457 adjacent equal pairs**, versus **86** originally: **no natural-language plaintext** from this direct trace generator. The legacy text has 175 period characters, but **its event positions are not a source-certified replacement for the image's 175 physical marks**; two mark assignments were corrected, so this fixed direct test cannot reject more general punctuation-driven clocks. The reproducible [matrix-order and direct-trace SFT](../sims/lp2_p55_core_1876_event_period_sft.cjs) shows the exact period proof, count, sources and four failures.

### Base-rate calibration lowers the priority of the 1,876 clock

**Do not interpret the exact 1,876 order as a rare code signature.** Under 30,000 seed-fixed independent **uniform 5×5 GF29 matrices**, **316** also have exact order 1,876 (frequency **1.0533%**). In a distinct 30,000-permutation control of **all 17 original p55 word-interior chunks** (preserving within-word order) **269** do (0.8967%); permuting the existing **43 individual p55 interior runes** yields **272** (0.9067%). Scanning **all 12,932 contiguous 25-rune windows** of the original ciphertext produces **139** other order-1,876 matrices. Within the **19 possible 25-rune interior windows of p55**, only the 2014-size-constrained 9/25/9 cut, starting at interior index9, has that period, which is consistent with its source constraint but not a strongly unexpected coincidence on its own.

The [original-input 1,876-period calibration](../sims/lp2_p55_core1876_frequency_calibration_sft.cjs) has the exact fields, original data, deterministic seed, and the three finite nulls. The exact *combined* book-event congruence 12,956+175=7×1,876−1 remains interesting, but identifying which count, period, matrix extraction, start and closure form to compare was **post hoc**. There is **no calibrated joint discovery probability**. With the four direct additive consumers, 40 block-Hill consumers, broad static/feedback invariants and fixed-column-order transposition gate all negative, the responsible **next decision is not to search more 1,876-derived keys** without an *independent original clue naming a receiver or operation*. This demotes the clock from presumed cryptographic breakthrough to a testable but low-priority **source-associated candidate**.

### A stronger key-free test on the **correct physical-mark clock**

The original punctuation inventory is not just a count: [lp2-punctuation-identity.json](../resources/liber-primus/lp2-punctuation-identity.json) supplies global rune offsets for **180 derivative events**. The independently image-audited exclusions are exactly four p15 numeric-row editorial placeholders (indices57–60) and absent p37 event125. The remaining **175** events form the actual original-visible mark clock, including duplicate marks at page seams and the last large mark at rune offset **12,956**. For rune at zero-based offset i, its event tick is **i plus the number of retained marks at rune offsets no greater than i**. There is no fitted cipher phase or guessed omitted mark.

This permits a **key-free** test of the strongest straightforward way to consume the 1,876 period. Under **any** bijective GP29 substitution schedule that repeats every 1,876 original ink events, two rune positions on the same event-clock residue must agree in ciphertext **if and only if** they agree in plaintext. This is true regardless of the actual 1,876 substitutions, their offsets, or matrix-coordinate choices. Across the original book there are **38,349 distinct rune pairs** sharing an event-clock residue, of which only **1,374** are equal: **3.5828835%**. The original GP29 marginal index of coincidence is **3.4478398%**.

A frozen **12,956-rune native GP29 rendering** from the pinned source [Gibran's *The Prophet*](../resources/control/gibran_prophet_58585.txt), through the same 175-event clock, has **2,280 equal pairs out of 38,349 = 5.9453962%**. Adding a completely nontrivial **periodic trace(C1^t)** Vigenère key to this native plaintext produces ciphertext of global index of coincidence near **1/29**, yet **the same 2,280 phase-matched equalities, exactly**, as predicted by the invariant. This tests the gate's ability to detect source-native text even behind a long periodic mask. The [exact physical-phase source SFT](../sims/lp2_p55_1876_phase_collision_original_sft.cjs) reproduces both ciphertext and native controls.

**Decision:** The original **fails this native-plaintext necessary condition** for *all* arbitrary 1,876-phase **bijective per-symbol** schedules on a one-rune/one-plaintext-rune stream using the literal physical-mark clock; guessing another 1,876-letter Vigenère key or another 5×5 matrix entry cannot repair that invariant. This is conditioned on ordinary sequential GP29-like source language. It does not reject source-coded stateful feedback, variable-length emission, nonbijective homophony, block transposition, already-compressed input or a genuinely different event clock. The numerical **7×1,876−1** relation remains exact and intriguing, but **does not currently select a surviving decryption**.



### Seven-cycle transposition: fixed column order fails, arbitrary column order needs a rare exact plaintext shape

The previous phase-collision gate assumed that plaintext rune order follows ciphertext order. A distinct receiver instead treats the source-count congruence as a **7×1876 event rectangle**, filled row-major from the observed 12,956 runes and 175 physical marks, with the one explicitly hypothetical final blank. Recover sequential plaintext by reading down columns. Grant an arbitrary bijective GP29 map independently to every column, any global permutation of the seven rows, and either forward or reverse column order. This tests the most immediate transposition interpretation without specifying or fitting 1,876 secret maps. It assumes marks/blank occupy their observed rectangle slots and are skipped on reading; it does not establish that the author selected the rectangle.

For each column, bijective relabeling and row permutation preserve its **multiplicity partition** (for example, 2+1+1+1+1+1). The 1,876 columns contain **9 length-5, 158 length-6 and 1,709 length-7** rune groups. The original has **1,374/38,349 equal within-column pairs**, 849 entirely distinct columns, and 59 columns with a triple or higher multiplicity. A single fixed column order assigns native text to the same consecutive group lengths, independent of within-column order. In 24 evenly spaced overlapping Gibran windows (each 12,956 runes), tested in both forward/reverse column order, the native values are **1,642–1,819** equal pairs, **611–695** entirely distinct columns, and **80–116** triple-or-higher columns. A nontrivial per-column additive permutation plant retains the exact native partition counts. These fixed-column results hold for arbitrary within-column row permutations.

A sharper global-row-order gate uses only the 1,709 full seven-rune columns. Their plaintext lag-three pairs have 6,836 comparisons. Exhaust all **5,040** global row permutations: original counts **220–269** (3.22–3.94%), versus **386–487** (5.65–7.12%) across the same 48 native windows/directions. Using only complete columns makes the native comparison independent of row order. A native plant preserves 456 of these pairs exactly. This is a calibrated mismatch for fixed-order ordinary native GP29, not an unconditional impossibility for every English text. It rules against the straightforward transposition rescue of the previous periodic-substitution hypothesis.

**Arbitrary column permutations must be distinguished.** A DP over `(completed columns, used length5, used length6)`, with the number of length7 columns implied, computes the exact minimum equal-pair count across every possible sequence of the 9/158/1709 group lengths. On four disjoint Gibran windows and the terminal overlapping window the minima are **1318, 1270, 1210, 1268, 1280**. Each is below the observed 1374: the aggregate equality bound cannot exclude this more flexible model. This is a relaxation, not a feasible match of the full partition histogram.

However the original column420 is the unique length-six multiplicity **3+3** column (GP indices [27,25,25,27,27,25]). Therefore every contiguous plaintext partition under *any* whole-column permutation and any within-column row permutation must contain a consecutive six-rune interval with exactly two distinct GP symbols, each occurring three times. This necessary condition is exact, independent of the key or order. Exhaustive overlapping-window scans of the pinned native GP29 tapes give Gibran **0/62,691** positions, Shakespeare **17/217,639**, and Emerson **6/323,078**. In aligned disjoint 12,956-rune windows, only **0/4, 8/16, and 5/24** respectively contain the required shape. Thus all Gibran windows and 31 of 44 disjoint cross-author windows fail the arbitrary-column receiver before key fitting; the other 13 merely pass this necessary condition, not a complete histogram or plaintext test. Do not describe the rare shape as impossible in English.

The source-exact [standalone SFT](../sims/lp2_p55_1876_transposed_partition_gate_sft.cjs) implements the fixed-order partition/lag-three tests, positive plant, exact length-order DP and rare-shape control scan. Its computational core was executed on the original pinned source files in connector V8; standalone Node/CI execution has not been performed. **Decision:** retire the direct fixed-column-order receiver for ordinary sequential native prose. Arbitrary whole-column order remains mathematically open for some texts, but needs a source-selected column-order instruction and an independently predicted plaintext partition before pursuing any per-column key fitting. The result changes the viability of a specific transposition rescue, not the evidence for the post-discovery 1876 clock or DH register; no unknown LP2 plaintext/key recovered.

## Independent manuscript cross-lock: solved p57 already contained the DH state

[The original-p57 raster morphology report](lp2-punctuation-circumference-morphology.md) independently predated this p55 experiment. From original large punctuation it obtained p=23 (unique terminal mark count), g=5 (its columns), A=8 (its inner shell), e=3 (ordinary 13-mark center) and K=2 (10-mark center). It then calculated a=6, b=15, B=19 from DH equations, yielding the pre-existing state **(p,g,a,b,A,B,K,e)=(23,5,6,15,8,19,2,3)**. The DH interpretation of that raster geometry is itself retrospective, but **the exact numeric target was fixed before this agent's p55 characteristic-polynomial experiment**.

The source-constrained original p55 3/5/3 matrices reproduce that prior state without relocating any rune:

- C0 characteristic roots are **{1,A,−A}={1,8,21}**; its polynomial coefficients [1,28,23,6] encode **p=23, a=6**.
- C1's GF29 eigenroots are **{−e²,−K}={20,27}**; its polynomial coefficients [1,7,17,17,1,19] encode **B=19**, **g+K=7** and **B−K=17**.
- C2's full root set is **{K,g,p}={2,5,23}**; its coefficients [1,28,26,2] expose **e=3** (from −26 mod29) and **K=2**, independently checking the K from C1's B−17.

One concise **candidate coefficient-to-state inverse** is: p=C0 coefficient x, a=C0 constant, B=C1 constant, K=C2 constant, e=−C2 coefficient x, g=C1 coefficient x⁴−K, followed by A=g^a modp and b=e^−1 mod(p−1). This deterministically recovers the complete **23/5/6/15/8/19/2/3** state and satisfies both original DH shared-key equations. [Original-source serializer and companion-matrix equivalence SFT](../sims/lp2_p55_2013_2016_dh_state_polynomial_serializer_sft.cjs) computes all polynomials, performs the candidate inverse, checks the prior p57 register, and constructs explicit full-rank GF29 Krylov changes of basis converting each original p55 matrix into a canonical companion matrix of the same characteristic polynomial. The extraction and its matrix equivalences are reproducible; the particular coefficient **field assignment is not yet authenticated** by a printed manuscript instruction.

**Nonindependence is essential.** For a monic 3×3 characteristic polynomial, the constant coefficient is minus the product of its roots. Hence C0 constant a=6 is mathematically **forced** by roots {1,±8}, and C2 constant K=2 is **forced** by roots {2,5,23}; neither is an independent extra coincidence. The 2013 toy state itself satisfies **8²≡6, 5×23≡−1, 19+5×2≡0 mod29**, all noticed after source comparison. The 2013 worked example and earlier p57 report describe the **same** DH state, not two independent random trials. Fixed original-corpus controls below test the combined observed packet conditional on that already-known state, but they do not correct the analyst's freedom to choose a matrix operation or field presentation.

This is the strongest current human-route hypothesis: solved p57 teaches circumference stripping and its visible art fixes the state, 2014 three-square inner orders motivate p55's 9/25/9 partition, and p55's matrix spectra regenerate the fixed DH register. Yet **no source visibly instructs a characteristic-polynomial computation or selects a plaintext-bearing receiver**, and tested direct decryption functions fail. It is a structural cross-lock, not a solved text page.

## More specific cross-source candidate: the 2013 Cicada DH **worked example**

A primary historical *operand* is independently fixed by the [independently mirrored 2013 server-programming worked example](../resources/historical/cicada2013-dh-protocol-worked-example.md) (the [original Gist mirror](https://gist.github.com/navinpai/7837596)); the public mirrors are not themselves a PGP authentication of authorship. Its worked network-protocol dialogue explicitly shows:

    C: DH 23
    S: 01 OK 5 8
    C: 19
    S: 03 DATA 2

These are **p=23, generator g=5, server public A=8, client public B=19, shared value K=2**. They are not a recorded live session or private secret; the server specification itself instructs implementations to randomly choose base/secret, and its example is pedagogical. From the worked values, the *mathematically implied* smallest exponents are **a=6** and **b=15** because 5⁶ mod23=8, 5¹⁵ mod23=19, and 19⁶=8¹⁵=2 mod23. This original 2013 source predates the 2014 magic squares and LP2 and is independent of the present p55 arithmetic.

Now compute the complete **GF29 characteristic polynomials** of the exact p55 C matrices, no fit of their coefficients:

    C0: x³ + 28 x² + 23 x + 6
    C1: x⁵ +  7 x⁴ + 17 x³ + 17 x² + x + 19
    C2: x³ + 28 x² + 26 x + 2

In the original 3/5/3 source order the **three constant terms are exactly [6,19,2] = [a,B,K]** in that historical worked example. Independently, C0's **complete GF29 eigenroot set {1,8,21} contains A=8**, and C2's **complete set {2,5,23} equals the unordered worked tuple {K,g,p}**. Thus a single, untouched 43-rune original p55 input can reproduce all five publicly printed historical DH operands and both mathematically implied exponents, under one fixed matrix extraction, characteristic-polynomial operation, and an explicit **retrospective** assignment of source roles. Only six distinct historical values appear explicitly in the p55 matrix readout; **b=15** is recovered by the usual DH discrete logarithm from the historical B=19 rather than visibly printed as an independent spectral constant. The match does **not** reveal unknown LP2 plaintext or previously unknown historical private keys.

The independently earlier 2014 **original magic-square** spectra already contained some of the same 2013 numbers ([2014 source report](lp2-2014-three-square-dh-eigenspectrum-convergence.md)); the p55-derived matrices and their characteristic constants add a **different original operand** and a more compact literal polynomial packet. They should not be counted as independent *proofs of author intent*, because the two sources and the LP2 p55 interior operation were studied jointly.

**Finite fixed-input discrimination.** With the exact predeclared p55 determinant triple **[23,10,27]** and root inclusions **A8 on C0; K2,g5,p23 on C2**, further requiring C0's two remaining roots **1,21**, the original is a complete match. Among **12,914 contiguous 43-rune windows** from the whole unsolved book **none even reproduce the determinant triple**; in **200,000** independent uniform GP29 43-rune controls, **5** reproduce the determinant triple and **zero** reproduce the additional roots; in **200,000** permuted p55 rune orders, **14** triples and **zero** full signatures; in **200,000** permutations of its **17 printed word-interior chunks**, **3** triples and **zero** full signatures. All fixed numbers and source-exact tests are in [the reproducible worked-DH polynomial fingerprint](../sims/lp2_p55_2013_server_dh_poly_fingerprint_sft.cjs). These are *conditional fixed-signature frequencies*, not discovery-corrected significance: extraction, root analysis, selecting the historical field values and assigning their roles all followed analytical exploration.

A **first direct consumer** has also been frozen and rejected: take the five historical *printed* example values in protocol order **[p,g,A,B,K]=[23,5,8,19,2]**, or the seven including implied exponents **[23,5,8,19,2,6,15]**, as a cyclic GP29 additive key. For original physical p55's last **75** runes and separately its **43** strict interiors, **all eight** fixed ± outputs have IoC **0.0277–0.0399**; none yields coherent original plaintext. The actual solved p57 reference spans of the same lengths have IoC **0.05946** and **0.05648**, and an independent known-native plaintext plant round-trips exactly. [Direct historical DH worked-pad SFT](../sims/lp2_p55_2013_dh_example_direct_pad_receiver_sft.cjs). This only excludes the most immediate simple 5-/7-value pad receiver, not DH itself or any source-selected nonlinear operation.

**Research decision:** This source-specific **2013 protocol → 2014 three-square inner shapes → 2016 p57 circumference/p55 roots** chain is a better *clue-path candidate* than the 1,876 period by itself. Its decisive missing element is a **printed instruction that selects characteristic-polynomial extraction and a receiver** for the resulting worked DH values. Before treating it as an authored key, require that clue or a fixed, independently selected plaintext-recovery test with exact forward reencryption. Do not brute-force alternative roles or invent extra cipher layers simply to match a known historical example.

In source order, the ciphertext minus source determinant vector is **[−1, +2, +3]** in ordinary integer representatives, or **[28,2,3]** mod29. Its signed-orientation-free cyclic-distance magnitudes are exactly **[1,2,3]**. Simultaneously, the first p55 3×3 core has **all three** eigenroots **{1, +8, −8}**; the final 3×3 core has all three roots **{2,5,23}**. These are complete polynomial spectra, not cherry-picked roots from larger root sets. In independently documented historical 2013 Diffie–Hellman worked parameters, the latter three coincide as an **unordered** set with **(K,g,p)=(2,5,23)**, while **8** agrees with public value **A=8** in the first root set. **These DH role assignments were recognized after the computation.** A printed selector to order, name, or consume those eigenroots has not been found. That makes the spectral match a potentially useful candidate key packet, *not yet authentic key recovery*.

The first and last p55 3×3 determinants also satisfy **23 = −6** and **27 = −2** mod29; mirroring **both** source and ciphertext 3×3 matrices changes their determinant signs but does not change the absolute cyclic-distance 1 and 3. Thus the distance pattern is insensitive to a *common* mirror representation. Other sign and ordering choices must not be postselected to manufacture an all-positive 1,2,3 vector.

### One-step linear cipher-feedback escape: **all 29 multipliers also fail**

The low repeats might be generated by a feedback encoder rather than static Vigenère. To test that explanation without additional keys, freeze the same original **1,876-state / 175-physical-mark** clock and allow **every** scalar \(a\in\mathrm{GF}(29)\) in

    C_i = a*C_(i-1) + P_i + K_(t_i mod1876)  (mod29).

Here the entire unknown 1,876-position additive key \(K\) is unrestricted, not guessed or fitted. At any two rune positions with **identical source clock phase**, the observed residues \(D_i(a)=C_i-aC_{i-1}\) agree **if and only if** their corresponding plaintext GP29 runes agree. To avoid assuming how marks reset feedback, exclude each rune transition that crosses a physical printed mark. This leaves **12,784 original transitions**, providing **37,336 same-phase transition pairs** for every tested \(a\).

On the original source ciphertext, **every one of the 29 multipliers** produces only **1,203–1,346 equal phase pairs**, or **3.2221–3.6051%**, with the maximum at \(a=4\). Values of direct historical interest include \(a=0:1339\), \(a=1:1227\), \(a=2:1278\), \(a=5:1283\), \(a=8:1295\), \(a=19:1256\) equal pairs. On the **same physical clock**, a pinned native Gibran GP29 control yields **2,219/37,336 = 5.9433%** equal pairs. A positive synthetic cipher was constructed by feeding that donor GP29 tape into the actual source-derived \(\operatorname{tr}(C1^{t_i})\) additive key with feedback multiplier **a=5**: ciphertext generated by the stipulated feedback equation preserves **exactly the same 2,219/37,336 same-phase equal pairs**, as the theorem predicts.

The [original-source all-29 cipher-feedback SFT](../sims/lp2_p55_1876_cipherfeedback_all29_sft.cjs) retains all 29 observed counts and the synthetic positive plant. This **excludes first-order constant-scalar GF29 cipher-feedback plus an arbitrary period-1,876 additive key as a sufficient explanation for ordinary native sequential GP29 prose**, including the historical DH-derived scalar candidates. It leaves arbitrary nonlinear feedback, plaintext-feedback, time-varying affine multipliers, longer internal state, codebook/homophonic transformations, and source-selected transpositions open. The result is stronger than another negative additive keystream sweep because it rules out the **entire 29×29^1876 family** at a once by an input-derived invariant; it does not assert a universal cryptographic impossibility.

### Direct self-matrix block decryption does not recover prose

The p55-derived 5×5 C1, unlike the source 2014 inner5×5 square, is itself a literal 25-symbol candidate **key**. A complete exact GF29 inversion gives its row-major inverse

    [10,25,21,26,10;
      9, 7, 8,12,13;
     25, 0,17, 4,27;
     15,14, 5,18,22;
      4,15,21,21, 9].

Tested on the original entire 12,956-rune ciphertext, all five block alignments × row/column convention for **fixed C1** and **moving C1^t** with t selected by (i) block number, (ii) rune number or (iii) the authenticated physical mark-event clock yield **40 complete exactly re-encryptable candidates**. Every decoded tape remains at IoC **less than 0.035** (native GP29 prose donor above 0.05), compared with the original **0.034478**. The original's 86 adjacent duplicates increase to hundreds. The [frozen full-book fixed and moving Hill source test](../sims/lp2_p55_selfmatrix_hill5_fullbook_sft.cjs) also encrypts and decrypts an independent native GP29 Gibran plant exactly.

Applying all three p55 **3×3,5×5,3×3 matrices** as a direct 11-rune triple-block Hill key, both row/column conventions × 11 initial phases (22 original-data tests), also leaves IoC **0.03445–0.03451**, not plaintext. This latter narrow 11-symbol gate has been executed against source files in the connector runtime but is **not separately preserved in the script**. Neither ordinary fixed nor moving vectorized Hill use of these source-derived matrices is currently a viable mechanism. Do not invent an additional unfixed phase or unrelated cascade to rescue the result.

## Finite original-input controls (diagnostics, not a discovery-calibrated p-value)

The new [source-exact SFT](../sims/lp2_p55_source_square_core_det_sft.cjs) reads the canonical rune corpus, derived p55 group boundaries and original 2014 square text, then independently verifies all values above. It uses deterministic GF29 elimination, checks identity and row-swap determinants, and computes full eigenroot sets.

- **Every contiguous 43-rune window of the original unsolved p0–p55 tape** (12,914 windows) was read with the same 3/5/3 rule. None had the p55 determinant triple **[23,10,27]**; **four** had the orientation-independent 1/2/3 distance pattern, at global rune starts 5914, 6938, 11794, 12487. These windows are *not* independent trials, and they lack the p55 word-interior selection premise.
- In 100,000 deterministic permutations of the **43 existing p55 interior runes**, 3 yielded the exact determinant triple, 29 the 1/2/3 distance pattern.
- In a separate 100,000 deterministic permutations of the **17 existing printed word-interior chunks**, preserving each word's interior spelling/order, 2 yielded the exact triple and 18 the 1/2/3 distance pattern. The first printed word has an empty interior; rotating it alone does not change the 43-rune tape.

The finite conditional permutation frequencies are suggestive of a source-associated alignment, **not** corrected probabilities for finding a pattern after inspecting multiple pages, segmentations, transformations, matrix invariants, and DH roles. Nothing in the original sources explicitly says "take three determinants" or "compute eigenvalues." The matrices **are not demonstrably related by a simple shared similarity transform** (their eigenroot sets differ), and direct 2014-square Hill decodings were already nonlinguistic. This report must therefore remain in intermediate research, not be promoted to the authoritative plaintext/key synthesis.

## Solve decision and discriminating next step

The more distinctive observation changes the list of **specific candidate original operands**: p55 matrix characteristic polynomials exactly regenerate the DH state already derived from original solved p57 art;  the original p55 strict interiors supply a fixed 5×5 matrix of **exact period 1,876**, a seven-period-minus-one correspondence with the printed corpus and a source-aligned three-matrix invariant packet. A direct trace-of-powers stream fails to decrypt, and the correct physical 175-mark clock separately rejects any period-1,876 bijective per-symbol substitution of ordinary sequential GP29 prose. It does **not** determine an encryption function, a matrix output coordinate, a matrix layout selector within words, source-to-recipient direction, or plaintext. Do not refit word breaks, run additional source matrix transforms, or relabel other field values to rescue it.

The decisive advance would be a **visibly source-selected consumer** elsewhere in the original 2014–2016 puzzle that requires a three-core determinant/eigenroot vector, and that fixes the orientation and a receiver **before** any decrypted output is read. An independently selected test on untouched original ciphertext must recover coherent plaintext with a forward re-encryption. Otherwise classify the numeric agreement as an interesting nondecoding coincidence, not a solved LP2 page.

**Reproduce** from the repository root: node sims/lp2_p55_source_square_core_det_sft.cjs. The exact seeds and full control counts are printed by the script.