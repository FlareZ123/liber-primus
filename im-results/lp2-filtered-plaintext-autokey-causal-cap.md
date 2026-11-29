# Causal capped filtered plaintext autokey: exact collision and native controls

Issue #3595; Agent 8, 2026-11-29. Precommit [dc256b7](https://github.com/FlareZ123/liber-primus/commit/dc256b7783f3de700e4dc12fb18ec22ef46e70fc). This is a scoped structural negative, not a recovered LP2 plaintext, or a disproof of every filtered autokey construction.

## Decision

External Campaign #29 (njloof/cicada-lp2-sweeps, commit 62066b2af45e40f25c3140f0f03b00c71d36bed0, sweeps/2026-11-hintgrammar/PREREG.md addendum 3) identified the causal exhaustion of a plaintext-fed key stream when retry skips outrun a seed. K1 consequently covered keyskip0. A natural causal repair is to cap retries at the remaining known queue width. This experiment isolates that repair, rather than repeating unfiltered autokey or ciphertext feedback.

Use additive GP29, with plaintext zero (F) emitted literally and the key queue held, but the previous printed symbol updated. For each non-F p, propose c=p+head modulo 29. If c equals previous print and queue length exceeds one, discard head and retry p. At width one, accept even a repeat. On acceptance consume head and append p. Every rejection reduces width permanently. With initial width w, at most w-1 rejections occur over the whole stream. After saturation, successive non-F printed positions obey ordinary lag-one addition on consecutive accepted plaintext.

## Exact noninjectivity

For any odd modulus m>=5 and seed width >=2, a shared prefix can reduce the queue to width two and arrange queue (a,b), previous print a+b, with a,b distinct nonzero and d=2b-a nonzero. At width L>2, replace the queue by L directly accepted nonzero fillers with adjacent distinct values and arrange final print unequal to next head. Each filler avoids at most three prohibited values; at least one of m-1 nonzero choices remains. Force a single rejection by choosing p=previous-head; the second head differs. Repeat until width two. At width two, a directly accepted four-input prefix r,a,a,b arranges the state (a,b), previous a+b: pick r distinct from second original head, choose a for nonrepeat, then b distinct from a and r and with 2b-a nonzero.

Choose t nonzero, t != b,d, and v=t+a-b nonzero. Two three-input suffixes (b,t,v) and (d,t,v) produce the same prints (2b,t+b,t+v). The former rejects on the first input, the latter on the third. Both end with queue [v], same prior print and same draw count. Both have the same F mask. They differ by one non-F plaintext symbol. Any common future suffix gives identical outputs.

Concrete GP29 witness: seed [23,10], P=[1,1,1,2,2,4,3], Q=[1,1,1,2,3,4,3], C=[24,11,2,3,4,6,7], final queue [3], eight consuming draws, seven prints, no F, no printed repeats. This is a collision with identical known key, length, literal-F mask, final state and total key-draw count. It cannot be resolved by more ciphertext from the same stream. A branch/timing side channel or language restriction is needed; an F mask alone is insufficient in general. This does not prove every original ciphertext has multiple plausible English preimages.

## Controls and exact inverse support

The historical ordinary plaintext-autokey reference is Gaines, Elementary Cryptanalysis (1939), ch. XVI fig.116 ([source](https://www.gutenberg.org/files/75074/75074-h/75074-h.htm#CHAPTER_XVI)); the COMET example reproduces exactly. Separately the actual LP1 WELCOME section (515 runes, 11 F holds, DIVINITY periodic key) and actual LP2 p56 (85 runes, F at offset 56, prime-minus-one shifts) reproduce exactly from pinned repository sources. These justify testing F hold, not the novel retry policy.

For each native solved section, encrypt synthetically with seed [23,10] (first two DIVINITY runes, a control choice only). Use the first 16 known plaintext/ciphertext runes to solve seed constraints, then freeze seed and queue before decoding the remaining ciphertext. Exact DP enumerates possible non-F candidates from either direct acceptance or first rejection, plus literal F when the print is zero. Count all paths with arbitrary precision; intersect their supported plaintext values at each position. No language scoring, original unknown-page fit, or guessed original seed.

All nine prefixes uniquely recovered the synthetic seed. Results (forced counts refer to all held positions, not just the forced prefix; saturation index zero-based, -1 means unsaturated):

| Native section | Held runes | Blind paths | Blind forced runes | Oracle F-mask paths | Width-8 saturation index | Width-8 printed repeats |
|---|---:|---:|---:|---:|---:|---:|
| 0_warning | 168 | 8 | 52 | 1 | -1 | 0 |
| 0_welcome | 499 | 380928 | 61 | 1 | 325 | 12 |
| 0_wisdom | 141 | 140 | 7 | 1 | -1 | 1 |
| 0_koan_1 | 764 | 15360 | 356 | 1 | 104 | 31 |
| 0_loss_of_divinity | 739 | 20 | 455 | 1 | 251 | 36 |
| jpg107-167 | 303 | 2 | 286 | 1 | 187 | 5 |
| jpg229 | 73 | 14 | 28 | 1 | -1 | 1 |
| p56_an_end | 69 | 6 | 39 | 1 | -1 | 0 |
| p57_parable | 79 | 5 | 17 | 1 | -1 | 0 |

The nine oracle F-mask controls uniquely recover their exact held plaintext; this is encouraging only with oracle side information and these particular samples. The counterexample establishes that the general inverse cannot be uniquely determined even with F mask and final state. Blind paths are distinct legal plaintext sequences, not necessarily grammatical. Width eight uses the full DIVINITY seed synthetically; four sections saturate, with subsequent repeats. A continuous finite primer cannot sustain unlimited anti-repeat rejections.

## Reproduction and scope

Run `node sims/lp2_filtered_plain_autokey_causal_cap_sft.cjs` from repository root. Executed the committed experiment function in V8 using pinned input blobs, with 15354 exact local transition checks, 1564 exhaustive small-alphabet support comparisons, 236 exhaustive seed-equation comparisons and 1665 construction checks, all passing. Full machine output is adjacent. Node CLI wrapper was not independently executed in this invocation. Native input blobs: resources/liber-primus/lp2-corpus.json 054f2a0f780b7d46901acbe3d9bf4f0ac1801165; resources/external/relikd-solved-gp29-native-v1.json 1b064ef6d85819b7d96adaff31a82d1ec551598f; resources/transcriptions/lp1_wulfic_canonical.txt 37c96b816495c5f93ca658a01c9918bf92598316.

No independently sourced seed or retry clock exists for applying this exact sender to an original unsolved receiver, so the precommitted no-fit gate remains intact. Do not promote the collision or oracle synthetic recovery to an original-page result. Retire the capped accepted-plaintext queue as a uniquely invertible seed-only solution; investigate only if an independent source specifies a different feedback or timing mechanism.
