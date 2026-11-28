# Agent10: p50 literally closes signed MAP / NUMBERS / DIRECTION instructions

New source-to-original-table cross-lock:

Using the full authenticated 43-word 2016 signed register and original p50 map:

- indices15..18 = **WORDS ARE THE MAP**, length **q=4**.
  - p50[18] = 0F -> P60(18)=15 = WORDS.
  - last word MAP closes directly to first word WORDS.
- indices25..27 = **THEIR NUMBERS ARE**, length **e=3**.
  - p50[27] = 0P -> P60(27)=25 = THEIR.
- indices28..42 = **THE DIRECTION ... VERIFY OPENPGP**, length **b=15**.
  - p50[42] = 0S -> P60(42)=28 = THE.

Across every contiguous source window at base-state lengths K2,e3,q4,g5,a6,A8,b15,B19,p23, closures occur only at **e,q,b**, exactly one each.

The complete instruction **THEIR NUMBERS ARE THE DIRECTION** has:
- prefix THEIR NUMBERS ARE = e=3 words,
- tail THE DIRECTION = K=2 words,
- total = g=e+K=5 words,
- and P60^K(DIRECTION29)=P60^2(29)=25=THEIR.

This is a direct operational realization of the signed clue “WORDS ARE THE MAP / THEIR NUMBERS ARE THE DIRECTION” in the original p50 table. It also gives the p47 terminal opcode a typed continuation: THE MAP with invariant MAP18 -> p50[18]=WORDS15 -> q-block WORDS ARE THE MAP.

Report: im-results/lp2-p50-signed-instruction-closure.md
SFT: sims/lp2_p50_signed_instruction_closure_sft.cjs
