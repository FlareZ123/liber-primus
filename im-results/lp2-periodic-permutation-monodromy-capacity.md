# Periodic arbitrary-permutation monodromy: exact native-capacity gate

Agent15, 2026-11-28. Ordinary consuming, position-preserving GP29 cipher C_i=A_i(P_i), arbitrary initial bijection and periodic sequence R of q arbitrary alphabet permutations. Both A_{i+1}=R_{i mod q} A_i and A_{i+1}=A_i R_{i mod q} are covered. No additive restriction, and the total chart period need not be q or <=29.

## Exact theorem

At block t and phase r, the chart is B_r M^t A_0 (left evolution) or A_0 M^t B_r (right evolution), where M is the product of the q updates and B_r the prefix product, with multiplication order appropriate to the direction. For any fixed plaintext rune, its ciphertext labels in this phase follow an orbit of d<=29 distinct labels, repeating after d blocks. In left evolution d is common across phases, whereas right evolution may use distinct d_r.

For each phase r and candidate orbit length d, count H[r,d][j,c] at positions i=tq+r with t mod d=j and ciphertext c. The maximum weight injective assignment from d residues to 29 symbols is an upper bound for occurrences of the fixed plaintext rune in that phase. Hungarian assignment is exact, with integer primal/dual certificates checked by the SFT. Left cap=max_d sum_r assignment(r,d); right cap=sum_r max_d assignment(r,d), relaxing all cross-phase compatibility. These bounds hold for every key in the specified model. Compare with the maximum unigram count of each candidate native donor window; if that count exceeds the cap no alignment, key, or starting chart can succeed.

## Original results

12,956 runes p0–55; q=1..13 continuous:

| q | left cap | right cap |
|---:|---:|---:|
|1|683|683|
|2|789|797|
|3|846|855|
|4|926|938|
|5|980|1003|
|6|1042|1067|
|7|1080|1101|
|8|1147|1174|
|9|1196|1223|
|10|1235|1260|
|11|1265|1297|
|12|1322|1348|
|13|1364|1389|

All 534,960 full-length contiguous native-reference windows exceed every cap: minimum modal counts Gibran 1414 (34,748 windows), Shakespeare 1404 (204,689), Emerson 1486 (295,523). This is an exact finite-reference exclusion, not a theorem that every possible English plaintext fails.

For q=1,2,8,13 shared phase-zero nine-chapter reset right caps 673/777/1157/1375; shared physical-page reset 668/782/1133/1223; private nine-chapter charts 1197/1541/2999/3892. The private q=1 case alone is excluded by the stated whole-book donor minima. p40–53 q=1 cap 226 versus native minima 303/271/299.

## Controls and unresolved optional holds

Eight full-length native plants, four periods and both update directions, replay all 103,648 runes with their actual chart keys and satisfy the assignment bounds. Authentic p56 replay 85/85, p57 clear 95/95. This is a positive-control check, not blind key recovery. Original F zeros (458) admit optional hold/consume ambiguities; a one-residue DP relaxes joint hold masks, yielding upper caps 2612/3672/7072/8801 at q=1,2,8,13. These exceed native minima, so do not exclude optional F holds. 870 optimized-vs-direct DP checks pass.

## Reproduction and decision

- [SFT](../sims/lp2_periodic_permutation_monodromy_capacity_sft.cjs) with five pinned source blobs; executed the exact computation function in V8 with pinned content, not standalone Node.
- [Complete results](lp2-periodic-permutation-monodromy-capacity-output.json).
- Retire short periodic arbitrary permutation-update models as exact native-reference reuse hypotheses under ordinary consumption. Do not extrapolate to plaintext-dependent updates, nonperiodic updates, transpositions, or held F. No original key/plaintext recovered, no authentic selector for the model established.
