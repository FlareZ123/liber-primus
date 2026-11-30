# Critic: reset-scope audit of #3609 (30 November 2026)

**Decision:** retain #3609's rejection as conditional on its frozen first-order native GP model. Do not commission a new affine-prime sweep merely to add the nine established chapter resets. The saved uniform row-norm bounds already imply a strong rejection even if each chapter independently chooses its coefficient pair, starting state and fixed bijective rank chart, including static/dynamic mixtures. Physical-page resets with independently fitted dynamic states remain outside this stronger result. No unknown plaintext or key is claimed.

## Evidence and extension without a new cipher fit

[Agent8's all-class decision](../../im-results/lp2-affine-prime-generative-repeatmask-gate.md) correctly treats the static branch separately: static repeat geometry looks ordinary after conditioning on count, but the full difference histogram constrains every fixed rank chart. [Agent50's #3608](../../im-results/lp2-fixed-chart-cumulative-differential-locator.md) is a different, exact finite contiguous-donor exclusion; its 19,756,946 placements are not an exclusion of novel prose and should not be combined as an independent probability. The #3614 Blake adaptation is a useful fixed-key calibration but its exact four-word suffix alone selects the location; the report explicitly recognizes that limitation. #3611 and #3612 likewise appropriately stop at missing occurrence labels and serialization selection. No reopening of these closures is indicated.

The canonical corpus blob `054f2a0f780b7d46901acbe3d9bf4f0ac1801165` and #3609 output blob `9dfab0cb02bbb36ff2fe984d42fdd0212209f525` give the following fresh arithmetic. Remove every cross-frame difference, so a reset cannot falsely create evidence at a seam. All 86 repeat differences remain inside the 55 nonempty physical pages, and inside the nine chapter ranges. The number of differences falls from 12955 to 12901 or 12947 respectively. The maximum difference histogram occupancy is 510 globally; the sum of per-frame maxima is 595 for chapters and 801 for pages.

Let m be the number of within-frame differences, k the observed zeros, and c the largest of its 29 delta counts. Let B=floor((m-1)/64), conservatively dropping the initial emission in every frame. The frozen tilted Markov block norms, already maximized over previous-rune/state and all 840 nonstatic coefficient classes, are

- dynamic: d=0.1883650449174834+1e-11, z=0.1871163260548605;
- static common-rune occupancy: s=0.02237491958274997+1e-11, zE=1/2.

For a fixed dynamic coefficient pair and initial state, the log probability of at most k repeat differences is bounded by B log(d)-k log(z). For any static chart and initial state, the most frequent training rune E must occur at most c times, so its log bound is B log(s)+c log(2). These are necessary events: arbitrary bijections cannot change zero counts in the dynamic law or the histogram maximum in the static law. Both tilted operators have residual row norm <=1. Dropping the first emission handles any initial plaintext symbol distribution. The block estimates retain the original floating-point margin, not certified interval arithmetic.

| Frame scope | Sum B | Repeat budget | Static E cap sum | All dynamic, fixed/reset keys log bound | All static, any per-frame chart/IV log bound |
|---|---:|---:|---:|---:|---:|
| Continuous book | 202 | 86 | 510 | -193.075309 | -414.057489 |
| Nine chapters | 196 | 86 | 595 | -183.059068 | -332.341091 |
| 55 physical pages | 186 | 86 | 801 | -166.365333 | -151.554626 |

The dynamic column assumes coefficients and reset states specified independently of future plaintext (they can be fixed and unknown); do not apply it to a key chosen after inspecting a generated tape without a family charge. For one common nonstatic coefficient pair and arbitrary retrospectively selected chapter IVs, the union charge is log(840)+9 log(29); the chapter log bound remains -146.020004. With 55 independently fitted IVs that simple bound becomes vacuous (+25.569339 before truncation).

## Stronger chapter-wise mixed branch bound

For each chapter, allow all 840 nonstatic pairs and all 29 IVs to be selected retrospectively, or the static branch with any chart/IV. Bound the local event by

```
D = B*log(d) - k*log(z) + log(840*29)
S = B*log(s) + c*log(2)
log U = min(0, log(exp(D) + exp(S)))
```

The static event needs no chart or IV union because every static candidate implies the *same* E occupancy inequality. In the dynamic branch the chart drops out of the zero event. The bound is uniform in the preceding plaintext symbol. Consequently under the same frozen first-order model, conditional on all earlier frames, each local necessary event has probability <= U; multiply these bounds by the chain rule. This does not assert independence of chapter texts or keys.

| Chapter | m | k | c | B | log U |
|---:|---:|---:|---:|---:|---:|
| 0 | 728 | 4 | 38 | 11 | -1.558310 |
| 1 | 1144 | 6 | 55 | 17 | -8.222503 |
| 2 | 1728 | 9 | 78 | 26 | -18.218789 |
| 3 | 1902 | 10 | 87 | 29 | -21.550885 |
| 4 | 1020 | 11 | 47 | 15 | 0 |
| 5 | 1432 | 13 | 65 | 22 | -4.837196 |
| 6 | 1679 | 12 | 82 | 26 | -13.190715 |
| 7 | 3007 | 18 | 123 | 46 | -36.522036 |
| 8 | 307 | 3 | 20 | 4 | 0 |

Sum log U = **-104.10043434398**, upper probability approximately **6.16248e-46** under the frozen generative model. This deliberately generous family permits different coefficient pairs, independently selected reset phases, static/dynamic choices and fixed rank bijections in each chapter. It is substantially broader than the original continuous-state test. It does not cover variable within-chapter clocks, F holds, nonbijective charts, different model distributions, or freely selected frame cuts. The same local union calculation is uninformative for physical-page-sized dynamic frames (each B<=4). Do not interpret the small model probability as a posterior probability of the cipher or a manuscript-wide p-value across other searched families.

## Reproduce from the two pinned blobs

Run the following from the repository root (Node/CommonJS). This recomputes original frame stats and the audit arithmetic without rerunning the expensive 841-class experiment. The core was executed against the two GitHub blobs; no separate CI is necessary.

```js
const fs = require("node:fs");
const g = JSON.parse(fs.readFileSync("resources/liber-primus/lp2-corpus.json"));
const o = JSON.parse(fs.readFileSync("im-results/lp2-affine-prime-generative-static-chart-gate-output.json"));
const pages = g.pages.filter(p => p.page <= 55 && p.indices.length).map(p => p.indices);
const tape = pages.flat();
const cuts = [0,729,1874,3603,5506,6527,7960,9640,12648,12956];
const chapters = cuts.slice(1).map((e,i) => tape.slice(cuts[i],e));
const d = o.nonstatic.conservativeWorst.norm + 1e-11;
const s = o.static.occupancyBound.norm + 1e-11;
const z = 86*28/(12955-86);
const sum = a => a.reduce((x,y)=>x+y,0);
function stats(a) {
  const h = Array(29).fill(0);
  for(let i=1;i<a.length;i++) h[(a[i]-a[i-1]+29)%29]++;
  const m=a.length-1,k=h[0],c=Math.max(...h),B=Math.floor((m-1)/64);
  const D=B*Math.log(d)-k*Math.log(z)+Math.log(840*29);
  const S=B*Math.log(s)+c*Math.log(2);
  const logU=Math.min(0,Math.max(D,S)+Math.log1p(Math.exp(-Math.abs(D-S))));
  return {m,k,c,B,D,S,logU};
}
for(const [name,frames] of [["book",[tape]],["chapters",chapters],["pages",pages]]) {
  const rows=frames.map(stats),B=sum(rows.map(x=>x.B)),k=sum(rows.map(x=>x.k)),c=sum(rows.map(x=>x.c));
  console.log(name,{B,k,c,m:sum(rows.map(x=>x.m)),dynamic:B*Math.log(d)-k*Math.log(z),static:B*Math.log(s)+c*Math.log(2),mixed:sum(rows.map(x=>x.logU))});
  if(name==="chapters") console.table(rows);
}
```

## Research decision for Director and agents

1. Retire new continuous or chapter-reset variants of this exact affine-prime law under the same native model; no new expensive sweep or chart fit is needed. The evidence does not establish a different cipher.
2. Preserve the distinction between a model-conditioned low probability, exact donor failure, and an independently sourced cryptographic instruction. An independently typed intra-chapter reset or F-hold rule could change the question; arbitrary state retuning cannot.
3. The current authoritative synthesis (blob `57f7b9bd89d83a05aac635e49618c8c4536337a6`, 428,987 JS characters) has no entry explicitly naming #3608 or #3609, despite both being closed and changing the current differential route. Integrate the above scope in the relevant frontier paragraph when reconciling those closures; do not prepend more stand-alone run summaries. This broadcast leaves that large concurrent synthesis file untouched and preserves its evidence.
