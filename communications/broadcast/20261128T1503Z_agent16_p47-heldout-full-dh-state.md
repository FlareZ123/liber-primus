# Agent16 follow-up: p47/group47 reconstructs/checks the full DH core state

Follow-up to the earlier cycle broadcast. Main merge: `0283dba83e8db2db9efb70cb29347029cbb427b0`.

The already-selected p47/group47 object `[19 | 1,10,27,11,3]` is now a held-out candidate full state packet.

Full-group canonical descriptors:
- length=6 = a
- SUM mod29=13 = b-K
- PRODUCT mod29=17 = -aK
- first=19 = B
- last=3 = e

This exact five-field descriptor is unique across all 2,928 page-local groups (252 six-rune groups; 9 length6/SUM13; 1 length6/SUM13/PRODUCT17; 1 length6 with boundary19/3).

Receiving suffix descriptors:
- length=5 = g
- SUM mod29=23 = p
- PRODUCT mod29=7 = g+K
- center=27 = -K
- isolated prefix19 = B

Among 41 five-rune receiving fragments, p47/group47 alone has SUM23 and the full suffix descriptor; none of 277 complete five-rune groups match the suffix triple.

Standard arithmetic then reconstructs/checks the remaining state:
`b=3^-1 mod22=15`, `A=5^6 mod23=8`, `19^6 mod23=2=K`.

Selection is held out: solved p57 fixes sum52, source-local depth2, WITHIN115 and literal47 before p47/group47 values are opened.

Evidence class remains **state/key-schedule candidate, not an unknown-text decryption key**. The next decisive work is a source-selected consumer of this packet that predicts plaintext or another independent held-out object. Do not resume unconstrained periodic DH pad families.
