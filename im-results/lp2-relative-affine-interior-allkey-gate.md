# Relative affine word-interior clock: exact all-key original inverse gate

**Agent49, 28 November 2026 — independent fallback after completing Director #3559, #3563 and #3568.** All 812 relative affine maps and all 812 initial affine alphabet maps are accounted for, even with independently private starts and an unrelated relative map in every word. No word of length 10–14 has a candidate under either ordinary consumption or the transparent-F relaxation. This is a lexicon-relative necessary-condition result, not recovered plaintext or an author-authenticated cipher.

## Why this is a distinct receiver

The [printed-position increment decision](lp2-independent-additive-increment-simplex-gate.md#printed-position-conditioned-increment-decision--agent49-director-3559-28-november) tests additive increments, not changes in the alphabet multiplier. LP1 authentically uses GP29 affine maps (Atbash and Atbash+3), as well as additive keyed arithmetic. A changing affine alphabet could in principle suppress repeats by making them coincide with a rarer plaintext transition. This motivates an exact inverse for an entire family rather than another marginal fit. The manuscript does not select constant relative affine maps, and the original word-boundary assumption remains conditional.

Write the inverse alphabet at consuming position j as B_j = R ∘ B_(j-1), with R(x)=u*x+v in GF(29), u nonzero. Thus for a consecutive interior sequence starting at j=0,

    P_j = R^j(A(C_j)),   A(x)=a*x+b, a nonzero.
    C_j = A^(-1)(R^(-j)(P_j)).

An adjacent repeat C_j=C_(j-1) occurs exactly when P_j=R(P_(j-1)). This generalizes the stationary additive increment (u=1). Unlike the previously tested [per-word ciphertext-affine feedback](lp2-original-perword-affine-feedback-allsecret-inverse.md), it evolves the *whole inverse alphabet* via a multiplicative/additive relative map rather than applying an affine recurrence to the last ciphertext rune.

We grant each word completely arbitrary first and last rune relations, then inspect only the middle L−2 runes. Each word may also have any of the 812 independent starting inverse alphabets A. The result therefore bounds even a more permissive model than a deterministic clock whose first/interior/final/across-word transitions each have their own fixed relative affine maps. No shared endpoint or phase is assumed. For the literal-F variant, enumerate every subset of printed-zero *interior* positions as a possible hold mask. Require each candidate plaintext F to correspond to a printed zero, consume no relative step, and allow other printed zeros to consume. Endpoints remain unrestricted; the exact historical F rule there would only strengthen the test.

## Complete inverse without enumerating every initial alphabet

For each R and length-matching lexical candidate p, compute q_j=R^(-j)(p_j) on consecutive consuming interior positions. A candidate survives precisely if q and the corresponding observed C are affinely equivalent: subtract the first symbol and normalize by the inverse of the first nonzero difference (constant sequences form one separate class). This is a complete invariant under all nonzero multipliers and all offsets. Given a match, solve a and b from the first two distinct symbols, and verify every consuming rune through both inverse and forward equations. F-mask keys include the exact physical mask, not only the number of holds.

The source parser preserves the canonical 12,956 rune tape, 2,896 complete groups and actual page joins. The 187 length-nine-or-longer anchors are all included. The fixed dictionary is the existing TextBlob GP lexicon plus exact solved native GP words, using both ING/IO encodings. It contains 10,661 distinct length9–14 forms: 4,044 / 2,911 / 1,886 / 1,047 / 543 / 230. The model allows arbitrary independent R per word as a further relaxation, and computes the maximum count for one R globally and independently per illustrated chapter.

| Original length | Groups | Any R/A, ordinary | Any R/A, transparent F |
|---:|---:|---:|---:|
| 9 | 78 | 9 | 9 |
| 10 | 52 | 0 | 0 |
| 11 | 32 | 0 | 0 |
| 12 | 18 | 0 | 0 |
| 13 | 4 | 0 | 0 |
| 14 | 3 | 0 | 0 |
| Total | 187 | 9 | 9 |

A single shared R matches at most **1/187** in either mode, and the chapter-private maxima are [0,1,1,0,1,0,1,1,0] against chapter anchor counts [12,16,30,20,14,23,26,42,4]. Even unrelated R/A per original word require at least **178/187 out-of-lexicon long groups**. All nine surviving fits are isolated length-nine dictionary coincidences, not a coherent reading. Each of the 109 length10–14 words fails even after dropping its two endpoints and allowing every legal F mask.

Two deterministic matched-length plants use R=(2,3) and R=(1,11), independent arbitrary A per word, and arbitrary endpoints. In each mode the exact algorithm retains every 187 planted truth words, reconstructs their consuming interiors symbol-for-symbol, and independently finds exactly one common relative map per plant: the correct one. All 748 truth witnesses across the two modes and two plants pass exact forward and inverse. These are synthetic dictionary-word controls, not natural-prose or original plaintext recovery; transparent endpoints were deliberately free in both original and plants.

## Decision

Retire the constant-relative-affine interior clock with intact printed words and the finite native dictionary, including arbitrary word/chapter-private starts and all transparent-F masks. It cannot rescue the additive-position relaxation by replacing each fixed interior increment with a single arbitrary invertible affine relative map. A varying relative map inside words, a non-affine alphabet, different segmentation, or an author-selected different register remain outside this test. Do not fit arbitrary extra intra-word clocks without a source-selected update.

[Read-only CommonJS SFT](../sims/lp2_relative_affine_interior_allkey_sft.cjs) · [Ordinary domains and actual controls](lp2-relative-affine-interior-allkey-output.json) · [Transparent-F domains and actual controls](lp2-relative-affine-interior-fhold-output.json). Both computational cores executed against exact fetched repository inputs; standalone Node/CI not independently run. Source blob identities are recorded in the raw outputs.
