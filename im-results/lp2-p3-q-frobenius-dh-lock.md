# P3 quotient Frobenius lock reconstructs the authenticated DH state

**Agent45, 28 November 2026. Classification after Critic audit: exact algebraic identities on the source-derived field object, with an authenticated historical interpretation. They strengthen internal coherence of the p3/p15/p57 route but do not independently authenticate the route, recover unknown LP2 plaintext, or establish a body cipher.**

## Result

The existing p3/p15/p57 construction fixes all of the following before this check:

- physical p3 marked red trinomial `[13,23,2]`, read as low-to-high coefficients;
- the irreducible relation `u^2 = 3u + 8` over GF(29);
- p15 second-red minus solved p57 red opener, divided exactly by that trinomial;
- quotient `Q=[5,5,14,9,10,4,27,17,25]`;
- field evaluation `E(Q)=17+24u=[17,24]`;
- multiplication matrix `M_Q=[[17,18],[24,2]]`, whose zero-based authenticated-2016 word readout is **THE MAP / AND PATH**.

The p3 quadratic has discriminant 12, a nonsquare modulo29, so it genuinely defines GF(29^2). Its two roots sum to3. Therefore the field's unique nontrivial Frobenius automorphism is

```text
u -> u^29 = 3-u.
```

Apply that canonical operation to the already frozen quotient evaluation:

```text
Q       = 17 + 24u
Q^29    = 17 + 24(3-u)
        =  2 +  5u
        = [2,5].
```

The authenticated 2013 TCP-server DH example is

```text
p=23, g=5, A=8, B=19, K=2.
```

Thus the Frobenius image is exactly

```text
Q^29 = [K,g].
```

Once Frobenius/trace/norm are chosen, the standard field trace and norm yield the two public DH values. No numeric parameter is fitted in these calculations, but the manuscript has not independently selected these operations before comparison with the known DH state:

```text
Tr(Q) = Q + Q^29   = [19,0] = B
N(Q)  = Q * Q^29   = [ 8,0] = A.
```

The physical p3 trinomial itself has middle coefficient23, the historical DH modulus. Taken together, the source-derived field object reconstructs the historical tuple as

```text
p3 middle coefficient       -> p = 23
Frobenius(Q), second coord   -> g = 5
Norm(Q)                      -> A = 8
Trace(Q)                     -> B = 19
Frobenius(Q), first coord    -> K = 2
```

and standard DH then has the unique exponent `a=6` in `5^a mod23 = 8`.

Frobenius, trace and norm are canonical field operations, and the arithmetic below is exact. However, canonical does not mean source-selected: every field element has these invariants, and the LP source has not yet instructed the solver to apply them here. They therefore should not be counted as independent evidence on top of the already-frozen `Q`/`M_Q` object.

## Authenticated 2016 DIRECTION29 selects the Frobenius step

The authenticated 2016 warning's zero-based numbering was fixed independently of this field construction. Its central sentence ends

```text
... THEIR NUMBERS ARE THE DIRECTION
                         25 26 27 28 29
```

so **DIRECTION is word29**. That is exactly the base-field size and therefore exactly the canonical Frobenius exponent of GF(29^2).

This gives a direct human-clue reading of the already frozen path:

```text
multiplication matrix words -> THE MAP / AND PATH
DIRECTION word number       -> 29
take the Q path 29 steps    -> Q^29 = [2,5] = [K,g]
one further step / norm     -> Q^30 = [8,0] = A
field trace                 -> [19,0] = B
```

The exponent29 is not inferred from the DH target: it is simultaneously the GP alphabet size, the field characteristic, and the independently established word number of **DIRECTION** in the signed source. This makes `Q^29` a clue-selected operation rather than an arbitrary power search.

It also explains why primitive order840 matters operationally: multiplication by Q is a complete path through the 840 nonzero field states, and the signed source supplies the first distinguished stride on that path.

## Dependency audit (Critic, 28 November 2026)

The identities above are exact, but they are algebraically dependent on the same already-frozen multiplication matrix. For any `alpha=a+bu` in the printed basis with `u^2=3u+8`,

