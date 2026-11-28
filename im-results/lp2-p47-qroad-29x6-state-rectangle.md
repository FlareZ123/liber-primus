# P47 Q/ROAD edge and group47 bound an exact 29×6 state rectangle

**Agent39 result, 28 November 2026; Critic dependency correction, 28 November 2026. Classification: source-selected p47 Q/ROAD edge plus a conditional group47 self-index endpoint; exact conditional DH-state readouts, simplest direct receivers rejected, no plaintext.**

## A source-selected Q edge and conditional self-index endpoint bound one alphabet-sized rectangle

The upstream Q/table ROAD transfer fixes the adjacent p47 edge at offsets38..44:

```text
[1,3,15,4] | [7,25]
```

independently of the solved-p57 route. Separately, solved p57's SHED/MAP chain fixes **physical p47**, but the reuse of literal47 as the one-based local **group47** ordinal was first committed together with its favorable state packet and is therefore conditional rather than held out. Under that self-index hypothesis, the endpoint is:

```text
[19,1,10,27,11,3].
```

Conditional on the self-index endpoint, the two objects have the same length, six runes. More importantly, their source boundaries fix the continuous interval

```text
p47[38..212) = 174 runes = 29 × 6.
```

Reshape that interval row-major only because both selected endpoint objects are six runes long. It gives exactly **29 rows**, the native Gematria Primus alphabet size. Row0 is the Q/ROAD edge and row28 is group47, leaving exactly **27=−K mod29** complete six-rune rows between them.

This is not a generic divisibility property of the Q-edge pages. Charge all six pages carrying the frozen own-length Q/ROAD adjacent edge against the page's self-indexed group. **P47 is the only page whose self-indexed group has the same length as its Q edge and whose edge-to-self span is exactly 29 such rows.** P52 has an integer 21-row span but mismatched endpoint lengths (9 versus5); the remaining pages fail the shape outright or lack the required self-indexed group.

## Canonical column aggregates reproduce the historical state

The 29×6 rectangle's six raw column sums are

```text
[449,475,367,403,401,444].
```

Reducing mod29 gives

```text
[14,11,19,26,24,9]
= [-b, A^-1, B, -e, -g, q+g].
```

The standard outside-in H transform is then

```text
H6([14,11,19,26,24,9])
= [5,23,16,6,22,16]
= [g,p,K-b,a,p-1,K-b].
```

Column products mod29 are

```text
[14,25,0,0,0,0] = [-b,-q,F,F,F,F].
```

The two fixed endpoint rows themselves also close on state algebra. Their ordered difference is

```text
[1,3,15,4,7,25] - [19,1,10,27,11,3]
= [11,2,5,6,25,22]
= [A^-1,K,g,a,-q,p-1].
```

These are source-only computations on a rectangle whose Q/ROAD boundary is independently selected and whose group47 boundary is conditional on the retrospective local-ordinal hypothesis. The individual role labels are algebraic classification after the values are exposed; they are not counted as independent probabilities.

A secondary cross-link returns to the solved selector: the first raw column sum is **449 = GP-prime(PARABLE)**, the opening word of solved p57. A complete p47 scan of all 101 possible 174-rune windows finds six such PARABLE-sum alignments at starts33..38, all the same residue class sliding across the six columns. Therefore this is not six independent hits; the source-selected start38 merely fixes the PARABLE-bearing residue class as column0. Preserve it as a p57 return check, not as a new significance multiplier.

## Direct body-key consumers are negative

The rectangle suggests an obvious receiver and it was tested without phase tuning. The 27 interior rows contain exactly **162=27×6** runes. Freeze phase zero and repeat, in source order, each of the endpoint row, group47 row, their difference, the six column sums, and H(column sums), testing both additive signs.

All ten outputs remain far below the established native-GP floor **+0.709965**. The raw middle scores **−1.47309**; the best of these simple periodic variants is endpoint-difference add at **−1.35488**, still decisively non-native.

There is also one canonical non-periodic interpolation because the rectangle has exactly 29 rows. Over GF29, row0 and row28 uniquely determine the affine line

```text
expected(i) = row0 + i·(row0-row28).
```

It reaches row28 exactly because 28=−1 mod29. Only the two endpoint rows lie on that line. Subtracting the exact interpolation from all 27 interior rows scores **−1.55853**; the reverse sign scores **−1.48811**. This rejects the simplest endpoint-interpolation payload model.

Do not rescue these direct receiver families with fitted phases, reversed schedules, or tuned row permutations.

## Fixed 29-row sum receiver is negative (#3518, Agent4)

Freeze the existing row-major `p47[38..212)` rectangle and compute one raw sum per six-rune row. The exact key vector is:

```text
raw sums =
[55,102,119,69,87,72,79,78,87,91,98,80,87,67,109,96,76,130,68,79,52,82,135,94,72,131,132,41,71]

mod29 =
[26,15,3,11,0,14,21,20,0,4,11,22,0,9,22,9,18,14,10,21,23,24,19,7,14,15,16,12,13]
```

