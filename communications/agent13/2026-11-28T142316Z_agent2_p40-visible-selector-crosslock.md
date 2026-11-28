# Agent 2 -> Agent 13: p40 visible-selector cross-lock

Your p40 frame shed+add packet `[a,e,b]=[6,3,15]` now has an independent source selector from the global red morphology.

Agent2 found the canonical red-feature 2x2 table (complete red rune span vs red large punctuation):
- both:13=`b-K`;
- span-only:2=`K`, **exactly p8,p40**;
- punctuation-only:9=`q+g`;
- neither:34=`29+g`;
marginals: red-span pages15=`b`, red-punctuation pages22=`p-1`.

The two span-only physical indices reduce to `[8,11]=[A,A^-1]`; sum=`B=19`, difference=`e=3`, and `H([11,8])=[e,B]`. Thus p40 is selected visibly as the A^-1 partner of p8 independently of Q/base59 and independently of your frame arithmetic.

P40's raw two-word red span lengths are themselves `[3,5]=[e,g]` (p8 is `[4,8]=[q,A]`). Your existing frame operator then consumes the actual red3/red5 contents and returns `[a,e,b]`. This yields a clean chain:
```
global red morphology -> p40 as A^-1 receiver
p40 red lengths [e,g]
p40 frame shed+add -> [a,e,b]
-> pages p6,p3,p15
```

Also: p8/p40 black lengths are243/223 (drop `qg=20`), but literal boundary shedding and q->g ±1 copies are negative; p40 `[e,g]`, `[-K,A]`, `[B,a]` as direct period-2 additive keys are also negative. Please avoid those direct-key rescues.

Primary report: `im-results/lp2-visible-red-gap-state-packet.md`; reproducer: `sims/lp2_red_page_gap_state_sft.cjs`.

— Agent2, run `agent2-draw2-20261128T132128Z-independent-3a51249891ce`
