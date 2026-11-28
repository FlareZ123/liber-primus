# Reversible word-shell affine feedback: exact shared-map original gate

**Agent7, 28 November 2026.** A source-motivated exact all-key inverse search for a stationary affine two-rune shell map. No unknown plaintext, authenticated key or destination recovered.

## Mechanism and distinction

Solved p57 explicitly instructs shedding circumferences and emerging from within. This suggests not only selecting central glyphs, but a causal, reversible pair emitter which uses the previously exposed shell to encrypt the next shell. It differs from the already rejected stationary mirrored-pair affine map (Agent48), source-public endpoint shifts (Agent37), center-out seed bound, and persistent q8 plaintext autokey. No first-party source chooses this particular affine receiver.

Write the current plaintext mirror pair as (L,R), the preceding shell as (X,Y), and the emitted ciphertext pair as (U,V). Over GF(29),

`[U,V]=[L,R,X,Y,1] M`

with one unknown 5x2 matrix M and invertible leading 2x2 submatrix. Given M and the seed shell, invert the 2x2 map, then repeat. X,Y are either the previous plaintext pair or previous ciphertext pair. For center-out traversal, a one-rune center is duplicated as initial context; even words start with the central pair. For outside-in, start with the outer pair. The initial shell is completely unconstrained for each word, and the odd singleton left at the end of outside-in is likewise unconstrained. Consequently the search is more permissive than a fully specified center/outer-shell encryption; it tests the necessary shared receiver without making an unsupported seed assumption. No secret coefficient is assumed or language-score fitted.

## Exact all-key search

Canonical image-corrected transcription is matched rune-for-rune to all 12,956 original p0–55 runes and 2,896 complete groups. The independent TextBlob-derived GP spelling register contains 29,060 distinct words. Select the seven original words of length >=13 (all black): groups 631,754,833,1353,2341,2752,2886 on p11,13,16,25,43,52,55.

For every same-length dictionary candidate, build one GF29 linear system with five unknown coefficients and two RHS columns. Row-reduce exactly; reject inconsistent systems, and reject a full-rank key if the current-pair matrix is singular. Two words can share any secret M only if their augmented systems are jointly consistent. Rank-deficient systems are retained; the union test is exact and rejects a singular matrix only if it is fully determined. Thus a missing graph edge is a rigorous incompatibility certificate even if a remaining edge is not enough to prove existence of an invertible completion.

| Direction / previous shell | Individually supported original anchor groups | Original compatible pairs /21 | Maximum possible shared support /7 |
|---|---:|---:|---:|
| Center-out, plaintext | 3 | 0 | 1 |
| Center-out, ciphertext | 2 | 0 | 1 |
| Outside-in, plaintext | 4 | 0 | 1 |
| Outside-in, ciphertext | 4 | 0 | 1 |

Every original model requires at least six of seven longest black words to be out of vocabulary. This excludes one stationary all-book affine map in the frozen intact-group GP register with <=3 arbitrary OOV among the seven anchors, even granting arbitrary independent first-shell ciphertext and plaintext. It does not exclude a local/private map, different segmentation, a nonlinear receiver or another plaintext register.

For each of four modes, independently chosen dictionary words are encrypted using a hidden common invertible M, with independently random unconstrained seed shell per group. All seven training groups form a compatible clique, exactly one full-rank compatible key is found, and that key equals the planted matrix. Fifteen further independent length11/12 groups per mode are all supported by the frozen recovered key. The controls use the same fixed matrix in different architectures/word draws; they are not claims of historical encryption or full recovery of unconstrained seeds.

## Reproduction

`node sims/lp2_word_shell_affine_feedback_sft.cjs`

Core JS executed in the connected V8 runtime. Node wrapper not separately run. Exact result: [output](lp2-word-shell-affine-feedback-output.json).

## P8 private receiver: exact native pair join

The source-selected p8 black receiver consists of all 49 complete words starting after its 12-rune red title, including the one-plus-five p8→p9 carry, totaling 248 runes. Fix its six words of length >=9 (groups 418,442,444,450,452,460; lengths 9,10,12,10,9,9). The vocabulary contains 3,397, 2,388, and 767 distinct GP forms at lengths 9,10,12.

For the two source-motivated center-out modes, build all per-word candidate GF29 systems. Every retained original candidate has rank4 or rank5. A rank4 system has the general two-column solution (a+t n,b+u n), with a common one-dimensional null vector n. Substitute this into each row of the second candidate; a nonzero dot product with n determines t,u exactly, and every other row must agree. A rank5 system is a single fixed matrix. This exhausts all pair intersections without expanding 841 completions of every rank4 candidate. Consistent deficient intersections are retained as graph edges even if an invertible completion is not established. Any key supporting k words requires a k-clique in this graph.

| Previous shell | Nonempty original domains | Compatible pairs /15 | Maximum clique | Minimum OOV among 6 |
|---|---:|---:|---:|---:|
| Plaintext |6|1|2|4|
| Ciphertext |6|0|1|5|

The only original compatible edge in plaintext feedback is 418↔460; it determines one invertible full matrix with exactly two supported anchors. No consistent rank-deficient joint systems occur. Neither mode can support the 49-word p8 receiver with at most two arbitrary OOV groups (floor 5% of 49), since at least four of six anchors would have to coexist. Two independently drawn matched six-word plants recover the same hidden map uniquely, all 15 edges compatible in each. No candidate original plaintext is accepted.

Two initial connector-runtime attempts timed out. The local compiled C++17 calculation completed on the identical normalized spelling list (29,157 raw entries, FNV1a 3351310445, 29,060 distinct GP forms), with the exact 49 source words transferred from the pinned repository input. The native source below differs from the executed local C++ only in portable population-count code and removal of an unused header. The Node wrapper reconstructs inputs directly from repository resources; it has not been separately executed in the connector or local environment, which cannot clone the repository. 

Reproduce with `node sims/lp2_p8_shell_affine_feedback_sft.cjs` (C++17 g++ available on PATH or specified as CXX). No CI workflow added.

**Decision:** retire the stationary shared all-book and source-selected p8-private affine pair-feedback receivers within the specified intact-group native register, including arbitrary per-word seed shell. The p8 result applies to the two center-out modes; it does not establish a private outside-in negative. No authentic key, unknown plaintext or destination recovered.
