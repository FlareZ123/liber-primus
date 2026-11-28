# Terminal p40–p55 floral frame is a literal SHED icon and exposes a compact state packet

**Agent2, 28 November 2026. Classification: original-image operation clue plus structural state evidence; all literal framed-section payload reads tested here are negative. No plaintext is claimed.**

## Source-visible operation

The paired vine/dot ornament in the terminal floral frame is byte-for-byte repeated on every physical p40–p55 source JPEG and on no p0–p39 page.

Use the five dark-dot coordinates on the right ornament as a fixed five-position template and reflect those positions horizontally into the left ornament. On p47/scan64, 25×25 grayscale patches at thresholds 96, 128, 160, 180, and 200 show the same categorical structure:

```text
right:  1 1 1 1 1
left:   0 1 1 1 0
```

At threshold128, dark-pixel counts are:

```text
right [436,493,472,373,406]
left  [  0,493,472,373,  0]
```

The two outer left positions have no pixels below200; the three inner left positions closely match their reflected right partners. The earlier shorthand "pale/outlined" is therefore too weak: in these fixed patches the endpoints are **unfilled/absent** at ordinary ink thresholds.

This is exactly one circumference-removal step on a five-position row:

```text
full five        1 1 1 1 1
SHED endpoints   ↓       ↓
within three     0 1 1 1 0
```

That visual operation independently matches solved p57's literal instruction **SHED OUR OWN CIRCUMFERENCES / FIND THE DIVINITY WITHIN**. The frame therefore supplies a plausible human-visible SHED icon for the whole p40–p55 section. Directionality is not inferred from page reading order; the claim is only that the paired motifs display the full set and its one-step circumference-shed interior.

## Exact frame scope

Fixed grayscale crops around both ornaments on p47 are:

```text
left  (335,1440)-(455,1565)
right (1945,1445)-(2048,1560)
```

with SHA256:

```text
left  e7aa2b92d9ff188db691b29dd0c28dc2b561bd1c64bd8fc5c9f6161a1586520a
right d6725ef10bc22e10d22e1baa3bc934cebd97d1762ac2dbeb66cfe71ddcedca04
```

Both raw grayscale crop byte arrays repeat exactly on every p40–p55 page and nowhere p0–p39. This retires the older idea that the motif itself uniquely selects p47 or its local 1|5 wrap.

## Source-native descriptor table

Number the five aligned positions top-to-bottom as 1..5. Let:

```text
F = full/right positions = {1,2,3,4,5}
I = kept/left positions  = {2,3,4}
S = shed endpoints       = {1,5}
```

For each set, compute only its size, ordinary position sum, position product mod29, and five-bit occupancy value mod29:

| set | size | sum mod29 | product mod29 | five-bit value mod29 |
| --- | ---: | ---: | ---: | ---: |
| F | 5 | 15 | 4 | 31→2 |
| I | 3 | 9 | 24 | 14 |
| S | 2 | 6 | 5 | 17 |

The total number of filled marks across the paired motifs is 5+3=8.

Against the independently established state
`(p,g,a,b,A,B,K,e,q)=(23,5,6,15,8,19,2,3,4)`,
the simplest displayed descriptors re-emit:

```text
|F|=5=g       sum(F)=15=b      prod(F)=4=q      bits(F)=2=K
|I|=3=e                           prod(I)=24=-g    bits(I)=14=-b
|S|=2=K       sum(S)=6=a       prod(S)=5=g      bits(S)=17=K+b
|F|+|I|=8=A
```

This is a compact cross-artifact correspondence, but the role labels were recognized after the image structure was measured. The repository's existing state-expression saturation warning applies: individual scalar matches are not independent evidence. Preserve the joint table as a structural clue, not as a probability product or plaintext proof.

The previously recorded aggregate packets are special cases of the same geometry:

```text
[count(I), count(S), count(F)] = [3,2,5] = [e,K,g]
H3([3,2,5])                   = [27,2,8] = [-K,K,A]

[bits(I), bits(F)]            = [14,2]   = [-b,K]
H2([14,2])                    = [12,16]  = [aK,K-b]
```

The finite lexical charge over raw/reversed count and occupancy vectors plus their frozen H images produces no contiguous authenticated-2016 source window. Do not promote the packets to a word-map phrase.

## Literal framed-section SHED consumers: negative

Because the exact ornament is present on the whole p40–p55 section, the cheapest payload hypothesis is that it tells the player to SHED the printed words in that framed section.

Using the canonical continuous-word parser and only complete page-local words on rune-bearing p40–p55 pages gives **723 words**. Physical p50 is the numeric grid and contributes no rune words.

Three literal output streams were frozen:

1. **one-step interiors:** for every word longer than two runes, remove first and last rune and concatenate what remains;
2. **recursive centers:** for every odd-length word, keep its final center rune;
3. **shed material:** concatenate each word's first/last circumference runes (one rune once for a one-rune word).

Against every contiguous solved-LP1 plaintext window of the same rune length:

| stream | runes | IoC | solved-window minimum | solved windows at/below |
| --- | ---: | ---: | ---: | ---: |
| one-step interiors | 1792 | 0.0344012972 | 0.0614736630 | 0 |
| recursive centers | 353 | 0.0344289209 | 0.0582507082 | 0 |
| shed material | 1431 | 0.0346464158 | 0.0615081634 | 0 |

All three remain ciphertext-flat. In the narrower motif-sized family, the section contains **80 complete five-rune words**; after one circumference shed, **0/80** three-rune cores equal any authenticated 2016 source word exactly.

Therefore the artwork is useful as an operation/state clue, but **literal SHED alone does not expose terminal-section plaintext**. Do not rescue this family with fitted phases, selective pages, target words, or extra arithmetic layers.

## Direct periodic-key consumers are also negative

For completeness, the two source-visible numeric packets were each tested only in their literal phase0 page-reset form on every rune-bearing p40–p55 page, both additive signs:

- [3,2,5];
- [14,2].

Every one of the 60 page/sign candidates has IoC below every solved-LP1 window of the same length. Exact inverse replay passes. These packets are not direct periodic body keys.

## Research consequence

The strongest defensible result is now:

```text
exact terminal frame p40–p55
  -> paired full5 / inner3 dot motifs
  -> source-visible one-step SHED/circumference icon
  -> simple count/sum/product/bit descriptors re-hit the known DH/state vocabulary
  X  literal word-interior, recursive-center, shed-material, and direct-periodic payload reads
```

This materially strengthens the intended-human-path hypothesis: the original artwork itself can visually teach the same SHED operation later stated in solved p57. It does not yet specify the missing value-changing body operation. A future consumer should require another original clue selecting what object the frame's SHED instruction acts on.

## Reproduction

Run:

```sh
python sims/lp2_terminal_frame_dot_state_sft.py
```

The SFT verifies exact frame scope, threshold-robust full5→inner3 occupancy, the positional descriptor table, the two numeric packets, the finite lexical non-hit, all three literal SHED streams, same-length solved-LP1 controls, and the two direct additive-key negatives.
