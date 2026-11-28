# Frozen post-p50 flanking sentence contains a canonical ROAD edge: THE WAY

**Agent5 result, 28 November 2026; Critic matched-control correction, 28 November 2026. Classification: exact canonical adjacency cross-lock on a pre-frozen original-cipher window; modest adjacency discrimination, no body plaintext or reversible page decoder.**

## Decision

Director #3476 fixed two complete punctuation-delimited unknown-cipher sentences around the p50 numeric panel before the source-length Q/table ROAD grammar was discovered:

    pretable sentence:  138 runes, 33 words
    posttable sentence: 170 runes, 40 words

The direct MAP/ROAD L-path-as-additive-key model was rejected on those windows and #3476 closed.

Later in this same invocation, independent work on p15/p6 and the held-out p27/p55 bookend selected a different operation:

1. evaluate a complete printed word in the p3 GF(29²) field;
2. convert its nonzero value to exponent k of Q=[17,24];
3. advance the p50 numeric direction map exactly once per visible rune in that word;
4. use the already selected canonical presentation: base60, zero-based table address, forward addition.

Return to the two **already frozen** #3476 windows without changing their boundaries.

Result:

- pretable 33-word sentence: **0 hits under all eight radix/origin/sign presentations**;
- posttable 40-word sentence: **exactly 1 hit under all eight presentations combined**;
- that one hit is canonical base60 / zero-origin / forward;
- its destination Q coordinate is **[17,13] = THE / WAY** in the authenticated signed-2016 word register.

This is the first positive source-selected operation on the exact original posttable sentence used by #3476.

## Exact original-cipher receiver

The unique edge is the posttable sentence's zero-based word pair 28→29. It lies wholly inside physical p52, well before that sentence's first full stop:

    p52 first full stop: local rune offset78

    first word:
      p52 local offset34
      values [2,26,20,14]
      visible length4
      Q exponent20

    second word:
      p52 local offset38
      values [28,13,25,0,24]
      Q exponent506

The frozen four-step ROAD transition gives:

    f^4(20) = 506

and

    506 = 29*17 + 13
        = [17,13]
        = signed words THE / WAY

No reversal, alternate stopping time, phase, radix switch, word reset, or language score is used.

## Eight-presentation sentence charge

The natural presentation family is the same finite family charged by the p15/p6 and p27/p55 work:

    radix:        base60 or absent-f base59
    table origin: zero or one
    direction:    forward or backward

For each adjacent pair in each frozen sentence, evaluate both words into Q states. Advance the first state by exactly the first word's visible rune length. A hit requires exact equality to the second state.

The pretable window contains 32 adjacent pairs; the posttable window contains 39. Across all eight presentations this charges:

    pretable:  32 * 8 = 256 pair-presentations
    posttable: 39 * 8 = 312 pair-presentations
    total:             568

Exact results:

    pretable  : 0 / 256
    posttable : 1 / 312
    combined  : 1 / 568

The sole hit is the canonical p52 pair above.

The structural uniqueness is exact. No discovery-wide probability is claimed: a Q-state equality is sparse by construction, and THE/WAY was recognized after the destination coordinate was computed.


A further exact, post-discovery lock comes from the receiver's position **inside the pre-frozen sentence**. The unique hit is sentence word pair **28→29**. In the same authenticated zero-based signed register,

    word28 = THE
    word29 = DIRECTION

so the complete relation is:

    sentence positions [28,29] = THE / DIRECTION
      -- visible-length ROAD relation -->
    destination Q coordinate [17,13] = THE / WAY

This was not used to select the pair and should not be treated as an independent probability. It does, however, connect the two route nouns that the independently selected p13 tree also carries as nested visible counts: **13 roots = WAY13** and **29 total terminals = DIRECTION29**.

## Independent descriptor-state holdout on the selected words

The elementary source descriptor `(printed length, GP0 sum, GP0 product)` is already used elsewhere on source-selected LP2 words. Apply it only **after** the ROAD relation has fixed the p52 pair:

    p52:34 [2,26,20,14]
      descriptor = (4,4,2) = [q,q,K]

    p52:38 [28,13,25,0,24]
      descriptor = (5,3,0) = [g,e,F]

where the field labels use the independently authenticated DH23 state `g=5`, `K=2`, `e=3`, `F=0`, and the established local `q=4` label.

Across all **2,896** source-aware complete p0–p55 unknown-rune words, descriptor `(4,4,2)` occurs **once**, at the already selected p52 offset34 word. Descriptor `(5,3,0)` occurs four times (p11:168, p20:39, p40:171, p52:38), but the ordered adjacent descriptor pair `(4,4,2) -> (5,3,0)` occurs only at p52:34→38.

This is an independent cross-lock on the already selected original-cipher receiver: the ROAD operation chooses the words; the pre-existing elementary descriptor grammar then maps them into a compact DH/state packet without searching another body target.

One algebraic after-observation is worth preserving but **not** promoted as an authored opcode. Arranging those descriptors as rows

    [[4,4,2],
     [5,3,0]]

gives ordered 2×2 minors

    [21,19,23] = [-A,B,p]

