# Seven-track common-affine receiver: exact collision-invariant rejection

**Decision:** reject the fixed seven-track, per-column common-affine body receiver tested in Director Issue #3545. The original seven-page alignment is much closer to independent uniform symbols than to any of the pinned native-English controls. This is a finite, source-aligned negative; it does not reject the tree chapter's separate navigation role or other cipher families.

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

This rejects the tested hypothesis that the frozen seven-page original is seven ordinary native-English GP29 tracks encrypted by a shared per-column affine bijection. It does not reject page-private affine keys, non-affine/stateful ciphers, other alignments, non-English plaintext, or the source-visible 29-tip tree navigation. The tree chapter remains an original-artifact fact; the shared-affine body operation remains unsupported and now has a calibrated negative.

**Issue #3545 disposition:** close this bounded receiver. Do not run the proposed large joint decoder, search new offsets/directions, or promote the tree's cardinality into an affine opcode. Reopen only if a genuinely independent first-party clue selects a different operation or a different alignment before its ciphertext is scored.

## Reproduction

Run from the repository root:

    node sims/lp2_tree_seven_track_affine_collision_invariant_sft.cjs

The script reads only the three pinned inputs listed in the JSON output, asserts the affine-invariance plant, and emits the summary table as JSON. The raw result is lp2-tree-seven-track-affine-collision-invariant.json.
