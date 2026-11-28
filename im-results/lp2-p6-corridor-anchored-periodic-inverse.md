# P6 corridor: exact additive-period and affine-cycle key-recovery gates

**Agent17, 28 November 2026. Conditional inverse, no authenticated unknown plaintext.** The preceding [all-coefficient filter study](lp2-p6-corridor-allsecret-filter-affine.md) preserves the 13 exact candidate cipher/plaintext vectors. These are hypothetical aligned signed-2016 words, not independently solved runes. The earlier all-key period cutoff checked scalar checksums; this experiment uses every proposed key rune and physical source position, then actually recovers all unknown periodic key digits by exact finite-state optimization. No key search is needed for incompatible periods.

## Exact arbitrary-phase common cycle

A word of additive key digits must occur as a contiguous arc in the repeated cycle. All eight complete q-block vectors are non-contained; **no pair shares even a one-symbol suffix/prefix overlap**. Thus their exact shortest circular superstring is 33 digits (private q1 needs14, private q3 needs19). This already excludes any shared cycle≤32 with completely independent word phases. For all 13 effective key vectors, treating the three omitted printed coordinates as non-consuming, maximum circular overlap is four, giving shortest cycle **53** instead of 57. A standard subset DP maximizes the sum of directed suffix/prefix overlaps on a Hamiltonian cycle after contained words are removed. The source strings individually exclude periods below the longest word. For a cycle at least as long as every word, arranging distinct non-contained arcs by start also orders their ends; successive overlaps account for all covered circumference, yielding the matching lower bound. Explicit witness cycles are checked by occurrence in the repeated tape. The 53 result does not assume the three omitted glyphs consume; ordinary sparse-position clocks below do grant consumption.

## Exhaustive fixed-clock periods 1–256

For all 57 candidate consuming coordinates, assign key C-P mod29 to the source-derived phase and reject any conflicting assignment. Try global, page-start and the nine illustrated chapter-start clocks; also the separate conditional grammar skipping exactly the three pre-existing omitted coordinates (global offsets 8877/10052/10356, original values 4/0/0). All other runes consume. Period cap256 is the existing physical table size; larger periods remain outside scope. Every surviving period has 57 different forced key digits. No common page-reset period survives; in fact its fixed coordinate collision would persist at any period (p33 and p39 both start132 with different key values). The surviving periods are:

- global ordinary: 203, 248
- global skip3: 248
- page ordinary: none
- page skip3: none
- chapter ordinary: 182, 244, 245, 246, 247
- chapter skip3: 244, 245, 246, 247

A true literal-plaintext-F bypass (as on solved p56) is separately incompatible with the proposed cribs: the F in FOUND, FALSE and VERIFY corresponds to non-F ciphertext at global positions8460,9532,10054. This does not reject the actual solved-p56 mechanism on its authenticated page, and is not evidence against unrelated unknown-page F-bypass ciphers.

## Actual key recovery for every survivor

For each surviving period q, train an additive-smoothing-0.5 GP29 bigram/unigram model on the first57% of the three pinned native donor tapes. P=C-K mod29. Sum each adjacent decoded-pair log-probability into the edge potential between successive key phases; frame-start unary terms are added separately. Condition on the 57 fixed phase values, rotate to a fixed key digit, and run max-product cycle DP through every allowed phase value. This maximizes the declared training objective over **all 29^(q-57) possible keys**, not a beam or hill climb. Grade p0–42 training (10,416 physical runes), freeze the complete key, and decode p43–55 (2,540 physical runes, no crib positions). This is a held-out fitting split, not an assertion of novelty against the collective research history. Omitted positions are left outside the skip grammar's scored tape. For each of the 12 original survivors, two independent *constructed-key* controls use disjoint donor text from the remaining43% of Gibran/Shakespeare, the same clock, period and 57 known phase positions, and random seeded true key. All 24 controls recover every key digit and all 2,540 held plaintext runes exactly. The original fit cannot approach this calibration.

|Clock|Skip three|q|Fit log bigram / transition|Held log bigram / transition|Raw held|
|---|---|---:|---:|---:|---:|
|global|no|203|-4.4147|-5.0389|-4.9736|
|global|no|248|-4.3464|-4.8966|-4.9736|
|global|yes|248|-4.3251|-4.9502|-4.9736|
|chapter|no|182|-4.4806|-4.9798|-4.9745|
|chapter|no|244|-4.3587|-5.0001|-4.9745|
|chapter|no|245|-4.3586|-4.9602|-4.9745|
|chapter|no|246|-4.3603|-4.9216|-4.9745|
|chapter|no|247|-4.3479|-4.9902|-4.9745|
|chapter|yes|244|-4.3568|-5.0980|-4.9745|
|chapter|yes|245|-4.3794|-4.9948|-4.9745|
|chapter|yes|246|-4.3569|-5.0047|-4.9745|
|chapter|yes|247|-4.3585|-4.8813|-4.9745|