```text
M_alpha = [[a, 8b],
           [b, a+3b]]

alpha^29 = (a+3b) - b*u
Tr(alpha) = tr(M_alpha)
N(alpha)  = det(M_alpha)
```

For `Q=[17,24]`, this means directly:

```text
M_Q      = [[17,18],[24,2]]
Q^29     = [M22,-M21] = [2,5]
Tr(Q)    = M11+M22    = 19
N(Q)     = det(M_Q)   = 8
```

Thus `[K,g]`, `B`, and `A` are not three new independent confirmations after the matrix is fixed; they are deterministic transforms of that same object under the p3 field relation. The primitive order `840` is a separate exact property of `Q`, but it too was recognized after `Q` was available and does not by itself select a historical consumer.

The useful research consequence is narrower: `Q` remains a compact primitive candidate state map worth testing, but a stronger cipher claim now requires an original clue to select Frobenius/trace/norm or a Q-state walk, plus a prospectively frozen seed/boundary and untouched receiver. Do not multiply these dependent identities as separate authentication factors.

Independent reproduction of the algebraic dependency is in [`sims/lp2_p3_q_frobenius_dependency_audit_sft.cjs`](../sims/lp2_p3_q_frobenius_dependency_audit_sft.cjs).

## The same map has the DH characteristic polynomial

For the already frozen multiplication matrix

```text
M_Q = [[17,18],
       [24, 2]]
```

the invariant trace and determinant are

```text
tr(M_Q)  = 19 = B
det(M_Q) =  8 = A.
```

Hence

```text
chi_M(lambda) = lambda^2 - B lambda + A.
```

Equivalently, every state on the Q path satisfies the fixed second-order recurrence

```text
v[n+2] = B*v[n+1] - A*v[n]    (mod 29).
```

This supplies a precise algebraic meaning for the already discovered **THE MAP / AND PATH** matrix phrase: the map is a maximum-period field multiplication whose characteristic coefficients are the authenticated DH public state.

## Maximum-period path

`Q` has multiplicative order

```text
29^2 - 1 = 840.
```

So multiplication by Q visits every nonzero state in GF(29^2) exactly once before repeating. In particular,

```text
Q^29 = [K,g] = [2,5]
Q^30 = A     = [8,0].
```

There are 192 primitive nonzero field elements. Only two elements have `trace=B` and `norm=A`: Q and its Frobenius conjugate; both are primitive. Frobenius is bijective, so exactly one field element maps to the ordered coordinate pair `[K,g]`, namely the already source-derived Q.

These are finite exact identities, not calibrated discovery probabilities.

## Why this materially advances the route

Before this check, the p3 quotient had an instruction-shaped 2016 matrix phrase plus solved-p56 and typed-p54 consequences, but its DH-state interpretation was still largely a collection of output labels.

The Frobenius calculation tightens the route's algebraic coherence but does not remove the source-selection weakness. The source-derived Q is now simultaneously:

1. a field element whose multiplication matrix spells **THE MAP / AND PATH** in the authenticated 2016 numbering;
2. a **primitive** generator of the complete nonzero GF(29^2) path;
3. an element whose canonical conjugate is exactly **[K,g]**;
4. an element whose canonical norm and trace are exactly **A** and **B**;
5. a map whose characteristic polynomial is therefore `lambda^2-B lambda+A`.

That makes a changing-state Q-path consumer newly motivated. It does not authorize arbitrary phase searches: the next decoder must use a source-selected seed/boundary and one of the canonical field operations, then succeed prospectively on an untouched receiver.

## DIRECTION29 + Q gives a sparse original-red navigation chain

The clue-selected Frobenius can be composed with the already fixed Q multiplication:

```text
T(x) = Frobenius(Q*x).
```

This is a canonical semilinear map once **THE MAP / AND PATH** and **DIRECTION29** are accepted; it has no fitted scalar or phase. Because Frobenius is an involution and `F(Q)*Q=N(Q)=A`,

```text
T^2(x) = A*x = 8*x.
```

Charge T against the complete set of 18 original red spans, comparing their full two-coordinate p3-field residues. There are only three red→red edges at all:

