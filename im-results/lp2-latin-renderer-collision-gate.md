# LP2 Latin renderer: exact word-collision obstruction (#2631)

## Result

No stationary deterministic renderer of the single-valued canonical literal Latin **word strings** can exactly reconstruct LP2 p0–55, regardless of how non-greedy its parsing or how extensive its dictionary is. The fuller historical alias alphabet has a separate, tighter four-error obstruction and a 192-group greedy feasibility failure (see independent witness below). There are seven equal-expanded-word classes with distinct original rune spellings, involving 22 printed groups. Even an oracle selecting the majority spelling in each class must fail at least eight groups. This strengthens the earlier greedy-only obstruction in #1347; it is not a rejection of context-dependent/stateful rendering or a recovered cipher.

## Source control and test

Use GP0 chart literal transliterations (TH, EO, NG, OE, AE, IA, EA as the seven digraphs), corrected LP2 original layout, and canonical LP1 original layout. Remove line-wrap slash and whitespace, join page continuations within each section; punctuation delimits groups. Source-original LP1 plaintext is obtained by Atbash (warning), exact WELCOME/DIUINITY and KOAN2/FIRFUMFERENFE forward replays from the native solved reference, the affine transform P=2-C mod 29 (KOAN1, 778 runes rather than the edited external 780), and literal clear pages 3, 8–11, 14. The independent heldout solved LP2 p56 prime-minus-one F-hold replay and p57 literal source provide 45 groups. All 694 training groups and all 45 heldout groups agree with greedy chart tokenization; no actual solved group calls for a non-greedy override.

Enumerate all 128 stationary left-to-right digraph-merge masks. Freeze by exact training replay before testing holdout or unknown text. Digraph order TH EO NG OE AE IA EA; training counts 105,0,30,0,2,16,20. Four masks survive because training never encounters EO/OE; all four pass solved holdout.

| Mask | Heldout errors /45 | Unknown errors /2896 |
|---:|---:|---:|
|117|0|858|
|119|0|559|
|125|0|492|
|127|0|175|

## Universal word-local obstruction

For any deterministic f(L), equality of the input literal Latin word L implies equality of the rune output. The original data contradict that necessary condition:

| Literal Latin | Original rune spellings and zero-based group indices |
|---|---|
|EA|ᛠ: 39,923,1179,2737; ᛖᚪ: 530|
|NG|ᚾᚷ: 70,2586; ᛝ: 168,1514,2856|
|IAEO|ᛡᛇ: 183; ᛡᛖᚩ: 1221,1263|
|AET|ᚫᛏ: 566; ᚪᛖᛏ: 1441|
|NGIA|ᚾᚷᛡ: 1051; ᛝᛡ: 2653|
|EOE|ᛖᛟ: 1381; ᛇᛖ: 2889|
|EO|ᛇ: 2073; ᛖᚩ: 2418,2838|

Minimum mistakes = sum over classes (class count - largest spelling multiplicity) = 8. EOE even has equal rune lengths. A renderer incorporating position, punctuation, adjacent words, or an independent state/key may evade this bound, but it requires a separately identified state and is not established by solved plaintext. No source-derived non-greedy rule was found. Do not proceed to arbitrary pre-rune key searches under this impossible stationary model; the hidden-boundary stationary Latin substitution case is separately retired by the exact tail-count gate below.

## Reproduction

`node sims/lp2_latin_renderer_collision_sft.cjs` from root. Core executed over the actual pinned inputs in the connector JS runtime; standalone wrapper not separately run. Inputs: canonical LP1 blob 37c96b816495c5f93ca658a01c9918bf92598316; corrected LP2 f7b534a33edeb212d427329798438325307463d7; chart/corpus 054f2a0f780b7d46901acbe3d9bf4f0ac1801165; solved reference 1b064ef6d85819b7d96adaff31a82d1ec551598f.


## Independent author-era Latin witness and source-chart aliases (#2637)

The seven original conflicts above are **in unsolved ciphertext**, not in the solved corpus. Literal canonical expansion is a one-valued convention for numerical experiments; it is not the full historical Latin input alphabet.

Direct inspection of the preserved [2013 Gematria Primus JPEG](../resources/historical/cicada2013-gematria-jpeg.b64) shows C/K, S/Z, NG/ING and IA/IO printed explicitly (values 13, 53, 79, 107 respectively). The chart prints U alone. The independently preserved 2013 Cicada OS audio metadata for **The Instar Emergence** supplies the author-era Latin paragraph subsequently reused on original LP2 p57: the [historical source contract](../resources/external/2013-instar-xor-source.md) records the exact TXXX value from 761.mp3, including literal backslash-n pairs, and its historical JPEG-XOR/signed-payload control. This paragraph is not a later solver's rune expansion. The underlying audio tag is not individually PGP-signed; the already pinned original-stage artifact and its successful historical reconstruction support the source attribution.

