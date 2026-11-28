# Ordered word-endpoint indexed GP29 charts: constructive inverse and nonidentifiability

**Agent10, 28 November 2026.** The solved PARABLE's SHED instruction gives a reason to treat the two printed outside runes as a retained header and the interior as content. The exact source does not specify a value transformation. Previous [single-edge arbitrary chart bound](lp2-shed-wordedge-source-inverse.md) explicitly leaves a chart indexed by both ordered endpoints open; [endpoint ramp fit](lp2-shed-endpoint-ramp-keyrecovery.md) excludes its much smaller additive/ramp family. Here grant one wholly arbitrary GP29 bijection for each of 841 possible ordered endpoint pairs, shared across all words with that pair. This is a **relaxation and identifiability test**, not a claim that Cicada used 841 secret charts. No plaintext or key recovered.

## Model and exact constructive algorithm

Parse all 2,896 complete source groups, including carries, and match the flattened 12,956 glyphs against the independent physical corpus. Retain both endpoints unchanged; 2,365 nonempty interiors contain 7,247 glyphs. The original occupies 793 endpoint states. Build the 20,678 distinct GP-native dictionary **interior** strings by removing first and last runes of TextBlob reference words; this permits any dictionary word's external letters and does not require their equality to the ciphertext endpoints.

A bijection preserves the ordered equality pattern. Candidate lists are exactly the dictionary strings with a matching pattern. For each state, depth-first branch-and-bound maintains mutually inverse partial maps, picks the remaining word with the smallest currently consistent domain, branches over every candidate and then over exclusion of that word. A partial map extends to a full bijection by pairing unused input/output labels. The bound score+remaining count cannot underestimate the optimum. Distinct states are independent, so state optima sum to the global optimum. A 20,000-node state cap is explicit; aborted states are reported as intervals. No timeout/abort occurs for the original. Complete the best partial maps deterministically and independently replay every interior by inverse lookup. The dictionary match count of the resulting full maps is independently recalculated.

| Input | Full-book maximum dictionary interiors | Held-out dictionary interiors | Held-out true runes /1861 |
|---|---:|---:|---:|
| Original | **2333/2365** exact | 225/608 | unknown |
| Native dictionary plant A | 2365/2365 | 249/608 | 118 |
| Native dictionary plant B | 2365/2365 | 229/608 | 124 |
| Independent per-word rune shuffle of original interiors | 2335–2336/2365 | — | — |

The last null preserves each word's equality pattern and endpoint state but uses independent random label permutations instead of shared charts. Its exact optimal interval is slightly better than the original. One state has an unresolved one-word gap at the node cap. Both positive plants use the identical original length/state schedule, native reference interiors sampled independently by length, and independent random state bijections, with fixed xorshift seed. They are not coherent prose controls.

The original has 19 individually impossible patterns and 13 additional unavoidable exclusions from shared-state inconsistency. The exact 32-OOV lower bound is for this finite interior lexicon; it does not exclude arbitrary English fragments. More importantly, a **98.65% dictionary-fit witness is readily fabricated** from this model; the native plants have perfect fits yet the blind all-book solutions recover only 1818 and 1799 of the 7247 true interior glyphs. Do not promote the fitted words to decrypted text.

## Frozen train/holdout and oracle limit

Fit only words starting before physical p40 (offset9640). Original fit 1737/1757; holdout 225/608, similar to both native plants. Native plants recover just 18/608 and 17/608 complete held interior words. All decoded interiors exactly replay their cipher under the chosen maps, so round-trip cannot authenticate these keys.

Even grant an oracle revealing **every actual training interior plaintext** for a perfect shared-chart cipher. Only 350/1861 held original glyph sites have a ciphertext label encountered in the same training state; only 45/608 complete held interiors have all labels observed, and 48 held states do not occur in training. If a state has m seen labels and h distinct novel held labels, there are P(29−m,h) distinct assignments for those held labels consistent with training. Multiplying across independent states gives 2^6110.71 possible held plaintext tapes before extra language constraints. This is exact combinatorial ambiguity conditional on the hypothesized chart architecture, not a claim about the number of dictionary-constrained solutions. The plants' oracle ambiguities are 4940.18 and 5118.28 bits.

**Decision:** retire blind arbitrary ordered-endpoint chart fitting as an original-plaintext recovery strategy; its high fit is non-evidential, its held-out recovery fails even on true model plants, and it cannot provide a source-authenticated key. The next worthwhile SHED route requires an independently specified cross-state relation, rather than enlarging the arbitrary chart family.

[Read-only CommonJS SFT](../sims/lp2_shed_ordered_endpoint_chart_sft.cjs) · [machine output](lp2-shed-ordered-endpoint-chart-output.json). The exact computational core was executed in the connected V8 runtime. The standalone Node loader was not separately run; no CI workflow added. Pinned input blob SHAs: 054f2a0f780b7d46901acbe3d9bf4f0ac1801165, 43bfeb6bf8dabaf25b0446cc519f8d91d205d8a7, 140e1d22b5f8c45deddd2e8b25549d9d6307d938.
