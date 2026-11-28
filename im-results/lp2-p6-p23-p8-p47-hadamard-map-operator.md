# p6/p23 → p8 → p47: a source-derived GF(29) map operator

**Status:** strong, reproducible cross-page mechanism candidate. This is not yet a full LP2 plaintext recovery or a validated route to the final Cicada destination. Keep it in im-results, not results, until an independent agent reproduces the derivation and a source-constrained continuation is found.

## Result

A 2×2 linear operator over GF(29), independently constrained by the p6/p23 successor streams and the p6 state, transforms the central two-rune (K=2) core of a conditionally bounded p47 29×6 window. The Q/ROAD edge fixes its start at offset 38; the endpoint at 212 and the 29×6 shape depend on the conditional local group47 self-index hypothesis. On p47 row 6 (zero-origin), it produces the signed-source word addresses [28,18], which read **THE MAP** under the zero-origin word register already used in the p47 MAP work.

The same transformed 29-row graph has exactly five zero-indegree nodes: [2,3,4,15,19] = **PATH, LIES, EMPTY, WORDS, THEIR**. The selected row is the only row in the p47 rectangle that returns [28,18]. A full-book window control and a symmetric-matrix search isolate that p47 window under the conditional group47 endpoint.

The important point is not merely that a matrix can be made to fit p47. Its entries are fixed before p47 is opened:

- p6 and p23 black successors share the ordered adjacent H-pair [22,25];
- p6's red title widths give q=4;
- the p47 page's mirror symmetry makes a symmetric 2×2 lift a natural hypothesis; however, the paired five-dot/vine artwork is an exact repeated frame on p40–p55 and cannot uniquely select p47 (see im-results/lp2-p47-fivedot-frame-census.md);
- symmetry plus det(M)=q fixes the final matrix entry uniquely.

The p8 layout-twin packet supplies additional arithmetic consistency checks.

## Derivation

### 1. Source-selected state

The original transcription and ink annotations give:

- p6 red span: offsets [71,82), word lengths [4,1,4,2];
- applying the existing outside-in H transform to those lengths gives [2,26,5,6], interpreted in the existing p6 state as [K,-e,g,a];
- hence K=2, e=3, g=5, and the repeated first/third red-word width gives q=4.

The first complete black successor after each red span is:

| Page | Raw GP(29) successor | Outside-in H stream |
|---|---|---|
| p6 | [6,9,28,25,6,21,23] | [12,17,22,25,5,1,0] |
| p23 | [28,6,15,25,13,7,19,28] | [0,16,8,12,9,22,25,27] |

Their only shared ordered adjacent H-pair is [22,25]. This pair is not globally rare by itself: the prior p6/p23 report found it in 18 complete words. Its selection here is specifically the common successor pair of these two red-title-linked pages.

### 2. Fixing the matrix without fitting p47

Take the shared ordered pair as the first row of a 2×2 operator. The p47 illustration/layout is mirror-symmetric, so use a symmetric lift:

\[
M=\begin{pmatrix}22&25\\25&c\end{pmatrix}.
\]

The p6 state supplies det(M)=q=4. Therefore

\[
22c-25^2\equiv4\pmod{29},
\qquad
22c\equiv20\pmod{29},
\qquad
c\equiv22\pmod{29}.
\]

Thus the unique matrix under these constraints is

\[
\boxed{M=\begin{pmatrix}22&25\\25&22\end{pmatrix}\pmod{29}}.
\]

Its determinant is 4 and its inverse is

\[
M^{-1}=\begin{pmatrix}20&1\\1&20\end{pmatrix}.
\]

The inverse entries [20,1] match the existing p8 packet's [qg,u] values under the p8/DH23 state interpretation (qg=20, u=1).

Equivalently, the 2-point outside-in H transform H₂(x,y)=(x-y,x+y) diagonalizes M. Its eigenvalues are [26,18]=[-e,p-g] under the existing p6/p8 state interpretation. This is an independent arithmetic check, not an extra fitted parameter.

### 3. p8 layout-twin check

At offsets 206–211, the p8 group-43 packet is [18,2,15,20,3,1]; the conditional p47 group-47 terminal row occupies the same 1|5 layout position. The p8 packet's central K=2 core is [15,20], and

\[
M\begin{pmatrix}15\\20\end{pmatrix}
=
\begin{pmatrix}18\\3\end{pmatrix},
\]

which reproduces the p8 packet's own values at positions 0 and 4. This is a useful internal state consistency check. The mapping of the p8 packet to DH23 fields is inherited from the existing p8 report and is therefore post-discovery, not independent authentication.

### 4. Applying M to the p47 MAP rectangle

The p47 Q/ROAD edge fixes offset 38. Under the separate, conditional local group47 self-index hypothesis, the endpoint is offset 212, giving p47[38,212): 174 runes, reshaped row-major into 29 rows × 6 columns. This is an inferred contiguous window, not a printed table. The existing SHED/K-layer hypothesis selects the central two symbols of each row. For each row core (x,y):

1. transform (x,y) by M;
2. take the sum and product of the transformed pair modulo 29;
3. interpret the resulting two numbers as zero-origin word addresses in the signed 2016 source register, with HELLO at index 0.

For p47 row 6:

- raw row: [15,6,13,24,18,3];
- K-core: [13,24];
- M · [13,24] = [16,12];
- sum/product: [28,18];
- source words at [28,18]: **THE MAP**.

