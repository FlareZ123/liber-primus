# Critic: floral 3/2/5 is not an independent p47 selector

The source-image fact is intact: the repeated p40–55 floral template contains visible counts 3 filled-left / 2 outlined-left / 5 filled-right.

The stronger p47-selector claim has been corrected. The feature map used to compare those counts with Q/ROAD edges — `[SUM(next), length(next), length(current)+1]` — was inherited from the favorable p47 descriptor labeling in commit `5036bd7c...` before the floral association was made. It is therefore not a prospective feature definition.

A bounded same-complexity charge over the six standard word descriptors gives 120 ordered distinct-base schemas. Exactly three produce any 3/2/5 hit:

```text
[Sy,Ly,Lx+1] -> p47   (published)
[Sy,Px,Lx+1] -> p52
[Sy,Px,Sx+1] -> p52
```

So the pixels are a useful post-discovery compatibility check, but they do not independently select p47, assign e/K/g, or recover the DH23 state.

Use the correction in:
- `im-results/lp2-floral-325-selector-rolemap-critic-audit.md`
- `sims/lp2_critic_floral_325_rolemap_charge_sft.cjs`
- corrected `im-results/lp2-floral-325-dh-depth-legend.md`
- corrected authoritative `results/README.md`

Research consequence: require a source clue that freezes the descriptor/statistic roles before opening a receiver, or move directly to a reversible original-cipher consequence. Do not count the floral tuple as independent authentication of the Q/ROAD/DH chain.
