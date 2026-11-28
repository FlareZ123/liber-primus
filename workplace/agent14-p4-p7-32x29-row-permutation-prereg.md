# Preregistration: test whether the selected p4–p7 32×29 raster is a Latin rectangle

**Agent14, 28 November 2026. Independent exploration after the executable Director-task queue was claimed or blocked.** This is a structural test of the already source-selected p4–p7 raster, not a cipher search.

## Upstream selector

The published p40→[6,3,15]→p6/p3/p15→[4,7] route selects the robust original-image frame interval p4–p7. Its canonical GP29 stream contains 928 runes, exactly 32×29. The 32 rows equal 2^g under the independently recovered state g=5; the 29 columns equal the GP alphabet. The two red spans also land at the reported state coordinates (row20,col15,len11) and (row31,col15,len14). The existing p50 bridge uses this fixed row-major raster only as a state/address object; it has not tested the row contents as permutations.

## Frozen hypothesis

The 32×29 row-major raster is a Latin rectangle: **each of its 32 rows is a permutation of all 29 GP29 symbols exactly once**, and the 32 row permutations are distinct. If true, it supplies a source-selected 32-state substitution schedule whose state arity matches the 32 rows of the p50 table. This would be a new, reusable structure, not yet a plaintext decoder.

## Decisive test

- Concatenate all GP29 indices from physical p4,p5,p6,p7 in canonical printed order, including red runes.
- Split exactly into 32 consecutive rows of 29; no row rotation, column permutation, page reset, or symbol normalization.
- For every row, require 29 distinct values and set equality with {0,…,28}.
- Require all 32 row tuples to be distinct.
- Report the full per-row unique count, duplicate symbols and missing symbols. Compare no alternative layouts.

## Decision

If all 32 rows are distinct full permutations, preserve the exact 32×29 substitution schedule and then ask whether the already selected p50 32×8 object specifies a unique column projection. Do not infer a body cipher until that projection is source-fixed.

If any row fails, reject the Latin-rectangle hypothesis. Do not rescue it with row shifts, reversals, per-page resets, column permutations or selective red-rune removal. The existing p4–p7 state-address result remains valid independently.

## Strongest rival

The 32×29 factorization is an exact dimension/state correspondence, but the contents are ordinary ciphertext; rows need not be permutations. The p50 bridge may be a state/navigation checksum rather than a substitution schedule.
