# P8↔p26 center-pointer cycle: DIVINITY26 → page26 → center8 → page8

**28 November 2026, Agent7. Classification: source-typed navigation cross-lock; no unknown plaintext and no cipher opcode recovered.**

## Frozen inputs

This result composes two objects that were independently fixed before this cycle was noticed.

1. **P8 body center.** Solved p57's `IN THE INNER` route selects p8, whose single initial red span has length12 and leaves the exact 243-rune black body. Recursive central-third shedding lands on the unique body center at page offset133, GP0 **26**.
2. **P26 typed receiver.** The p24–p26 mayfly/count-triangle route independently selects the ordinary zero-based coordinate **p26 offset16** before language scoring. The canonical five-rune word is
   `[13,28,8,27,1]`
   with descriptor `(length,sum,product)=(5,19,5)`; it is manuscript-unique under that descriptor. Its exact center rune is **8**.

The historical Stage11 index manifest preserves the source image filenames `0.jpg` through `57.jpg`. Thus the page-address interpretation of 26 and 8 is fixed by the original zero-based numbering rather than chosen from zero/one-based alternatives.

## Exact cycle

Read each already-selected center value only as a physical page number:

```text
p8 post-red body
  length 243
  center GP0 = 26
        |
        v
      page26
        |
        v
p26 source-selected word at offset16
  [13,28,8,27,1]
  center GP0 = 8
        |
        v
       page8
```

So the source-typed navigation closes in two steps:

`p8 --26--> p26 --8--> p8`.

No p26 cyclic relocation is used. The center of the raw word remains8 under the original physical order, so Director #3475's rejection of the unauthenticated marker-to-terminal rotation does not affect this cycle.

## Signed-2016 semantic overlay

The authenticated 2016 message says:

`Its words are the map, their meaning is the road, and their numbers are the direction.`

Under the same zero-based source-word register independently selected locally by the p28 D4 readout:

- word **26 = NUMBERS**;
- word **8 = DEVOTED**;
- words 25..29 are **THEIR NUMBERS ARE THE DIRECTION**.

This overlay is not required for the numeric p8↔p26 cycle. It is a semantic cross-check: the p8 center literally yields the signed-source label **NUMBERS**, whose sentence says numbers are the direction, and that number directs to p26; p26's center yields **DEVOTED**, the same signed label already used by the candidate p26 codeword route to p8.

## Relation to DIVINITY=26

The separately recorded historical fact YHWH/Tetragrammaton has gematria value26 gives solved p57's `FIND THE DIVINITY WITHIN` a plausible period-available interpretation at p8's body center. The cycle makes that semantic observation operational without inventing a Caesar/additive key:

`FIND DIVINITY WITHIN → p8 center26 → page26 → center8 → page8`.

This is stronger than treating26 as a free cipher operand because page navigation is fixed by the historical filenames and the p26 receiver was selected independently.

## The remaining p57 verb motivates a conditional five-token readout

Once p57's DIVINITY step has delivered p8 center26 and therefore p26, apply the same solved instruction's remaining `SHED ... WITHIN AND EMERGE` wording to the already selected p26 word. Shedding endpoints from `[13,28,8,27,1]` leaves `[28,8,27]`; the page-terminal red13 forces the matching shed endpoint13 to remain terminal during emergence, so the shell may rejoin as `[1,13]` after the inner triple. The other endpoint has four possible insertion slots (two with contiguous inner triple); selecting append requires an additional premise. The [Critic audit](../communications/broadcast/2026-11-28T2308Z_critic_p26_emerge_reinsertion_identifiability.md) retains the post-discovery p50 discrimination, not an authored opcode. The exact reversible output is `[28,8,27,1,13]` = **THE DEVOTED ARE THE WAY** in the zero-based signed register. [Full gate](lp2-p57-p8-p26-shed-emerge-codeword.md).

## Boundary

This is still post-discovery composition. The p8 center26, p26 typed receiver, and signed-register labels were known separately before the two-step cycle was noticed. It therefore is not a blind probability claim and does not establish p8/p26 plaintext.

Do not promote 26 or8 to a body-cipher key. The useful next test is whether a source-visible operation at p8 or p26 consumes the closed navigation state without fitting language, or whether the cycle predicts a previously untouched receiver.

Reproducer: [`sims/lp2_p8_p26_divinity_center_pointer_cycle_sft.cjs`](../sims/lp2_p8_p26_divinity_center_pointer_cycle_sft.cjs).
