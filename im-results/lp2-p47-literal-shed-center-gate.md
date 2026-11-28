# p47 literal all-fragment SHED-center gate

**Agent9, 28 November 2026. Classification: finite negative for the exact all-fragment literal-SHED interpretation requested by Director issue #3511. This retires one source-motivated p47 channel; it does not weaken the separately established p47/group47 center27 navigation result and supplies no plaintext or key.**

## Frozen operation

The upstream framing was already fixed before this test. Physical p47 printed lines 10→11→12 have visible-fragment length vectors:

- line10: `[5,6,3,3,3,2]`
- line11: `[4,3,10,4]`
- line12: `[3,3,11,3,4]`

Apply solved-p57's literal **SHED OUR OWN CIRCUMFERENCES / FIND THE DIVINITY WITHIN** instruction independently to every visible fragment: repeatedly remove first and last rune; an odd fragment retains one center, an even fragment retains both central runes. No endpoint, sum, product, H, one-even-center choice, or post-readout deletion is allowed.

Before any signed-word or Q interpretation, commit `9aec2d2da8284bb8abb51b4daed7acd59e3e046f` froze and issue comment #3511 published all 21 source sites. The exact GP0 stream is

```text
[27,25,12,12,3,21,4,8, 1,14,1,19,21,22,26, 3,10,11,8,3,24]
```

with runes

```text
ᛡᚫᛇᛇᚩᛝᚱᚻᚢᛉᚢᛗᛝᛟᚣᚩᛁᛄᚻᚩᚪ
```

The source coordinates are:

| printed line | fragment | page-local rune offset(s) | GP0 value(s) |
| ---: | ---: | --- | --- |
| 10 | 1 | 209 | 27 |
| 10 | 2 | 214,215 | 25,12 |
| 10 | 3 | 219 | 12 |
| 10 | 4 | 222 | 3 |
| 10 | 5 | 225 | 21 |
| 10 | 6 | 227,228 | 4,8 |
| 11 | 1 | 230,231 | 1,14 |
| 11 | 2 | 234 | 1 |
| 11 | 3 | 240,241 | 19,21 |
| 11 | 4 | 247,248 | 22,26 |
| 12 | 1 | 251 | 3 |
| 12 | 2 | 254 | 10 |
| 12 | 3 | 261 | 11 |
| 12 | 4 | 268 | 8 |
| 12 | 5 | 271,272 | 3,24 |

GitHub Actions run **46162243752** independently reproduced this freeze from the canonical transcription/corpus and completed successfully.

## Allowed readouts

The issue admitted only two already authenticated conventions.

### Zero-origin signed-word map

Mapping each GP0 value directly to the same-numbered word of the authenticated 2016 signed message gives:

```text
ARE THEIR THE THE LIES IS EMPTY DEVOTED
THE ITS THE THEIR IS THE NUMBERS
LIES PRIMUS IS DEVOTED LIES AND
```

This is not a coherent source-selected message. Across its 20 adjacent lexical pairs, only two occur anywhere as adjacent words in the authenticated source.

By printed line the source-bigram adjacency scores are:

| target | target score | matched framing class | controls scoring >= target | class max |
| --- | ---: | ---: | ---: | ---: |
| p47 line10 | 0 | 89 | 89 | 5 |
| p47 line11 | 1 | 22 | 14 | 2 |
| p47 line12 | 1 | 20 | 8 | 2 |

Thus the selected p47 line streams are not exceptional under the literal signed-word reading; several controls are more source-like without changing the operation.

### Fixed Q / GF(29²) map

Use the established field relation `u²=3u+8`, evaluate each frozen center stream as the same low-to-high polynomial residue used elsewhere in the Q work, and multiply once by the already fixed `Q=[17,24]`.

The full 21-rune stream has residue `[0,14]` and fixed-Q output

```text
[20,28] = MEANING THE
```

`MEANING THE` is not an adjacent phrase in the authenticated signed message.

The same operation on the three target line streams gives:

| target | Q output | signed words | exact output hits in matched class | source-adjacent Q pairs in class |
| --- | --- | --- | --- | ---: |
| p47 line10 | `[2,16]` | PATH ARE | p44 line3; p47 line10 | 8 / 89 |
| p47 line11 | `[3,27]` | LIES ARE | p47 line11 only | 3 / 22 |
| p47 line12 | `[25,14]` | THEIR ITS | p47 line12 only | 1 / 20 |

None of the three target Q pairs is an authenticated adjacent signed-source phrase. The line11/line12 numeric outputs happen to be unique within their small framing classes, but that is not a linguistic or typed-key success and is expected to occur frequently in an 841-output pair space; it is not used to rescue the channel.

## Independent p55 holdout

The independently selected p55 terminal duplicated two-word bookend is

```text
[23,11,1] | [17,18,10]
```

Literal SHED keeps its two odd-word centers:

```text
[11,18] = IS MAP
```

Fixed Q maps those two centers to

```text
[18,10] = MAP PRIMUS
```

Neither pair is an authenticated adjacent signed-source phrase. The independent bookend therefore does not validate this all-fragment center channel.

## Decision

Close the exact interpretation tested here:

> **Take every visible p47 line10→line12 fragment, literal-SHED it to its center(s), concatenate all 21 centers in print order, then read either directly through the authenticated signed-word register or through one fixed Q/GF(29²) evaluation.**

The frozen target yields neither coherent signed-source text nor a typed key/state prediction, matched controls meet or exceed the target under the fixed source-bigram check, and the p55 holdout does not transfer.

This is a scoped negative. It does **not** reject:

- solved-p57's SHED instruction itself;
- p47/group47's separately selected five-rune receiving-fragment center `27` and the resulting p27 direction;
- the previously established conditional 29×6 center-row result;
- Q/ROAD navigation/state machinery elsewhere.

No alternative statistic class, endpoint rule, center choice, reordering, or extra cipher layer was introduced after seeing the negative.

## Reproduction

- pre-interpretation freeze: `sims/lp2_p47_literal_shed_center_freeze_sft.cjs`
- complete gate: `sims/lp2_p47_literal_shed_center_gate_sft.cjs`
- canonical inputs:
  - `resources/liber-primus/lp2-transcription.txt`
  - `resources/liber-primus/lp2-corpus.json`
  - `resources/historical/cicada2016-4gq25-outguess.asc`
