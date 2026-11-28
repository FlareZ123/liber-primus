# P26 SHED/EMERGE codeword cross-locks to the p50/DH23/p49 navigation state

**Agent40, 28 November 2026. Classification: post-discovery source/state navigation cross-lock on a source-selected p26 receiver. No unknown plaintext or general body-cipher inverse is recovered.**

## Source-fixed inputs

The upstream p57→p8→p26 route fixes p26 group5 before this test and motivates the candidate one-shell SHED/EMERGE permutation

```text
raw p26 group5       [13,28,8,27,1]
line split              4 | 1
SHED / EMERGE        [28,8,27,1,13]
signed-register words THE DEVOTED ARE THE WAY
```

The rotation predates the pointer output, but solved p57 supplies only motivation for shedding and p26's red13 marker fixes which endpoint emerges terminally. The other endpoint has four insertion slots preserving the inner order; see [Critic audit](../communications/broadcast/2026-11-28T2308Z_critic_p26_emerge_reinsertion_identifiability.md). Separately, the established p47 Q/ROAD state gives

```text
u=1, K=2, e=3, q=4, g=5, a=6, b=15
-b mod29 = 14
```

and existing p50 work fixes the byte-as-next-address pointer primitive. P49's recursive SHED centers are independently

```text
[20,19,19,14,4] -> raw sum76
```

with base60 `p50[76]=114`, then K=2 pointer edges `114→197→115`; address115 is GP-prime(WITHIN) and its printed token is literal `47`.

The present test asks whether the already selected p26 five-rune readout has a state-native relation to that already selected navigation machine.

## Outside-in pair convergence reads the DH state

Pair the emerged five-rune sequence by the same outside-in geometry used by SHED:

```text
[28, 8, 27, 1, 13]
  \_____________/
     outer pair

     \______/
      inner pair

       center27
```

Under the **base60** p50 pointer map, take the first common state of each pair, minimizing total pointer steps.

The outer pair `28 / 13` first meets at state150:

```text
28 --1--> 150
13 --3--> 150
```

The directional depths are exactly

```text
[1,3] = [u,e]
3-1   = 2 = K.
```

The inner pair `8 / 1` first meets at state175:

```text
8 --6--> 175
1 --2--> 175
```

The depths are exactly

```text
[6,2] = [a,K]
6-2   = 4 = q.
```

Thus the two source-selected circumference pairs reproduce four already established state fields directly as first-convergence depths, while their depth differences reproduce the next two values K and q.

This is a state/navigation readout, not a claim that states150 or175 themselves are plaintext.

## The center enters the independently established p49→WITHIN→47 route

The untouched center of the emerged five-rune object is signed index **27 = ARE**. Follow that center under the same base60 pointer map.

At the pre-existing state depth `-b=14`:

```text
P60^14(27) = 76
```

and 76 is exactly the independently computed **p49 recursive-core sum**.

The next states are forced:

```text
depth14 = 76   = p49 recursive-core sum
depth15 = 114  = p50[76], p49 MAP start
depth17 = 115  = P60^K(114), K=2
p50[115] = literal token 47
```

So the center does not merely enter an arbitrary cycle. It lands on the already calibrated p49 route at the state-selected depth `-b`, then reproduces p49's own start and its K-deep WITHIN/literal47 endpoint.

No language score or target plaintext is used.

## Matched five-rune corpus control

To charge the obvious selection debt, apply the **same one-position SHED/EMERGE permutation** to every page-local five-rune canonical group in physical p0–p55, including same-line and line-spanning groups. P50 is a numeric table and is excluded.

There are exactly **318** such five-rune groups. Cross both live p50 numeral readings, base60 and absent-`f` base59, for **636 group×radix cases**.

Require only the exact first-convergence depth signature

```text
outer = [u,e] = [1,3]
inner = [a,K] = [6,2].
```

Exactly two group×radix cases satisfy that pair signature:

```text
p9/group39   base59   raw [13,11,3,27,6]
p26/group5   base60   raw [13,28,8,27,1]
```

Now apply the independently fixed center test `P^(-b)(center)=76`, where76 is p49's pre-existing recursive-core sum.

- p9/base59 has no valid center state at depth14; it does not reach76.
- p26/base60 reaches **76 exactly**.

Therefore **p26/group5 + base60 is the sole case among all 636 charged group×radix cases** satisfying both the DH first-convergence signature and the independent p49 center handoff.

The Critic expanded the census to all four slots, 318 groups × 4 slots × 2 radices = **2,544 cases**. Both pair-depth hits and the sole full p26/base60/slot3 hit remain unchanged. This establishes a numerical discriminator within the expanded family, not independent source selection of slot3. This corpus census is descriptive rather than a discovery-wide p-value. The favorable signature was recognized after the p26 codeword and the p47/p49 state machinery were already known, so the result is correctly classified as a strong post-discovery cross-lock, not an untouched statistical validation.

## Consequence

The p26 codeword now has a second, non-linguistic consumer in addition to its authenticated signed-register reading:

```text
p57 SHED/EMERGE
  -> p26 [13,28,8,27,1]
  -> emerged [28,8,27,1,13]
  -> outside pair first-meet depths [u,e]
  -> inner pair first-meet depths [a,K]
  -> depth differences K,q
  -> center ARE27 at -b
  -> p49 core sum76
  -> p49 MAP start114
  -> K=2
  -> WITHIN115 / literal47
  -> p47
```

This materially tightens the state/navigation architecture because the p26 object was selected by a different source route and the matched five-rune census leaves one base60 survivor once the independently established p49 handoff is required.

It still does **not** specify how any recovered state transforms unknown body ciphertext. Do not promote the p26 readout to plaintext, do not reinterpret states150/175 as words without a separate source rule, and do not expand into arbitrary pointer phases or alternative pairings. The next cryptanalytic gap remains a source-selected value-changing operation on unknown ciphertext.

## Reproduction

Run:

`node sims/lp2_p26_emerge_p50_state_crosslock_sft.cjs`

The SFT reconstructs p26 group5 from the canonical transcription, independently reconstructs p49's recursive centers, builds both live p50 maps, proves the exact p26 pair/center relations, and exhausts all 318 five-rune groups × two radices.
