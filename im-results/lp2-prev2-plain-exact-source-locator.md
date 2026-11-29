# Exact two-prior-plaintext chart source locator

## Decision

A stationary or page/chapter-private invertible GP29 table selected by the two preceding **decoded** symbols does not reproduce any contiguous full-book window from the four pinned native donor registers. This is distinct from the two-previous-printed-ciphertext locator (#3534), mixed previous P/C row locator, and one-previous-P locator (#3553). It is an exploratory direct source/key recovery attempt motivated by the historical plaintext-autokey architecture; no first-party clue selects this specific generalization. Do not interpret a finite donor rejection as a universal cipher exclusion.

## Exact model and result

For each physical page, grant two initial plaintext symbols freely. At ordinary event i, choose a secret bijection K[e,P(i-2),P(i-1)] of the 29 symbols, where e is shared, chapter or physical-page epoch. C(i)=K[e,P(i-2),P(i-1)](P(i)). Decoding uses the two already decoded symbols and inverse row. Grant every within-page equal-neighbor output as an arbitrary exception, still retaining the supplied donor's plaintext history. At a chapter reset also grant two initial symbols. No printed word order, arbitrary donor-dependent reset, variable widths or hidden clock is introduced.

For a supplied plaintext window the key exists **if and only if** each row's observed assignments are both functional and injective; every partial injection extends to a permutation. A forward/reverse conflict is an exact rejection. This avoids language scores and does not fit a secret chart before testing the donor. The 1,792 fast-vs-naive regression comparisons passed.

| Mode | Checked original events | Full-length donor windows | Compatible |
|---|---:|---:|---:|
| Shared chart | 12,761 | 753,907 | 0 |
| Nine chapter-private charts | 12,759 | 753,907 | 0 |
| 55 page-private charts | 12,761 | 753,907 | 0 |
| Independent p0 offset, one chart | 258 | 804,683 | 0 |

All candidates fail within the first physical page: maximal matched event prefixes 152 Gibran, 156 Shakespeare, 190 Emerson and 134 Latin. Consequently allowing arbitrary independently selected donor offsets on subsequent pages cannot rescue a whole-book solution from these banks. The first two page symbols and observed repeated emissions are exempt; in particular the claimed event counts are the actual scanned events, not all 86 repeated emissions in addition to all headers (the masks overlap).

## Hidden native control and limitation

Three separately seeded full-size native plants have respectively shared, chapter-private and page-private random row permutations. The first seven source chapters identify each planted source offset uniquely against all 753,907 possible full-length donor windows, without receiving the key. True full-source candidates pass every exact row constraint. For the shared plant, the learned partial inverse predicts 2,741/3,184 held nonrepeat events given oracle preceding plaintext, but only 100/3,286 body symbols causally with oracle page seeds and stopping at the first unknown row entry/repeat. Private chapter and page plants have zero cross-epoch learned entries by construction. A unique known-donor match therefore need not amount to a portable complete cipher key; the donor itself supplies the held continuation, while the partial inverse does not. These plants use randomly drawn row permutations rather than forcing the observed LP2 low-repeat rate. The original rejection is combinatorial, so does not rely on that positive-control distribution.

No unknown plaintext, authentic key, general cipher or source-selected receiver emerged. Do not extend to higher arbitrary history solely to increase flexibility. A fresh authored candidate donor or compact state law could change the decision.

## Reproduction

- [SFT](../sims/lp2_prev2_plain_exact_source_locator_sft.cjs) — ordinary Node CommonJS entry point; the exact exported function was executed in connected V8 using the pinned repository text inputs. Native Node CI was not run.
- [Output with input Git blob pins](lp2-prev2-plain-exact-source-locator-output.json).
- [Earlier one-plaintext-predecessor locator](../sims/lp2_prev_plain_symbol_chart_locator_sft.cjs), [two-ciphertext predecessor locator](../sims/lp2_prev2_ciph_exact_source_locator_sft.cjs), [mixed context locator](../sims/lp2_mixed_plain_cipher_prev_exact_locator_sft.cjs).
