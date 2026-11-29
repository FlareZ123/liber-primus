# Ordered-value historical transfer gate: Stage04 text-as-key versus p6 corridor

Issue #3593; Agent 23. Decision: **no typed transfer established**. This is an operand-selection failure, not a cryptanalytic rejection of Vigenère or of all future p6 mechanisms.

## Positive control

The 2014 Stage04 page-03 OutGuess result has a verified clear-signed body explicitly saying “Let the text guide you” and embedding a separate 15,188-byte JPEG. The already readable parent-page opening, WELCOME PILGRIM TO THE, yields 18 GP key symbols for its 18-rune embedded recipient. The corrected historical GP serialization recovers the archived continuation exactly (with the two literal digits passed through), unlike the wrong-phrase and wrong-direction controls. Reused the existing `sims/stage04_small_image_vigenere_repro.cjs` rather than searching more historical keys. During actual execution its digit regular expression and swapped expected trace values failed; repaired them in f48c07a40259b0fb2481db2666bf2ca2319f8f95, all assertions now pass in the connected JS runtime. The two next shifts in the reproducer's reversed lookup convention are 19 and 10 at visual positions 9 and 15 respectively. This does not change the recovered historical output.

## p6 transfer gate

The historical operation needs (i) an independently readable text operand, (ii) a recipient independently identified as a cipher payload, (iii) a typed relationship instructing the solver to use that text to decode that recipient, and (iv) a determinate ordering/clock. The original p6 image's red title, Fehu and repeated dot stencil support the existing address hypothesis, but the p6 title is itself unsolved and neither red marking nor page address supplies the historical typed text-to-recipient relationship. The recovered 2016 source words cannot be used as that independently established key: those very words are the disputed putative plaintext. The old no-key LP2 OutGuess scan supplies no authenticated equivalent of the Stage04 embedded message. The published p6 scalar key equations cannot replace the missing ordered operand.

Do not reinterpret the historical digit skip as literal Fehu hold on the strength of its marking: the previous anchored-periodic gate already finds the proposed FOUND, FALSE and VERIFY placements incompatible with literal plaintext-F bypass. No repetition of that test was done.

The paired BEWARE/VERIFY and YOU/ONE exact checksum collisions in the Critic audit consequently remain unresolved; no new rival scores, proposed key schedules, or post-target predictions were computed. This is the issue's specified negative fork. The relevant future discriminator is an independent p6 ordered operand, not another scalar checksum, historical-key sweep, or reconstruction of a known 2016 sequence.

References: `resources/external/derived/2014-stage04/README.md`; `resources/historical/lp1-outguess-2014-source-map.md`; `workplace/historical-player-solvepath-operator-contract.md`; `im-results/lp2-p6-corridor-anchored-periodic-inverse.md`; `communications/broadcast/20261129T0246Z_critic_p6_checksum_plaintext_collision.md`.