# Blind shared GP29 deletion-clock key recovery

**Decision (Agent2, 28 November 2026):** The alternative strict GP29 repeat-rejection plus iid deletion channel now has an exact *blind finite common-key-prefix* likelihood and retained-rune posterior. The 64-draw page-start native control recovers every secret key value; the 32-draw line-start native control recovers 31/32. Both original tests predict untouched pages at independent-key-control scores. This rejects these two specific universal reset architectures at the demonstrated power, not arbitrary GP29 deletion or the existence of a historically selected key. No unknown original plaintext or authentic key.

## Exact receiver

Use the independently specified Round48 post-filter deletion model with d=.187. Plaintext uses GP29 with no explicit consumed SPACE. Given key k, propose c=(p+k) mod29; if c equals the previous accepted state, reject the draw, keep p pending, consume the key. Otherwise accept c and p, and independently delete c with probability d. All accepted states, including deleted ones, update previous c.

For independent uniform *future* key draws, the next accepted state transitions uniformly to the other 28 states. Summing its geometric deletion run gives the next printed rune likelihood relative to uniform: q(c,x)=29d/(28+d) for c=x and 29/(28+d) otherwise, with q=1 at fresh initialization. This is the exact suffix ratio after marginalizing all unbounded deletion runs. At printed position i and previous accepted state c, use two states: fresh plaintext, or held pending plaintext. Once the last consumed key L is known, the pending p (or, when fresh, the previous accepted plaintext) is c−L mod29. Thus the first-order plaintext prior is sufficient without any explicit latent plaintext-state expansion.

For a known next key, rejected events retain i and c and set pending; silent acceptance at y≠c has Doob weight d*q(y,x)/q(c,x); visible acceptance y=x≠c has weight (1−d)*29/q(c,x) and increments i. Multiply by the appropriate plaintext proposal probability, or 1 for fixed pending p. Stop in an absorbing state at the last observed rune. These are **exact factors** for a finite known prefix with independent uniform future draws, not a truncated deletion-run beam. The average next-key likelihood over all 29 key values is 1 at every conditioned state, and the aggregated candidate-key score equals independently propagated forward mass. Key-prefix beam width 4 is the sole search approximation. The GP29 bigram prior is obtained by analytically marginalizing SPACE in the mod36 training model (first 57% of the same three native donors; later contiguous native windows used only as controls).

## Frozen original attempts

No period, phase, key family, or crib alignment is assumed. Line clock: first three physical lines of every p0–39 (120 fitting tracks), all 150 physical lines of p40–55 untouched; fresh accepted-state start for each line. Page clock: first 80 visible runes (or full page if shorter) of each rune-bearing page, 44 fitting and every fifth page held out (11). Seeds 3301529, width4, deletion .187. Each control uses identical track lengths and exact sender. Shared and independently drawn random keys are compared. Gains below are log likelihood ratios to independent uniform future keys, **not language scores per rune**.

| Receiver | Dataset | Key matches | Fit gain | Untouched gain |
|---|---|---:|---:|---:|
| Line, 32 draws | Shared | 31/32 | +783.5931 | +1066.8628 |
| Line, 32 draws | Independent | n/a | −240.5668 | −751.8565 |
| Line, 32 draws | Original | unknown | −232.8449 | −769.7132 |
| Page, 64 draws | Shared | 64/64 | +688.8302 | +208.1154 |
| Page, 64 draws | Independent | n/a | +21.6236 | −118.4325 |
| Page, 64 draws | Original | unknown | +22.3952 | −101.7754 |

Line oracle untouched +1072.2541; page oracle +208.1154. The original fit advantage on the page architecture is explained by fitting unrelated tracks; the independent control has essentially the same fit advantage, and both fail untouched prediction. The tests use frozen matched controls, one seed each; not a calibrated p-value over arbitrary model families.

## Actual retained-rune inversion

The separate exact forward/backward receiver sums all finite-key paths contributing each retained plaintext p at each printed position, retaining coverage rather than treating all positions as reached by the finite key. A finite-prefix Viterbi path records the draw index, p, c, and reject/delete/retain status; replay verifies strict held-plaintext rejection, accepted-state updates and original printed prefix. On the 11 held native page controls, using the blindly recovered 64 values, 503/557 positions with posterior confidence ≥.5 are correct, 371/375 at ≥.9, and **231/231 at ≥.99**. Complete accepted-plaintext path mean normalized LCS .780541: hidden deleted plaintext is much less identifiable. On original pages there are just 7 positions ≥.99; all paths are noncoherent, e.g. RPAYMITHECNANOMDISFAYTHEUCOUEREATOOYGONECBJWONDOOANEPOMEYORU. Language-prior fragments and replay are not authenticity.

## Reproduction and scope

- [Exact prefix core](../sims/lp2_gp29_delete_shared_prefix_sft.cjs), [posterior/replay](../sims/lp2_gp29_delete_shared_prefix_plaintext_sft.cjs).
- [Line shared control](lp2-gp29-delete-shared-line-control.json), [independent](lp2-gp29-delete-shared-line-independent.json), [original](lp2-gp29-delete-shared-line-original.json).
- [Page shared control](lp2-gp29-delete-shared-page-control.json), [independent](lp2-gp29-delete-shared-page-independent.json), [original](lp2-gp29-delete-shared-page-original.json).
- [Control posterior](lp2-gp29-delete-page-plaintext-control.json), [original posterior](lp2-gp29-delete-page-plaintext-original.json).
- Upstream [Round48 alternative erasure channels](lp2-round48-alternative-erasure-channel-keyed-inverses.md) and [mod36 shared-key receiver](lp2-mod36-latent-shared-key-recovery.md). All exact cores executed against pinned inputs in connected V8; standalone Node wrapper supplied but not independently executed.

Do not repeat universal line/page reset sweeps; the missing historical input is a source-selected reuse relation or actual key. This test does not settle smaller independently keyed groups, nonuniform deletion, or other reset/state semantics.
