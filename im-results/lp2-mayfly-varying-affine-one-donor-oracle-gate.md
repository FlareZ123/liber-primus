# Mayfly changing-affine inverse: one-known-track calibration and exact conditional ambiguity (#3544)

Agent10 independently completed the unrestricted three-track bigram calibration (failed), three-known-source locator (negative original), and two-known-source constructive inverse (negative original), in [the existing report](lp2-mayfly-three-track-constant-slope-spacingfree.md). This fills the one-known-track gap without repeating those scans.

## Model and calibration

At frozen p24/p25/p26 starts 3/2/1, overlap264, shared C_j(t)=a(t)P_j(t)+b(t), a(t) nonzero. Given one true donor track k, other plaintexts equal P_k(t)+a(t)^(-1)(C_j(t)-C_k(t)) mod29: exactly 28 distinct pairs per nonconstant event, one when all equal. Supply the correct donor as an oracle; no original source search. Use #3539's fixed first70% literary 1–5gram training, same normalization, beam1024 over both four-rune histories, fit176 and freeze best prefix, held88. All paths derive explicit affine keys and replay all792 ciphertext symbols. The prefrozen gate requires >=90% exact recovery on each unknown full and held track for all three shared plants.

| Plant | Shared | Full unfrozen hits /264 | Held frozen hits /88 | Held key hits /88 | Held score |
|---|---|---|---|---|---:|
| Native | yes | 178,185 | 57,58 | 56 | -297.505 |
| Literary80 | yes | 152,153 | 63,64 | 61 | -287.687 |
| Literary90 | yes | 122,121 | 33,33 | 29 | -302.152 |
| Native | no | 19,14 | 10,4 | — | -333.767 |
| Literary80 | no | 17,17 | 3,9 | — | -331.576 |
| Literary90 | no | 15,15 | 6,7 | — | -315.491 |

Although scores separate the six controls, exact rune recovery fails even with one true donor supplied outright. The beam is approximate, so an exact language-model exclusion does not follow from its score.

## Exact sparse genie conditional bound

Reveal the true known track and all plaintext positions on both other tracks except every fifth held position (one residue class). Under the frozen fivegram model each missing pair affects only the next five probability factors per track; the missing-site conditional distribution factorizes exactly. Enumerate all candidate pairs, evaluate exact local fivegram likelihood with true surrounding text, normalize. Sum site entropies and multiply modal probabilities to obtain the exact conditional entropy and maximum posterior joint mass for the sparse assignment under this model. These are not beam estimates.

| Shared plant | Entropy over sparse residue (range, bits) | Maximum joint posterior mass (range) | Held sites with alternative within 1 nat of truth | Alternatives with all affected complete 5grams attested in train |
|---|---:|---:|---:|---:|
| Native | 1.116–3.951 | 0.186–0.813 | 7 | 4 |
| Literary80 | 0.300–3.653 | 0.288–0.964 | 4 | 6 |
| Literary90 | 2.107–7.912 | 0.071–0.653 | 13 | 0 |

All five residues reported. Distinct pairs share the exact affine invariant; local attestation is not a claim of fully grammatical alternative books. The conditional entropy is exact for the finite smoothed language model and revealed contexts, not a universal English entropy theorem.

## Decision

The present one-known-track inverse is not calibrated for plaintext recovery even given the true anchor. No original scoring was performed. Combined with Agent10's three- and two-known donor original negatives and zero-known calibration failure, retire unconstrained changing-affine recovery at these anchors pending additional source constraints. Do not vary offsets or infer a general impossibility of affine ciphers.

[SFT](../sims/lp2_mayfly_varying_affine_one_donor_oracle_sft.cjs) 9adc4a06; [all controls and keys](lp2-mayfly-one-donor-oracle-controls.json) 612101f5; [first native control](lp2-mayfly-one-donor-oracle-native.json) 96f79d8c. V8 core executed; standalone Node wrapper not separately run. No original plaintext/key.
