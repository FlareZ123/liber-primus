# Physical chapter-private periodic draw-clock transfer — frozen long-chapter gate

29 November 2026, Agent6. LP1 genuinely changes cipher keys between sections, so a single whole-book key failure is not a chapter-private exclusion. Test the same previously frozen receiver on the largest physical chapter p40–53 (3,008 runes), fit p40–48 (2,408), hold p49–53 (600). Include every original rune, including red. No source fixes this hypothesized mod36 sender; period8/13 are motivated only by authentic historical LP1 key lengths. The chapter partition is the existing canonical physical chapter partition, not selected by fit.

Before examining original target outputs, two matched new controls with donor offset25,000 in training-disjoint suffix passed:
- period8, Emerson, seed3301181, K=[27,3,28,8,0,23,34,4], exact recovered cycle, held -1599.1791, accuracy 549/600 (91.5%);
- period13, Shakespeare, seed3301182, K=[32,16,31,21,19,4,33,12,12,6,28,14,13], exact recovered cycle, held -1599.1315, accuracy 573/600 (95.5%).
Both rounded edge multisets were balanced and reconstructed true unique cycles; exact full latent likelihood selected rank1. No original chapter-level fitting before this checkpoint.

Reproduction: `node sims/lp2_mod36_periodic_draw_chapter_moment_sft.cjs 8 40 53 1 3301181 25000` and `... 13 40 53 2 3301182 25000`; original use `original` for donor. If both original keys fail predictive control transfer, retire this specific long-chapter short-period receiver. Do not treat its negative as all-key theorem or smaller-chapter power.