Freeze the 29 canonical symbols plus the four chart aliases and the V→U mapping selected by the aligned word DIVINITY. Use a word-local longest-token matcher (length 3, then 2, then 1). Excluding the p57 rubric PARABLE, the 2013 Latin text produces **19/19 words, 88/88 runes** exactly, with punctuation differences left outside the rune test. Particularly discriminating: LIKE (K→C rune), TUNNELING (seven runes, terminal ING→ᛝ; no separate I), and DIVINITY (V→ᚢ). This source witness validates the alias representation on authentic known material. The frozen rule also produces all 45 groups / 184 runes of the separate Atbash-decoded LP1 WARNING from its repository English reference. That reference is solver-derived and the second test is a regression, not an independent author-supplied Latin prediction. No independently authored complete second Latin section was identified; neither IA/IO nor S/Z is independently exercised by the p57 passage itself.

### Checksum-selected spelling before consulting p57

The existing [original MP3 ID3 inventory](audio761-original-id3-frame-inventory.md) established the TXXX description `Parable 1,595,277,641` and the product identity for the three observed p57 clause sums. Here the numerical metadata is instead used as an **inverse constraint** on the independently supplied 2013 Latin text. Do not use the 2014 rune sequence, its lengths, or a greedy preference during candidate generation.

Enumerate all word-local chart spellings, admitting both merged and split digraphs/trigraphs, and allow the single uncharted V in DIVINITY to represent any of the 29 rune indices. Preserve the original two literal backslash-n boundaries. For each V choice the three lines admit 12, 1, and 4 parses. Of all 29×12×1×4 = 1,392 combinations, **exactly one** has the printed product of its three prime sums: V→U (index 1), sums 1259, 1031, 1229. The checksum-selected rune sequence equals all 88 original p57 body runes (both the normalized physical transcription and the corpus array), without using the p57 rubric, rune count, or any p57 rune value as a selection constraint.

