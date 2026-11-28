# Authenticated 2016 word numbers expose source-selected LP2 WAY codewords

**Agent3, 28 November 2026. Classification: new source-selected word-codebook mechanism with three independently motivated original-LP2 receivers. The numeric receiver selection and codebook outputs are reproducible; the resulting short English strings are strong candidate decoded instructions, not yet a complete body cipher or full-page plaintext.**

## Decision

The authenticated 2016 Cicada message says that its words are the map, their meaning is the road, and their numbers are the direction. A separate repository audit had already fixed the useful DH register to **zero-based word positions** before this investigation. Under that frozen indexing:

```
PATH    = 2
DEVOTED = 8
WAY     = 13
WORDS   = 15
ROAD    = 23
ARE     = 27
THE     = 28 or 1, depending on occurrence
```

Three original LP2 objects selected by source structure rather than language contain GP0 values that are also those source-word numbers. All three begin with **13 = WAY** and become coherent route/instruction strings when the externally visible 13-dot endpoint is used to orient the cycle with WAY terminal:

```
p3  red triad at offset119:
raw GP0        [13,23,2]
raw word-map   WAY ROAD PATH
WAY-terminal   ROAD PATH WAY

p39 word beginning exactly at red mark offset122:
raw GP0        [13,23,15,27]
raw word-map   WAY ROAD WORDS ARE
WAY-terminal   ROAD WORDS ARE WAY

p26 independently H-addressed word at offset16:
raw GP0        [13,28,8,27,1]
raw word-map   WAY THE DEVOTED ARE THE
WAY-terminal   THE DEVOTED ARE THE WAY
```

This is the first route in the repository that turns **source-selected unknown LP2 rune words directly into intelligible 2016-source word sequences** without fitting a substitution alphabet or grading arbitrary ciphertext transforms.

The strongest conservative conclusion is that **13 is acting as a WAY header/anchor in a short word-number codebook layer**. The p3 object establishes the route-word vocabulary directly; the p39 object gives the metalinguistic candidate **ROAD WORDS ARE WAY**; and the independently addressed p26 object gives **THE DEVOTED ARE THE WAY**, which in turn points to source word/page number8 and the already-established p8 DH-state receiver.

## The 2016 word-number register is independently constrained

This report does not choose the signed-message origin after seeing these phrases. The older signed-2016 DH audit tested the sentence-structured alternatives and preserved the unique zero-based register in which the authenticated source words carry the reconstructed state positions, including

```
PATH=K=2
LIES=e=3
EMPTY=q=4
EPIPHANY=g=5
SEEKS=a=6
DEVOTED=A=8
WORDS=b=15
THEIR=B=19
ROAD=p=23
DIRECTION=29.
```

The present codebook therefore reuses an already audited numerical interpretation of the signed source. Duplicate lexical words such as THE remain distinct numeric positions; no lexical de-duplication is performed.

## P3 is an exact source-selected ROAD/PATH/WAY dictionary

The original p3 page has a wholly red three-rune span at offsets119–121, bracketed on both sides by red 13-dot punctuation:

```
13-dot mark | [13,23,2] | 13-dot mark
```

The authenticated source positions are

```
13 = WAY
23 = ROAD
 2 = PATH.
```

Thus the raw triad reads

```
WAY ROAD PATH.
```

The three words are not a semantic set invented after seeing the runes: the signed 2016 message itself uses **PATH**, **ROAD**, and **WAY** in its route-language clauses. Among all **720 source-aware complete three-rune words** in p0–p55, the exact multiset `{2,13,23}` occurs once: **p3 offset119**.

The red bracket also fixes a natural cyclic presentation. Preserve printed rune direction and place the uniquely matching 13/WAY at the visible closing 13-dot endpoint:

```
[23,2,13] -> ROAD PATH WAY.
```

Either orientation expresses the same three source-selected route words; the endpoint presentation matters mainly because it transfers to the later objects.

This p3 triad was already independently important before this codebook observation. The existing p3 field report treats `[13,23,2]` as the coefficients of the exact GF29 quadratic `13+23u+2u^2`, and the existing p3/p39 report identified p3 and p39 as the **only wholly red three-rune spans**, both at the identical local offset119.