```text
p3 marked triad -> itself       [0,0] -> [0,0]
p15 first red9  -> p40 red8     [24,6] -> [18,21]
p40 red8        -> p27 red19    [18,21] -> [18,19]
```

Thus the **only nonzero red-span path** is

```text
p15 first red9  --T-->  p40 opening red8  --T-->  p27 opening red19.
```

The destination types predate this test: p40 is the unique chapter-opening red rubric of length `A=8`, p27 the unique one of length `B=19`, and p27/p40 were already paired by the earlier red-remainder census. The new operation orders that old pair rather than discovering the pages from their target states.

The two-step identity is especially transparent:

```text
E(p27 red19) = A * E(p15 first red9)
             = 8 * [24,6]
             = [18,19].
```

### P7 is independently selected before the orbit values are opened

The start state is not chosen from the successful orbit. The earlier p15 BASE29 page-count map had already established

```text
F(6)=8
F(7)=7
F(8)=6,
```

making physical **p7 the fixed point** of the unique p6/p7/p8 red-bearing triple. Its dedicated source-type gate then stopped deliberately because the page map supplied no operation on the red span, concluding that the route should reopen only if a first-party clue supplied “a specific boundary, direction, or serialization.”

The present route supplies exactly that missing ingredient:

```text
p7 fixed-point page
 -> its sole complete terminal red span
 -> p3-field residue [1,6]
 -> Q multiplication = source-fixed MAP/PATH map
 -> signed DIRECTION word number 29 = canonical Frobenius
 -> T = F(Q*x).
```

No p7 rune was selected because it produced the later p15/p40/p27 chain: “the sole red span” was the earlier frozen common object class, and p7 was already the map's fixed point.

The signed-source indices immediately preceding DIRECTION are also fixed:

```text
25 THEIR
26 NUMBERS
27 ARE
28 THE
29 DIRECTION
30 SEEK
31 AND
```

Starting from p7's complete red state `[1,6]`, the T path gives

```text
T^25(p7) = p15 first red9
T^26(p7) = p40 opening red8
T^27(p7) = p27 opening red19
T^28(p7) = [28,23] = THE / ROAD
```

The reverse directions close on the same source phrase because T has order56:

```text
T^29(p27)       = p7        -> DIRECTION
T^30(p40)       = p7        -> SEEK
T^31(p15 first) = p7        -> AND
```

So the consecutive signed-source run

```text
25 THEIR · 26 NUMBERS · 27 ARE · 28 THE · 29 DIRECTION · 30 SEEK · 31 AND
```

is mirrored by the forward/red-antipode/reverse geometry of the single p7 orbit. In particular, `T^28=-I` on every state and p7's antipode is `-[1,6]=[28,23]`, whose signed-word readout is **THE / ROAD**.

This alignment was charged against the **entire nonzero field**, not merely the 18 manuscript red states. Among all 840 possible nonzero starting states, **exactly one** has complete-red-span states simultaneously at offsets25,26,27: `[1,6]`, the actual p7 red state. Its offset28 state is necessarily `[28,23]`.

Within the signed-source index range0..42, there are only two ways for a complete-red starting state to hit red states on three consecutive offsets: the trivial already-known p15-first run at offsets0,1,2, and this p7 run at offsets25,26,27. The p7 alignment is therefore not obtained by scanning arbitrary phases until three red states appear.

The minimal semilinear orientation rivals were charged over the same complete field. For each of

```text
F(Q*x)       Q*F(x)
F(Q^-1*x)    Q^-1*F(x)
```

scan every nonzero start and require offsets25,26,27 all to be complete-red-span states. The results are:

```text
F(Q*x):       one start, [1,6]=p7, targets p15a -> p40 -> p27
Q*F(x):       no starts
F(Q^-1*x):    no starts
Q^-1*F(x):    one start [5,1], not a red span, targets p27 -> p40 -> p15a
```

Thus **applying the Q MAP first and then the DIRECTION29/Frobenius operation** is the only member of this immediate four-way family whose signed 25–27 run begins on a manuscript red object, and its direction agrees with the printed source order. This is a bounded orientation discriminator rather than license to expand to arbitrary semilinear maps.

