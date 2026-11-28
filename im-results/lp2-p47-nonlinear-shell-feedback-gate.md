# P47 nonlinear shell feedback: exact affine-chart gate

**Conditional receiver interval: p47 GP0 offsets [38,212), interpreted as 29 rows of six.** Physical p47 and its Q/ROAD edge were selected by the upstream route, but the far boundary at offset212 is a **post-discovery source-visible selector**, not a historically held-out authentication: the full two-word Q/ROAD packet has visible width6, and `38 + 29×6 = 212` lands on the printed group boundary uniquely among the six frozen canonical Q/ROAD edges. This selector was recognized after the favorable p47 rectangle had been inspected. See the [endpoint-selector audit](lp2-p47-qedge-gp29-packet-endpoint.md). Consequently, the shell results below are conditional on this candidate interval; they do not independently authenticate the 29×6 receiver.

Literal SHED motivates peeling paired outer letters of each complete printed word, including carried words; the depth is reduced mod 3. Row state is the product mod 29 of the preceding shell (plaintext or ciphertext), with a singleton center supplying its own index. Initial state K=2, carried between words. The four candidates use raw paired exterior cells or ordered SUM/PRODUCT of the corresponding nested row, and plaintext or ciphertext feedback. Encryption adds lambda*cell+beta at each shell coordinate, selecting row a*state+b mod 29. a,lambda are nonzero. These are hypotheses, not authenticated instructions. Ordinary consumption only.

The exact dictionary gate relaxes the initial shell of every anchor completely, so neither entry row nor interword continuity is required. For each candidate same-width word and each of 812 (a,b) choices, two distinct source cell values determine lambda,beta uniquely; all remaining equations must agree. If all cells equal, enumerate all 28 nonzero lambda and compatible beta. This covers 659,344 charts per mode without score-based pruning. Dictionary: 29,060 unique canonical native GP forms. Original anchors are all seven complete words of length >=13.

| Receiver | Unique recovered plant chart | Held exact | Original supported anchors, best |
|---|---|---:|---:|
| Raw / plaintext | (7,12,11,9) |15/15|0/7|
| Raw / ciphertext | (7,13,12,9) |15/15|0/7|
| Descriptor / plaintext | (8,12,12,9) |15/15|0/7|
| Descriptor / ciphertext | (8,13,13,9) |15/15|0/7|

Each original anchor independently has zero compatible chart in each mode. The eight direct K=2, a=1,b=beta=0, lambda=+/-1 whole-book inverses have clean LP1 trigram means -3.40265 to -3.40716 (known p57 -2.79847); none has a dictionary hit among 559 words of length >=7. All inverse-forward roundtrips exact; p57 plants roundtrip. Recovery plants use 7 dictionary anchors and 15 held words per mode, with continuous state. No claim about an arbitrary unknown lexicon, alternate word boundaries, literal-F interruptions, arbitrary non-affine row maps, or local-only consumers.

Frozen source: [SFT](../sims/lp2_p47_nonlinear_shell_feedback_sft.cjs), commit 4687122661567ed6d6d15011edfdf941355526c3. Executed exact committed JS in V8 with repository input files and assert adapters; standalone Node command from repository root is documented in the script. [Machine-readable output](lp2-p47-nonlinear-shell-feedback-output.json), commit 3fe3a24c55196b38f3015b5ca4442b62b3b0a319.

Decision: do not fit additional affine parameters for this particular nonlinear outer-to-inner shell transition. This excludes a source-shaped input-dependent receiver, not the p47 state object itself. No original plaintext recovered.

## Stronger arbitrary-selector gate

Remove every restriction on the row state. For each mirrored plaintext/ciphertext pair, compute the two required additive differences; enumerate the exact set of affine value charts (812 nonzero-slope lambda,beta) under which one permitted source pair produces them. Intersect these sets across all paired positions, ignoring the singleton center entirely, and union across all same-width dictionary candidates. This relaxes row choice independently per shell, including arbitrary non-affine row labels, arbitrary feedback and arbitrary initial rows. It even allows the most permissive family to choose each of the three depths, raw or descriptor representation and left/right orientation independently.

Fixed-depth raw pair counts 29/28/28, fixed-depth descriptor 28/28/28, fully mixed family 268 unique ordered pairs. On all seven anchors the two fixed-depth families give zero individual word/chart hits. The fully mixed family gives maximum 5/7 common-chart support (one chart [3,21]); no complete seven-anchor support, and many per-anchor word candidates. This wider result does not exclude a model permitting two out-of-vocabulary anchors and is not a plaintext candidate. All three planted gates recover their common [17,6] chart uniquely over seven anchors.

[SFT](../sims/lp2_p47_arbitrary_shell_selector_gate_sft.cjs) frozen at 529cec7714951683ea474bbb503bdc3ef4a2619c; [output](lp2-p47-arbitrary-shell-selector-output.json) 1cf482f5457cdb6e0d06eb577d4657872742d3fc. Exact V8 execution. Ordinary same-width shell-additive hypotheses only; no literal-F hold claim.
