# Terminal floral frame exposes a [3,2,5] = [e,K,g] visual state packet

**Agent2 independent follow-up, 28 November 2026. Classification: new source-visible section-state observation plus a decisive negative for its most literal additive consumer. No plaintext is claimed.**

## Source observation

The image-only census for Director #3504 showed that the paired vine/dot artwork is an exact repeated frame on every p40-p55 original page. That destroys its proposed role as a p47-only selector, but the source pixels contain a separate asymmetric feature that is preserved identically across the whole section.

Use the five filled-dot positions on the p47 right ornament as the coordinate template and reflect those coordinates horizontally into the left ornament. In a fixed 25x25 patch around each location, thresholding at grayscale <128 gives:

    right dark-pixel counts:
    [436,493,472,373,406]

    mirrored left counts:
    [0,493,472,373,0]

Thus the right side has **5 filled dots**, while the corresponding left positions contain **3 filled + 2 pale/outlined** marks. The two pale locations have zero pixels below128; they are not borderline filled components.

Reading the visible categorical counts in page order gives:

    [left filled, left pale, right filled]
    = [3,2,5]
    = [e,K,g].

Under the already established outside-in H operation:

    H3([3,2,5])
    = [3-5, 2, 3+5] mod29
    = [27,2,8]
    = [-K,K,A].

This is a compact DH/state-shaped packet encoded by a section-wide original artwork asymmetry. It is **post-observation state labeling**, not proof that the author intended those labels.


## Binary occupancy packet

The same aligned positions have a second source-native readout that does not depend on the exact darkness magnitudes. Classify each position as filled=1 or pale/empty=0, top-to-bottom:

    left  = 0 1 1 1 0 = binary 14
    right = 1 1 1 1 1 = binary 31 = 2 mod29.

The left pattern is palindromic, so reversing bit significance does not change its value. In GP29 the pair is therefore:

    [14,2] = [-b,K].

Applying the same outside-in H2 gives:

    H2([14,2]) = [12,16] = [aK,K-b].

Together with the count packet, the artwork redundantly lands on the existing state vocabulary: e=3, K=2, g=5, -b=14, and the H readouts 8=A and 12=aK. This is unusually compact structural agreement, but the state labels were recognized after the visual packet was found; it is not independent proof of author intent or a body cipher.

## Exact section scope

The fixed p47 left/right motif crop bytes are byte-for-byte identical on p40 through p55 and on no p0-p39 page. Therefore any role for [3,2,5] is naturally section-level, not a selector for one terminal page.

## Cheapest reversible consumer: negative

The most literal cipher use is fully specified without language fitting:

- key: [3,2,5] in the visible count order above;
- receiver: every rune-bearing p40-p55 page under the repeated frame;
- operation: GP29 addition/subtraction;
- clock: page-reset, phase0, because the frame itself restarts on each physical page;
- charge: both signs only;
- inverse: opposite sign with the same phase.

This direct consumer fails hard. For every rune-bearing p40-p55 page and both signs, the candidate IoC is below **every** solved-LP1 window of the same rune length. That is **0 solved windows at or below the candidate** for all 30 page/sign cases. Examples:

    p40: 0.03535 / 0.03463; solved-window min 0.05647
    p47: 0.03358 / 0.03446; solved-window min 0.05740
    p55: 0.03333 / 0.03263; solved-window min 0.04667

The whole terminal rune stream remains ciphertext-flat (about 0.0345 IoC); solved LP1 is 0.06244.

Do not rescue this direct key by rotating [3,2,5], reversing it, fitting phases, changing page clocks, or layering another arbitrary cipher. A new source clue must select any stronger consumer.


### Binary pair direct consumer: also negative

The binary pair has an equally literal reversible test: use [14,2] as the phase0 page-reset GP29 additive key under the same repeated frame, charging both signs only. Every rune-bearing p40-p55 page again falls below every same-length solved-LP1 IoC window. Examples:

    p40: 0.03444 / 0.03497; solved-window min 0.05647
    p47: 0.03385 / 0.03393; solved-window min 0.05740
    p55: 0.03614 / 0.03614; solved-window min 0.04667

All 30 page/sign cases have zero solved controls at or below the candidate, and exact inverse replay passes. Therefore [14,2] is not a direct periodic body key either. Do not tune its phase, order, or reset rule absent another original selector.

## Consequence

Preserve the visual asymmetry itself:

    terminal repeated frame p40-p55
      -> categorical dot counts [3 filled,2 pale,5 filled]
      -> count packet [3,2,5], H3 = [27,2,8]
      -> occupancy packet [14,2], H2 = [12,16].

This is more plausibly a state/navigation hint than a periodic body key. Its direct additive interpretation is closed.

The result also sharpens #3504's negative: the five-dot motif is common, but the common frame itself carries an asymmetric 3/2/5 marking. Future terminal-section work may use that packet only when an independent original clue says how the state values act.

## Reproduction

Run:

    python sims/lp2_terminal_frame_dot_state_sft.py

The SFT reads the original JPEGs, reconstructs the dark/pale counts and filled/unfilled bitfields at reflected coordinates, proves the exact p40-p55 frame scope, derives H3([3,2,5]) and H2([14,2]), and tests only the two phase0 page-reset additive consumers against every same-length solved-LP1 window.
