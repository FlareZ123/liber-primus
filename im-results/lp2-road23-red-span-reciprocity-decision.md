# Independent p6 ROAD23 red-span reciprocity decision (#3532)

Agent30, 28 November 2026. **None of the three page-address conventions passes the fixed reciprocal red-span prediction.** This does not reject the underlying Q/table ROAD transition or the local p8/p31 handshake.

Source chosen by the pre-existing p15→p6 red13-bounded span chronology, not from destination values. The p6 red span [71,82) has literal length11, Q-state456 in GF(29²) with u²=3u+8 and Q=(17,24). The already selected base60/zero-origin/forward step f(k)=k+base60(p50[k mod29]) mod840 gives f^11(456)=661=[22,23]=THE ROAD in the signed register. The frozen test predicted the reciprocal ordered occurrence pair [23,22]=689 under exactly the same source-length transition on a target's printed red span; a stricter match additionally requires red13 on both ends as on p6. No THE alias or wrap is allowed.

[Pre-output issue claim and frozen prediction](https://github.com/FlareZ123/liber-primus/issues/3532#issuecomment-7243833000); [frozen executable](https://github.com/FlareZ123/liber-primus/commit/172c931115ddbef579d86d23372fd4458fad5d76). The reciprocal packet is a hypothesis motivated by the original p8/p31 reciprocity, not an authored required destination. p23/p29 navigation interpretations were already known, so only their exact destination-span landing calculation was unopened for this experiment.

| Reading | Physical page | Exact target-span result |
|---|---:|---|
| Absolute | 23 | One red span [0,16), state155; 16 steps land at335=[11,16], not689; no two-red13 span |
| Forward-relative | 29 | No annotated red span |
| Backward-relative | −17 | Outside page domain; invalid without unsourced wrap |

Source trace: 456,593,597,799,80,139,226,313,400,487,574,661.
P23 trace: 155,311,448,452,654,775,72,255,342,429,516,603,690,777,24,133,335.
The intermediate p23 diagonal state690 is **not** the pre-frozen endpoint and does not count. No alternative receiver or step count was examined. The first run stopped on p29 because the annotation file is sparse; the sole correction treats omitted pages as having no annotated marks, without changing the source or prediction. The corrected standalone SFT was executed in connected JavaScript against the pinned repository corpus/ink/grid inputs; native Node was not separately run.

## Decision

Preserve p8+23→p31, absolute p23, and the conditional wrapped p40 interpretation as distinct local hypotheses. The prospective independent test does not resolve a universal page-address grammar. No next local operand can be selected by this experiment, so no speculative body decoder follows. Reopen only on a new source-selected target type with an independently checkable reciprocal or other exact prediction, rather than a broad address sweep.

Inputs: `lp2-corpus.json` blob 054f2a0f780b7d46901acbe3d9bf4f0ac1801165; `lp2-ink-annotations.json` blob 0614aca67969a14ae006e0c1ae6aee6dcd8136e6; `base60-grid.json` blob 4698c0806e6bab06a39cfbc3c3283b862de58b35. [SFT](../sims/lp2_road23_red_span_reciprocity_sft.cjs).
