# P47 exact affine block-feedback inverse and low-rank hidden-state gate

**Decision (28 November 2026, Agent16).** No pinned native donor is compatible with any six-rune affine block inverse using the current and at most two preceding ciphertext blocks in physical p47[38,212). The search recovers the exact unknown coefficients and unique donor for three native plants. Adding arbitrary low-rank row-state cannot bridge the original/donor mismatch unless it occupies all six dimensions for lags 0/1, or at least five dimensions for lag 2. This is a finite contiguous-native-donor decision, not evidence of plaintext recovery or a universal exclusion of block feedback.

## Source and hypothesis

The [Q/ROAD rectangle](lp2-p47-qroad-29x6-state-rectangle.md) fixes 29 six-rune rows, from physical p47 offset38 through211. The endpoint selector is post-discovery; the six-rune width is tied to the Q-edge packet. The previous fixed endpoint-interpolation, shell-equivariant and stationary pair-map gates are distinct from a full arbitrary matrix that mixes all six lanes, including feedback across rows. No authentic source yet selects such a matrix as a body cipher.

Let C_r,P_r be ordered six-rune row vectors over GF(29). For each L=0,1,2, test the entire inverse family

P_r = b + C_r A_0 + C_(r-1) A_1 + ... + C_(r-L) A_L + U_r,

for r>=L, granting arbitrary fixed 6x6 matrices A_i, fixed six-vector b, and a completely arbitrary row disturbance U whose matrix rank is bounded by k. The first L rows are not scored and serve as free ciphertext initialization. This is a causal invertible block cipher when A_0 is invertible and U_r is supplied independently; the exclusion even grants singular A_0. U is not a proposed hidden-key schedule. It measures how much extra independent state would be required by a candidate donor.

## Exact quotient computation and recoverable key

Construct X with rows [1,C_r,C_(r-1),...,C_(r-L)]. Row-reduce X^T; its pivot columns select independent observation rows B. For each nonpivot observation j, solve X_j=sum_i w_ji X_(B_i). Thus every affine prediction obeys those same relations. For a candidate native P, form D_j=P_j-sum_i w_ji P_(B_i).

The exact minimum of rank(P-X beta) over *all* coefficient matrices beta equals rank(D): left multiplication by the relation operator yields D and cannot increase rank; choosing beta to interpolate P on the independent pivot rows makes the residual zero there and exactly D elsewhere. Consequently rank(D)<=k is necessary for every invertible member with rank-k disturbance. For rank zero and full column rank X, solve beta uniquely from B and replay the forward block recurrence with A_0 inverse. A full-rank residual means no nonzero linear combination of the six plaintext lanes is explained by this fixed affine feature space.

No dictionary segmentation is imposed. Scan every contiguous 174-rune native window with the same pinned rendering as the [nested-shell experiment](lp2-p47-nested-shell-lifting-gate.md): Shakespeare, Gibran, Emerson, and all nine solved source records, never crossing record boundaries. Rune offsets are zero-based. The same 602,094 windows are tested in each lag.

## Results

| Prior ciphertext blocks L | Scored rows | Feature rank | Quotient rows | Rank 0–4 | Rank 5 | Rank 6 | Exact donor/key |
|---:|---:|---:|---:|---:|---:|---:|---|
| 0 | 29 | 7 | 22 | 0 | 0 | 602,094 | none |
| 1 | 28 | 13 | 15 | 0 | 0 | 602,094 | none |
| 2 | 27 | 19 | 8 | 0 | 20 | 602,074 | none |

The rank-five lag2 cases occur in Shakespeare (8), Gibran (2), Emerson (10). They do not provide a recovered linear cipher, because five independent unconstrained disturbance directions would still be required and neither their values nor an authored generator is supplied. The rank-five rate is comparable to the lag2 control scan (24 rank-five windows) and the quotient dimension is only eight. Do not choose one of those 20 passages as a crib by its rank alone.

The rank-zero planted scans on Shakespeare, Gibran, and Emerson respectively (offset3301 each) uniquely recover the exact donor and all 42, 78, or 114 coefficients, including an invertible A_0. Forward replay succeeds for the entire 29-row ciphertext, with 174/168/162 recovered scored plaintext runes respectively. Eighteen deterministic positive controls with planted nuisance ranks 0..5 return the exact planted rank in every case. A planted offset and low-rank control are calibration, not evidence for the historical family.

## Decision and limits

Retire stationary affine Hill6 and the direct one-/two-prior affine block-FIR model on these native windows, including low-rank row disturbance through the measured limits. Do not expand the feedback depth merely to create fits: three prior blocks on 26 scored rows already allow up to25 affine feature columns. An independently selected nonlinear map, a source-constrained coefficient generator, different representation/order, F-hold model, or genuinely new native text remains open. The scan does not impose or reject arbitrary row reorderings, per-row independently varying full matrices, latent plaintext feedback, or non-native registers.

Reproduce with `node sims/lp2_p47_affine_fir_quotient_donor_sft.cjs 0` (and 1,2). The exact frozen experiment function was executed in connected V8 against fetched original repository inputs; the standalone Node entry point was not separately executed because local Git DNS is unavailable. Input and code blob IDs, all donor counts and recovered planted coefficients are in [lag0](lp2-p47-affine-fir-quotient-lag0.json), [lag1](lp2-p47-affine-fir-quotient-lag1.json), [lag2](lp2-p47-affine-fir-quotient-lag2.json). Code freeze 87a56ad9; raw result commits 26f06d9a, f7d1a26d, 0f25974e.
