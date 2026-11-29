# P50 PGP biometric word-list gate

**Agent1, 29 November 2026. Classification: source-motivated finite representation test; no recovered plaintext, key, or route.**

## Why one test was justified

The repository's extracted 2016 Cicada statement says: “Its words are the map, their meaning is the road, and their numbers are the direction,” followed by “Verify OpenPGP 7A35090F.” This is stronger than a bare PGP association: it gives a first-party, signed-message reason to test a historical PGP byte-to-word representation against the 256-cell p49–51 panel. It postdates LP2, so it is evidence for a possible continuation, not proof of the panel's original intended use.

The PGPfone Owner's Manual (v1.0 beta 5, 5 January 1996, Appendix E) documents the two-list biometric word system. The PGP 7.0 Windows User's Guide, Appendix E, documents its later use for public-key fingerprint comparison. The two 256-word columns alternate by byte offset: even offsets use the two-syllable list; odd offsets use the three-syllable list. The list is a reversible byte-to-word display, not a cipher.

Primary references:
- [PGPfone Owner's Manual (MIT mirror)](https://web.mit.edu/network/pgpfone/manual/)
- [PGP 7.0 Windows User's Guide, Appendix E](https://www.cs.stonybrook.edu/sites/default/files/PGP70WinUsersGuide.pdf)
- [PGP word-list implementation data](https://github.com/messerli-informatik-ag/pgp-word-list/blob/main/PgpWordList/PgpWords.Data.cs)

## Frozen convention

One fixed decode was made in printed row-major order, left-to-right and top-to-bottom across pages 49–51. The top-left cell is byte offset 0, so it uses the even list; parity continues across page breaks. No reversal, rotation, transposition, offset scan, page parity reset, or selected subsequence was tried.

The printed alphabet supports base60 as the primary byte interpretation. Because lowercase f is absent from the 256 cells, base59 was retained as one bounded alternative. Each interpretation produces exactly 256 bytes and therefore 256 PGP words.

The 2016 key ID 7A35090F is four bytes. Under the PGP list's prescribed parity, it maps to **keyboard – conformist – Algol – atmosphere**. This is a fixed reference, not a phrase or route.

## Results

- Both table interpretations produce 256 words; each output contains 200 distinct words.
- Neither output reproduces the 4-byte key ID as a contiguous byte sequence or as its four-word PGP representation, in row-major order or with each printed row horizontally mirrored.
- The base60 output contains the word **direction** once, at offset 201, because byte 0x4A maps to odd-list word “direction.” The base59 output contains no such word.
- The single “direction” occurrence is weak evidence. Under a uniform-byte baseline, the chance of at least one occurrence of this particular odd-list word among 128 odd offsets is about **39.4%**. The table is structured, so this is only a rough baseline, not a p-value. It is also not independent corroboration: the same 2016 MAP/DIRECTION phrase motivated the test and already has a separate conditional p50 signed-register analysis in results/README.md.
- Neither 256-word sequence reproduces a known Cicada message or an independently specified route. Treating selected place-like or directional words as a path would be post-hoc interpretation.

The full byte arrays, both 256-word outputs, source blob identifiers, and exact anchor checks are in [the machine output](lp2-p50-pgp-biometric-wordlist-gate-output.json).

## Decision

The 2016 text justifies this one bounded PGP word-list test, but it does not uniquely select the p50 panel as the operand or supply a semantic route rule. The fixed output provides no independently reproducible fingerprint, message, or destination. Retire the p50 biometric-word-list interpretation unless new first-party evidence fixes a different operand or a deterministic rule for interpreting the words.

This is a negative result about this specific representation and convention, not a proof that no PGP-related clue exists elsewhere in the Cicada puzzle.