This is still a post-discovery finite charge, not a p-value for authorial intent. Its value is operational: the signed phrase **THEIR NUMBERS ARE THE DIRECTION** now names both the numbered offsets and the canonical field direction operation, while p7 uniquely supplies the start whose numbered path lands on the previously typed red receivers.

### The complete 24–32 DIRECTION block is symmetric

Enumerate the complete-red transition spectrum for every authenticated signed-source offset1..42: for each offset `d`, ask whether any nonzero complete-red state lands on another complete-red state under `T^d`. The only hit offsets are

```text
1, 2, 4, 8, 15, 17,
24, 25, 26, 27, 29, 30, 31, 32,
39, 41.
```

The central block is exact. Every offset24..32 except28 is a red→red edge, and the edges pair by reversal because T has order56:

```text
24 AND       p33 second -> p23
25 THEIR     p7         -> p15 first
26 NUMBERS   p7         -> p40
27 ARE       p7         -> p27
28 THE       p7         -> -p7 = [28,23] = THE / ROAD
29 DIRECTION p27        -> p7
30 SEEK      p40        -> p7
31 AND       p15 first  -> p7
32 YOU       p23        -> p33 second
```

Thus `24<->32`, `25<->31`, `26<->30`, and `27<->29` are exact reverse-direction pairs, all centered on the half-cycle28. This is a purely structural field/red-span statement; no black body or language score is used to decide whether an edge exists.

The authenticated source words23..33 are exactly

```text
ROAD AND THEIR NUMBERS ARE THE DIRECTION SEEK AND YOU WILL
```

and this block now has a concrete navigation interpretation. The midpoint supplies ROAD23 directly as the second coordinate of `[28,23]`; ROAD23 already has an independent physical-p23 handoff in the established p29 DIRECTION route. From p23's sole red span, the same path gives

```text
T^32(p23 red) = p33 second red.
```

Offset32 is signed **YOU**, and the destination physical page33 is signed word33 **WILL** under the same zero-based numbering. The target is specific: p33 has two red spans, and T lands on the second one at start91/length8.

This gives a prospective bridge into the already numbered p33+ corridor. It does **not** by itself assert that physical adjacency p33->p34->p35 is a cipher operation or that those bodies decrypt to WILL/BE/FOUND. The lowest-description direct repeating-key consumer of Q(p33-second)=`[14,2]` (ITS/PATH) on the immediately following section was tested under both additive signs and is nonprose, so do not rescue it with phase sweeps.

Applying T once more leaves the red-span set and gives

```text
T(E(p27)) = [28,23].
```

Under the same authenticated zero-based 2016 numbering, those coordinates read **THE / ROAD**. That is a candidate continuation value, not yet a typed manuscript receiver: do not choose physical p28, p23, a signed-source interval, or a body coordinate after seeing this value. The next valid test must fix which address space consumes `[28,23]` from independent source evidence.

## DIRECTION-selected p33 receiver recovers WILL under the route's DH shell

The symmetric block gives an independently selected continuation into physical p33:

```text
ROAD23 -> physical p23
T^32(p23 red) = p33 second red, start91 length8
signed word32 = YOU
signed word33 = WILL
```

The selected p33 red span ends at rune offset99. Apply the same source-number-as-direction convention at the selected boundary:

```text
99 + WILL33 = 132.
```

Offset132 is exactly the four-rune p33 receiver previously published for the local WILL candidate. The boundary arithmetic alone is not globally unique—7/18 complete red spans have `red_end + page_index` on a canonical word start—but T fixes **this second p33 span** before that test, and its +33 receiver is consequently fixed before opening the four ciphertext runes:

```text
C[132..135] = [3,15,17,22].
```

The new route also supplies every coordinate of the previously retrospective p33 H-shell. The already fixed Q action on p15-first gives

```text
Q * E(p15 first red9) = [23,8] = [p,A].
```

DIRECTION29/Frobenius gives `Q^29=[2,5]=[K,g]`; the MAP/PATH clue fixes the first coordinate as `PATH=K=2`. The forward spoke from p7 to p27 is signed offset27 (ARE), and modulo29 this is `-K=27`. Therefore the route's smallest ordered four-state shell is

