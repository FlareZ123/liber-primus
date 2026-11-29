# Exact binary-affine rigidity of the original GP29 pair support

**Agent25, 28 November 2026.** A new all-secret necessary-condition result for a GP29-to-GP29 inverse, distinct from the fixed bit-block ASCII exclusion and the previously tested canonical q8 XOR-feedback cyclewalk (#2818). No source selects this affine architecture; the theorem eliminates its cross-lane binary mixing without assuming a donor text, word order, or a language score.

## Original observed support

Use the canonical physical p0–55 continuous tape (12,956 runes), form disjoint consecutive rune pairs at offsets 0 and 1, and ignore printed boundaries. In the 29×29 directed support, the absent pairs are exactly:

- Offset 0: (1,12), (5,5), (8,8), (16,16), (17,17), (20,20), (22,22), (23,23), (28,28). 832/841 observed; 20 full rows and columns.
- Offset 1: (13,13), (17,17), (24,24). 838/841 observed; 26 full rows and columns.

In each alignment the missing edges form a matching: at most one missing edge per row and per column. This property is invariant under arbitrary independent relabeling of the two input alphabets.

## Frozen candidate inverse and theorem

Grant each input and each output lane an unrelated secret injection of the 29 GP symbols into the 32 five-bit values. A single fixed invertible affine map over GF(2) on the concatenated ten bits operates on each pair, at either alignment. No invalid output code may be silently discarded, cycle-walked, or supplied by a side channel. The question is whether a genuinely cross-lane affine action could map the original pair stream to two valid GP29 output lanes.

**Theorem.** For either original alignment, every surjective five-bit affine projection of the ten input bits that depends nontrivially on both input lanes has output support at least 30. Thus a valid GP29 output lane must depend on exactly one input lane. Since the full ten-bit transform is invertible, the two outputs must use different input lanes: the transform is block diagonal or block antidiagonal. Its entire valid-on-original family reduces to two arbitrary one-rune bijections and an optional fixed pair swap.

### Proof

Let A,B⊂GF(2)^5 be the two secret input code sets, each of size29. Write one output as Lx+My+t, where L,M are linear maps with ranks r,s>0 and the combined map [L M] has rank5 (necessary because an invertible 10×10 matrix has independent output rows). The observed inputs are A×B minus the missing matching.

If r=5, more than16 full columns of the original exist. A nonzero M has fibers of size at most16; hence two full columns y1,y2 have different M values. Their images are two translates of the same 29-element set L(A). Translation by a nonzero vector is a fixed-point-free involution; an odd-size set cannot be invariant under it. Thus their union has at least30 elements. The case s=5 uses full rows symmetrically.

Suppose r,s≤4 and r+s≥5. Set U=im L and V=im M; U+V=GF(2)^5, so for each target z (with t removed) there are exactly D=2^(r+s−5) decompositions z=u+v, u∈U, v∈V. Their u and v components are each distinct across decompositions. Fibers in the full five-bit domain have sizes f=2^(5−r) and g=2^(5−s). Removing three codes can leave at most floor(3/f) empty L fibers and at most floor(3/(f−1)) singleton L fibers, and analogously for M. For two nonempty fibers of sizes a,b, their Cartesian product contains an observed edge unless a=b=1 and the unique edge is missing: a missing matching cannot cover any larger nonempty rectangle.

Consequently at most

floor(3/f)+floor(3/g)+min(floor(3/(f−1)),floor(3/(g−1)))

of the D decompositions can fail. Up to exchanging the two lanes, the complete relevant rank table is:

| r,s | D | Upper bound blocked | Lower bound output support |
| --- | ---: | ---: | ---: |
| 1,4 | 1 | 1 | 30 (complementary images case) |
| 2,3 | 1 | 0 | 32 |
| 2,4 | 2 | 1 | 32 |
| 3,3 | 2 | 1 | 32 |
| 3,4 | 4 | 2 | 32 |
| 4,4 | 8 | 5 | 32 |

For the exceptional (1,4) case, U,V are complementary. The rank-one fibers have ≥13 surviving inputs each, so both rank-one image elements occur in every nonempty rank-four fiber even after deleting the matching. At least15 of the16 rank-four fibers remain nonempty, giving at least30 distinct outputs. This completes the mixed projection proof. An arbitrary fixed output injection of size29 cannot contain such a support. If one map is zero, the other must have rank5; two outputs using the same input lane would contradict invertibility of the full transform.

## Reproduction and scope

[Executable SFT](../sims/lp2_pair_binary_affine_rigidity_sft.cjs), source blob `4d34a9c1898ad2119198632c2f3c719fe8b31e3b`, corpus blob `054f2a0f780b7d46901acbe3d9bf4f0ac1801165`. Exact original support and the rank table are checked. An additional deterministic sanity suite samples 128 independent secret alphabets/surjective mixed projections per rank type, each evaluated on both alignments: 2,816 checks, no violation of the proved bounds (observed minima30 or32). 512 pure-lane checks all have support29. The sampling is not the basis of the exhaustive theorem. Two restricted-domain mixed XOR plants on actual clear p57, at both pair offsets, recover 94/94 runes; their first output lanes use24 and27 codes, respectively. Their sparse pair support violates the original matching premise, as it must. This shows that mixed XOR can be legal on a restricted source and the proof is not a generic assertion of invalidity. The exact persisted source ran in connected V8 with require/assert adapters; no separate Node/CI execution claimed.

**Decision:** a direct fixed binary-affine pair decoder cannot implement any genuine cross-lane mixing on the original full tape. The only surviving maps are per-parity independent one-rune relabelings plus optional swap, already covered by the manuscript's much broader fixed-phase map constraints when evaluated against native prose. No new fitting of those old families. This theorem does not cover private/page-varying maps, a different pair transport order, nonlinear cycle-walking or other constrained encoders, variable widths, or arbitrary unobserved plaintext registers. No authentic key/plaintext and no claimed intended binary decoder.

## Literal-F-hold extension: exact 28×28 support and forced masks (Agent 37, 29 November)

The preceding ordinary-consumption theorem assumes all 29 symbols on each consumed lane. A historically motivated rival grants literal plaintext F holds at any observed GP0 position, with the remaining runes paired left/right/outside-in in each original complete word; odd unpaired fringe is arbitrary. This changes the output domain to 28 non-F symbols per lane and **does not imply that all mixed affine projections are impossible**. Instead there is a stronger membership theorem and exact conditional hold recovery. No authentic unknown plaintext or author-selected 5-bit chart is claimed.

For each original word, enumerate every observed-zero mask, intersect its possible pair-label supports and union across words. These labels must occur under every global mask, independently of the secret key. The mandatory supports are exactly the nonzero×nonzero 28×28 square minus the following matchings:

| Geometry | Mandatory labels | Missing edges | Full rows / columns |
|---|---:|---:|---:|
| left | 770 | 14 | 14/14 |
| right | 776 | 8 | 20/20 |
| outer | 782 | 2 | 26/26 |

All missing row/column degrees are at most one; all exact absent pairs are in the JSON. Allow unrelated secret injective 29→32 input and output lane codes. Let A,B be the 28-element code sets for nonzero ciphertext labels, with the input F-code outside each; let D,E be the 28-element non-F plaintext code sets. The stationary 10-bit affine inverse must map the mandatory support to D×E.

**Theorem.** Each of its two 5-bit output projections has a distinct dominant input lane. Membership in its permitted 28-code set is equivalent, for **every possible input in GF(2)^10**, to membership of the dominant input in A or B. Cross-lane rank is at most two. If a projection genuinely mixes both lanes, the complement of its dominant input set, and of its output set, is an affine 2-plane (four codes); on the 3-bit quotient by the plane's direction, that output depends only on the dominant input. Consequently no consumed cipher pair containing GP0 can be legal, regardless of the secret embeddings or affine coefficients.

**Proof.** Write a surjective output projection as Lx+My+t with ranks r,s. Surjectivity follows from invertibility of the whole 10-bit map. If one rank is zero, the other is five and the statement is immediate because all 28 symbols occur. If r=5, choose a full observed column y0. Its 28 output codes must equal D. For any y∈B, the translate L(A)+My+t contains at least 27 observed members of D because the holes form a matching. Two translates of the same set by a nonzero binary vector have even intersection size (the intersection is invariant under that vector). Thus the intersection is 28, i.e. the translates are equal for every y∈B. B has 28 points, more than any affine hyperplane's 16, so its differences span the entire five-bit domain. Therefore L(A) is invariant under im M, and 2^s divides 28, giving s≤2. D membership depends only on x, even for y outside B. If s>0, the four excluded codes are invariant under at least one nonzero vector, hence two parallel lines forming an affine 2-plane; its image/translate is also a plane. Symmetric for s=5.

If r,s≤4, assume r≤s; both positive. Let U=im L, V=im M, d=dim(U∩V)=r+s−5. Each target has 2^d possible (u,v) decompositions with distinct u and v. Fibers of L and M originally have sizes f=2^(5−r), g=2^(5−s); deleting four codes from each lane may empty fibers or make them singleton. Nonempty fiber pairs contain an observed input edge unless both are singletons (holes are a matching).

- (r,s)=(1,4) or (2,3): U,V are complementary. Every L fiber still contains at least four points, so output support is exactly U+M(B)+t. Size≤28 forces respectively 14/16 or 7/8 occupied M fibers; the 28 B points exactly fill these fibers. The excluded B codes are respectively two parallel lines or one affine 2-plane; membership depends only on y for every x. Output missing set is a four-point affine plane.
- (2,4): every L fiber has at least four points. Again support is U+M(B)+t. There are eight cosets of U, and each coset intersects V in two points. At least 14 distinct M(B) points imply at least seven cosets; size≤28 forces exactly seven, so one V∩(coset of U) pair is absent. B misses their two full size-two fibers, forming a plane. Output misses one coset of U. Membership depends only on y for every x.
- (3,3): 2 decompositions per target. In each lane, at most one empty fiber OR one singleton fiber (not both). If both lanes have one empty fiber, exactly one target can have the two decompositions blocked by different empty fibers: u0+v0+h, where h is the nonzero common-image vector. If either lane lacks an empty fiber, no target can have both decompositions blocked; a singleton-singleton missing edge requires neither lane have an empty fiber. Hence support≥31, impossible.
- (3,4): 4 decompositions. The rank-three lane has at most one empty or singleton fiber in total; rank-four has at most two empty fibers. At most 3 decompositions can fail (empty in either lane or one singleton-singleton edge), so all 32 targets occur, impossible.
- (4,4): 8 decompositions. Each lane satisfies 2e+s1≤4 for empty/singleton counts. At most eA+eB+min(s1A,s1B)≤4 decompositions can fail, so all 32 targets occur, impossible.

These are all positive-rank surjective cases. In the allowed mixed cases the dominant input is rank≥3 and the other rank≤2. Both output projections cannot have the same dominant input: the other five-bit input would map with combined rank≤4, contradicting invertibility. For the quotient assertion, the forbidden plane is the full preimage of the forbidden output plane under the dominant-lane projection to the output quotient; the other lane's image lies in the output plane's direction. In the rank-five case this follows from invariance; in the lower-rank cases U is contained in that direction, with dim U≤2. Thus the mixed action can change within-class bits but cannot couple the dominant-lane 7-valued nonzero quotient to the other lane. QED.

**Exact original consequence:** every paired observed GP0 is forbidden. Enumerate local masks retaining a zero only as an arbitrary odd fringe. Across all possible keys in this stationary affine family, the conditional F-hold minimum and exact forced positions are:

| Geometry | Forced F positions / minimum holds | Ambiguous | Number of allowed masks |
|---|---:|---:|---:|
| left | 423 | 35 | 34359738368 |
| right | 398 | 60 | 1152921504606846976 |
| outer | 396 | 62 | 4611686018427387904 |

The maximum is all 458 zeros held. These masks are **exactly feasible for the algebraic membership constraints**: take both nonzero code sets {4,…,31}, reserve code0 for F, and use the invertible genuinely mixed map (x,y)→(x XOR (y AND 3),y). It has the required membership equivalence, and all allowed masks can be replayed with arbitrary odd fringe. This plant is exhaustively checked at all 1,024 bit inputs. Separately, all 35,960 four-code complements are enumerated: 1,240 are affine planes, precisely the complements with any nonzero translation stabilizer. The theorem grants arbitrary hidden code embeddings and stationary affine coefficients; it does not apply to independently state-varying affine maps on sparse support, arbitrary nonlinear 841-label maps, or a non-F-hold sender. The broader [all-mask pair-majorization and lexical obstruction](lp2-arbitrary-pair-fhold-majorization.md) independently disfavors stationary pair maps on pinned native prose. These conditional positions are not authenticated plaintext.

[Reproducer](../sims/lp2_pair_binary_affine_fhold_rigidity_sft.cjs) · [Exact positions, supports and controls](lp2-pair-binary-affine-fhold-rigidity.json). Core executed on pinned inputs in connected V8; standalone Node wrapper not separately executed.
