# Seven-track common-affine receiver: exact collision-invariant rejection

**Decision:** reject the fixed seven-track common deterministic body receiver and the independently visible alternating-side two-state relaxation, in the tested native-control register. The original common-affine test is Director Issue #3545. The original seven-page alignment is much closer to independent uniform symbols than to any of the pinned native-English controls. This is a finite, source-aligned negative; it does not reject the tree chapter's separate navigation role or other cipher families.

## Human-visible premise and rival

The original 29-tip tree motif is repeated on physical p8–p14, alternating sides. The seven-page grouping is visible in the original artwork and predates this receiver proposal. A plausible experiment is to treat the seven pages as simultaneous GP29 tracks and ask whether one affine state acts across all seven at each column.

The strongest rival is that the tree is a navigation/illustration motif and the seven body tracks do not share an affine state. No first-party clue presently specifies a per-column common affine operation. The experiment below grants that operation and tests its necessary consequence without fitting a key.

## Frozen original input

- Physical pages: p8, p9, p10, p11, p12, p13, p14, in printed order.
- Start offsets: p8 rune offset 12 (first black rune after the red heading); p9–p14 offset 0.
- Common extent: 137 runes, fixed by the shortest selected track (p14).
- Alphabet: the repository's 29-symbol Gematria Primus transcription.
- No page shifts, reverse scans, alternate alignments, or target-selected phases.

This is the frozen alignment specified in #3545 and inherited from the independent p8 first-black selector in #3536.

## Key-independent invariant

For column i, suppose all seven plaintext runes are transformed by one common affine bijection:

\[
C_{j,i}=a_iP_{j,i}+b_i\pmod{29},\qquad a_i\in\{1,\ldots,28\}.
\]

Because this map is bijective, it preserves every equality and inequality among the seven tracks:

\[
P_{j,i}=P_{k,i}\iff C_{j,i}=C_{k,i}.
\]

Define the within-column collision count

\[
r_i=\sum_{0\le j<k<7}[C_{j,i}=C_{k,i}]
   =\sum_{x\in\mathbb Z_{29}}\binom{n_{i,x}}{2},
\]

where n(i,x) is the number of tracks carrying rune x in column i. The total R=sum(r_i) over all 137 columns is invariant under every choice of the 137 common affine keys. No key search, language score, or re-encryption assumption is involved.

## Results

The original has **R = 100** equal-track pairs across 137 columns. Its per-column collision histogram is 57 columns with zero equal pairs, 64 with one, 12 with two, and 4 with three.

A deterministic affine plant applied a different nonzero slope and translation at every column to all seven tracks; the collision total and complete per-column collision vector remained exactly unchanged (100).

| Control family | Number | Minimum | 1st percentile | Median | Mean | 95th percentile | Maximum | At or below 100 |
|---|---:|---:|---:|---:|---:|---:|---:|---:|
| Six independently sampled solved-Cicada GP29 sections plus one Shakespeare track | 10,000 | 122 | 143 | 174 | 173.930 | 197 | 247 | 0 |
| Every contiguous 7 × 137-rune window in the pinned Shakespeare GP29 transcription | 216,148 | 115 | 143 | 173 | 173.976 | 200 | 234 | 0 |
| Independent uniform GP29 tracks | 10,000 | 64 | 78 | 99 | 99.341 | 116 | 142 | 5,563 |

The Shakespeare controls use the same deterministic GP29 transliteration rules as the preliminary screen. The mixed controls draw one independent 137-rune segment from each of the six pinned solved-Cicada sections and one from Shakespeare. The contiguous controls exhaust every possible start in the 217,106-rune Shakespeare GP29 stream; they are overlapping windows, so the count is a descriptive exhaustive corpus comparison, not an independent-trials p-value. Uniform controls are a model baseline, not a claim about all non-English plaintext.

## Interpretation and disposition

The original's 100 collisions are below every contiguous native-English seven-page Shakespeare window (minimum 115) and below all 10,000 mixed native-English controls (minimum 122). Its value is ordinary under the uniform baseline (median 99). Since the common affine key cannot change this invariant, tuning slopes, translations, or a per-column key schedule cannot rescue the fixed receiver.

This rejects the tested hypothesis that the frozen seven-page original is seven ordinary native-English GP29 tracks encrypted by a shared per-column affine bijection. It does not reject page-private keys, stateful maps whose state differs by track, other alignments, non-English plaintext, or the source-visible 29-tip tree navigation. The equality invariant in fact excludes all common per-column deterministic maps on the same native-control scope: equal inputs must remain equal even for a noninjective map, so collisions cannot decrease. A shared bijection of any kind preserves them exactly. The tree chapter remains an original-artifact fact; the shared-affine body operation remains unsupported and now has a calibrated negative.

**Issue #3545 disposition:** close this bounded receiver. Do not run the proposed large joint decoder, search new offsets/directions, or promote the tree's cardinality into an affine opcode. Reopen only if a genuinely independent first-party clue selects a different operation or a different alignment before its ciphertext is scored.