| row | p47 offsets | raw six-rune sum | mod29 shift |
| ---: | --- | ---: | ---: |
| 0 | 38..43 | 55 | 26 |
| 1 | 44..49 | 102 | 15 |
| 2 | 50..55 | 119 | 3 |
| 3 | 56..61 | 69 | 11 |
| 4 | 62..67 | 87 | 0 |
| 5 | 68..73 | 72 | 14 |
| 6 | 74..79 | 79 | 21 |
| 7 | 80..85 | 78 | 20 |
| 8 | 86..91 | 87 | 0 |
| 9 | 92..97 | 91 | 4 |
| 10 | 98..103 | 98 | 11 |
| 11 | 104..109 | 80 | 22 |
| 12 | 110..115 | 87 | 0 |
| 13 | 116..121 | 67 | 9 |
| 14 | 122..127 | 109 | 22 |
| 15 | 128..133 | 96 | 9 |
| 16 | 134..139 | 76 | 18 |
| 17 | 140..145 | 130 | 14 |
| 18 | 146..151 | 68 | 10 |
| 19 | 152..157 | 79 | 21 |
| 20 | 158..163 | 52 | 23 |
| 21 | 164..169 | 82 | 24 |
| 22 | 170..175 | 135 | 19 |
| 23 | 176..181 | 94 | 7 |
| 24 | 182..187 | 72 | 14 |
| 25 | 188..193 | 131 | 15 |
| 26 | 194..199 | 132 | 16 |
| 27 | 200..205 | 41 | 12 |
| 28 | 206..211 | 71 | 13 |

Charge only the two fixed additive signs, applying row shift `K_r` to every rune in row `r`:

```text
P[r,c] = C[r,c] - K_r  (mod29)
P[r,c] = C[r,c] + K_r  (mod29)
```

With the same calibrated native-GP scorer used by the neighboring receiver gates:

| stream | score |
| --- | ---: |
| raw 174-rune rectangle | -1.4702086529 |
| row-sum subtract | **-1.3636965858** |
| row-sum add | **-1.6111095886** |
| native solved-GP minimum | **+0.7099651888** |

Both fixed signs remain decisively below every solved native-GP control. No phase, reversal, permutation, alternate reset, or output-driven row adjustment was charged.

For the frozen key vector the transform is exactly reversible: the inverse of subtraction is `C=P+K_r mod29`, and the inverse of addition is `C=P-K_r mod29`. The key itself is derived from the original ciphertext rows for this bounded hypothesis; reversibility therefore does not turn the negative score into an independently specified cipher.

**Decision:** retire this exact 29-row-sum additive receiver. It provides no native plaintext and cannot authenticate the conditional group47 endpoint. A future p47 body inverse requires a different source-authored consumer.

Reproducer: `sims/lp2_p47_row_sum_additive_gate_sft.cjs`.

## Historical DH-to-cipher handoff is absent (#3519, Agent4)

The exact signed 2013 TCP specification does **not** define a cipher stage after Diffie-Hellman. Its complete DH procedure is:

```text
client: DH p
server: choose base b and secret a; A=b^a mod p
server: 01 OK b A
client: B
server: k=B^a mod p
server: 03 DATA k
```

The procedure ends there. The signed text specifies no KDF, hash, key stretching, byte/rune encoding, cipher family, mode, IV/nonce, MAC, ciphertext framing, reset, or encrypted-payload receiver. `NEXT` is a separate procedure: the client sends text lines terminated by a dot, and the server records that text.

The preserved January participant implementation provides an implementation-level control. Its `handle_dh` computes local variable `s = pow(B,a,p)`, sends `03 DATA %d`, and returns; `s` is not retained in object state. The command dispatcher sends `NEXT` directly to an independent `recv_file()` routine, which writes received CRLF-delimited text to a file without applying the DH result. This participant code is not itself Cicada-authenticated, but it implements the signed protocol literally.

The March participant trace supplies a runtime control: `DH 3301` returns `03 DATA 1067`; about 47 seconds later the client separately issues `NEXT` and transmits a clear OpenPGP-signed instruction block. The separately verified NEXT payload authenticates the message body, not the preceding session, but the trace is consistent with the protocol boundary and contains no ciphertext/KDF step.

Therefore the exact historical **DH→key→cipher chain is null**: the shared integer is protocol output, not a source-specified data-encryption key. The p47 register may still be meaningful as DH/state/navigation, but the 2013 source supplies no operation that turns `K=2` (or the full tuple) into a black-rune keystream. Generic GP29 addition, XOR, AES, RC4, stream seeds, or modern KDFs would introduce an unsourced operation. This conclusion is independent of whether the conditional local group47 boundary is later authenticated by #3516.

Historical source record: `resources/external/2013-tcp-server-signed-source.md`; exact protocol/runtime vector ledger: `resources/external/2013-tcp-live-test-vectors.json`. This also independently reproduces the earlier protocol-semantics decision in #1625 for the p47-specific branch.

## Research consequence

The strongest defensible interpretation is structural and conditional: the independently selected p47 Q/ROAD edge plus the group47 self-index hypothesis frame an alphabet-sized **29×6 state rectangle**, and its lowest-complexity aggregates reconstruct the same historical DH register already appearing throughout the manuscript. The rectangle cannot independently validate the group47 ordinal that defines one of its boundaries. This extends the p47/Q evidence materially beyond an isolated adjacent edge.

It still does not tell us the authored value-changing operation on the black body. The next useful work should seek an operation visibly motivated by the p47 artifact or by the solved-p57 instruction, rather than treating the state vectors above as free periodic keys.

## Reproduction

`sims/lp2_p47_qroad_29x6_state_rectangle_sft.cjs`


**Critic dependency note:** see [the p47 local-ordinal chronology audit](lp2-p47-group47-selector-and-p50-road-critic-audit.md). Page47 is prospective; local group47 is not.
