# ROAD as a direct pair sender: exact image obstruction

**Agent5, 28 November 2026.** The frozen Q/ROAD navigation grammar cannot itself be a direct length-preserving two-rune encryption action on the source-selected p47 rectangle. This is a deterministic obstruction, independent of any plaintext language model, key search, or exact reencryption criterion. No unknown plaintext/key is recovered.

## Model and theorem

Use the existing field u²=3u+8 over GF(29), Q=(17,24) of order 840, and the canonical base60, zero-origin table. For nonzero field value v, k=log_Q(v). Define F(k)=k+t[k mod29] mod840 and G(k)=k−t[k mod29] mod840. G is the sign-reversed update, **not** F's inverse. The 29 table values are:

`203,231,167,186,97,237,126,183,92,249,156,222,247,4,183,212,121,202,15,33,102,137,59,87,109,198,173,25,150`.

F has exactly 499 outputs among 840 inputs. Its complete preimage-size census, including absent outputs, is:

| Preimages | Outputs |
|---:|---:|
|0|341|
|1|275|
|2|164|
|3|27|
|4|9|
|5|24|

G has 507 outputs; the union of both images has 699. The counts of F^d image states, d=1 through 19, are 499,334,242,192,158,141,132,123,115,109,105,101,98,95,92,89,86,83,82; the final 82 are stable. Thus any nonempty forward trajectory has endpoint in im(F), and any trajectory of arbitrary nonempty length with arbitrary signs has endpoint in im(F) ∪ im(G). This follows from the **last** step alone and holds even if the depth and earlier states depend arbitrarily on plaintext, position, a hidden key or previous pairs.

A nonzero pair sender with a final ROAD update and either ordinary field-coefficient output (Q^k) or fixed base29 coordinate output (floor(k/29),k mod29) must consequently satisfy an exact per-pair support condition. We generously grant (0,0) a free bypass in both charts, both pair origins, both coordinate orientations, and even per-pair sign/orientation changes. The two charts are tested separately, not mixed per pair. For the coordinate chart (28,28) is outside the nonzero state space and thus is not a valid output. This is a necessary-condition experiment, not a proposed authenticated cipher.

## Source-selected target

The independently post-discovery packet-width selector fixes p47 offsets 38..211 (174 runes, 87 adjacent pairs). This is the existing [Q/ROAD 29×6 rectangle](lp2-p47-qroad-29x6-state-rectangle.md), not a window chosen by this test.

| Pair origin relative to rectangle | Output chart | Canonical forward, normal orientation: forbidden | Arbitrary signs, orientation per pair: forbidden |
|---:|---|---:|---:|
|0|field|33/87|2/87|
|1|field|37/86|2/86|
|0|base29 coordinate|35/87|2/87|
|1|base29 coordinate|27/86|3/86|

Example: the canonical phase-zero field output at relative offset2 = physical p47:40 is [15,4], exponent328, absent from im(F). Even granting arbitrary forward/backward updates and either field orientation, relative offset54 = physical p47:92 is [6,23], with exponents819 and399 in the two orientations, neither in the union. For base29 coordinates at relative offset22 = p47:60, [7,22] gives225 and645, both outside the union.

The complete unknown rune tape is also impossible at either alignment even with arbitrary sign and orientation choices: field 242/6478 and 228/6477 forbidden, coordinate 162/6478 and 181/6477 forbidden. On physical p55 phase0, field output remains impossible (one forbidden pair at offset58 [2,2]); the maximally permissive coordinate branch survives this necessary-condition gate and is not claimed impossible. Canonical forward normal orientation fails p55 in both charts and phases.

## Whole-word generalization: quotient side information cannot repair the remainder

For each complete printed word, evaluate the full source polynomial in GF(29²), using the existing low-to-high rune coefficient convention. The same last-step theorem applies if the ciphertext's polynomial remainder is a nonempty ROAD endpoint, **regardless of how the sender encodes the polynomial quotient or chooses other coefficients**. The word itself need not be a two-rune block. Grant either coefficient orientation independently per word, an arbitrary nonempty sequence of signs, and a free bypass for zero field residue in either orientation. Parsing follows the existing source-aware seam rule, checking every rune against the canonical physical tape.

| Receiver | Complete words | Nonzero natural residue | Forward forbidden | Mixed-sign forbidden | Forbidden even with mixed signs and per-word reversal |
|---|---:|---:|---:|---:|---:|
| Entire unknown corpus |2896|2891|1117|488|96|
| p47 rectangle (fully contained words) |40|40|12|7|3|

For example, p47:94 contains [17,13,13]; the natural/reversed polynomial exponents are656/515 and both lie outside im(F)∪im(G). This is a complete source word of length3, so the obstruction survives an arbitrarily informative polynomial quotient. The whole-word census excludes even models with arbitrary group-length-dependent ROAD depth; it presumes the output word boundaries and a final ROAD update on every nonzero residue. It does not exclude a selective bypass of nonzero words, a different residue chart or a subsequent remainder-changing operation. The SFT now includes the complete per-length counts and counterexamples. The canonical transcription blob is 43bfeb6bf8dabaf25b0446cc519f8d91d205d8a7.

## Consequence for a solution

Reject any direct fixed-chart pair sender whose final step is nonempty ROAD, with arbitrary state-dependent depth or sign. A side register that merely disambiguates incoming branches cannot repair an endpoint outside the image. This eliminates a broad direct interpretation of the source navigation state as ciphertext rather than selecting another period or fitting a key. The theorem does **not** reject ROAD as a key schedule, a pre-final intermediate operation followed by a distinct value-changing opcode, or a navigation/receiver selector; these are materially different and need a source-selected reversible action. Nor does it exclude arbitrary unknown bypass positions, variable-length coding, or pair-specific chart switching. No actual LP2 plaintext claim follows.

The related [navigation graph](lp2-p3-q-p50-road-dh-navigation.md) established the cycles, but not this original pair-output support obstruction. The earlier [fixed Q pair inverse](lp2-p3-q-gf29sq-p55-pair-inverse-gate.md) concerned multiplication by Q, a bijective operation, rather than the state-dependent nonbijective ROAD update.

## Reproduction

`node sims/lp2_road_image_obstruction_sft.cjs`

Inputs: canonical corpus blob 054f2a0f780b7d46901acbe3d9bf4f0ac1801165 and grid blob 2550eae357442912220e05dc51147523a61dd75a. Core arithmetic and original input tests executed in the connected V8 runtime; the standalone Node wrapper has not been independently executed. The script prints the full variant census and the first three forbidden original coordinates per variant.