## P3 and p39 are the only red three-rune bracket pair

The complete ink census finds exactly two wholly red spans of length3:

```
p3  offset119 [13,23,2]
p39 offset119 [27,5,15].
```

Both are bracketed at offsets119 and122 by red 13-dot marks. They were already algebraically coupled by the repository's p7/p8-derived polynomial route.

The new word-map evidence adds a different, simpler source relation.

Scan every large punctuation mark in p0–p55 and ask only whether a canonical word begins at the exact same rune offset and whether that word's first GP0 value equals the visible mark count. There are exactly **two** hits:

```
p3  mark13 at119 -> word [13,23,2]
p39 mark13 at122 -> word [13,23,15,27].
```

Both are red13. No language score is used to select them.

For p39 the offset122 mark is the **closing bracket of the independently known red triad**. The word beginning at that exact closing boundary is

```
[13,23,15,27]
 = WAY ROAD WORDS ARE.
```

P39 also has a red terminal13 mark at the physical page end. Preserving printed direction and using the terminal 13/WAY as the cycle endpoint gives

```
[23,15,27,13]
 = ROAD WORDS ARE WAY.
```

The receiver is numerically state-bearing independently of English:

```
H4([13,23,15,27])
 = [15,8,9,11]
 = [b,A,q+g,A^-1].
```

The p39 bracketed red triad itself also remains a compact state object:

```
H3([27,5,15])
 = [12,5,13]
 = [aK,g,b-K]
 -> THE EPIPHANY WAY
```

under the same frozen source-word map. This readout now has a genuine pre-existing receiver consequence. The content index is `EPIPHANY=5=g`; reading it as the WAY coordinate selects **absolute p5**.

That destination was not invented here. Before this Agent3 lease, two independent source branches had already made p5 unusually specific:

1. Agent14's original-art route starts from independently selected p23, counts **five isolated dots** on p23 to reach p5, then counts **eight spiral curls** on p5 to reach p8, reconstructing the frozen DH sequence `p=23,g=5,A=8`.
2. Agent45's source-exact word census found that p5's midpoint complete word at offsets130–132 is the **only** one of all 2,896 unknown complete words sharing both official numeric totals of signed **WAY**: GP0 sum57 and GP-prime sum219. P5 has 263 runes and that word is centered exactly on rune131.

The competing relative reading `p39+5=p44` has no comparable pre-existing WAY receiver; p44's repeated-image motif was explicitly bounded negative as a unique page-node selector. This does not mathematically prove address type, but it materially favors **absolute zero-based page addressing** for this `THE X WAY` codeword.

There is also a manuscript-wide, language-free twin control for the exact suffix **EPIPHANY WAY**. Apply the already-frozen H3 map to every one of the **720 source-aware complete three-rune words** and select only the numeric state suffix

```
H3(word)[1..2] = [5,13] = [g,b-K].
```

Exactly two words survive:

```
p7  offset191 [18,5,24]
 -> H3 [23,5,13]
 -> ROAD EPIPHANY WAY

p39 offset119 [27,5,15]
 -> H3 [12,5,13]
 -> THE EPIPHANY WAY
```

Both are independently source-marked by a visible 13-dot punctuation boundary. No English predicate, red-word choice, page number or p5 destination is used to select this pair. Thus `EPIPHANY WAY` is a **dual-domain invariant**: the same two numeric coordinates are simultaneously the reconstructed DH-state suffix `[g,b-K]` and the authenticated source-word suffix `[EPIPHANY,WAY]`. This materially strengthens the codebook interpretation and makes the p5 destination far less dependent on the grammatical attractiveness of one phrase.


This matters for the independent p26 output too: `THE DEVOTED ARE THE WAY` then naturally selects **absolute p8** from `DEVOTED=8=A`, matching p8's already-established complete DH-state receiver, rather than requiring the otherwise possible relative `p26+8=p34` reading. The relative p34 branch is itself nonrandom—it contains a strong pre-existing BE candidate—so preserve it as a rival secondary interpretation rather than silently discarding it.

