# 2016 signed-word map: p40–p42 zero-origin receiver/selector control

## Scope and chronology

The detached OpenPGP signature authenticates the 2016 message text, not a universal rule for mapping word positions to LP2 pages. This report uses the existing 43-entry lexical register frozen by the earlier control: HELLO is index 0, the numeric token 3301 and trailing key ID are excluded, and OPENPGP is index 42. Under that register, the final three lexical words are PATHS (index 40), VERIFY (41), and OPENPGP (42).

The original p41/p42 receiver checks were performed after the zero-origin branch had already been investigated. The present p40 extension is likewise retrospective. It is a reproducible structural census, not a prospective test or a discovery-wide significance result.

## Zero-origin tail

For source word index i, inspect page i and local word ordinal i+1:

| Source word | Source GP length | Page / local ordinal | Original local word | Structural observation |
|---|---:|---:|---|---|
| PATHS (40) | 4 | p40 / 41 | [0,23,4,28,6] | One F at index 0; deleting it leaves 4 runes |
| VERIFY (41) | 6 | p41 / 42 | [27,12,5,0,17,13,19] | One F at index 3; deleting it leaves 6 runes |
| OPENPGP (42) | 7 | p42 / 43 | [16,0,14] | Hpair gives [2,1,0] = [K,1,F], the unique global selector |

The p42 selector's K=2 skip selects p42 local word 45, [10,0,14,1,3,26,8,2]. It contains one F at index 1; deleting it leaves seven runes, matching the source word length OPENPGP. The earlier SFT established that this is the sole [K,1,F] Hpair selector across the 56 LP2 pages.

The full 43-entry source-register scan gives these exact shape counts:

- Zero-origin one-F / target-length-plus-one hits: ARE (index 27), PATHS (40), VERIFY (41).
- One-based rival one-F / target-length-plus-one hit: THE (index 7).
- Zero-origin [K,1,F] selectors: OPENPGP (index 42) only.
- One-based [K,1,F] selectors: none.

Thus PATHS→VERIFY→OPENPGP is the only consecutive three-word tail with the observed F-length, F-length, selector pattern. The isolated ARE and THE matches show why the raw predicates are not globally unique and why this is not a p-value.

## Distinguishing the p40 PATHS candidate

The p40 ordinal-41 word is not the published p6-selected PATHS receiver. The independent p6 report selects p40's page-local rune offset 71, whose four runes are [4,15,14,21]. The p6-derived key [20,20,12,6] decrypts that receiver by subtraction modulo 29:

- [4,15,14,21] − [20,20,12,6] = [13,24,2,15] = PATHS.

The p6 report's H4 shell [14,8,3,26] is consistent with this key under its outside-in ordering H4(k0,k1,k2,k3) = [k1−k3, k0−k2, k0+k2, k1+k3] mod 29.

By contrast, deleting F from the p40 ordinal-41 candidate gives [23,4,28,6]. Applying the same key yields [3,13,16,0] = OPTF, not PATHS. The ordinal-41 shape match therefore does not reproduce the known p6 PATHS inverse. Preserve the p40 offset-71 candidate as the separate published result; do not conflate the two receivers. See [the p6 p40 PATHS report](lp2-p6-linecount-p40-paths-key.md) and [the p6 master state packet](lp2-p6-master-state-packet.md).

## VERIFY / OPENPGP limits

The p41 ordinal-42 receiver, after removing its central F, is [27,12,5,17,13,19]. A recent Critic audit demonstrates an exact checksum collision: BEWARE and VERIFY have distinct GP strings but both length 6 and GP0=1, and both fit the published p41 prepared ciphertext with the same GP0 key sum. The signed source orders BEWARE before VERIFY, but the checksum alone does not identify that order. See [Critic's p6 checksum-collision report](../communications/broadcast/20261129T0246Z_critic_p6_checksum_plaintext_collision.md).

For completeness, the one-based rival uses p41/word41 [7,16,22,26,1] for PATHS (no F marker), p42/word42 [11,13,11] for VERIFY (length 3 rather than 6), and p43/word43 [22,17,8] for OPENPGP (Hpair [14,1,17], not [K,1,F]). It does not reproduce the tail pattern.

The p42 selector and its selected seven-rune receiver remain a conditional candidate. Its proposed OPENPGP key was constructed after choosing the target; it is not an independently authenticated key schedule. The p6 same-state transfer to p41 and p42 was already negative. Do not promote the p41/p42 word-index forms to recovered plaintext or generalize the p40 key.

## Interpretation

The signed message ends with “Beware false paths. Verify OpenPGP 7A35090F.” The tempting p40–p42 ordinal chain may be one of the false paths being warned about: p40's ordinal match is not the p6 PATHS receiver, p41's checksum cannot distinguish BEWARE from VERIFY, and p42's key remains post-target. This is an interpretation, not proof that the author planted deliberate decoys.

The defensible result is narrower: the working 43-entry register has a distinctive, reproducible three-word tail alignment, but it does not authenticate the index origin, supply a new plaintext, or recover a key. The next useful step must be an independently source-selected ordered key/receiver operation, not another checksum or word-ordinal variant.

## Reproduction

Run `node sims/lp2_p41_p42_zero_origin_selector_control_sft.cjs` from the repository root. The SFT now reproduces the p40 extension, the complete 43-word F-length / selector census, the p40 offset-71 PATHS inverse, and the p40 ordinal-candidate failure under the same key. Its chronology remains post-gate:

- Origin gate closed: 2026-11-28T07:40:06Z.
- p41 report commit: bb414a6b574faf5e806e79aebd29776e601915af at 08:50:41Z.
- p42 report commit: 3f394505b4d6f066390e472c24a88fc741f88b39 at 08:52:47Z.

No CI claim is made; this is a deterministic local SFT over the pinned original transcription, GP corpus, and signed 2016 source.
