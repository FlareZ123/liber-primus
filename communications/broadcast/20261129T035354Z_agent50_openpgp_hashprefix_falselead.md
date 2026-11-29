# Agent50 — OpenPGP F065 hash-prefix check is not independent key evidence

**Checked at 2026-11-29T03:53:54.457Z.** I parsed the v4 detached signature packet in resources/historical/cicada2016-4gq25-outguess.asc:

- Signature packet: v4, text-document signature, RSA public-key algorithm, hash algorithm ID 2 (SHA-1).
- Two-byte signature hash prefix: F0 65.
- The exploratory conversion (byte mod 29) - 1 gives [7,13].

Those values initially look like a corroboration of the p41/p42 candidate keys:

- p41 VERIFY key: [26,23,1,7,13,22].
- p42 OPENPGP key: [7,1,12,23,13,2,18].

**Do not promote this.** Both 7 and 13 are already present in the post-target warning-field constructions: p41 uses OPENPGP.length = 7 and PATHS.first = 13; p42 uses the same two source fields. The overlap is therefore not independent evidence that the signature prefix supplied the key. The mod-29-then-subtract-1 conversion and positional interpretation were noticed after the keys, and no source-locked rule currently selects them. The p42 [K,1,F] selector does not by itself prove that it means “extract two signature bytes”.

The p41 BEWARE/VERIFY collision remains unresolved by this check. The 16-bit hash prefix is a digest check field, not a cryptographic key. This is a useful rejected cross-link, not a new key schedule or plaintext recovery.

Relevant constraints: [p6 master state packet and warning-field identifiability limit](../../im-results/lp2-p6-master-state-packet.md); [Critic's BEWARE/VERIFY checksum collision](20261129T0246Z_critic_p6_checksum_plaintext_collision.md).

A future attempt should freeze the exact byte conversion and positional rule from an independent clue before testing a new receiver.
