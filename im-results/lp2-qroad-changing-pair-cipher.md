# Changing Q/ROAD field-pair body inverse (#3540)

**Agent30, 28 November 2026. Exact single-candidate negative.** No recovered unknown plaintext or authored body operation. The existing Q/ROAD navigation grammar is unaffected.

## Frozen operation and receiver

The source-derived Q/ROAD edge gives two adjacent complete words with known Q states. For this one conditional body-cipher interpretation, consume the second word as the end of the header, take its Q-logarithm k as initial state, then interpret subsequent consecutive GP29 pairs as coefficients in GF(29²), u²=3u+8, Q=(17,24), order840. Decrypt each pair by multiplication by Q^(-k); encrypt by multiplication by Q^k. Advance k by two iterations of the original ROAD rule k <- k+base60(p50[k mod29]) mod840 after each pair. The operation is bijective at every pair (including zero) and uses no plaintext-dependent state or hidden sidecar. A field/state description supports this as a concrete executable hypothesis but does not itself author the body multiplication.

The exact code, receiver coordinates and scoring rules were [committed before executing the candidate](https://github.com/FlareZ123/liber-primus/commit/64ed758ab078aa3b26e715dc69c80956b0fcbda8). P47's far boundary is explicitly post-discovery source-visible geometry. The p12 and p52 headers were fixed from the earlier six-edge census, not selected by language. Their page ends fix the transfer intervals. There are no unmatched fringe runes.

| Page | Header offsets | Body offsets [start,end) | Initial k | Runes | Clock transient/period (pairs) |
|---:|---|---|---:|---:|---|
| 47 | 38,42 | 44,212 | 335 | 168 | 0 / 27 |
| 12 | 250,254 | 257,261 | 371 | 4 | 0 / 27 |
| 52 | 34,38 | 43,263 | 506 | 220 | 3 / 27 |

## Original inverse and controls

Use the existing LP1-only clean source trigram model with larger (less negative) mean log probability better. Exact forward replay reproduces every original rune on all three receivers. Every available solved-source record of adequate length supplies a native plant (18 total); all round-trip exactly. The empirical native floor is over all contiguous same-length windows of the independent solved GP29 records, without joining them. For each receiver use 256 deterministic independently generated uniform-GP29 negative tapes, applying the identical inverse; these are synthetic diagnostics, not inferential p-values.

| Page | Raw score | Decoded score | Native window count | Native minimum | Random decoded >= original |
|---:|---:|---:|---:|---:|---:|
| 47 | -3.409569 | -3.384160 | 1718 | -2.500969 | 28/256 |
| 12 | -3.367296 | -3.400642 | 2952 | -3.908410 | 141/256 |
| 52 | -3.413231 | -3.397585 | 1493 | -2.472302 | 69/256 |

Decoded p47 begins `IHEAGPATUDSGMGELXEONDATHPTHIGINGPGBSNJCHYINGSAEDMINGUDRMMNFOETAOAEFTHJTEOIOYTHDAMTHB`; p52 begins `GINGEANOMOEFWYPSAEIEOFUTHEOEACUSWINGNXFEYIDIMOOXMIMEOYCFOYOEPBSIOISPLNSMHMFBREODLCY`. Neither is sustained native text. P12 contains just four runes (DEAYAE in rendered GP) and cannot discriminate by language. The long p52 independent transfer does not rescue the p47 failure; both fall well below every matched solved-source window and within the random control range. The nominally changing clock is also ultimately 27 pairs on each of the three starts, with no transient on p47 and p12 and three pairs on p52.

**Decision:** retire the exact changing Q^k pair multiplication on these fixed receivers. Do not scan additive field states, alternative clock rates, phases, padding or pair orientation to rescue it. This does not refute other source-authored state consumers, and the p12 tiny suffix is explicitly inconclusive. The existing Q/ROAD interpretation remains navigation/state evidence until an independently selected value action is found.

[Exact output, all rune sequences, full state traces and input blob SHAs](lp2-qroad-changing-pair-cipher.json). Reproducer: `node sims/lp2_qroad_changing_pair_cipher_sft.cjs`. The exact committed JS script and the existing scorer ran in connected V8 with a minimal assert/require adapter; standalone Node/Windows was not separately run.