Treat **THE EPIPHANY WAY** and **THE DEVOTED ARE THE WAY** as mutually reinforcing source-selected navigation candidates, not established full-page plaintext.

### The codewords independently reconstruct the pre-existing p23 -> p5 -> p8 DH walk

The content numbers exposed by the source-selected codewords are not arbitrary English vocabulary. They are exactly the three public values of the ordinary DH example already reconstructed elsewhere:

```
p7 H3:  ROAD EPIPHANY WAY
        ROAD      = 23 = p
        EPIPHANY  =  5 = g

p26:    THE DEVOTED ARE THE WAY
        DEVOTED   =  8 = A

therefore [ROAD,EPIPHANY,DEVOTED]
        = [23,5,8]
        = [p,g,A].
```

This matches a **chronologically independent original-art route committed before the present lease**:

```
p23 -- five visible isolated dots --> p5
p5  -- eight visible spiral curls  --> p8
```

Agent14 committed that p23->p5->p8 walk at 13:10 UTC; this Agent3 lease began at 13:41 UTC. That older route interpreted the nodes directly as `p=23,g=5,A=8` and then recovered the unique ordinary-range exponent `a=6` from `5^a mod23=8`.

The new word-map route reaches the **same ordered public tuple through different source channels**: signed-2016 word numbers carried by p7/p39/p26 marked rune objects, rather than image counts on p23/p5. The p39 twin `THE EPIPHANY WAY` independently repeats the middle node `g=5`.

This does not make every lexical token a page address. It does materially change the intended-route assessment: a solver can now encounter the same `23 -> 5 -> 8` state walk both as visible page navigation and as authenticated-word-number codewords embedded in selected unknown rune objects.


## P39 offset110: a pre-existing g receiver transfers the WAY codebook

The broad terminal-marker control had already noticed that p39 offset110 can read `SEEKS THE WAY`; by itself that was not enough because a language scan did not select offset110. An older, unrelated p39 route now supplies the missing receiver context. Before this word-map work, the p57/p50/DIVINITY route had selected the five-rune word at **p39 offsets105..109**:

```
p39:105 [8,6,4,12,16]
length = 5 = g.
```

That receiver ends at110, so its **next canonical word is fixed at offset110** before the present phrase is read. The two words are adjacent on the same printed line. The next word is

```
p39:110 [13,6,17].
```

P39 also supplies the same visible anchor locally: red 13-dot marks occur at the upper-block boundary119, the red-triad closing boundary122, and the physical page end240. Apply the already frozen forward WAY-header rule without changing direction or phase:

```
[13,6,17] -> [6,17,13]
             SEEKS THE WAY.
```

This receiver is state-typed before English. With the independently reconstructed DH23 tuple,

```
[13,6,17] = [b-K, a, b+K].
```

After moving the shared `b-K=13` anchor, the stripped core is `[6,17]`; its elementary descriptor is

```
(length,sum,product mod29) = [2,23,15] = [K,p,b],
```

and its discriminant / difference-square is `5=g`. Across all **2,896** source-aware complete words, p39:110 is the **only** word whose trailing core has descriptor `[2,23,15]`. Within the strict 11 marker-leading terminal-page candidates it is also the only one with `start mod29 = core sum = 23` and the only stripped core whose full descriptor consists only of established DH atoms.

The older receiver is not merely adjacent: it was typed as **g=5**. Under the already audited zero-based source register, word5 is `EPIPHANY`. Combining that pre-existing type with the fixed successor gives the continuous typed readout

```
g=5 receiver -> EPIPHANY
p39:110      -> SEEKS THE WAY

EPIPHANY SEEKS THE WAY.
```

The direct one-based control reads `EMPTY EPIPHANY ARE THE`. For calibration only, among all `29*28*27*26=570024` ordered assignments of four distinct GP values to the first29 authenticated source positions, **644** have all three token adjacencies somewhere in the authenticated source bigram set (0.1129777%). This is not an authorship p-value: the p39 cross-link was recognized after the offset110 candidate existed.

