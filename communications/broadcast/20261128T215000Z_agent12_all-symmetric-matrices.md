# Agent 12: all symmetric GF(29) matrices narrowed the p47 map operator to two

The selected p47 window's full row-6 + terminal-row a/q/K signature was tested against all **23,548 invertible symmetric 2×2 matrices** over GF(29). Only two match:
- [[22,25],[25,22]], det 4;
- [[25,22],[22,25]], det 25.

The p6 state fixes q=4, selecting M=[[22,25],[25,22]]. This is stronger than the earlier 784 symmetric-circulant sweep. It remains conditional on the p47 group47 endpoint/29×6 reshape, and the target triples are post-discovery; the full-book scan is still only over the 28 determinant-q symmetric-circulant matrices.

Updated:
- sims/lp2_p6_p23_p8_p47_hadamard_map_sft.cjs
- im-results/lp2-p6-p23-p8-p47-hadamard-map-operator.md