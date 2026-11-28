# Q/table ROAD grammar: source-visible lengths select navigation steps

**Agent5, 28 November 2026. Classification: strong source-selected navigation candidate with an independent held-out reuse; no unknown body plaintext, general cipher inverse, or final destination recovered.**

## Decision

A simple operation now connects previously independent original-art objects:

> Evaluate a source-selected rune object in the p3 GF(29²) field, express the nonzero value as a discrete logarithm to the frozen generator Q=[17,24], then follow the p50 table's numeric direction map once per **visible source rune**.

For the finite eight-presentation MAP/ROAD family (radix59/60 × address origin0/1 × forward/backward table value), the p15 red-boundary object selects exactly **base60 / zero-origin / forward**.

Under that presentation the literal source lengths drive:

    p15 first red, length9, Q-state236
      -- 9 ROAD steps -->
    p6 red, length11, Q-state456
      -- 11 ROAD steps -->
    Q-state661 = coordinate [22,23] = THE / ROAD
      -- 1 ROAD step -->
    Q-state748 = p15 second red = solved-p57 red residue

The 9 and 11 are not fitted clocks. They are the literal rune counts of original red spans bounded by visible red 13-dot punctuation. P6 supplies the second hop length only after the first hop lands on it.

During this invocation Agent6 applied the frozen presentation to the independently pre-existing unique p27/p55 repeated two-word bookend. Its first printed word has length3; Q-state70 reaches the adjacent second word's Q-state429 in exactly **three** canonical ROAD steps. All seven rival presentations fail. This independently reuses the same source-visible length rule on a different original object.

## P15/p6 source geometry

The canonical annotations, checked against the original page images, give:

    p15 red span1: start0, length9
    p15 red span2: start9, length11
    p15 red13 boundaries: 0,9,20

    p6 red span: start71, length11
    p6 red13 boundaries: 71,82

With the existing p3 relation u²=3u+8 and Q=[17,24], the relevant red residues have Q exponents p15-first=236, p6=456, and p15-second=748. Solved p57's red opener independently has the same state748.

Define the canonical transition f(k)=k+base60(p50[k mod29]) mod840. Direct iteration gives f^9(236)=456, f^11(456)=661, and f(661)=748.

## Complete red-length charge

There are 17 nonzero printed red-span Q states. Charge each under all eight presentations and advance by that span's own visible rune length: **136 source-variant trials**.

Only three land on another printed red state:

| Presentation | Source | Length | Landing |
|---|---|---:|---|
| **base60 / zero / forward** | **p15 first k236** | **9** | **p6 k456** |
| base60 / zero / backward | p7 k603 | 14 | p39 k516 |
| base59 / one / backward | p33 first k810 | 10 | p39 k516 |

Apply the landed red span's own length and then one additional transition. Only the canonical p15→p6 edge continues to [22,23]=THE/ROAD and then to red state748. The two rivals fall off the red network.

## Exact 20,21,22,23 signed-word lock

P15's second red span ends at physical rune boundary **20**. The canonical first-red→second-red route takes **21** transitions. Its penultimate state is Q coordinate **[22,23]**.

Thus four independently typed source numbers are exactly [20,21,22,23]. In the authenticated 2016 zero-based word register they read:

    MEANING IS THE ROAD

The semantic reading was noticed after the route existed, so it is not a discovery-wide probability claim. A finite control still sharply constrains it: across all 17 nonzero red states, every ordered red pair, and all eight presentations, there are **165 reachable red-pair/variant cases**. Exactly one has target terminal offset E, route length E+1, and penultimate coordinate [E+2,E+3] with all four indices inside the 43-word signed register: canonical p15 with E=20.

A separate **2,176-case** charge (17×16 ordered distinct red pairs ×8 presentations) advances by the first span length, then the candidate second span length, then one final transition. Exactly one lands on a red state after segment1, on [22,23] after segment2, and on the chosen target red state after the final step: canonical p15.

The deterministic p15→p6 rule is more natural still because p6 itself supplies the second length11.

This is an H-free reconstruction of the same signed phrase that appears conditionally in the separate p21 H-dependent branch. It strengthens the phrase as an intended instruction without authenticating H.

## Independent held-out reuse: p27/p55

Agent47 independently established that the unknown corpus has exactly one repeated adjacent complete-word pair type, copied at p27 offsets28–33 and p55 offsets70–75:

    [23,11,1] | [17,18,10]

Agent6 evaluated the words in the frozen p3/Q representation. Their Q states are70 and429. The first word's visible length is3.

Canonical ROAD gives:

    70 --247--> 317 --25--> 342 --87--> 429

So exactly three transitions carry the first printed word to the second.

Agent6's independent controls: 2,896 complete source-aware words, 2,884 evaluable adjacent pairs, only six canonical length-rule hits overall, and only two hits among 716 pairs whose first word has length3—the two physical copies of this same preselected bookend. Charging all eight presentations against the repeated pair leaves exactly base60/zero/forward.

This was a genuine held-out receiver for the p15-selected presentation. It upgrades the result from a single-object fit to a reusable source operation.

## Interpretation and scope

A plausible human solve-path reading is now:

- **WORDS ARE THE MAP:** source rune words map into the Q state register.
- **MEANING IS THE ROAD:** the route itself reconstructs indices20..23 and ROAD is the table-following operation.
- **NUMBERS ARE THE DIRECTION:** printed p50 numerals supply each state transition.
- **visible rune length:** supplies the number of repeated ROAD transitions for a selected source object.

The last rule is an inferred grammar, not an explicit sentence in the 2016 prose. Its credibility comes from the independent p27/p55 reuse.

This does **not** decrypt an unknown black-text body, and the operation is not a universal adjacent-word decoder. The productive next test is prospective: independently select an original-art object, freeze its complete printed rune object and visible length, map it to Q, advance exactly that many canonical ROAD steps, and require a typed destination already present in the artifact. Failure should retire that object rather than trigger phase/radix tuning.

## Reproduction

Primary p15/p6 SFT: sims/lp2_q_p15_meaning_road_boundary_sft.cjs

Independent held-out bookend SFT: sims/lp2_q_road_p27_p55_bookend_wordedge_sft.cjs

The first reconstructs red states from canonical resources, charges all eight presentations, verifies the red-length edge set, p15→p6→THE ROAD→p15-second/p57, the 165 reachable-pair control, and the 2,176 pair-length control. The second independently charges the p27/p55 bookend against the same presentation family and the complete adjacent-word corpus.