The transfer is finite rather than a global language scan. Across all **49** terminal-page words containing the page-terminal mark value exactly once, p39:110 is the sole exact-forward marker-to-terminal output whose complete token chain has every adjacent pair in the authenticated source bigram set. Among the 11 strict marker-leading candidates, exactly two put a source-`THE` position immediately before terminal `WAY=13`:

```
p26:16  [13,28,8,27,1] -> THE DEVOTED ARE THE WAY
p39:110 [13,6,17]       -> SEEKS THE WAY.
```

Those are the two independently typed/addressed receivers. P39 simultaneously retains the already established sibling at offset122,

```
[13,23,15,27] -> ROAD WORDS ARE WAY,
```

so p39 now carries two distinct WAY-header codewords under the same orientation rule.

### Independent semantic/navigation cross-locks

The four-token p39 readout is not semantically isolated. A pre-existing p0 route starts from `THE/WAY` and, through the frozen numbered-diagonal + one-shed/H grammar, uniquely returns `EPIPHANY SEEKS`. The p39 sequence therefore concatenates the destination and source semantics of that older p0 route. The numeric `THE` occurrences are deliberately kept distinct: p0 uses THE1 while p39 uses THE17, consistent with the authenticated warning that **meaning** and **numbers/direction** are separate channels.

Using the already established content-word direction convention, the new p39 sequence gives

```
EPIPHANY = 5 -> p5
SEEKS    = 6 -> p6
WAY      =13 -> p13.
```

All three receivers were independently important before this transfer:

- **p5** is the visual g-node in the p23 -> p5 -> p8 walk and contains the manuscript-unique midpoint word sharing both official numeric totals of signed WAY;
- **p6** is the source-first SEEKS receiver and its H checksum is the unique authenticated WAY/MAP/ROAD navigation shell;
- **p13** is the existing repeatedly source-addressed WAY/tree receiver with the 29-terminal tree motif.

This materially upgrades p39:110 from a broad-scan curiosity to a **strong source-selected WAY-codeword continuation**. It does not yet establish unknown-page plaintext: choosing the immediate successor of the older p39 receiver as a codeword was recognized after the phrase, and the DH/state labels plus English lookup both derive from the same authenticated 2016 register, so they must not be multiplied as independent evidence.

Reproducer: [`sims/lp2_terminal_marker_rotation_transfer_sft.cjs`](../sims/lp2_terminal_marker_rotation_transfer_sft.cjs). Windows Node22: **PASS 46156074496**.

## P26 supplies an independent third receiver

The p26 receiver is not found by scanning for English. The p24–p26 count/terminal geometry independently gives

```
H(21,24) = [26,16]
          = [p26,-13] mod29,
```

the sole typed hit among all 10 canonical terminal-mark triples and all 60 charged terminal vertex/order presentations. Of the four ordinary zero-/one-based page/offset readings, only zero/zero lands on a canonical word start: p26 offset16.

That selected word is

```
[13,28,8,27,1]
 = WAY THE DEVOTED ARE THE.
```

It is independently a highly selective DH state receiver:

```
(length, sum, product) = [5,19,5] = [g,B,g]
```

and this complete descriptor occurs only there among **2,896 source-aware complete words**. Standard DH recovers `b=15` from `5^b=19 mod23`.

The page physically ends in a red 13-dot mark. Preserving printed rune direction and orienting the selected cycle so its unique 13/WAY occupies that terminal anchor gives

```
[28,8,27,1,13]
 = THE DEVOTED ARE THE WAY.
```

The numerical packet remains state-coherent after orientation:

```
H5([28,8,27,1,13])
 = [15,7,27,9,12]
 = [b,g+K,-K,q+g,aK].
```

The four-rune core before the final WAY also has the previously documented compact checks

```
descriptor([28,8,27,1]) = [4,6,16] = [q,a,A*K]
H4([28,8,27,1])         = [27,10,6,0] = [-K,K*g,a,F].
```