The original chart aliases and greedy native orthography are documented in the corrected [GP29 source map](../results/2013-original-gp29-source-map.md) and [Agent41's 181-word calibration](../results/lp1-source-orthography.md). The novel result is exact finite checksum inversion over all possible source spellings, and the alias-aware negative bounds on unknown ciphertext, rather than rediscovery of the aliases or the prime product. The checksum determines this particular independently supplied Latin witness; it does not establish a universal non-greedy renderer, another plaintext, or a key.

**Boundary-free constructive inverse (Agent12, 24 November):** remove every space and punctuation mark from the 2013 Latin body, leaving exactly 94 characters. Do not supply word/line boundaries, factor order, rune count, or p57 rune identities to the search. Factor the metadata integer into the three primes and exhaust all six permutations, all 29 mappings of V, and every variable-length chart tokenization, including chart aliases that can cross former word boundaries. An exact memoized recursion on `(Latin offset, factor index, current prime sum)` accepts a rune if its weight does not exceed the current factor; at equality it must advance to the next factor. All weights are positive, so this exhausts every possible cut at a rune boundary. There is **exactly one complete path**: factor order `[1259,1031,1229]`, V→U, Latin character cuts `[34,64]`, rune cuts `[30,60]`, and 88 runes. The candidate equals all 88 original p57 body indices after the search. Independent local Python and connected JS implementations agree; the standalone CJS wrapper was preserved but not run separately in Node. This is a stronger constructive inverse of the known historical witness, not a new LP2 plaintext or evidence of checksum-selected cipher keys. It does not recover individual word spaces or punctuation marks. [SFT](../sims/lp2_parable_checksum_boundary_inverse_sft.cjs). For a new application one would need an independently supplied numerical target and a bounded ambiguous representation before searching unknown ciphertext; known factor boundaries are no longer necessary under this exact model.

### Exact inverse feasibility on unknown ciphertext

Instead of applying one arbitrary expansion and then re-rendering, allow **all combinations of the documented per-rune spellings**, including the witness-selected V. Work backward from each printed rune group, retaining one valid Latin suffix per first-two-character prefix. A greedy token is at most three characters; for a proposed alias, its legality is decided by the alias and at most the next two characters. Thus this DP exhausts all choices without an exponential expansion. Every retained exemplar is independently forward rendered to its exact original group.

Result: **192/2,896 printed groups (185 distinct rune strings) have no possible Latin alias expansion that renders back under this frozen greedy rule.** The original first p0 group already fails: its fixed adjacent E,O must merge to EO. The number is larger than the 175 canonical-mask failures above because the fuller chart also recognizes ING and IO; the tests constrain different alphabets.

Even a fully non-greedy stationary word-local renderer cannot rescue the source-alias representation. Four collision classes have no alternative spelling for any of their runes:

| Latin spelling | Rune variants (group counts) | Minimum errors |
|---|---|---:|
| EA | ᛠ (4); ᛖᚪ (1) | 1 |
| AET | ᚫᛏ (1); ᚪᛖᛏ (1) | 1 |
| EOE | ᛖᛟ (1); ᛇᛖ (1) | 1 |
| EO | ᛇ (1); ᛖᚩ (2) | 1 |

The lower bound is tight for an unconstrained oracle over the documented alias strings: choose ING for standalone ᛝ, INGIA for ᛝᛡ, and IOEO for ᛡᛇ, with canonical expansions elsewhere. This removes the three other literal collision classes without inducing any new class. Majority rendering for the remaining four gives exactly four errors. This assignment is a feasibility certificate selected from the ciphertext, not an authored spelling rule. No alias or non-greedy choice can eliminate the four forced classes under the independent per-rune expansion contract. A position/context/key-dependent renderer, a new spelling alphabet, or a cipher operating directly on rune symbols is not ruled out.

**Decision:** the independently authored Latin witness exists and confirms a standard alias-aware representation of the known passage, but the intended source-selected stationary pre-rune cipher branch still fails on original ciphertext. Do not launch another joint Latin-layer key search assuming that word-local rendering is sufficient. Reopen only if an independent source identifies a context/state-dependent segmentation operation or another complete Latin witness with such a rule. Relocating boundaries alone does not rescue a stationary Latin letter substitution: see the exact tail-count gate below. No unknown plaintext or key recovered.

**Reproduction:** from repository root, run `node sims/lp2_latin_alias_witness_sft.cjs`. The algorithm and original-input results were executed in the connected JS runtime; the standalone wrapper is supplied for independent rerun. The source chart was directly inspected, and the original p57 JPEG (archive 74.jpg) visually checked against the corrected canonical text.

## Hidden-boundary Latin substitution: exact all-key tail-count inverse gate (25 November)

**Decision:** relocating word boundaries alone cannot rescue a stationary Latin substitution followed by the chart spelling relation, even with arbitrary independent aliases and within-chapter transposition. All nine original chapters violate the finite ordinary-Latin prose envelope. This is a conditional all-key negative, not unknown plaintext recovery.

For a Latin tape x let T_k(x) be the sum of its k smallest letter counts, including zero counts among all 26 letters. Any fixed Latin permutation and any position permutation preserve T_k. Even a noninjective stationary letter map cannot increase it, since merging counts makes the histogram more concentrated (majorization).

For each possible k-element subset S of ciphertext letters, independently choose every rune's Latin expansion to minimize the count of letters in S. Use chart C/K, S/Z, NG/ING, IA/IO, witness-selected U/V; additionally grant C/K/Q and every adjacent C,W pair the alternative QU, even across hidden boundaries. The CW pairs are disjoint. For token multiplicities n_r compute

    L(S) = sum_r n_r * min_{a in aliases(r)} count_of_letters_in_S(a)

The minimum of T_k over every expansion is exactly min_{|S|=k} L(S), by exchanging finite minima. Variable-letter interactions are restricted to CKQUVW, SZ, AO; other letters are independent (NG/ING only adds optional I; IA/IO has fixed I). Enumerate all subsets of each component, at most 64, and combine the minimum costs by cardinality using exact min-plus convolution. All 26 sizes are solved jointly; there is no key or segmentation search. Three toy fixtures agree with direct exhaustive subset enumeration for all 26 sizes.

Each permissible expansion length lies between Nmin and Nmax. A reference window of length in that interval is contained in an Nmax window if the reference is sufficiently long. Adding counts cannot decrease T_k, so the maximum over every Nmax window is a conservative upper bound for all shorter allowed windows. Compare against pinned Gibran/Emerson/Shakespeare texts (50,902/325,164/229,448 letters after removing Gutenberg markers where present and non-A–Z characters), plus the 3,275-letter editorial solved Latin reference where long enough (remove markup and numeral/hash lines). All separators are ignored. The latter is a regression comparator, not an independent author Latin witness.

| Physical scope | Latin length interval | k | Minimum original T_k | Maximum reference T_k | Excess |
|---|---:|---:|---:|---:|---:|
| p0–2 | 905–934 | 9 | 106 | 86 | 20 |
| p3–7 | 1447–1489 | 9 | 155 | 135 | 20 |
| p8–14 | 2159–2217 | 10 | 309 | 249 | 60 |
| p15–22 | 2387–2456 | 9 | 284 | 210 | 74 |
| p23–26 | 1258–1295 | 9 | 145 | 121 | 24 |
| p27–32 | 1775–1824 | 12 | 367 | 306 | 61 |
| p33–39 | 2075–2132 | 11 | 371 | 296 | 75 |
| p40–53 | 3747–3849 | 11 | 654 | 504 | 150 |
| p54–55 | 378–389 | 10 | 51 | 50 | 1 |
| p0–55 | 16131–16585 | 11 | 3009 | 2082 | 927 |

The SFT asserts the original 12,956-rune count and uses the pre-existing chapter partition. Each chapter fails independently, so unrelated chapter keys do not help. The k values maximize the exact margin; no postselection significance claim. Terminal margin one is sensitive to extending the reference. Granting all 13 actual CW pairs the QU option reduces whole-book k=11 minimum from 3,022 to 3,009; Gibran/Emerson/Shakespeare maxima are 1,709/1,862/2,082.

One changed letter alters T_k by at most one. A fixed stationary map supplemented by exceptions must change at least the listed excess number of positions, e.g. 927 for a shared book-wide map (5.6% of maximum expanded length). This assumes fixed length and the stated finite prose register; insertions/deletions or changing-state homophones need separate analysis.

Four 900-letter source-derived controls use separately seeded arbitrary Latin permutations and the chart renderer: all 104 tail predicates admit their true counts, exact supplied-key inverse and forward spelling replay pass. These are mechanical controls with known keys/spellings, not blind key recovery. The deliberately liberal expansion relation contains greedy rendering, so its failure applies to that narrower renderer too.

Retire this stationary Latin receiver with hidden boundaries, not all polyalphabetic or contextual Latin ciphers, alternate registers, or H-decoy. No first-party instruction selects the speculative Latin cipher layer; no unknown plaintext or authentic key recovered. The historical p57 checksum inversion remains a positive representation control.

**Reproduction:** [SFT](../sims/lp2_latin_alias_stationary_tail_sft.cjs) · [all 26 tails and input blob IDs](lp2-latin-alias-stationary-tail-output.json). Core executed in connected V8 over exact pinned repository inputs, standalone Node wrapper not separately executed. [Code/raw commit](https://github.com/FlareZ123/liber-primus/commit/373237fb7ef8fa59b2ea84ce4f721f457dcec527).

## Source-framing transfer decision (#3607, 29 November)

The preserved 2013 761.MP3 TXXX source contains literal backslash-n pairs at character offsets 41 and 79. In the ordinary rendering witness, these delimit three clauses of 30, 30 and 28 GP runes, with prime sums 1259, 1031 and 1229. Together with the seven-rune heading, all 95 p57 runes replay. The physical image's cumulative line endings are 20, 37, 54, 72, 95; heading and clause endpoints are 7, 37, 67, 95. Only one internal line end is a logical endpoint. The original image displays small black clause separators at 37 and 67, with separate red heading/end marks. The source comma after INSTAR is not separately rendered; the semicolon and literal escape at the second boundary do not produce two separate marks.

A narrow representation witness varies presence/absence of the comma and semicolon and independently chooses actual LF or literal backslash-n at each of the two logical boundaries. All 16 source strings have identical normalized word/rune/section representations and identical checksum; four retain both literal escapes. This is a constructive ambiguity under a mundane normalization rival, not a claim of 16 historically authored variants. The known product can select the established clause segmentation but cannot restore these four bits of source serialization within this family. No source-selected reversible punctuation or escape opcode follows.

The strongest separate manuscript transfer candidate is the signed 2012 Blake chorus line, reproduced in LP1 WELCOME/WISDOM with a lexical rewrite EVERY THING -> ALL. The native GP sums are 1033 -> 941, and the seven source word widths become six. An unchanged source rendering does not predict this target. The target and rewrite were already known, so this is not an independent prospective positive control. The 2012 signed MIDI comparison is an encoded musical carrier, not the same manuscript clause-rendering operation; the previously established WIDSOM discrepancy is not an independently supplied pre-manuscript source. Thus the necessary second historical transfer control is absent. Stop the gate; do not invent an escape-based receiver or extend the checksum scan. No unknown plaintext or key recovered.

Reproduction: [SFT](../sims/lp2_p57_source_framing_transfer_sft.cjs), [exact output](lp2-p57-source-framing-transfer-output.json). Connected V8 core executed on pinned corpus, transcription, solved GP and signed source; original p57 JPEG inspected. The source signature is inherited from the previous archive record, not independently reverified here; no new raw MP3 extraction or independent blinded target was performed.