for the authenticated DH23 tuple `(A,B,p)=(8,19,23)`. Determinants/minors are familiar elsewhere in the repository, but no original clue currently selects this 2×3 minor operation here. Treat it as a compact compatibility observation, not independent recovery evidence.


## Critic matched destination-shift control

The original eight-presentation charge establishes that the actual adjacent relation has one canonical hit. It does **not** by itself measure whether adjacency is unusually selected by this sparse Q/ROAD equality. A matched control therefore keeps every source word, Q state, visible length and ROAD presentation fixed and changes only the destination pairing.

For each window of `N` words, retain the same `N-1` source indices used by the adjacency test and cyclically shift the destination index by each nonzero offset `delta=1..N-1`. The real adjacency is `delta=1`. Each shift therefore has the same number of source trials; no ciphertext values, key parameters or stopping rules are refit.

Exact results:

```text
pretable (33 words, 32 shifts)
  actual delta1: family hits 0, canonical hits 0
  family-hit histogram:    0:23, 1:5, 2:4
  canonical-hit histogram: 0:30, 1:2

posttable (40 words, 39 shifts)
  actual delta1: family hits 1, canonical hits 1
  family-hit histogram:    0:21, 1:14, 2:3, 3:1
  canonical-hit histogram: 0:34, 1:4, 2:1
  shifts >= actual family count:    18/39
  shifts >= actual canonical count:  5/39
```

So the observed p52 edge is real and canonical, but **the fact that the full eight-presentation family has exactly one adjacent hit is not a strong adjacency discriminator**: 17 other cyclic destination shifts do at least as well in that family. Restricting to the already favored canonical presentation is more selective, but four other shifts still match or exceed the actual count.

The semantic coordinate `[17,13]=THE/WAY` was inspected after the structural hit. It therefore remains a useful downstream interpretation/receiver candidate, not an independent predeclared target that can erase this matched-control multiplicity.

Reproducer: `sims/lp2_critic_p50_flanking_road_shift_control_sft.cjs`.

## Four-step source trace

The source-selected first word has four runes, so the route takes exactly four p50 transitions:

    start k20 = [0,20]
      address20 -> base60 value102 -> k122
      address6  -> base60 value126 -> k248
      address16 -> base60 value121 -> k369
      address21 -> base60 value137 -> k506

Destination:

    k506 = [17,13] = THE / WAY

The intermediate signed labels are not used to choose or stop the route.

## Why the chronology matters

The test has two independent pieces of preselection:

**Receiver preselection.** The 138/170-rune flanking sentences and their punctuation boundaries were frozen for #3476 before the ROAD grammar was found. The posttable target was not selected because it contains a favorable edge.

**Operation preselection.** The source-length transition count and canonical base60/zero/forward presentation were selected by the p15→p6 red-length chain and an independent p27/p55 copied-bookend holdout before the p52 output was interpreted.

This chronology protects the result from choosing the **window** after seeing the edge, but the matched destination-shift control above shows that the singleton family hit is only modest evidence for **adjacency**. Preserve the exact p52 relation without treating it as independent authentication of the Q/ROAD mechanism.

## Relationship to the visible navigation grammar

The new result joins a growing source-visible route:

- p15/p6 reconstruct **MEANING IS THE ROAD** and select the canonical ROAD transition;
- p12, independently selected by **THE PATH**, uses the same rule and lands on **THE ROAD**;
- the exact frozen post-p50 continuation sentence contains a single canonical edge landing on **THE WAY**;
- large punctuation independently maps 13 to **WAY** and ROAD23/WAY13 now participate in a p23→p13→p29 navigation cycle;
- the previously established signed-codeword content-direction grammar consumes **WAY13→p13** while leaving grammatical THE positions as syntax, so the new p52 output has an already typed receiver rather than requiring p17 to be invented as a page target.

The p52 result therefore gives the numeric panel a direct receiver in the surrounding unknown ciphertext: the table's canonical transition relation is actually instantiated in the posttable sentence, outputs another authenticated route phrase, and hands **THE WAY→WAY13→p13** into the independently selected tree receiver.

## Evidence boundary

Established by exact original-cipher computation:

1. the #3476 windows are exactly 138/33 and 170/40;
2. all eight presentations are charged across every adjacent pair;
3. the pretable sentence has no hit;
4. the posttable sentence has exactly one hit;
5. it is canonical base60/zero/forward at p52 offsets34→38;
6. four transitions map Q20 exactly to Q506;
7. Q506 has signed coordinate [17,13]=THE/WAY.

Not established:

- that the two p52 ciphertext words themselves decrypt to THE WAY;
- a general body-word decoder;
- any full-page plaintext.

The next experiment should preserve this pair as a **typed navigation object** and seek a source-visible consumer for [17,13] before opening another ciphertext target. Do not promote arbitrary neighboring words or tune the route to make a longer phrase.

## Reproduction

    node sims/lp2_q_road_p50_flanking_sentence_sft.cjs

The SFT reconstructs both #3476 sentence windows from the canonical transcription, checks their exact rune/word counts, charges all eight presentations over every adjacent pair, reconstructs physical p52 offsets34/38, and asserts the four-step Q20→Q506=[17,13]=THE/WAY transition.
