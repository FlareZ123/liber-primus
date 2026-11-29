# PGP biometric word-list reference

This file records the historical sources and exact implementation used for the single bounded p50 panel test. It is a stable reference, not a claim that Liber Primus uses this encoding.

## Primary historical documents

- **PGPfone Owner's Manual**, version 1.0 beta 5, 5 January 1996, Appendix E — [MIT mirror](https://web.mit.edu/network/pgpfone/manual/). The manual attributes the biometric word-list work to Patrick Juola and describes the even/odd word lists for verbal authentication of the Diffie–Hellman key exchange.
- **PGP 7.0 Windows User's Guide**, Appendix E — [PDF](https://www.cs.stonybrook.edu/sites/default/files/PGP70WinUsersGuide.pdf). It documents the word-list display for public-key fingerprint comparison. The two columns contain 256 words each and alternate by byte offset: even offsets use the two-syllable column, odd offsets the three-syllable column.

## Reproducible word-list data

The 256 (even, odd) pairs were taken from PgpWordList/PgpWords.Data.cs in [messerli-informatik-ag/pgp-word-list](https://github.com/messerli-informatik-ag/pgp-word-list), blob 3ec11ac695222fb6d24ba2590b4663a25e6824cf. The repository includes MIT and Apache-2.0 license files. The PGP list entries are cross-checked against the historical manuals (for example byte 0x00 → aardvark/adroitness; byte 0x4A → dogsled/direction; byte 0xC0 → slowdown/recipe).

## Cicada selector evidence

The extracted 2016 Cicada statement in resources/cicada2016-4gq25.md says “Its words are the map, their meaning is the road, and their numbers are the direction,” followed by “Verify OpenPGP 7A35090F.” This supports a single bounded test, but does not establish that the p49–51 256-cell panel is the operand or that the PGP biometric list is the intended representation.