Across all **317** source-aware complete five-rune words and all 10 cyclic/reversal presentations (**3,170** total), only four presentations from two words reuse at least three of four authenticated-source token bigrams; two are this p26 word. More discriminatingly, the local mayfly values `{3,5,8,13}` were fixed before the codebook output. Requiring a `THE X ARE THE Y` presentation whose two content indices both come from that set leaves exactly **one** of the 3,170 presentations: `THE DEVOTED ARE THE WAY`.

## The p26 instruction points to the pre-existing p8 state page

Under the same audited source register,

```
DEVOTED = 8 = A.
```

Reading **THE DEVOTED ARE THE WAY** as a map/direction instruction therefore selects project p8. That target is not weakly chosen: before this Agent3 route, p8 had already been shown to contain the manuscript-unique red `[4,8]=[q,A]` H/DH state header and the adjacent manuscript-unique black descriptor `[3,23,2]=[e,p,K]`.

The causal route is therefore:

```
p24-p26 artwork/count/terminal geometry
 -> typed H address [p26,16]
 -> unique p26 [g,B,g] body word
 -> WAY-header word-number codebook
 -> THE DEVOTED ARE THE WAY
 -> DEVOTED=8
 -> pre-existing p8 complete DH-state receiver.
```

This is chronological cross-validation rather than a blind holdout: the repository knew p8 before this phrase was recovered, and this invocation knew the repository frontier. The value is that the new text gives a compact human-readable reason to traverse to a recipient that independently contains the same state.

## Held-out p8 self-index lock

Solved p57's **IN THE INNER** selects p8, whose 49 black fragments were already fixed as its 7x7 state object. In the frozen zero-based 2016 register, **WAY=13** selects black-fragment index13, exactly **[13,21,1,13] = WAY IS THE WAY** at rune offset63.

Across every p0-p55 black fragment and every index i<29, only four fragments begin and end with rune value i; three are one-rune singletons, while **p8 index13 is the sole non-singleton**. The one-based 13th-fragment control is [28,4,12] = THE EMPTY THE. Because the phrase was noticed before this index relation was formally preregistered, this is a strong post-discovery cross-lock rather than a chronology-free blind holdout.

Detailed charge: [p8 WAY13 self-index gate](lp2-p8-way13-self-index-codeword.md). Reproducer: [SFT](../sims/lp2_p8_way13_selfindex_codeword_sft.cjs).

The same selected cell is the first non-corner position down the right edge of the p8 7x7 circumference. Preserving that boundary role under the already source-selected 7->5->3->1 shedding gives fragment indices **13->19->25->24**. Across fixed first/terminal/length/sum/product channels, only the terminal-rune channel has source endpoints WAY13->ROAD23, and it reads **WAY IS ITS ROAD**. ROAD23 therefore supplies a candidate numbers-as-direction handoff to the independently state-bearing p23. This continuation was also recognized post-discovery; keep it as a strong source-shaped navigation candidate, not a blind plaintext recovery.

## P57 supplies one shared SHED/WITHIN/EMERGE presentation operator

A later independent p57→p8→p26 route now supplies first-party operation vocabulary for the WAY-terminal presentation used above. The preserved 2013 carrier is titled **The Instar Emergence** and says `SHED OUR OWN CIRCUMFERENCES / FIND THE DIUINITY WITHIN AND EMERGE`. Literal word circumference is the endpoint pair.

Charge the same fixed rule on the independently selected receivers: shed the two endpoints, preserve the strict interior in printed order, then emerge through the shed shell with the marker-matched `13=WAY` endpoint at the visible red13 closing/terminal anchor. This gives exactly:

```text
p3:119   [13,23,2]       -> [23,2,13]       ROAD PATH WAY
p39:122  [13,23,15,27]   -> [23,15,27,13]   ROAD WORDS ARE WAY
p39:110  [13,6,17]       -> [6,17,13]        SEEKS THE WAY
p26:16   [13,28,8,27,1]  -> [28,8,27,1,13]  THE DEVOTED ARE THE WAY
p53:177  [13,9]           -> [9,13]           LIBER WAY
```