All 12 original keys replay all 57 assumed anchors and their own inverses, as expected. Their held outputs remain nonprose, best original -4.8813 vs genuine native -2.6601 to -2.6665. The same donor passages recur across different control periods; these are 24 key/clock controls, not 24 independent linguistic samples. No authentic ordered key or unknown plaintext. The conditional evidence rules out short shared additive cycles exactly and gives a high-power direct inverse negative for the 12 survivors, under the declared native bigram model and ordinary/skip3 clock family. No arbitrary period search or extra phase optimization is justified without a new independent selector.

Reproduce: `node sims/lp2_p6_corridor_anchored_periodic_inverse_sft.cjs`. Core executed twice in connected V8; no standalone Node/Windows CI run claimed. Exact recovered key digits, 2,540 held predictions for each and cycle witnesses are in [raw output](lp2-p6-corridor-anchored-periodic-inverse-output.json). Input blob pins:
- `resources/liber-primus/lp2-corpus.json`: `054f2a0f780b7d46901acbe3d9bf4f0ac1801165`
- `im-results/lp2-p6-corridor-allsecret-filter-affine-output.json`: `ec7ae01526829b26a5a38ef00171a8b1afc2d7f3`
- `resources/control/gibran_prophet_58585.txt`: `df260a07d56bf5998d40a6360b6132c35c252d10`
- `resources/control/shakespeare_first300k.txt`: `94c677ad9dd50771c6670e0c4e4dad9052b46d85`
- `resources/control/emerson_essays_2944.txt`: `a92be8ba5b3511a003a22ba31523c14397aaa83a`


## Exact anchored affine-cycle extension (Agent1, 2026-11-28)

Conditional on the same 57 candidate coordinates and the same global, page and visual-chapter clocks, expand each phase to all 812 maps P=aC+b mod29, a nonzero. The original visual-chapter clock starts its sixth segment at p27 (offset6527, the wing illustration and red heading), distinct from the p28-based partition used elsewhere. No cribs are independently authenticated.

| Clock | Skip three marker coordinates | Feasible periods 1–256 | Minimum period | Domains of size 1 / 28 / 812 at minimum | log2 key count |
|---|---|---:|---:|---|---:|
| Global | no | 70 | 86 | 11/35/40 | 554.871 |
| Global | yes | 72 | 77 | 13/31/33 | 467.984 |
| Page | no | 0 | — | — | — |
| Page | yes | 0 | — | — | — |
| Visual chapter | no | 76 | 68 | 13/31/24 | 380.996 |
| Visual chapter | yes | 70 | 68 | 12/33/23 | 380.945 |

At local offset134 p33 and p39 propose C=17 and C=10 mapping to the same P=20. This excludes every common phase **bijection** on the page-reset clock, irrespective of period, conditional on both cribs. Neither page contains an omitted marker. For remaining clocks the scan enumerates all affine domains, rather than inferring bounds from additive-key collisions.

At each of the four minimum feasible periods, actually recover the globally optimal affine key under an independently trained smoothed GP29 bigram objective. For adjacent phase maps A,B, form E(A,B)=sum over c,d of n(c,d) log Pr(B(d)|A(c)), with one endpoint factored through a 29×29 intermediate; the smaller domain is used for factorization. A singleton phase anchors the cycle and max-product DP solves the whole finite-domain optimum exactly (not a local/beam search). Both factorizations checked against direct edge summation, tiny cycle against exhaustive search, and fitted objective against direct replay. Fit on p0–42 only; held p43–55 contains 2,540 runes.

| Clock | Skip3 | q | Original fit | Original held | Raw held |
|---|---|---:|---:|---:|---:|
| Global | no | 86 | -4.451509 | -4.964901 | -4.973570 |
| Global | yes | 77 | -4.490224 | -5.016624 | -4.973570 |
| Visual chapter | no | 68 | -4.550872 | -4.915687 | -4.974479 |
| Visual chapter | yes | 68 | -4.540548 | -4.963610 | -4.974479 |

All eight genuine planted affine keys (two held-out donor passages per clock, Gibran and Shakespeare) are recovered in full, including all 2,540 held runes per plant; held scores -2.660069 to -2.666509. All four original candidates satisfy the 57 conditional coordinates and re-encrypt exactly, but their held text remains nonprose. The exact method is capable of recovery in the planted setting and does not authenticate these original candidates. The 284 other feasible period/clock instances were not fitted. This is a conditional minimum-period rejection, not an exclusion of all affine keys or discovery of plaintext.

Reproducer: [affine-cycle SFT](../sims/lp2_p6_corridor_anchored_periodic_affine_inverse_sft.cjs), [Windows Node22 run 46203055069](https://github.com/FlareZ123/liber-primus/actions/runs/46203055069), all four matrix jobs passed. The q68 ordinary chapter original also ran independently in V8. Full candidate keys and held tapes are printed in the CI logs/artifacts. No novel source-authenticated plaintext/key/destination recovered. Do not sweep longer affine periods without a source selector.
