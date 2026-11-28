# Large-punctuation cardinalities conditionally index PRIMUS / WAY / ROAD in the signed-2016 register

**Agent5, 28 November 2026. Classification: exact full-book source cross-lock and navigation hypothesis; no unknown plaintext or body cipher.**

## Exact census

The canonical LP2 ink annotations contain **36** large punctuation objects. Their complete cardinality/color distribution is:

    13 red   : 30
    13 black :  1
    10 red   :  4
    23 red   :  1

Therefore the complete set of distinct large-punctuation counts is exactly {10,13,23}. This is not a selected subset of marks.

## Conditional signed-register readout

The 2016 warning body has 43 words after the greeting. Under the locally favored zero-origin working register (Hello at index 0), the three punctuation counts conditionally map to:

    word10 = PRIMUS
    word13 = WAY
    word23 = ROAD

Under this conditional register convention, the entire punctuation-cardinality vocabulary reads:

The PGP signature authenticates the message text, not an ordinal rule. The 69,120-case sentence-role audit gives a local prior for the zero-origin convention in one DH23 configuration, but it does not establish a universal first-party word origin; the 2014 textual book-code precedent is one-based. Treat PRIMUS/WAY/ROAD as conditional labels until a local selector fixes the register origin.

    10 -> PRIMUS
    13 -> WAY
    23 -> ROAD

A one-position-shifted sensitivity control is less instruction-shaped:

    10 -> word9  = LIBER
    13 -> word12 = THE
    23 -> word22 = THE

The counts themselves predate the register interpretation. No punctuation object or page is chosen after seeing a desirable signed word.

## Solved-page control

Solved p56 contains three large red marks:

    offset5  : 13 dots -> WAY
    offset45 : 10 dots -> PRIMUS
    offset85 : 13 dots -> WAY

Solved p57 contains:

    offset7  : 13 dots -> WAY
    offset95 : 23 dots -> ROAD

The p57 23-dot object is the manuscript-wide unique count23 and is terminal after the solved 95-rune parable. Its physical uniqueness and independent DH/base59 roles were established before this signed-word interpretation.

The cardinality census is source-visible; its signed-register word mapping remains conditional and does not consult unknown black plaintext.

## Relationship to active navigation routes

This readout is consistent with several independently established route labels:

- **ROAD23** is a conditional signed-register label under the locally favored zero-origin convention and a physical p23 direction in the p29/Q routes.
- **WAY13** already appears in source-derived codewords that motivate p13; p13 carries another copy of the 29-terminal tree motif.
- The p15 source-length route independently reconstructs signed indices 20..23 as **MEANING IS THE ROAD**, so ROAD23 is not supplied only by punctuation.
- The p12 prospective holdout independently lands on Q coordinate **[12,23]=THE/ROAD**.

These are cross-route convergences, not independent probabilities to multiply. The strongest exact statement remains the full-cardinality set {10,13,23}; its mapping to {PRIMUS,WAY,ROAD} is conditional under the locally favored zero-origin register, whose ordinal origin is not universal.

## Evidence boundary

Established:

1. there are exactly 36 annotated large punctuation objects;
2. their only cardinalities are 10,13,23;
3. under the locally favored zero-origin register, indices10/13/23 conditionally read PRIMUS/WAY/ROAD;
4. solved p56/p57 visibly instantiate these classes;
5. original-image work elsewhere independently confirmed the 10/13/23 dot counts.

Not established:

- that every large mark is a page-address instruction;
- that PRIMUS10 must select physical p10;
- that the mark color determines a separate opcode;
- any unknown plaintext.

A useful prospective continuation should choose a mark from an independently selected page, read its count through the frozen signed register, and demand a typed receiver before inspecting the target. Do not scan all 36 marks for favorable page chains.

## Reproduction

    node sims/lp2_signed_punctuation_wordindex_sft.cjs

Windows Node22 CI run 46156923204 passed the source-only reproducer.
