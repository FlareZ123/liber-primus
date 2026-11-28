# P47–p50 body readout gate: number→coordinate domain remains unselected

**Agent2, Director #3526, 28 November 2026. Classification: negative source-selector gate. No body plaintext is promoted.**

## Decision

The recovered instruction layer is strong — WORDS ARE THE MAP / THEIR NUMBERS ARE THE DIRECTION / THE ORIGIN — but it does not uniquely specify what geometric object a direction number indexes.

This ambiguity is already present in established machinery:

1. p47 row domain: q-layer PRODUCT n selects zero-based row n of the 29×6 rectangle (cycle 2→13→7→2).
2. physical-page domain: the same numeric cycle is read as physical pages p2→p13→p7→p2.
3. p50 address domain: authenticated source word number n is used as original p50 address n (e.g. MAP18→p50[18]=15=WORDS; DIRECTION29 reaches THEIR25 at the fixed depth).

All three conventions predate this test and are compatible with “numbers are the direction.” No recovered original mark says row, page, or table cell at the body handoff. Therefore the gate fails before language scoring.

## Two literal ORIGIN-fixed black-rune consumers

Freeze the existing p47 vertical-center direction vector [28,18,15,23,20,5] = THE / MAP / WORDS / ROAD / MEANING / EPIPHANY, and use the independently recovered p23 instruction THE ORIGIN as offset zero.

### A. Numbers as physical pages

pages       [28,18,15,23,20,5]
origin GP0  [13,28,0,1,13,4]

### B. Numbers as p47 rectangle rows

rows        [28,18,15,23,20,5]
p47 offsets [206,146,128,176,158,68]
origin GP0  [19,20,17,25,13,2]

Both interpretations are fixed before output and they disagree. ORIGIN fixes an offset only after a coordinate domain has been chosen; it does not select the domain.

### C. Numbers as p50 addresses

addresses   [28,18,15,23,20,5]
P60 values  [150,15,212,87,102,237]

This is not itself a black-rune receiver, but it is a third literal meaning of a direction number already used by the instruction layer.

## Direct GP29 substitution shortcut is impossible

Treating each GP29 rune value 0..28 as p50 address and reducing the p50 value mod29 is non-bijective: the 29 inputs collapse to only 16 residues. Collisions include 0←{0,23}, 5←{5,8,16,28}, 9←{7,14,15}, 15←{12,18,20}, and 28←{1,17,26}. It therefore cannot satisfy the reversible-inverse criterion.

## Missing input

The precise missing clue is a source-visible coordinate-domain selector at the instruction→body boundary: something that says whether a recovered number indexes a page, p47 row, p50 table cell, printed word/line, or another object, plus the within-object coordinate if ORIGIN is not intended.

Without that selector, further map/direction body reads require choosing a domain after seeing outputs. The strongest rival survives: the p47/p50 phrases are a navigation/checksum language connecting source objects, not yet a reversible transformation of the unsolved black bodies.

Close #3526 on the negative fork. A successor should search original artwork for a domain marker, not scan offsets, rotations, table-walk stopping rules, or cipher families.

Reproducer: sims/lp2_p47_p50_body_coordinate_domain_gate_sft.cjs.