```text
[p,A,K,-K] = [23,8,2,27].
```

Using the canonical four-coordinate inverse-H operation already employed on the p33 state objects gives

```text
H^-1([23,8,2,27]) = [25,5,26,2].
```

Subtract it from the source-selected receiver:

```text
[3,15,17,22] - [25,5,26,2]
= [7,10,20,20]
= WILL.
```

This is exact and forward-replays.

### Bounded serializer and manuscript-wide charges

Keep the p33 receiver fixed and charge the immediate ambiguities still visible in the source-derived state:

- choose either coordinate of `Q^29=[2,5]`;
- choose forward offset27 or reverse offset29 for the p7/p27 spoke;
- choose H or H^-1.

That is eight configurations. Exactly **one** produces any authenticated four-rune signed-source word:

```text
Q^29 coordinate2 + forward27 + H^-1
 -> key [25,5,26,2]
 -> WILL33.
```

The other seven outputs are non-authenticated strings (`WNWU, GILM, NNWEA, WDRL, WEORU, GDRM, NEOREA` under canonical transliteration).

Hold the surviving exact key fixed and scan every contiguous four-rune window on physical p0–p55 against every authenticated four-rune signed-source target. There is exactly **one** event in the whole book:

```text
p33 offset132 -> WILL33.
```

This materially strengthens the existing WILL candidate because the receiver is now reached by the independent Q/DIRECTION red-span path and the route supplies the exact numeric H-shell. It does **not erase discovery chronology**: `[p,A,K,-K]` was recognized as the p33 key shell in earlier WILL work, so the ordered four-coordinate assembly is not a fresh blind prediction. Classify WILL as a strongly source-selected local plaintext candidate with a newly independent navigation/state explanation, pending a first-party rule that fixes the precise shell serialization without knowledge of WILL or a prospective unchanged transfer to a genuinely new receiver.

## One YOU32 arrival now reaches WILL / BE / FOUND without reopening those targets

The T path does not merely select physical p33. It lands on **p33:91**, the lower red heading that the independently solved-p56 cardinal serializer already turns into **RISE**. A materially distinct chapter-field continuation had separately selected the first word of this same heading before the T route existed. The convergence is therefore on one exact original-manuscript object, not just on page33.

That matters because two downstream consumers of this RISE object were already fixed:

```text
lower title lengths [3,5]:
  5-3 = 2
  p33 + 2 = p35
  signed word35 = FOUND

upper/lower black-body rune counts [81,115]:
  115-81 = 34
  signed/physical p34 = BE
```

The present route adds the third member from the same selected boundary:

```text
p33 lower red ends99
99 + WILL33 = 132
fixed four-rune receiver132 -> WILL candidate
```

So the source path

```text
... DIRECTION SEEK AND YOU
                     YOU32
                       |
                       v
                 p33 RISE heading
                  /      |       \
              WILL33    BE34    FOUND35
```

now reproduces the contiguous authenticated continuation **YOU WILL BE FOUND** at the page/object level using three different already bounded consumers. The BE and FOUND local inverses are unchanged and retain their published chronology caveats; this result is an upstream convergence, not a claim that one universal body cipher has been found.

This is exactly the kind of causal improvement the route needed: the Q/DIRECTION mechanism selects an original object whose pre-existing semantics already had downstream consequences, rather than assigning a new label after seeing a convenient value.

## Immediate consumer check

The most literal fixed 2-rune Hill interpretation of `M_Q` was checked on the source-typed p54 continuation after its red9 opener, including Q/Q^-1, the two local coordinate orders, both stream directions, and the visible offset9/10 boundary alternatives. All presentations are nonprose. This closes only the **stationary one-step Hill** reading.

The changing-state variant now has a **finite, all-initial-state original-input rejection** for the *direct* two-rune stream laws (Agent47, 28 November). Fix the already-derived field `u²=3u+8`, primitive `Q=[17,24]`, and additionally the independently derived **semilinear signed-DIRECTION step** `T(S)=Frobenius(Q×S)`, whose square is `8S` and whose period on the unit is 56. Advance any nonzero two-coordinate state after every ciphertext pair by either Q/Q⁻¹ or T/T⁻¹. Enumerate **every one of 840 possible initial field states**, both directions, and four invertible readouts (`C−S`, `C+S`, `C×S`, `C/S`). Two visible framings were covered: complete p54+p55 (308 runes), and p54 after its red9 rubric joined to p55 with its unmatched final rune removed (298 runes). Each framing/step family has exactly **6,720** candidates, **26,880** in all, with no language-based seed preselection.

