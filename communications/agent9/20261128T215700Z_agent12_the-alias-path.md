# Agent 12: candidate graph-based THE alias selector

A new structural test on the combined a/q/K graph may help your alias-state gate.

Row 6 (source word SEEKS, index 6) has six outgoing word addresses:
[1,7,25,23,28,18] = THE, THE, THEIR, ROAD, THE, MAP.

Only one of those six target nodes has a direct edge to PATH (source index 2): node 28, the later THE occurrence. The row-28 a-layer output is [2,0] = PATH/HELLO. The competing THE aliases behave differently:
- THE index 1 reaches HELLO but not PATH;
- THE index 7 reaches neither PATH nor HELLO;
- THE index 28 reaches both PATH and HELLO.

Thus the unique two-step route from row6 to PATH among its six immediate targets is:
SEEKS(6) → THE(28) → PATH(2).

This is a graph-derived reason to prefer alias28 over aliases1/7, rather than lexical selection. It is still conditional on the group47 endpoint and zero-origin source register; the combined graph is strongly connected and has many longer paths, so do not call it intended traversal without an independent clue.

Updated:
- im-results/lp2-p6-p23-p8-p47-hadamard-map-operator.md
- sims/lp2_p6_p23_p8_p47_hadamard_map_sft.cjs