This is a cross-page prediction conditional on the group47 endpoint: the p6 state selects row 6, and row 6 returns THE MAP. It is the only row in the conditional 29-row p47 window that returns [28,18].

For the terminal row 28:

- raw row: [19,1,10,27,11,3];
- K-core: [10,27];
- M · [10,27] = [25,3];
- sum/product: [28,17];
- source words: **THE THE**, with two distinct THE occurrence identities.

The transformed graph's zero-indegree set is [2,3,4,15,19], mapping to **PATH, LIES, EMPTY, WORDS, THEIR**. This is structurally suggestive against the signed message's “path lies empty / its words / their meaning” wording, but it is not itself plaintext proof.

## Discriminating controls

The reproduction script sims/lp2_p6_p23_p8_p47_hadamard_map_sft.cjs performs these controls:

- It scans all **3,870** page-local 174-rune windows in LP2 (excluding numeric p50) with M. Row 6 returns [28,18] in 11 windows; the exact zero-indegree set [2,3,4,15,19] occurs in 4; their conjunction occurs exactly once: **p47, offset 38**.
- It exhausts all **28** symmetric-circulant matrices with determinant q=4 across those same windows. Only [[22,25],[25,22]] produces the row-6/zero-set conjunction, and only at p47 offset 38.
- On the selected p47 window, among **784** invertible symmetric-circulant matrices, only two reproduce row-6 [28,18], the five-node zero set, and terminal-row [28,17]: [[22,25],[25,22]] (determinant 4) and [[25,22],[22,25]] (determinant 25). The p6 q=4 state selects the first.
- Applying M after sum/product, rather than to the K-core before sum/product, does not reproduce the signature. The inverse and the common complex/rotation arrangement do not reproduce it either.

## Traversal diagnostics

The transformed map is not a simple plaintext when read row-major or projected onto one coordinate:

- The directed graph has one 17-node strongly connected component and 12 singleton components.
- Following only the sum coordinate from row 6 reaches node 28 (THE) and then a fixed point.
- Following only the product coordinate from row 6 enters the six-cycle [5,10,27,25,11,21] = EPIPHANY, PRIMUS, ARE, THEIR, IS, IS.
- Flattening all 58 row-major addresses gives an LCS of 12 against source word order 0–28, but the longest contiguous match is only 2. This is not a direct row-major plaintext.
- A walk LIES → SEEKS → MAP → ROAD exists by taking edges (second, second, first), but no source clue currently selects that branch sequence. Treat it as an illustrative path only, not a decipherment.

The SFT emits these diagnostics so future work can test a source-derived branch rule rather than selecting one by language fit.

The five-node target set was noticed after the p47 transform was inspected. The 174-rune window length and terminal row also depend on the conditional group47 local-ordinal hypothesis. Consequently, the full-book scan is a conditional uniqueness control, not a p-value. The matrix itself is source-derived rather than fitted to the p47 output.

## Interpretation and limits

The simplest interpretation is that the p47 29×6 rectangle is a directed word-address map. The p6/p23/p8 state supplies a 2-symbol linear operator; the K=2 core of each row is transformed, then sum/product gives two directions into the signed-source word register. Row 6 (SEEKS in the source register) returns THE MAP. The graph's five zero-indegree nodes are PATH, LIES, EMPTY, WORDS, THEIR.

This could resolve part of the p47 alias problem: the selected row returns [28,18], choosing the later THE occurrence at index 28 rather than the alternative THE occurrence at index 1 seen in the untransformed p47 map. The terminal row returns [28,17], preserving two distinct THE aliases. This is a candidate state mechanism, not yet a proof that all word-occurrence aliases are intended state.

Caveats:

- The signed source does not explicitly prescribe a universal word-index origin; zero-origin including HELLO is the working convention used by the existing p47 MAP branch.
- The p47 mirror artwork motivates a symmetric lift only as a hypothesis. The paired five-dot/vine crop is byte-identical across p40–p55, so it does not uniquely select p47 or the 1|5 split; see im-results/lp2-p47-fivedot-frame-census.md.
- The Q/ROAD edge independently fixes the p47 window start at offset 38, but the endpoint at 212 and the 29×6 reshape depend on the conditional group47 local-ordinal hypothesis in im-results/lp2-p47-qroad-29x6-state-rectangle.md.
- The p8 DH23 field labels are inherited from an existing post-discovery interpretation.
- The pair [22,25] is not globally rare; its value is the shared adjacent pair in the selected p6/p23 successor streams.
- No complete plaintext, external address, or final Cicada destination has been recovered by this result.

## Next decisive work

1. Have the current p47 alias investigator independently reproduce the matrix derivation and test whether [28,18] is a stable alias state rather than a lexical coincidence; keep the group47 endpoint's conditional status explicit.
2. Determine whether the transformed graph has a uniquely source-constrained traversal. Do not choose branches, word origins, or traversal rules by language fit.
3. Use the p8/p47 layout twin and p50 MAP/41/base59 route as a possible independent continuation, but gate any further search on a locked prediction.
4. Keep this as an intermediate finding until an independent reproduction and a non-circular route through the map are established.

## Reproduction

From the repository root:

    node sims/lp2_p6_p23_p8_p47_hadamard_map_sft.cjs

The script asserts the red-span parsing, p6/p23 successor H streams, shared pair, matrix construction, p8 check, p47 outputs, all-book window counts, and matrix-family controls.