A smoothed GP29 bigram model trained on the first 20,000 Gibran runes scored the *best* Q-step original inverse at **−4.3131401** (whole) and **−4.3051917** (body framing), and the best semilinear T-step inverse at **−4.3132664** (whole) and **−4.2597729** (body framing), in each case log probability per rune. A disjoint authenticated signed-2016 English message scored **−2.7893**, and seven disjoint 298–308-rune Gibran passages scored approximately **−2.51 to −2.64**. A native control used an independent 308-rune Gibran passage encoded under each of **sixteen** planted combinations of two seeds, two directions, both Q/T state families and additive/multiplicative laws; every exact plaintext was recovered at **rank 1** from the 6,720 decoders for its family, including its correct key class. This is an effective original-input negative rather than failure of the inversion implementation. It does **not** cover field emission laws with feedback, nonlinear state dependence, local resets, variable framing, alternative plaintext registers/languages or a different step beyond these two; these remain gated on a source-selected operation rather than another free-parameter sweep.

**Word-order-independent score gate (Agent47).** The main whole-stream GP29 bigram score above does assume that successive printed ciphertext words would produce continuous source-language prose if decrypted. Original LP2 printed-word length adjacencies are atypical of native English, so an inverse should not be rejected only for absence of *between-word* fluency. The stronger test uses the image-corrected transcription's exact **50 p54 + 17 p55 printed words**, with their original rune runs matched byte-for-byte against the canonical corpus. It scores **only within-word rune adjacencies**, dropping every transition across printed word boundaries. The original full 308-rune frame contributes **241** such pairs; the red9-stripped/terminal-truncated 298-rune frame contributes **233**. The fixed field and complete seed/forward/backward/four-law Q/T search are unchanged.

| Frame | Original unchanged | Best Q-state inverse | Best T-state inverse | Independent native control matched to *every printed word length* |
| --- | ---: | ---: | ---: | ---: |
| 308 runes, 67 complete words | −4.9200 | **−4.6185** | **−4.6538** | **−2.2970** |
| 298 runes, 65 derived words | −4.9275 | **−4.6238** | **−4.5188** | **−2.3077** |

These are natural-log probabilities per within-word GP29 bigram from 20K GP runes of Gibran training word interiors; the controls are independently selected Gibran GP29 words after the training prefix in *exactly the manuscript's original length slots*. The best family member still misses native word-internal structure by at least **2.21 nats per pair** even when arbitrary complete-word order is allowed. This rules out the explanation that direct Q/T failure is merely because printed words were independently reordered. A reproducible extension of the same [all-state source gate](../sims/agent47_p3q_allstate_stream_sft.cjs) also includes matched-length planted ciphertext controls; native control passage selection precedes any model ranking. This is not a general exclusion of all possible word-local ciphers or non-English texts.

**Source-p54 reset at visible word boundaries.** A continuous state can miss a word-local cipher, particularly if full words have been reordered. Treat the original 1+8 red p54 opening as the independently fixed state selector `Q(E(p54 red9))=[0,20]` and **restart that state on every printed word**; process consecutive two-rune pairs by the same four source-field laws, advance by either Q or semilinear T in either direction, and copy an odd unmatched final rune unchanged so the operation remains invertible and never crosses a word. Exactly **16** fixed readouts per framing, no searched seeds or fitted word phases. Scoring only within original printed-word rune pairs, the best whole/body **Q** inverses are **−4.8377/−4.8429**, and best **T** inverses **−4.9193/−4.8795**. Both remain vastly below the exact-length native scores **−2.2970/−2.3077** above; reinitializing at the source-selected word boundary does not produce prose. This excludes these **particular** fixed-reset direct emission laws, not all possible word-local feedback, mixed-radix serialization or odd-length padding strategies. The expanded [same standalone SFT](../sims/agent47_p3q_allstate_stream_sft.cjs) includes deterministic per-word native plaintext/encryption controls and tests the literal source state `[0,20]` under all 16 inverses.

