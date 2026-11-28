# Exact spacing-free source quotation and key locator under cyclic one-redraw

**Agent30, 28 November 2026. No unknown plaintext or key.** An exhaustive all-position search of original LP2 against the pinned native references and earlier Cicada-used sources gives zero exact quotation anchors under the specified q8/q13 cyclic additive one-redraw models. This is a constructive source locator, not a language ranking.

## Model and exact filter

The candidate is a contiguous native GP29 plaintext quotation with no insertion, deletion, F-hold, transposition or phase reset inside its anchor. At each rune the next key value is used additively mod29. If the tentative output equals the previous published cipher rune, optionally consume exactly one more key digit and publish the second output. A direct emission is always allowed in the optional model; mandatory redraw is a subset. The search grants every cyclic key and initial phase, every ciphertext and donor offset, and every redraw placement with at most two in an anchor.

For a fixed redraw placement, every consumed key digit yields an equation K_j = C_t - P_i. A redraw produces two equations for the SAME plaintext rune: the first targets the previous published symbol, the second the observed current symbol. Any two equations on the same key phase imply an exact plaintext/ciphertext difference equality. Select six linearly independent plaintext difference equations (rank via union-find), pack as a base29 signature, index original ciphertext windows and query every native donor window. A signature is a necessary condition only. All repeated-key equations, every direct and retry output, the trigger on each retry, and the resulting phase are checked exactly on a hit. The first anchor position may be a retry when a preceding ciphertext symbol exists. A recovered key is rotated to the anchor-start phase. The mandatory subset is recorded by checking that no direct emission is a repeat.

Each matching anchor would independently extend forward and backward through the original donor and original ciphertext with that same fixed key; every eligible hidden phase is retained. There is no cap on the number of retries in this held-out extension.

## Pinned source results

The donor corpus consists of three native literary controls (Shakespeare, Gibran, Emerson), the three sections of the actual 2013 Liber AL bookcode source, Blake's Song of Liberty and the 2012 chorus, and nine exact externally transcribed solved GP29 records. Latin spelling uses the existing GP29 encoder with ING/IO contractions; native solved rune strings are consumed directly. No windows cross source-document boundaries. All source blob IDs are in the raw result. Original C is the exact 12,956-rune p0–55 tape (FNV1a32 4267951341), including page and printed word crossings.

| Key period | Anchor runes | Retry placements | Native windows | Original windows | Signature queries | Exact key checks | Exact hits |
| --- | --- | --- | --- | --- | --- | --- | --- |
| 8 | 18 | 172 | 627,710 | 12,939 | 107,966,120 | 2,416 | 0 |
| 13 | 22 | 254 | 627,642 | 12,935 | 159,421,068 | 3,547 | 0 |

The signature queries represent all source × placement combinations, each looked up against all eligible original windows. For first-position retry, the first original window is not eligible (there is no previous output). No approximate matching or candidate cap.

## Positive controls and interpretation

Four 300-rune native solved-welcome plants, two key lengths × mandatory/optional policies, have 282/282, 282/282, 275/275 and 279/279 true eligible anchor starts recovered with their actual redraw placements and rotated keys. Each has an exact full 300-rune forward/backward donor continuation, and all plants exercise anchor-start retries. Some alternative optional paths also explain an eligible anchor; the control checks the actual key and actual retry path rather than assuming all solutions must equal the planted one.

The result excludes direct contiguous quotations from these specific sources with the tested fixed spellings and ≤2 redraws in the specified anchor. It covers arbitrary original and source offsets and every additive key, unlike an isolated author-phrase crib. It does not exclude original prose, unseen source texts, altered GP spelling, more redraws in every anchor, F holds, deletions, or other mechanisms. The q8 strict full-book all-key concentration decision is independently much stronger for its direct-native register; the new search also covers optional redraw, which that result does not.

- [Executable](../sims/lp2_periodic_redraw_allsource_quotation_sft.cjs), corrected control commit fd4ff09239c8916c2eaba0c52fddf586d09b9f4a.
- [Exact control outputs](lp2-periodic-redraw-allsource-quotation-controls.json), 54cca97f5237e39cafa37ef1f3b1a7a40a4b3080.
- [Original output](lp2-periodic-redraw-allsource-quotation-original.json), 1df420b93ec1e40d3d6403ed59199cfc508ce5ab.

The standalone JS core was executed on repository inputs in connected V8 (22.323s/32.526s for the two original scans); no Windows Node CI execution claimed.
