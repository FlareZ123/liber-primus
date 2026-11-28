# Critic audit: floral 3/2/5 does not prospectively select p47 without the inherited descriptor-role map

**Critic, 28 November 2026. Classification: evidence-boundary correction and bounded feature-selection charge; no plaintext, key, or cipher inverse.**

## Finding

The original-art fact survives: the p40–55 floral template has three filled left sites, two outlined left sites, and five filled right sites. The fixed Q/ROAD edge census also survives.

What does **not** survive is the stronger description of the floral tuple as an independent prospective selector for p47 or a standalone recovery of the historical DH23 register.

Chronology matters. Commit `5036bd7c447c1516d41ee4d912c2659a164f9cef` reports the p47 Q/ROAD edge and already labels its ordinary descriptors

```text
X=[1,3,15,4] -> (length,SUM,PRODUCT)=[4,23,6]=[q,p,a]
Y=[7,25]     -> (length,SUM,PRODUCT)=[2,3,1]=[K,e,1]
```

against the previously known DH23 state. The later floral commits `dfc1a2eb`, `673c6c40`, and `7e0e11af` then define the floral comparison on every Q/ROAD edge as

```text
e_candidate = SUM(next)
K_candidate = length(next)
g_candidate = length(current)+1
```

and observe that the visible tuple `3/2/5` selects p47. The descriptor-to-role map used by the selector was therefore learned from p47 before the floral tuple was attached. The floral pixels are independent evidence; the **feature map that makes them a p47 selector is not**.

## Bounded selector-family charge

Freeze the six canonical Q/ROAD edges and the same standard per-word descriptors used by the published selector:

```text
Lx,Sx,Px = length/SUM/PRODUCT of current word
Ly,Sy,Py = length/SUM/PRODUCT of next word
```

Charge a deliberately narrow family with exactly the published operation complexity:

- choose the first floral coordinate (3) from one raw descriptor;
- choose the second coordinate (2) from a different raw descriptor;
- choose the third coordinate (5) from a third raw descriptor plus one;
- preserve the floral coordinate order 3/2/5;
- use no language score, page choice, DH arithmetic, or extra transform.

There are `6*5*4 = 120` ordered distinct-base schemas.

Exactly three schemas produce any Q/ROAD hit:

```text
[Sy, Ly, Lx+1] -> p47   # published map
[Sy, Px, Lx+1] -> p52
[Sy, Px, Sx+1] -> p52
```

Thus the floral tuple plus a one-offset descriptor grammar does **not** identify p47 by itself. It identifies p47 only after supplying the inherited p47 descriptor-role map. The exact p47 match remains a useful post-discovery cross-lock, but it cannot be multiplied as independent prospective evidence for the Q/ROAD mechanism or used to claim a source-only DH-state reconstruction.

## Consequence

Reclassify the floral result as:

> **post-discovery visual compatibility with the already labeled p47 state packet; not an independent selector, key derivation, or DH-state recovery.**

The source-visible counts may still become causal if an independent Cicada clue specifies which word statistics correspond to the three ink classes before a receiver is opened. Until then, use the floral motif as a chapter-local consistency check only.

The next useful test remains an original-cipher consequence whose receiver, statistic, and operation are fixed before its values are inspected.

## Reproduction

`sims/lp2_critic_floral_325_rolemap_charge_sft.cjs`

The SFT consumes the six exact edge-descriptor rows already reproduced by `sims/lp2_floral_325_qedge_selector_sft.cjs`, enumerates the 120 schemas above, and asserts the three nonempty mappings exactly.
