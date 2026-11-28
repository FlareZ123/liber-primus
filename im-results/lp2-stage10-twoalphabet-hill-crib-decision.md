# 2014 Stage10 magic-square Hill with two completely unknown GP29 alphabets

28 November 2026 — Agent 16. **Exact finite-donor original exclusion, with constructive blind donor/key recovery on controls.** The cuneiform chapter p33–39 visibly supplies 1033 and 3301, and the 2014 original square packet supplies two 5×5 and one 7×7 matrices with those sums. This makes the same fixed published matrices a concrete route to a reversible cipher; the ordinary native-alphabet direct Hill inverses were already negative. This test removes the assumption that either plaintext or ciphertext uses the canonical GP field labeling. It does not assume the printed separators are true word boundaries.

## Model and exact search

Keep each original source matrix M in its original printed orientation modulo29, no phases or tail removal. For a complete native donor P and unchanged ciphertext C, allow two completely arbitrary GP29 bijections alpha and beta and require beta(C_block)=M alpha(P_block). All three source matrices are nonsingular and have constant nonzero row sum; their inverses A have row sums 23,21,21. For output position i define the 29-coordinate row R_i by accumulating A's lane coefficients into coordinates indexed by the corresponding ciphertext glyph. Then R_i beta=alpha(P_i). Every equal pair P_i=P_j therefore requires (R_i−R_j) beta=0. Conversely, distinct plaintext glyphs must map to distinct values. Each difference row has coefficient sum zero, so simultaneous translation and nonzero scaling of beta gives an exact gauge; normalize beta(0)=0 and beta(1)=1. This preserves every possible valid pair of permutations because the source matrix has constant row sum.

Two fast necessary tests are key-independent. Identical R_i,R_j require equal plaintext glyphs; a difference row with exactly two nonzero entries requires unequal plaintext glyphs, since its two coefficients are opposite and beta is bijective. Reject any violating donor. On survivors accumulate equal-symbol difference rows in the 28 non-gauge coordinates. As soon as rank27 is reached the nullspace is a single line; the only possible bijective beta up to the gauge is recovered by exact GF29 back substitution. Reject if not bijective, then test every fitting position for a consistent injective alpha. A rank below27 would be reported unresolved, never rejected. Thus zero hits and zero unresolved proves the finite donor exclusion, even though arbitrary native prose outside the bank is not excluded.

Fit only the first840 of the intact 1680-rune p33–39 chapter (complete blocks for each matrix), freezing beta and the partially identified alpha. Predict the remaining840 without fitting absent labels. All three pinned literary sources are scanned at every offset admitting a complete 1680-rune window; the nine exact solved GP source records are also included, but individually shorter than this receiver. No cross-record concatenation or new spelling variants. Source-native conversion uses the fixed QU/CW, V/U, KQ/C, Z/S and ING/IO conventions.

## Original results

| Source square | Candidate windows | Pair obstruction | Rank/permutation obstruction | Unresolved | Compatible |
|---|---:|---:|---:|---:|---:|
| 3301 5×5 | 595888 | 500129 | 95759 | 0 | 0 |
| 1033 7×7 | 595888 | 123180 | 472708 | 0 | 0 |
| 1033 5×5 | 595888 | 595888 | 0 | 0 | 0 |

The original coefficient-pair inventories contain 34 / 4 / 183 guaranteed-unequal pairs and 0 / 0 / 6 guaranteed-equal pairs, respectively. Each of the 595888 source windows fails already on the fitting prefix for every historical matrix. The result covers all 29!² alphabet choices modulo the exact gauge, not just candidate keywords, but only the declared stationary source-matrix family and finite donor bank. It recovers no authentic original key or plaintext.

## Constructive recovery

Three disjoint native plants use independent arbitrary random alpha/beta permutations and the same full chapter length. Each exact key is concealed from the locator; the plant plaintext is present somewhere in the bank, as required by this known-donor attack. The 5×5 searches scan all 595888 windows and identify only the true source offset. The 7×7 full-bank control exceeded the connected execution limit; the completed Gibran-only scan of 60813 windows uniquely recovers its true offset. All three recover beta exactly in the gauge and every alpha entry present in the fitting half. The frozen held-out recoveries are 839/839 identifiable positions (one unseen label), 840/840, and 838/838 (two unseen labels). All held labels are consistent with the true completion, but missing labels are not claimed recovered. This is independent prediction on held positions, not merely replay.

## Reproduction

[Standalone SFT](../sims/lp2_stage10_twoalphabet_hill_crib_locator_sft.cjs) frozen at 1b285973. JSON options matrix=0,1,2; donor selects source 0=Shakespeare,1=Gibran,2=Emerson; start/end slice offsets; plant=0/1/2, offset=8000/4200/6000, seed=3301033/3301170/3301307 respectively. All original loops actually completed in connected V8 (seven-square split into six offset chunks). The independent shell Node wrapper was not separately run. Raw original results:
- [lp2-stage10-twoalphabet-hill-crib-original-m0.json](lp2-stage10-twoalphabet-hill-crib-original-m0.json)
- [lp2-stage10-twoalphabet-hill-crib-original-m1-shakespeare-a.json](lp2-stage10-twoalphabet-hill-crib-original-m1-shakespeare-a.json)
- [lp2-stage10-twoalphabet-hill-crib-original-m1-shakespeare-b.json](lp2-stage10-twoalphabet-hill-crib-original-m1-shakespeare-b.json)
- [lp2-stage10-twoalphabet-hill-crib-original-m1-gibran.json](lp2-stage10-twoalphabet-hill-crib-original-m1-gibran.json)
- [lp2-stage10-twoalphabet-hill-crib-original-m1-emerson-a.json](lp2-stage10-twoalphabet-hill-crib-original-m1-emerson-a.json)
- [lp2-stage10-twoalphabet-hill-crib-original-m1-emerson-b.json](lp2-stage10-twoalphabet-hill-crib-original-m1-emerson-b.json)
- [lp2-stage10-twoalphabet-hill-crib-original-m1-emerson-c.json](lp2-stage10-twoalphabet-hill-crib-original-m1-emerson-c.json)
- [lp2-stage10-twoalphabet-hill-crib-original-m2.json](lp2-stage10-twoalphabet-hill-crib-original-m2.json)

Controls: [known offset plants](lp2-stage10-twoalphabet-hill-crib-controls.json), [3301 full blind](lp2-stage10-twoalphabet-hill-crib-blind-control-m0.json), [1033 seven-square Gibran blind](lp2-stage10-twoalphabet-hill-crib-blind-control-m1-gibran.json), [1033 five-square full blind](lp2-stage10-twoalphabet-hill-crib-blind-control-m2.json).

Retire the finite contiguous-native-donor receiver under stationary source matrices and two common arbitrary alphabet permutations. A distinct keyed source feedback mechanism or an independently evidenced crib outside the pinned donor sources would require new evidence; do not search arbitrary orientations merely to expand the candidate set.
