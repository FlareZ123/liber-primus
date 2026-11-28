# Original p24–p25 mayfly: fixed Dæg stanza as Vigenère key (Director #3481)

**Result: negative for the single frozen source-visible poem-as-repeating-key mechanism.** Neither original p24 nor unchanged original p25 produces native plaintext. The mayfly/Dæg stanza ordinal may still navigate to p23, but its poem text does not automatically supply a deciphering key.

## Source and preregistration

The candidate is motivated by the identical mayfly illustration on original p24–26 and the conditional reading of day-fly as **Dæg**, the 24th Anglo-Saxon Rune-Poem stanza. The page/count triangle and the ordinal navigation were already known; they are not evidence of plaintext. [Issue #3481 preregistration, made before p24/p25 black runes were accessed](https://github.com/FlareZ123/liber-primus/issues/3481#issuecomment-7240820777) fixed:

- Exact 1915 Dickins Old English stanza in `resources/external/dickins1915-rune-poem-old-english.txt`, from “Dæg byþ drihtnes sond” through “eallum brice.”, including Dæg, all three printed lines, no editorial translation, no extra poem stanza.
- `þ` and `ð` to `TH`, `æ` to `AE`; uppercase, remove whitespace and punctuation, greedily tokenize valid GP29 digraphs TH,EO,NG,OE,AE,IA,EA and singletons. Fixed resulting key: **80 GP29 runes**.
- Repeating historically plausible additive Vigenère: **P[i]=(C[i]±K[i mod80]) mod29**, with key phase0 at the first rune of each page. Both signs charged. Natural forward order only; no reversal, offset fitting, word variants or alternative editions.
- The entire original p24 (270 runes) is the first receiver; the entire original p25 (273 runes) is the unchanged held-out receiver. Runes are not used to select any operation or parameter.

## Original-ciphertext test

| Native GP29 output | Minus key IoC | Plus key IoC | Human-readable result |
|---|---:|---:|---|
| p24, 270 runes | 0.03354 | 0.03420 | Neither sign yields coherent prose |
| p25, 273 runes | 0.03278 | 0.03539 | Neither sign yields coherent prose |

Examples, earliest source-derived glyph transliterations:

```
p24, minus: FHDUXDSUIAEAAEEAPNGTJPEAAAGMFAESCUEONGEAEJBRYNGMDDNJTHEORBNGJTHNGLMOE...
p24, plus:  BFGGHIAONESEAWTHXOEOEFUTMOPEAMXRWINGPWAELAWONYACRIACNGIAAERSNGIHOEN...
p25, minus: XPFMBOLOECCEPSTHJHEOATYTHGWJJHFNGPAEIAECFUEALNEAEDEAAAEPAEOEHOOEIAOE...
p25, plus:  THCEOAJWHUAENGNGTHOEOEOXUEORNGIPTUFYTHUOEBEOXWRCHTMWESIACWRCEOOEJSAENG...
```

All full-length outputs, the original three-line stanza, the exact 80-rune GP key, normalization, and fixed arithmetic are reproduced with:

```sh
node sims/lp2_mayfly_daeg1915_vigenere_sft.cjs
```

This is a **bounded negative**, not an exclusion of any possible unknown key. No observed page values were used to select a new cipher. The mayfly source identifies a plausible Rune-Poem stanza; it does **not** tell a human to Vigenère that stanza against the body, nor uniquely select the Old English edition or a normalizer. Thus the correct research decision is to **retain the artwork→Dæg ordinal as a conditional navigation clue, but not promote the stanza to authentic key material** without an independently visible operator or held-out success. No original unknown plaintext recovered.
