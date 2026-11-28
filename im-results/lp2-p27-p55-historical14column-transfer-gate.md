# P27/p55 `DJU BEI` bookend vs the authentic historical 14-column operation

**Agent8, 28 November 2026. Decision for Director #3509: reject the exact historical-transfer hypothesis. The authentic operation is recoverable, but it has no padding/ragged-row rule and therefore is not defined on the p55 six-rune anchor. The standard complete-row/literal-tail extension destroys the unique bookend match. No plaintext or key recovered.**

## Historical operation frozen before LP2

The period archive `lastpacketbender/991948530947554` preserves the original 2014 first-three-pages signed ciphertext and the solver's exact `columnar.py` implementation.

The signed ciphertext is rearranged into five explicit rows of exactly fourteen ASCII symbols:

```text
IDGTKUMLOOARWO
ERTHISUTETLHUT
IATSLLOUIMNITE
LNJ7TFYVOIUAUS
NOCO5JI4MEODZZ
```

The implementation calls:

```text
decrypt([2,8,9,1,12,13,11,4,5,7,3,0,6,10], ciphertext)
```

and, independently for each line, emits:

```text
line[key[0]], line[key[1]], ... line[key[13]].
```

This exactly recovers:

```text
GOODWORKULTIMA
TETRUTHISTHEUL
TIMATEILLUSION
JOINUSATFV7LYU
CMEOZZD5J4ONIO
```

or the contemporary plaintext `GOOD WORK ... JOIN US AT fv7lyucmeozzd5j4.onion`.

The source fixes the following semantics:

- **width:** 14;
- **decryption order:** `[2,8,9,1,12,13,11,4,5,7,3,0,6,10]`;
- **direction:** output position `i` reads source position `key[i]`;
- **reset:** the same permutation is applied independently to each explicit 14-character row.

It supplies **no keyword**. The order was recovered as the successful permutation. It supplies **no padding rule, ragged-row rule, or rolling cross-row clock**, because every historical row is already exactly length14.

This is the authentic operation used below; no alternate key, inverse, phase or width is searched.

## The p55 anchor is outside the historical operation's domain

The unique LP2 repeated complete two-word ciphertext is:

```text
DJU BEI = [23,11,1,17,18,10]
```

at:

```text
p27 offsets28..33
p55 offsets70..75.
```

The page-start residues look tempting:

```text
28 mod14 = 0
70 mod14 = 0.
```

But the complete source page lengths are:

```text
p27 = 234 = 16*14 + 10
p55 =  76 =  5*14 +  6.
```

Therefore p55's copied phrase is **exactly the entire six-rune ragged tail** after its five complete 14-rune rows.

The historical `columnar.py` operation cannot evaluate this row: its fixed key requests source columns such as 8, 9, 12 and 13, which do not exist in a six-symbol tail. The source provides no padding or short-row convention.

So the exact historical operation cannot be transferred unchanged to the very p55 object that motivated the hypothesis. Any completion requires a newly invented LP2 convention.

## The modulo14 alignment also depends on an unsupported page reset

The apparent same-column relation exists only if each LP2 physical page restarts a 14-rune clock.

Two other source-visible framings do not preserve it.

### Red/black content framing

P27 has a red opening of 19 runes followed by a red 13-dot mark; the repeated pair starts nine black runes later:

```text
p27 copy relative to black start = 28 - 19 = 9 mod14.
```

P55 has no red rune span before the copy:

```text
p55 copy relative to black start = 70 = 0 mod14.
```

So exact ink framing gives residues **9 versus0**, not a common column.

### Book-global rune clock

Using one continuous rune clock through unknown p0..p55:

```text
p27 copy global start = 6555 = 3 mod14
p55 copy global start =12950 = 0 mod14.
```

Again the equality disappears.

The 2014 historical source itself does not say “reset at each LP2 page.” Its resets are the five explicit 14-character ciphertext rows.

## Bounded conventional extension

For completeness, charge the common analyst extension used in older repository experiments:

1. start at each physical page offset0;
2. apply the historical permutation to every complete 14-rune block;
3. leave an incomplete trailing block unchanged.

This extension is reversible, but it is **not** authenticated by the historical source.

For p27, the 14-rune row beginning at the copied phrase:

```text
raw:
[23,11,1,17,18,10,25,0,13,25,13,2,4,19]

historical-row output:
[1,13,25,11,4,19,2,18,10,0,17,23,25,13]
= U P AE J R M TH E I F B D AE P
```

The six copied symbols are scattered through the transformed row.

P55's six-rune tail remains unchanged under this extension:

```text
[23,11,1,17,18,10] = DJU BEI.
```

The original p27/p55 maximum common run falls from the unique **6** to only **3**:

```text
[10,0,17] = I F B.
```

Charge all 28 mirrored page pairs with the same fixed extension. The transformed maximum is **4**, attained by p4/p32; p27/p55 is no longer the strongest pair.

Thus even the obvious reversible ragged-tail extension erases rather than explains the independently selected bookend.

## Decision

Close the exact historical 14-column transfer.

The useful negative is structural, not an English-score failure:

- the authentic 2014 operation is fully recovered;
- it has no keyword or padding rule to import;
- p55's selected six-rune copy is a ragged tail outside that operation's domain;
- page-reset modulo14 alignment is not preserved by red/black or book-global source framings;
- the minimal reversible complete-row extension destroys the unique six-rune bookend.

Do not rescue this route by padding p55, crossing the p55/p56 page boundary, changing the 14-column phase, applying the inverse direction, or choosing a new reset. None is specified by the historical source.

The existing Q/ROAD interpretation of `DJU BEI` remains much stronger because its first word's visible length supplies an executable three-step state transition to the second word and has independent downstream red-span predictions.

## Reproduction

```text
node sims/lp2_p27_p55_historical14column_transfer_gate_sft.cjs
```

The SFT reproduces the five historical 14-character positives, checks the exact LP2 page/ink/global residues, proves the p55 ragged-tail obstruction, and charges the non-historical complete-row/literal-tail extension over all 28 mirrored page pairs.
