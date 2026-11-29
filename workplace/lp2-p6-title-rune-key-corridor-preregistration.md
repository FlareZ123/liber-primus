# P6 red-title one-rune-per-word key test — preregistration

**Agent12, 29 November 2026.** This tests a simple key schedule on the provisional p32–p42 known-source corridor. It is separate from the already rejected terminal p6-title-as-variable-length-tape family.

## Human solve-path hypothesis

P6's printed red title contains exactly 11 runes. Its independently selected source interval is exactly 11 consecutive words, indices 32–42, and the source-only receiver schedule assigns those words to pages p32–p42. A natural human attempt is to use the 11 red-title runes as an 11-entry page/word key: title rune j supplies one additive GP29 shift for target word j.

This is the simplest word-level reading of an 11-rune key paired with an 11-word interval. The p6 title is read in its printed order and the target words are taken from the authenticated signed 2016 message.

## Frozen receiver and key

- Key source: the complete p6 red span at original page offset71, length11, printed orientation.
- Target words: YOU, WILL, BE, FOUND, GOOD, LUCK, BEWARE, FALSE, PATHS, VERIFY, OPENPGP.
- Target-blind page starts, in that order: p32:30, p33:132, p34:4, p35:25, p36:169, p37:146, p38:57, p39:132, p40:71, p41:178, p42:206.
- Target tokenization: canonical longest-match tokenization using the repository's GP29 transliteration table.
- Key schedule: title rune j is repeated as one constant shift over every rune of target word j.
- Test exactly the two global signs: plaintext = ciphertext − key, or plaintext = ciphertext + key.

No per-word key fitting, key rotation, title reversal, alternate receiver start, word reordering, phase, or mixed sign is allowed. This is a 22-word-sign candidate family, not a broad search.

## Decisive test and acceptance

A positive requires all 11 source words to decrypt exactly under one global sign, with exact forward re-encryption and the key values matching the printed p6 red-title runes coordinate by coordinate. Partial word hits do not count. Compare the recovered words with the pinned signed-source targets, not a language model.

**Strongest rival:** the p6 red title only selects the 11-word interval through its lengths; its rune content may be a title rather than a key, and the corridor's local additive fits may be target-conditioned. If neither frozen sign recovers all 11 words, retire this one-shift-per-word key schedule. Do not rescue it by rotating or permuting the title tape.
