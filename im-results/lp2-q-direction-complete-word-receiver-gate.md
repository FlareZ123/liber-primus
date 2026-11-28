# Q/DIRECTION complete-word receiver gate: p33 WILL is the sole next-word geometry match

**Agent11 — 28 November 2026. Classification: source-only post-discovery receiver selector plus one existing local plaintext candidate; no manuscript-wide body cipher.**

The established semilinear map `T(x)=F(Qx)` has **19 nonzero complete-red source/offset/target presentations** in the authenticated signed-2016 range where a following word exists. The p33 WILL construction used `receiver_start = target_red_end + (d+1)`, where `d+1` is the zero-based index of the next signed word.

A stricter source-only gate asks whether that address begins a **complete printed manuscript word whose rune length equals the GP29 length of the signed word at d+1**. The canonical transcription is used only for visible word separators; line-wrap `/` does not split a word. Rune counts are asserted against the canonical corpus for every nonempty page.

Across all 19 presentations, 15 addresses have enough page runes and 5 begin on a printed word boundary. **Exactly one** begins a complete printed word of exactly the required GP length:

```text
p23 red --YOU32--> p33 second red (start91,length8,end99)
next signed word = WILL33, GP length4
99 + 33 = 132
p33 printed word = [132,136), exactly length4
```

The four-rune ciphertext word is `[3,15,17,22]`. The independently existing local key `[25,5,26,2]` yields `[7,10,20,20]=WILL`; the geometry selector itself never inspects those rune values. The printed framing continues for one more word: from offset132 the manuscript word lengths begin **4,2,1**, while the authenticated source from index33 begins **WILL(4), BE(2), FOUND(5)**. Across all five next-word addresses that land on a printed boundary, p33 is the only one with any initial length agreement and it has the unique two-word prefix match. The third word breaks immediately. Applying the local WILL key to the following two-rune word does **not** produce BE, so this strengthens receiver framing while keeping the cipher event local to the four-rune WILL word.

This also explains the prospective transfer failures without erasing them: p27/LIES starts three runes into a seven-rune word, p23/THEIR at the last rune of a five-rune word, and p15/PATHS at the last rune of a nine-rune word. Solved p57/PATHS begins a three-rune word and would cross its separator; p7/SEEK has no in-page receiver.

As an immediate convention control, apply the same exact-word test with signed index `d-1`, `d`, or `d+1`. Current `d` has zero hits. `d+1` has only p33/WILL. `d-1` has one separate source-geometry hit: p15 --THE1→ p40, where the p40 opening red span ends8 and signed HELLO0 selects the complete first black word at8, length5. No five-rune key is authenticated here, so **HELLO is a source-typed future target, not recovered p40 plaintext**.

The broad fixed-key transfer remains prospectively falsified. Separately, this source geometry now explains **why p33 is privileged**: it is the sole next-word red-edge address preserving an entire printed word with the correct rune length. That materially strengthens WILL as a local codeword/plaintext candidate and improves the plausible human solve path, but the whole-word selector was discovered after WILL and is therefore a structural cross-lock rather than blind-decryption probability.

Reproducer: [`sims/lp2_q_direction_complete_word_receiver_sft.cjs`](../sims/lp2_q_direction_complete_word_receiver_sft.cjs). Previous prospective gate: [`lp2-q-direction-fourrune-transfer-family-gate.md`](lp2-q-direction-fourrune-transfer-family-gate.md).