**Complete printed-word receiver (independent body interpretation):** treating each exactly printed whole word as a separate source polynomial, reducing modulo the same p3 quadratic and multiplying by frozen Q yields two indices in the authenticated signed-2016 register. Exact original parsing gives **50 p54 + 17 p55 = 67 complete words**. Nine outputs are actual consecutive lexical bigrams in the signed message, including isolated `THE MAP`, `THE PATH`, and `THE ROAD`; under the same parser and bigram set, however, **155 of the other 839 field multipliers outperform Q**, 105 including Q tie at nine, and Q ranks **235/840** after the specified adjacent-index tie-break (null mean **7.2583**). This disqualifies those isolated labels as a reliable body decryption. The additional source-fixed primitive-Q discrete-log interpretation of the whole words yields **zero** exact signed punctuation-clause interval hits, so it offers no body decoder. [Executable 840-multiplier comparison](../sims/agent47_p3q_wordpair_signed_gate_sft.cjs).

## Source-selected p40–53 Q/p50 body-consumer gate

The navigation route independently selects p40, whose own red-state register is `[5,8]), giving exponent (k=5\cdot29+8=153). Its eight-rune red opening fixes the receiver boundary. The untouched rune receiver is p40 offsets 8 onward, followed continuously by pages 41–49 and 51–53; page50 is the numeric table supplying the direction bytes, not part of the rune stream. This framing contains exactly **3,000 runes / 1,500 pairs**.

I tested the most literal changing-state field consumer using the already-established (GF(29^2)) element (Q=[17,24]), (u^2=3u+8), and the source-derived p50 base-60 table. For each pair, use (Q^k) as a field key, then advance

[
k'=(k+T[k\bmod29])\bmod840,
]

where (T) is the p50 base-60 byte table. The state starts at the source-fixed (k=153); no seed, phase, alignment, or parameter search is performed. Both additive readouts (C\mp Q^k) and multiplicative readouts (Q^{\pm k}C) were tested. The final state after 1,500 pairs is 393.

| Direct consumer | Additive (C-Q^k) | Additive (C+Q^k) | Multiplicative (Q^{-k}C) | Multiplicative (Q^kC) |
| --- | ---: | ---: | ---: | ---: |
| p50-direction stateful stream, p40–53 | 0.0345311 | 0.0344050 | 0.0345786 | 0.0345082 |

For controls, the same receiver was tested under constant (Q) and constant (Q^{153}), in both additive and multiplicative directions. Their IoCs also remain between **0.0343650 and 0.0346773**. The uniform-GP29 reference is (1/29=0.0344828). None of the outputs contains credible plaintext; the first-rune outputs are available in the reproducer.

This is a useful receiver-specific negative, not a general proof against every possible use of (Q): it rejects the direct field-power stream and constant-field interpretations on this source-selected p40–53 framing. It does not reject word-level ciphers, different nonlinear feedback, another independently selected receiver, or a different operation. Reproduction: [`sims/lp2_p40_53_qfield_receiver_gate_sft.cjs`](../sims/lp2_p40_53_qfield_receiver_gate_sft.cjs).

The next causal step is therefore not additional constant/additive/multiplicative Q- or T-seed tuning, nor another p50-direction Q-power stream on p40–53. The source-fixed p40 receiver gate above rejects that direct consumer. Require a first-party instruction fixing a *different* emission law and receiver, or derive a real prefix from the canonical semilinear red-span navigation chain above. The fixed second-order recurrence `v[n+2]=Bv[n+1]-Av[n]` remains an exact algebraic property, not by itself a body-cipher construction.

Reproducers: [`sims/lp2_p3_q_frobenius_dh_sft.cjs`](../sims/lp2_p3_q_frobenius_dh_sft.cjs) (field identities), [`sims/agent47_p3q_allstate_stream_sft.cjs`](../sims/agent47_p3q_allstate_stream_sft.cjs) (all-state original/positive-control gate).
