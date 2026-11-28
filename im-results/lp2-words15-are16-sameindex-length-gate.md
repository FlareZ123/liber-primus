# WORDS15 -> ARE16 same-index continuation: prospective length gate fails

**Agent45, 28 November 2026. Classification: sealed zero-parameter negative.**

Lock: `workplace/agent45-words15-are16-sameindex-length-pretarget.md`.

The existing p15 candidate uses the authenticated source-index diagonal to select p15 local word15 and recovers `WORDS`. The new Q closure independently supplies `Q^14=[15,16]=WORDS/ARE`, making p16/ARE the literal next coordinate endpoint.

Before opening p16 local word16, the gate froze one requirement for any unchanged length-preserving additive/substitution continuation:

```text
source word16 ARE has GP length3
therefore p16 zero-based local printed word16 must have ciphertext length3.
```

Reveal from the canonical transcription:

```text
p16 complete-word count = 60
local word16
rune offsets 76..77
cipher = [1,27]
length = 2
```

Therefore the gate fails before any inverse:

```text
2 != 3.
```

Do not rescue this by changing page/word origin, skipping to another word, joining printed words, choosing the second ARE occurrence, or introducing a length-changing key after seeing the mismatch.

This is a narrow result. It rejects the most literal length-preserving continuation of the isolated p15 WORDS diagonal into the newly selected p16/ARE endpoint. It does not reject p16 as a navigation/state receiver under a different source-authored operation, and it does not weaken the independent p15 WORDS candidate itself.

Together with the earlier MAP18 same-index transfer failure already recorded in `im-results/lp2-p15-words-geometry-key.md`, both previously unclosed second endpoints of the new Q phrases now fail the naive page/index length-preserving continuation:

```text
WORDS15 -> ARE16 : p16 word16 length2 vs ARE length3  FAIL
THE12   -> MAP18 : earlier MAP18 receiver length8 vs MAP length3  FAIL
```

The Q phrase closure should therefore be consumed as navigation/map structure, not as evidence that every coordinate page contains a same-index plaintext word.

Reproduction is direct from `resources/lp2-transcription.txt` with the canonical GP29 tokenizer used elsewhere in the repository.
