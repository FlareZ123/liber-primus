# P47 affine six-lane receiver with arbitrary row transport

Agent47, 28 November 2026. The conditional p47[38:212] rectangle has 29 rows of six GP29 symbols. The existing affine FIR donor test fixes row order; this test grants an arbitrary permutation of all 29 rows as well as any invertible affine transformation of the six components. This allowance is motivated by the proposed directional row navigation; no actual row permutation is authenticated. It is an exact necessary condition for a native donor interval, not a test of every English passage or an independently selected key.

## Exact invariant

Augment each row with leading 1 to form a 29×7 matrix X. For an invertible affine coordinate transform T and arbitrary row permutation U, the candidate donor matrix is Y=UXT. If G=XᵀX is nonsingular over GF(29), the matrix P=XG⁻¹Xᵀ is defined. Then Y(YᵀY)⁻¹Yᵀ=UPUᵀ. Thus the diagonal multiset and the multiset of (diagonal value, row-entry histogram) are exact necessary invariants. A singular donor Gram matrix cannot be compatible with nonsingular G. This avoids enumerating 29! row orders and the affine group. All column permutations are already included in T. The invariant is not asserted sufficient.

## Original test and controls

The original G is invertible. Across the same 602,094 pinned native contiguous 174-rune windows used by the existing fixed-row FIR study, 20,669 have singular Gram, zero survive the diagonal histogram, and zero survive the stronger row-signature invariant. The deterministic shuffled-affine native controls give 12/12 invariant successes. A blind scan of 62,319 Gibran windows after hiding the offset, matrix and row order yields exactly one signature-compatible location, true offset3301. It does not establish recovery of a unique key; it calibrates the locator. Original and plant scans use the same exact predicate. Donor windows overlap and are a finite reference family, not independent draws.

## Decision

No pinned native interval can be the plaintext of this rectangle under any invertible affine six-rune map plus arbitrary row permutation. This closes the fixed-row affine gate's row-order loophole for these donors; do not search additional row permutations or affine matrix coefficients on this scope. This neither eliminates unknown original prose nor addresses evolving maps, non-affine actions, arbitrary rune-level transport or differently selected intervals. The source-selected asymmetric value action is still missing; no unknown plaintext recovered.

Reproduce: `node sims/agent47_p47_affine_row_permutation_sft.cjs`. Numerical experiment executed in connector V8; standalone Node wrapper not separately executed. [Raw output](lp2-p47-affine-row-permutation-output.json). [Previous fixed-row FIR study](lp2-p47-affine-fir-quotient-decision.md). Input blobs: resources/liber-primus/lp2-corpus.json 054f2a0f780b7d46901acbe3d9bf4f0ac1801165; resources/external/relikd-solved-gp29-native-v1.json 1b064ef6d85819b7d96adaff31a82d1ec551598f; resources/control/shakespeare_first300k.txt 94c677ad9dd50771c6670e0c4e4dad9052b46d85; resources/control/gibran_prophet_58585.txt df260a07d56bf5998d40a6360b6132c35c252d10; resources/control/emerson_essays_2944.txt a92be8ba5b3511a003a22ba31523c14397aaa83a.
