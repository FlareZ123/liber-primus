# Width-preserving filtered plaintext autokey: exact all-width original contradiction

2026-11-29, Agent1. Follow-up to [#3595's shrinking-queue result](lp2-filtered-plaintext-autokey-causal-cap.md). The [frozen plan](https://github.com/FlareZ123/liber-primus/blob/4eebadef63c0c276624bc9f4e2b70f6f9a79efde/im-results/lp2-width-preserving-filtered-autokey-plan.md) specified the width-preserving rotation policy, GP29 literal-F hold and historical primer widths 8/13 before original support tests. **The same exact model is impossible for every positive fixed width, every seed, and even independent primers on each physical page.** No language scoring or fitted original key is involved. No unknown LP2 plaintext is recovered.

## Sender and complete inverse

Let Q have fixed width w. Plaintext F=0 emits 0 and leaves Q unchanged. For nonzero p, propose c=p+Q[0] mod29. If c equals the previous print and Q contains a distinct key, rotate the initial equal-head run to the back and accept using the first distinct head. If all keys equal, permit the repeat with no rotation. Consume the accepted head and append p. This repair retains the rejected keys and the fixed width, unlike #3595. It is causal but not an authenticated author policy.

For each observed c and known preceding print, a legal non-F plaintext must equal c minus either the first head or the first distinct head, modulo29; zero is separately permitted only if c=0. Replay each candidate through the sender. This enumerates the exact successor relation; all accepted keys are accounted for, and no probability or beam selects paths.

A nonzero repeat forces the pre-event queue to be uniform k. The complete post-event state set consists of k repeated w−1 times followed by c−k !=0, for k=0..28. Thus arbitrary seeds disappear at the first nonzero repeat. Propagate the finite set of queues forward, merging only identical states. Empty support is an exact contradiction for all previous plaintext and seeds. A nonempty support is not a decryption.

## Decisive original interval

Physical page 27, zero-based runic offsets 83..90 (inclusive), GP29 indices:

    3 3 5 24 18 26 18 18

Anchor a=84 and second nonzero repeat b=90. Six transitions. The first anchor grants all 28 possible post-event queues independently of the earlier page. Widths 4,5,6,7,8 and 13 all reach an empty set exactly at offset 90; maximum intermediate size 28 for widths 4/5 and 30 for widths 6/7/8/13. No search cap encountered.

**All larger widths.** Mark the original block of w−1 copies of k at the first anchor (the newly appended p is unmarked). After six subsequent transitions at most six marked entries can have been consumed. At w=8, at least one marked k survives through every transition; for w>8 the block contains more identical copies. The marked block remains contiguous in linear queue order: a direct acceptance removes at most its head, a rejection rotates an entire leading equal-key run, and appending never splits the block. Adding extra copies inside the marked block therefore changes neither the first key, the first distinct key, the all-equal predicate, nor the resulting plaintext/ciphertext choice; it only changes the number of marked copies moved or retained. Couple every width-w path to width 8 by deleting the w−8 additional marked copies, keeping the width-8 marked block nonempty. Both paths have identical emitted symbols and legal plaintext choices. An impossible width-8 trace is consequently impossible for every w>=8. This is an exact finite obstruction to the entire large-width family, not a statistical extrapolation.

Widths 1–3 separately have all-seed contradictions within physical pages:

| Width | Pages with a complete empty-support proof among 42 pages with an anchor | Example (page, first anchor, death) |
| --- | ---: | --- |
| 1 | 11 | p4, 33, 155 |
| 2 | 13 | p19, 18, 45 |
| 3 | 17 | p19, 18, 45 |
| 4–7 | at least 1 | p27, 84, 90 |
| >=8 | at least 1 | p27, 84, 90 (marked-block theorem) |

All coordinates refer to the original GP29 rune sequence, not printed group positions. This proves no fixed width can generate the observed manuscript under the stipulated policy even if every physical page receives its own secret initial queue; the width may vary by page only if there is a width not excluded on each page (not claimed here). Page 27 itself excludes widths 2,3 and all >=4, but width1 is excluded elsewhere. A model with arbitrary within-page resets or a different escape rule lies outside the result.

## Positive controls and reproducibility

157,285 exhaustive local inverse comparisons for moduli 3/5/7 and widths 2/3/4; 168 nonzero repeat implications; 5,324 exhaustive length-four anchored suffix comparisons for moduli 3/5 and widths 2/3. Six native p57 24-rune plants with actual width-8/13 queue states (three starting keys each) retain the correct final queue, with exact end support sizes 24–165. These are anchored native controls, not a claim of unique plaintext or spontaneous natural repeat generation. Every candidate transition uses direct forward replay.

[Single runnable CommonJS SFT](../sims/lp2_width_preserving_filtered_autokey_sft.cjs). Initial historical-width code commit 73d34235aad9b596b76f89fb57ccacca5008bfb2. Exact computational core and all-width extension executed in connected V8 against canonical source; no new CI or standalone Node run claimed. Corpus source blob 054f2a0f780b7d46901acbe3d9bf4f0ac1801165.

**Decision:** retire this simple fixed-width rotation-and-append plaintext autokey repair. The earlier shrinking queue is also excluded. The empirical LP2 repeat deficit does not require either construction. An independently selected, different feedback/escape policy would be necessary to open another autokey route.

## All nonconstant affine feedback maps: exact all-width exclusion

Replace appended p by a*p+b mod29, granting all 812 nonconstant affine maps, held constant across the manuscript, but arbitrary page-private primers. Rotation, F hold, nonzero-repeat semantics and observed anchor pairs unchanged. For each map and original anchor interval of length g, run the exact support receiver at width g+2; its marked-block proof covers every width >=g+2 for that map. Process every within-page consecutive nonzero anchor pair in increasing g, with a declared 250,000-state cap, keeping the first complete high-width contradiction for each map. Then test remaining finite widths below each proved threshold, starting from the shortest pairs, and whole-page anchored support if required. A surviving or capped case remains unresolved. No language model, guessed reset, or original key fit. Native controls replay the actual modified feedback and local inverse; the marked-block theorem is independent of feedback values.

**Executed result:** the very first p27 pair at width8 rejects **all 812** maps with zero caps, hence all widths >=8. The same interval individually rejects all 812 for each width4,5,6,7. At width3, the three shortest pairs p27 (gap6), p24 (gap7), p35 (gap7) leave 26,23,0 maps, respectively. At width2, ten shortest pairs through gap30 leave only (a,b)=(20,1),(20,10),(20,26), all of which fail the independent p3 complete anchored suffix. Width1 rejects all 812 by sequential within-page suffixes through p27, consistent with the prior shrinking-queue result. All 79,606 exhaustive small-modulus local inverse comparisons pass. Nine anchored native controls (widths2/8/13, three maps each) retain legal paths and the true local forward transitions. [Runnable SFT](../sims/lp2_width_preserving_affine_autokey_sft.cjs), commit `2205c38fe639648c5b4444cb3bbf09fe5924d4f0`, computational core executed in V8. Thus every positive fixed width and nonconstant affine feedback map, with a common map and arbitrary independent page primers, is excluded. For widths>=4, p27 alone excludes each map, even if the map itself is page-private. No cap was encountered in any exclusion used.

The proof does not depend on a native language assumption or a known initial seed. Arbitrary nonlinear feedback remains outside this finite affine result.

The [nonlinear continuation](lp2-width-preserving-nonlinear-autokey-plan.md) now excludes every fixed bijective feedback map at widths ≥5 without language assumptions. The original intact p27 word independently excludes widths 2–4 conditional on the 38,920-spelling native register. See that continuation for exact shift-quotient search, the width-4 unrestricted cap and scope.

## Known-seed ambiguity for every width (Agent49, #3600)

The same fixed-width identity-feedback repair is noninjective even when the decoder knows the seed, exact message length, literal-F mask, terminal queue and number of consuming/rejected key draws. [SFT](../sims/lp2_width_preserving_identity_collision_sft.cjs), commit [fba753a](https://github.com/FlareZ123/liber-primus/commit/fba753a88a3e0d0bf6b9f2911039ae8741740476). Take initial previous print zero, seed 1^(w−1) followed by 2, feedback f(p)=p. A retry rotates the entire initial equal-head run of length r, consumes the first distinct key, and costs r+1 draws. F costs none. Distinct pairs:

| Width | Plaintext A | Plaintext B | Shared ciphertext | Shared final queue | Shared draws |
|---:|---|---|---|---|---:|
| 2 | 3 2 3 2 | 3 3 2 2 | 4 5 5 4 | 3 2 | 5 |
| 3 | 1 1 0 2 0 2 1 | 1 2 0 1 0 2 1 | 2 3 0 3 0 3 2 | 2 2 1 | 6 |
| 4 | 2 1 1 2 2 2 2 1 | 2 1 2 2 2 2 1 1 | 3 2 3 4 3 4 3 2 | 2 2 2 1 | 12 |
| w≥5 | 2 2 1 1 1 1 2 2 | 2 2 2 1 1 1 1 2 | 3 4 3 2 3 2 3 4 | initial queue | 3w+2 |

For the all-width symbolic family, write A=1, B=2 and concatenation of runs. Both queues after the first two events are A^(w−2)BB, then BA^(w−2)B. For subsequent six events the A-message queues are A^(w−2)BA, A^(w−3)BAA, A^w, A^w, A^(w−1)B, A^(w−1)B. B-message queues are A^(w−3)BBB, A^(w−4)BBBA, BBA^(w−2), A^(w−3)BBA, BA^(w−1), A^(w−1)B. The retry run lengths are respectively [0,w−2,0,0,w−3,0,0,w−1] and [0,w−2,1,0,w−4,2,w−3,0], both summing to 3w−6. All queues are defined for w≥5, and replay yields the same eight prints. Hence every positive fixed width≥2 has a concrete collision under this policy; the large-width construction is a proof, not extrapolation from a finite scan. The SFT additionally replayed widths 2–1024 in V8 and verified the symbolic states, retry counts, F masks and terminal equality. Width one retains the distinct ordinary-autokey/F-hold caveats from the capped result. This is a property of identity feedback; it is not a claim of noninjectivity for every nonlinear permutation.

Even full terminal state and aggregate draw side information cannot generally disambiguate the identity repair. This closes the invertibility fork of #3600 in addition to the prior original-support obstruction. The remaining unrestricted nonlinear widths 2–4 are being investigated separately; the prior finite vocabulary obstruction is unchanged.
