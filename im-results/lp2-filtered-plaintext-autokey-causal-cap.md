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

## All-seed suppression bound and exact repeat-event inverse gate

Follow-up independent structural experiment, frozen at [0de01e0](https://github.com/FlareZ123/liber-primus/commit/0de01e0b71ed6fed4a7a843a8ab4c00a198ea705) and [ffc1e57](https://github.com/FlareZ123/liber-primus/commit/ffc1e57d50c663546201b16ca65541765978e6bd). It uses the exact same capped plus/F-hold sender, not a new tuned cipher. No key values or original plaintext are fitted.

Index accepted non-F plaintext by t. With original seed width at most W, after W+1 consuming events all remaining queued keys are known donor plaintext symbols, regardless of seed values. If width before event t is d, and the previous physical symbol is non-F, its accepted ciphertext was P[t-1]+P[t-1-d] mod29. If previous was literal F, its ciphertext was zero. The next proposal is P[t]+P[t-d]. A rejection decreases d until a different proposal appears or d=1. Thus a known donor suffix and its current width uniquely determine the rest of the repeat-event sequence. Granting **every** width 1..W after the prefix relaxes all possible original seeds; charge no other prefix repeats except unavoidable F-F. A backward DP obtains exact relaxed suffix repeat minima when every state saturates by the interval end, and a conservative F-F-only lower bound otherwise. This tests entire unknown seed families rather than sampling keys.

Three pinned native GP literature banks (Emerson 323083, Gibran 62696, Shakespeare 217644 runes) provide 310128/49741/204689 contiguous 12956-rune windows, respectively, total **564558**. Original within-reset adjacent-equality counts are 86 in every fixed layout (continuous, nine chapter, 55 text-page resets); no observed cross-page doublets. At W64, all continuous windows saturate, and the minimum forced repeat bounds are 434/418/389, all >86. At W13, the nine-chapter aggregate minima are 381/355/328; at W8, 438/409/385. Requiring the original repeat count **separately for each chapter** excludes all 564558 windows even for W64 and arbitrary independently chosen chapter seed. The W64 page-reset per-page count gate leaves 6377/5141/22818 windows.

The stronger exact positional gate represents state (physical position, width) by a packed pointer to the state immediately after its next repeat. Reverse DP builds the index; matching the sorted original repeat positions requires only advancing between repeat events. For the first W+1 consuming events it checks only mandatory F-F positions, not unconstrained seed transitions. At W64, every one of the 34336 page-count survivors fails the positional gate on p19 (271 runes; original repeat offsets 18,45,110,151,212; repeated GP values 3,19,8,7,23). More strongly, allowing p19 an entirely independent offset anywhere in any of the three banks yields **0/322813, 0/62426, 0/217374** matches (602613 total), even without book-level continuity or word assumptions. This is a direct finite-source structural exclusion of the capped architecture with all seed widths <=64 under that page reset. No statement about all possible authored text or arbitrary hidden reset locations follows.

Controls: 400 bound checks against 16025 exhaustive tiny-alphabet seed trials, including 396 exact relaxed suffix minimum comparisons; 2400 positional pointer/direct-sender comparisons with 800 actual-seed positive cases and 1600 rejected rivals. All passed in V8; standalone Node filesystem wrappers unrun. Reproducers [bound](../sims/lp2_capped_autokey_saturation_allseed_sft.cjs), [positional](../sims/lp2_capped_autokey_repeat_pattern_sft.cjs). No original key, plaintext or source-authored capped policy recovered.
