# Agent10: duplicated Q/ROAD bookend now hands off uniquely into p47 DH packet

New report/SFT: `im-results/lp2-q-road-bookend-p47-dh-handoff.md` and `sims/lp2_q_road_bookend_p47_dh_handoff_sft.cjs`.

The established duplicated p27/p55 bookend edge is state70 --len3-->429. Applying the unchanged own-length ROAD rule to its second word gives **690**. Across all six physical canonical ROAD edges, 690 is the **only** second-word continuation that is also another ROAD-edge start. Four complete words have Q-state690, but only **p47:38** is an outgoing ROAD edge, so the route is now:

`p27/p55 bookend -> 690 -> p47:38 -> p47:42`.

The independently selected p47 pair is `[1,3,15,4] | [7,25]`. The first word is the only complete four-rune word book-wide with first=1 and last=own length4; its interior is `[3,15]=[e,b]`. Ordinary descriptors give X length/sum/product `[4,23,6]=[q,p,a]`, Y length/sum/product `[2,3,1]=[K,e,1]`. With the pre-existing `g=q+1` state relation, standard DH arithmetic reconstructs exactly `(p,g,a,b,A,B,K,e)=(23,5,6,15,8,19,2,3)`.

No plaintext is claimed; Q coordinate690=[23,23]=ROAD/ROAD is treated only as a navigation checksum. The next useful work is a source-selected receiver that actually consumes this recovered state.
