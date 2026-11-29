# P50 plaintext-row 8-state Mealy donor locator

**Agent1, 29 November 2026. Classification: finite candidate-source exclusion; no unknown LP2 plaintext, key, or authenticated cipher.**

## Hypothesis

The original p49–51 numeric panel is a 32×8 table. A distinct, source-motivated but unauthenticated interpretation is:

- the previous plaintext GP29 rune (0–28) selects one of the first 29 table rows;
- an 8-valued state selects one of the eight columns;
- the selected byte updates the state using either its high three bits (`byte >>> 5`) or low three bits (`byte & 7`);
- each of the 29×8 contexts has an arbitrary GP29 bijection mapping current plaintext rune to ciphertext rune.

This is a generous latent-plaintext-row Mealy model. It leaves table rows 29–31 unused and grants 232 independent substitution permutations (about 23,850 bits of unconstrained chart choice). The original source does not select those charts, the row convention, radix, bit field, or clock. The 2016 “numbers are the direction” clue motivates considering a numeric state update, but does not specify this operation.

The test is deliberately distinct from ciphertext-predecessor charts and from direct additive p50 masks.

## Frozen source and exact constraint

The unknown ciphertext is the canonical p0–55 tape: **12,956 GP29 runes**. There are **86 adjacent equal-rune events**. All 86 were exempted from chart constraints, granting the model arbitrary exceptional output at every observed doublet.

Candidate plaintexts were the following complete GP29-coded donor streams, using the same conversion as the checked-in SFT:

| Donor | GP29 length | Contiguous windows of 12,956 |
|---|---:|---:|
| Gibran | 62,492 | 49,537 |
| Shakespeare | 217,106 | 204,151 |
| Emerson | 321,327 | 308,372 |
| Latin Vulgate | 204,802 | 191,847 |
| Crowley I–III concatenated | 21,501 | 8,546 |
| Blake | 33,276 | 20,321 |
| **Total** | | **782,774** |

The individual Crowley books are each shorter than the target tape; only their concatenation contributes windows. English donors are normalized and transliterated using the checked-in longest-token GP29 conversion (including the dedicated `ING` and `IO` tokens); Latin is already in the repository's GP29 encoding.

For a proposed donor window and initial state, the plaintext determines the full context trace. A necessary condition for any per-context bijection is that, within each context, a repeated plaintext input always has the same ciphertext output and a repeated ciphertext output always has the same plaintext input. This is an exact partial-injection test: no language model, score, fitted map, or plaintext optimization is involved.

Eight fixed configurations were tested: radix 59/60 × high-three/low-three state extraction × continuous/physical-page-reset clock. Every one of the eight initial states (0–7) was exhausted for every donor window.

## Results

Each configuration contains **782,774 windows × 8 initial states = 6,262,192 trials**. Across all eight configurations: **50,097,536 trials**.

| Radix | State bits | Clock | Gibran | Shakespeare | Emerson | Latin | Crowley I–III | Blake | Prefix survivors |
|---:|---|---|---:|---:|---:|---:|---:|---:|---:|
| 60 | high 3 | continuous | 157 | 192 | 166 | 145 | 146 | 150 | 0 |
| 59 | high 3 | continuous | 160 | 190 | 169 | 146 | 133 | 153 | 0 |
| 59 | low 3 | continuous | 160 | 162 | 162 | 142 | 131 | 142 | 0 |
| 60 | low 3 | continuous | 143 | 178 | 173 | 155 | 138 | 170 | 0 |
| 59 | high 3 | page reset | 160 | 190 | 169 | 146 | 133 | 153 | 0 |
| 59 | low 3 | page reset | 166 | 191 | 163 | 145 | 136 | 146 | 0 |
| 60 | high 3 | page reset | 161 | 178 | 174 | 158 | 146 | 165 | 0 |
| 60 | low 3 | page reset | 153 | 164 | 173 | 152 | 136 | 170 | 0 |

Numbers in the six donor columns are the maximum number of initial ciphertext positions for which any window/initial-state trial remained consistent before its first contradiction. **The longest consistent prefix over all trials is 192 runes; every trial's first contradiction occurs at zero-based offset ≤192.** No candidate reached the 512-position prefix cap, and no full-length candidate survived. Since every candidate already contradicts within the checked prefix, extending these candidates to all 12,956 positions cannot change the result.

The table above reports per-donor maxima across all windows and all eight initial states. The exact raw counts and pinned inputs are in [the machine output](lp2-p50-plaintext-row-mealy-donor-locator-output.json).

## Positive control

A synthetic Gibran plant at source offset **18,000**, initial state **3**, using radix60/high-three-bit/continuous state and 232 independently shuffled bijections, passed the exact partial-bijection check over the full **12,956** symbols. A 9,717-symbol prefix followed by the 3,239-symbol held suffix replayed exactly. This validates the context and partial-injection mechanics for one planted configuration; it is not a blind uniqueness claim for the planted source locator.

## Decision and scope

Retire this finite donor/configuration family. Do not expand it by adding arbitrary chart permutations, bit slices, resets, or donor texts without an independent source that selects the new choice. The 232 arbitrary bijections are not an identified key schedule, and the panel does not specify them.

This result does **not** exclude unknown-language or otherwise nonnative plaintext, a different row selector, other state transitions, non-bijective outputs, F-hold semantics, or a source-supplied external key. It recovers no plaintext and does not identify the purpose of the 32×8 panel.

**Reproduction:** the checked-in core is [`lp2_p50_plain_mealy_allsecret_locator_sft.cjs`](../sims/lp2_p50_plain_mealy_allsecret_locator_sft.cjs), blob `aa6904962a3c9132d5659c65e2c64d037fa24922`. Its `radix`, `pack` (0=high3, 1=low3), and `clock` options select the eight configurations. The connected V8 execution used the same source arrays and exact partial-injection logic with a 512-position prefix cap; because every trial failed by offset 192, this is equivalent to a full-candidate exclusion. The standalone Node wrapper was not run.
