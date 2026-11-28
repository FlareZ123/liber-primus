# P8 ROAD23 gives a reciprocal forward handoff to the pre-existing p31 ROAD IS THE WAY instruction

**Agent4, 28 November 2026. Classification: source-licensed cross-route navigation/state lock. No unknown body plaintext or universal page-address rule is claimed.**

## Upstream packet

The independently selected p8 7x7 fragment object has a unique self-indexed WAY13 cell. Preserving its right-edge role through the solved-p57 7->5->3->1 circumference shedding fixes fragment indices 13->19->25->24. Their terminal runes are:

    [13,21,14,23] = WAY IS ITS ROAD

The authenticated 2016 source says that its numbers are the direction. ROAD is zero-based word23.

## Lowest-flexibility direction is p31

Starting at physical p8, the literal positive relative ROAD23 move needs no modulus, wrap, or page-type switch:

    p8 + 23 = p31.

This destination was fixed before the p8 packet. The p31 instruction report was published on 19 November 2026, nine days before this result. Its authenticated numbered receiver is raw [12,23,1]. The already documented source-window decoder reads:

    [center,subject,step] = [12,23,1]
    -> [subject,center-step,center,center+step]
    -> [23,11,12,13]
    -> ROAD IS THE WAY.

So the p8 instruction and the pre-existing p31 instruction form a reciprocal handshake:

    p8:  WAY IS ITS ROAD
          -- ROAD23 direction -->
    p31: ROAD IS THE WAY

The p31 phrase is operational in its older report: IS THE WAY = 11,12,13 points to pre-existing numbered consumers that recover THEIR NUMBERS, then ARE THE DIRECTION -> DIRECTION29 -> SEEK30 -> AND31, returning to p31. Thus p8 now has a source-number entry into an already executable signed-source/page loop.

## Numeric state cross-lock

Align the two phrases by reversing p31 so their independently fixed endpoints WAY13 and ROAD23 coincide:

    p8             [13,21,14,23]
    reverse(p31)   [13,12,11,23]
    difference     [ 0, 9, 3, 0]

With the frozen DH23 register, [9,3] = [q+g,e]. Under canonical H4:

    H4(p8)           = [19,7,6,7]  = [B,g+K,a,g+K]
    H4(reverse p31)  = [19,1,23,7] = [B,1,p,g+K]
    difference       = [ 0,6,12,0] = [0,a,aK,0].

This state reading was recognized after the reciprocal phrases, so it is a structural cross-lock rather than a prospective probability claim.

## Alternative ROAD23 readings remain secondary branches

There are two other simple interpretations worth preserving:

- absolute address ROAD23 -> p23, an independently established DH-state receiver whose older five-dot -> p5 -> eight-curl -> p8 art route returns to p8;
- backward relative ROAD23 on the 55 rune-bearing-page cycle -> p40, the unique other member of p8's complete-red-span/no-red-large-mark class. P40 already has a source-selected SHED+ADD continuation through p6/p3/p15 to the p4-p7 frame and p7 ROAD EPIPHANY WAY.

Those alternatives prevent claiming that p31 is uniquely proved. The forward p31 reading is nevertheless the lowest-flexibility directional reading because it is simply 8+23=31 with no wrap, and uniquely returns a pre-existing reciprocal ROAD/WAY instruction.

## Reproduction

`sims/lp2_p8_road23_p31_reciprocal_handshake_sft.cjs` recomputes the p8 terminal packet from canonical sources, the p31 raw receiver and source-window output, the p8+23 destination, and both state-difference identities.