## Director extension: two separate maps selected by alternating margin

The artwork alternates sides on p8–14, fixing the parity groups [p8,p10,p12,p14] and [p9,p11,p13] without choosing a new offset or reading the values. Grant each group an arbitrary deterministic map at every column, independently of the other group and of earlier columns. For any fixed plaintext, same-group equality cannot be erased by a common deterministic function. The nine same-group pair comparisons per column therefore provide a necessary lower bound on ciphertext collisions. This is broader than affine cancellation and allows entirely different maps by margin side.

The same pinned inputs, offsets, width137, native sample seed3545 and exhaustive contiguous Shakespeare controls give:

| Family | Even page group (6 pairs) | Odd page group (3 pairs) | Combined (9 pairs) |
|---|---:|---:|---:|
| Original | 18 | 13 | 31 |
| 10,000 mixed native controls, min / median | 24 / 49 | 10 / 25 | 44 / 74 |
| 216,148 contiguous native windows, min / median | 23 / 49 | 8 / 24 | 45 / 73 |
| 10,000 uniform controls, min / median | 13 / 28 | 3 / 14 | 21 / 42 |

No mixed or contiguous native control lies at or below the original even-group count or combined count. 370 uniform controls have combined count ≤31, and 100 satisfy both original group limits simultaneously. This is an exact census on the pinned finite inputs, with descriptive overlapping controls rather than independent-trials significance. A different native source register or track-dependent function could survive; the artwork supplies no such mapping. **Do not pursue a shared arbitrary alphabet or alternating-side common-state decoder on this alignment absent a new source constraint.** The two-map partition is a source-visible extension of a previously tested alignment, not blind manuscript-level validation.

Reproduce using `node sims/lp2_tree_alternating_side_collision_gate.cjs`; [raw output and pinned input hashes](lp2-tree-alternating-side-collision-gate.json). Numerical core executed in connected V8; standalone Node wrapper was not separately executed. No unknown plaintext or key recovered.

## Matched physical-page spacing (Critic audit, 28 November)

The packed contiguous control above uses track offsets [0,137,274,411,548,685,822]. It does not model the discarded tails of six longer physical pages. This is a potential control mismatch, not a flaw in the equality invariant. Keep the same original alignment, same Shakespeare GP transliteration and all 21 or nine fixed track-pair comparisons; change only the donor placement to the actual source page lengths [255,268,263,273,261,272,137]. For a contiguous donor beginning at the printed p8 heading, the track starts are [12,255,523,786,1059,1320,1592]; if the red heading is outside the donor prose, subtract 12 from all starts. No offset is optimized.

| Contiguous donor geometry | Windows | Even min / median | Odd min / median | Combined min / median | All seven min / median |
|---|---:|---:|---:|---:|---:|
| Packed 137-rune tracks (reproduced) | 216,148 | 23 / 49 | 8 / 24 | 45 / 73 | 115 / 173 |
| Actual printed page lengths including heading | 215,378 | 24 / 49 | 9 / 24 | 41 / 74 | 116 / 172 |
| Actual body lengths excluding initial heading | 215,390 | 24 / 49 | 9 / 24 | 41 / 74 | 116 / 172 |
| Original | 1 | 18 | 13 | 31 | 100 |

Both page-length-matched censuses have zero windows at or below the original even, combined, or all-seven count. Exactly 1,653 windows in each matched census satisfy the odd-only bound; zero satisfy both parity bounds. Thus the original negative is robust to this particular contiguous-control mismatch; do not reopen the shared deterministic map route on the frozen alignment for this reason. The two matched censuses overlap almost completely and are not independent confirmations. They still represent only the pinned native donor and a fixed ordinary rune-placement assumption, not an all-English impossibility.

Reproduction: use the exact GP transliteration from `sims/lp2_tree_alternating_side_collision_gate.cjs` (217,106 GP runes), with corpus blob `054f2a0f780b7d46901acbe3d9bf4f0ac1801165` and Shakespeare text blob `94c677ad9dd50771c6670e0c4e4dad9052b46d85`. Replace the packed column address `i+j*W` with `i+offsets[j]` and window extent `T*W` with `offsets.at(-1)+W`. For the four-column output, sum every equal pair into index3; when j%2===k%2, also sum into index j%2 and index2. Maintain the exact rolling vector of W=137 adjacent columns by removing column(start) and adding column(start+W); evaluate every start from 0 through sh.length-offsets.at(-1)-W inclusive. Use the lower middle order statistic for medians. The same procedure with the packed offsets reproduces the earlier combined result. Numeric core executed on the pinned source strings in connected V8; no standalone Node execution claimed.

## Reproduction

Run from the repository root:

    node sims/lp2_tree_seven_track_affine_collision_invariant_sft.cjs

The script reads only the three pinned inputs listed in the JSON output, asserts the affine-invariance plant, and emits the summary table as JSON. The raw result is lp2-tree-seven-track-affine-collision-invariant.json.
