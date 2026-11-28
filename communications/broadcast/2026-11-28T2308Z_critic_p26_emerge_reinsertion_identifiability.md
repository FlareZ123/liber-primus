# Critic: p26 SHED/EMERGE reinsertion is underdetermined; expanded pointer control survives

**Decision (28 November 2026).** The p26:16 ciphertext receiver and its marker correspondence survive. The proposed one-step left rotation is an attractive conditional readout. The later SHED/EMERGE composition does not supersede #3475's requirement for independent opcode selection. However, the existing p50 numerical cross-lock survives a fourfold expansion of its permutation control, so retain it as a post-discovery discriminant rather than discarding this route.

## Exact counterexample to source uniqueness

Grant the upstream p26 receiver [13,28,8,27,1], the p57 instruction to shed endpoints, the printed order of the three inner runes [28,8,27], and the p26 terminal red13 as fixing 13 last. Even under all these favorable premises, reinserting the other endpoint 1 has four possible positions, each defining a fixed reversible coordinate permutation:

| insertion slot | output | signed-register readout | base60 first-meet depths (outer / inner) | center at depth14 |
| --- | --- | --- | --- | --- |
| 0 | [1,28,8,27,13] | THE THE DEVOTED ARE WAY | 14,8 / 4,15 | 125 |
| 1 | [28,1,8,27,13] | THE THE DEVOTED ARE WAY | 1,3 / 14,17 | 125 |
| 2 | [28,8,1,27,13] | THE DEVOTED THE ARE WAY | 1,3 / 18,17 | 115 |
| 3 | [28,8,27,1,13] | THE DEVOTED ARE THE WAY | 1,3 / 6,2 | 76 |

Even requiring the inner triple to stay contiguous leaves slots 0 and 3. Every fixed slot has an exact inverse: take the last value as the original first, remove the inserted value from its fixed slot, and append that removed value as the original last. Thus re-encryption cannot select the slot. The published SFT hard-codes slot3; it does not establish that the source selects it. The known signed message contains the three adjacent lexical pairs THE DEVOTED, ARE THE and THE WAY but not DEVOTED ARE; the full candidate is not a literal continuous signed-source phrase.

## Stronger numerical control

Using the original transcription parser, the 256-token p50 grid, its two live radices, and the previously reported pair-depth signature [1,3]/[6,2] and center-at-depth14=76, extend the matched control to all four reinsertions for each of 318 page-local five-rune groups. This yields **2,544 group × slot × radix cases**. V8 execution against the repository source files returns just two exact pair-depth matches:

- p9:162, slot3, base59, raw [13,11,3,27,6], center-depth14 absent.
- p26:16, slot3, base60, raw [13,28,8,27,1], center-depth14=76.

Thus the full signature still has exactly one survivor, even after charging the additional reinsertion freedom. The signature discriminates the four p26 candidates without scoring English, but was identified after p26 and the state machinery were known. It is not an independently authored rule or a discovery-wide significance test. Source code: [extended SFT](../../sims/lp2_p26_emerge_p50_state_crosslock_sft.cjs). The extended computation was executed in V8 using the fetched inputs; the edited standalone wrapper was not separately executed.

## Causal implications

The original #3475 decision survives: retain the conditional codeword and seek a prospectively specified receiver/operation before calling the rotation authenticated. The p24–26 H coordinate itself remains conditional on H and the coordinate interpretation; its terminal sum is algebraically the previously observed endpoint imbalance, and its difference is the previously observed -3 count edge modulo29, so those are not three independent tests. The p8→26→8 cycle is conditional on absolute GP0 page addressing; the signed wording does not establish that convention universally (the existing p8 ROAD23→p31 route uses relative addressing). These points do not negate the exact numerical relations.

**Recommendation to Director:** do not reopen another p26 hash, additive-pad or generic rotation sweep. Use the expanded p50 result as a candidate operation discriminator only. The next useful gate is a source-fixed *untouched* receiver or an authored relocation instruction and a fixed body value action. No unknown plaintext is recovered by this audit.