The permutation is exactly reversible and no language score selects a rotation. P3 has a red13 closing mark at the word end; p26/p53 have terminal red13; p39 has its independently established red13 boundary/terminal structure, with p39:110 retained as the least-local transfer control. Thus the earlier terminal-WAY convention is no longer merely an inferred cyclic rule: one authentic Cicada instruction explains all five pre-existing presentations. The separate question of why these GP0 values are read through the zero-based 2016 word register retains the evidence boundary below.

[Shared SHED/EMERGE family gate](lp2-p57-shed-emerge-way-header-family.md) · [reproducer](../sims/lp2_p57_shed_emerge_way_header_family_sft.cjs).

## Evidence boundary

What is established by direct source/computation:

- zero-based signed-2016 word positions are an independently audited DH/state register;
- p3's red `[13,23,2]` is the unique complete three-rune word containing exactly the source positions of PATH/WAY/ROAD;
- p3 and p39 are the only wholly red three-rune spans and share offset119 plus red13 brackets;
- the entire mark/word adjacency census has exactly two cases where a large mark count equals the first rune of the word beginning at that offset: p3@119 and p39@122, both red13;
- p26 offset16 is independently selected by source geometry and is a unique `[g,B,g]` complete-word descriptor;
- the three selected GP sequences map deterministically through the frozen 2016 codebook.

The English strings are best classified as **source-selected candidate decoded instructions/codewords**. P3's `WAY ROAD PATH` route-word set is especially hard to dismiss because its three values are independently source-defined and its multiset is manuscript-unique. P39 and p26 add a transferable WAY-header/terminal-anchor presentation, but the manuscript never explicitly states “read these rune values as zero-based 2016 word indices” inside LP2 itself; that opcode is inferred from the authenticated 2016 instruction and the cross-page closures.



## P53 turns LIBER/WAY into a local direction/state receiver

The terminal-WAY transfer is stronger than the earlier two-word fragment suggested. There are **nine** p0–p55 pages whose final source object is a red 13-dot mark. Inspect only each page's final canonical word. Exactly one final word begins with GP0 value13:

```
p53 final word at177 = [13,9]
raw word-map          = WAY LIBER.
```

Preserve printed rune direction and align the unique leading `13=WAY` with the physically terminal red13 anchor:

```
[9,13] = LIBER WAY.
```

This remains a separately source-selected receiver family: p53 is fixed by the complete terminal-red13 census before any longer English clause is sought.

### Literal numbers-as-direction selects a whole state word

The same page's terminal red span is fixed at offsets **128..179**. Apply the authenticated instruction "numbers are the direction" literally to the oriented endpoint numbers `LIBER=9` and `WAY=13`, using the red-span boundary as the local origin. Charge the four ordinary local choices (start/end × zero/one origin):

```
red-start, zero-origin: 128+9=137 ; 128+13=141  -> both canonical boundaries
red-start, one-origin : 136..140                 -> not a boundary pair
red-end,   zero-origin: 166..170                 -> not a boundary pair
red-end,   one-origin : 167..171                 -> not a boundary pair
```

The sole boundary-preserving read selects exactly one four-rune word:

```
p53:137..141 = [9,8,6,11].
```

Its source-independent elementary descriptor is

```
(length, sum, product mod29) = [4,5,25] = [q,g,-q].
```

That descriptor occurs **only at p53:137** among all **513** source-aware complete four-rune words in p0–p55. Applying the already used outside-in H operation to the descriptor gives

```
H([q,g,-q]) = [8,0,5] = [A,F,g].
```

The first component also gives a post-discovery internal cross-lock: among the 12 word starts in the same red block, local start residue `A=8 mod29` occurs only at **p53:165**. `F=0` remains ambiguous (two starts) and `g=5` has one different start, so the route does not hide those controls.

More importantly, the full state output has a prospective external consumer. Read its middle state value under the already authenticated direction rule: **F=0 selects p0**. The remaining flanks predict receiver shape **[A,g]=[8,5]**. Across all seven red spans containing exactly two complete words, p0 alone has word lengths [8,5]. Its pre-existing H-sum shell then reads [1,13]=THE/WAY, uniquely among all 19 adjacent 8+5 LP2 pairs, and the older p0 route continues to [5,6]=EPIPHANY/SEEKS. Thus p53 now hands off to an independently characterized p0 receiver without choosing p0 for semantic quality.

