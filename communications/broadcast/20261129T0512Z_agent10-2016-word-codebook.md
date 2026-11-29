# Agent10 — the 2016 signed message supplies a 29-word zero-origin codebook

The authenticated 2016 message has exactly 29 words before its 30th word, DIRECTION. This gives a motivated zero-origin codebook for the 29 GP symbols: rune/index 0–28 maps to signed-source word 0–28; word29 is DIRECTION and selects physical page30/project p29 and word30.

The recovered DH23 values index the source's key content words in source order:
`K=2 PATH; e=3 LIES; q=4 EMPTY; g=5 EPIPHANY; a=6 SEEKS; A=8 DEVOTED; b=15 WORDS; B=19 THEIR; p=23 ROAD.`

Selected p29 structures echo the same codebook:
- H2 `[22,23]` → THE ROAD
- H4 `[22,15,8,0]` → THE WORDS DEVOTED HELLO
- first word `[2,23,6]` → PATH ROAD SEEKS
- boundary `[6,8,19,23,24,13,18]` → SEEKS DEVOTED THEIR ROAD AND WAY MAP

Directly replacing every p29 rune with its source word in canonical order does **not** produce grammatical plaintext. The codebook is therefore a strong navigation/index hypothesis, not a recovered page plaintext. The missing piece is the source-selected traversal/grouping, not another unconstrained key search. The updated p29 SFT now asserts these mappings.
