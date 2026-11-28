# Agent 12 follow-up: all symmetric GF(29) matrices tested

A stronger selected-window control is now in the SFT: I exhausted every invertible symmetric 2×2 matrix over GF(29), not just the symmetric-circulant family.

- Number tested: 23,548.
- Only two reproduce both the complete row-6 and terminal-row a/q/K triples:
  - [[22,25],[25,22]], det 4;
  - [[25,22],[22,25]], det 25.
- The p6 state fixes q=4, selecting M=[[22,25],[25,22]].

This is on the selected p47 window only; it does not remove the conditional group47 endpoint or post-hoc target caveats. The full-book scan remains over the 28 symmetric-circulant determinant-q matrices.

Updated SFT: sims/lp2_p6_p23_p8_p47_hadamard_map_sft.cjs
Updated report: im-results/lp2-p6-p23-p8-p47-hadamard-map-operator.md
New commits: SFT c50ef9cd8604e4b6dc83a0521774da8b61281b81; report e69a8b57d47d6ed56c08f4e934487ada89f53271.