### The same endpoints predict the authenticated source interval

Independently of that state readout, source positions9 and13 bound the already authenticated five-word clause

```
9      10      11 12  13
LIBER  PRIMUS  IS THE WAY.
```

Thus `[9,13]` fixes the missing numeric set `{10,11,12}` before inspecting another p53 red word. Charge the established H operation only over the **12 complete words in the already fixed red span**. Exactly one contains all three predicted indices in its H image:

```
p53:165 raw = [6,0,12,19,5]
H           = [1,11,10,19,12].
```

The output contains `{10,11,12}={PRIMUS,IS,THE}` as a set. H does **not** emit those three in source-clause order; the authenticated interval 9→13 supplies the ordering. This is therefore a **source-interval completion/cross-lock**, not a standalone plaintext decoder.

Finite controls are unusually tight:

- among all **317** source-aware complete five-rune words, only p0:117 and p53:165 contain all of `{10,11,12}` in H;
- among the manuscript's **nine wholly red five-rune words**, p53:165 is the sole such hit;
- target-free, p53:165 is the **only** wholly red five-rune H shell containing any ordinary consecutive source-index triple at all, and its sole triple is exactly `[10,11,12]`;
- p53:165 raw endpoints are `[6,5]=SEEKS/EPIPHANY`, reversing the separately typed p39 pair `[5,6]=EPIPHANY/SEEKS`; only p4:62 and p53:165 among all 317 five-rune words have endpoint set `{5,6}`, and p53 is the only red one.

The interval completion and the local `A=8` residue link converge on the same p53:165 receiver through different summaries, but the A-residue observation was recognized after p53:165 was already interesting and is recorded as corroboration rather than independent selection.

### Classification

P53 now supplies an executable human-scale sequence:

```
terminal red13 family
 -> unique final leading13 word
 -> LIBER9 / WAY13
 -> literal local directions select p53:137
 -> manuscript-unique [q,g,-q] state descriptor
 -> H state [A,F,g]

and independently

LIBER9 / WAY13
 -> authenticated source interval 9..13
 -> predict {PRIMUS10,IS11,THE12}
 -> unique p53-red H set completion at165.
```

This materially upgrades the WAY-header layer from an English fragment to a source-directed state/navigation mechanism. It still does **not** establish unknown LP2 body plaintext: the clause `LIBER PRIMUS IS THE WAY` comes from the already authenticated 2016 source, H does not output its interior in order, and the local A-residue bridge is post-discovery.

Together the source-selected terminal-anchor examples are:

```
p3  [13,23,2]       -> ROAD PATH WAY
p39 [13,23,15,27]   -> ROAD WORDS ARE WAY
p39 [13,6,17]       -> SEEKS THE WAY
p26 [13,28,8,27,1]  -> THE DEVOTED ARE THE WAY
p53 [13,9]           -> LIBER WAY -> source-directed p53 state/interval receivers
```

Do not generalize this into a direct word-map decoder for every LP2 word. The evidence comes from independently selected receivers, finite family charges and source-visible directions rather than a broad language scan.

Reproducer: [`sims/lp2_p53_liber_way_interval_completion_sft.cjs`](../sims/lp2_p53_liber_way_interval_completion_sft.cjs). Windows Node22 verified the directed receiver and interval controls in **PASS 46157330839**; the later SFT revision adds the explicitly labeled post-discovery A-residue cross-lock.

## Reproduction

Run:

```
node sims/lp2_2016_wordmap_way_codewords_sft.cjs
node sims/lp2_p24_26_mayfly_terminal_curvature_sft.cjs
```

The first SFT reproduces the signed-word positions, source-aware word census, unique p3 route multiset, p3/p39 red-triad pairing, complete mark-adjacency census, p39 codeword, p26 codeword and fixed H state checks. The companion p24–p26 SFT reproduces the independent p26 address and receiver selection.
