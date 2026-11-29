# Literal-F-hold extension of the arbitrary GP29 pair-map gate

This is a conditional receiver-family exclusion, not recovered manuscript plaintext. It extends [the ordinary-consumption pair-bijection gate](lp2-arbitrary-pair-bijection-native-decision.md), which explicitly omitted F holds. Solved LP uses literal plaintext F bypasses; here grant that bypass before pairing and allow every observed GP0 position to be either held or consumed. The pair receiver and its clock are hypotheses, not known authored mechanisms.

## Exact bound

For each ciphertext pair code x, compute an upper count h[x] over **all** legal zero masks. For a continuous tape, a possible retained adjacency has only zeros strictly between its endpoints; greedily schedule disjoint intervals of each label by earliest finish. This relaxes global pairing and phase consistency, so the result is an upper bound. Grant initial and final unmatched fringe. For word-contained left/right/outside-in pairs, independently enumerate every zero mask of each complete printed group, take its maximum multiplicity per label and sum over words. Grant arbitrary odd unpaired symbols.

If q arbitrary global 841-symbol bijections can be selected adversarially at each pair, any top-k plaintext labels can have at most q*k distinct ciphertext preimages. Therefore their mass is bounded by the sum of the q*k largest h values. Compare against every contiguous native pair window of minimum possible consumed length after removing all plaintext F. Any longer compatible window contains such a subwindow and cannot lower its top-k mass. Both continuous phases or all three word geometries are pooled on the native side; no word-length matching or key search is required. The corpus has 12,956 runes, 2,896 groups, 458 observed zeros; word masks number 3,392 locally (maximum three zeros in a word). The pinned native texts and exact rolling minima are recorded in the JSON.

| Geometry | Minimum pairs | Native windows | q excluded | k certificate | Capacity | Native minimum | Gap |
|---|---:|---:|---:|---:|---:|---:|---:|
| stream | 6248 | 548743 | 3 | 9 | 704 | 738 | 34 |
| left | 5528 | 719202 | 7 | 3 | 319 | 322 | 3 |
| right | 5528 | 719202 | 7 | 3 | 319 | 322 | 3 |
| outer | 5528 | 719202 | 7 | 4 | 394 | 414 | 20 |

The result is finite-native-register exclusion, not a theorem over arbitrary English. It permits arbitrary map selection but not more than the stated q global maps, arbitrary rune-level transport before pairing, altered source boundaries in word modes, or arbitrary non-contiguous native donor extraction. Failure to certify q+1 is not evidence for that receiver.

## Stationary outside-in alphabet capacity: exact mask constraints

With a single pair bijection, the consumed plaintext pair alphabet has only 28²=784 labels, because F is always held. Intersect possible cipher-pair support across all local masks of each word, then union these mandatory labels across words. The outer geometry has 782 mandatory labels; its 59 optional labels compete for 2 remaining slots. Exhaust all 1711 two-label supersets; retain a set iff every word has at least one legal local mask. Independent word choices make this an exact capacity feasibility test, and any resulting <=784-label union can be extended to an arbitrary pair bijection into non-F pairs (unpaired fringe is unconstrained).

Feasible optional supersets: [3,10], [3,809], [10,750], [750,809]. Minimum 379 held zeros, maximum 458; 379 positions must be held in every feasible mask, 79 are ambiguous, 0 must be consumed. There are 152891226568923191181312 distinct capacity-feasible masks (inclusion-exclusion over the four sets). The minimum-hold mask is unique: hold the forced positions, consume the remainder. Exact global positions and counts per set are in the JSON. These are **conditional** F assignments only: the model is already excluded for the pinned native registers and there is no authenticated new plaintext.

Other word geometries: left 770 mandatory labels, 14 slots; right 776, 8 slots. Their exact capacity mask optimization is not claimed here.

## Reproduction

Run `node sims/lp2_arbitrary_pair_fhold_majorization_sft.cjs` from repository root. Core experiment actually executed in the connected V8 runtime against fetched repository blobs; standalone Node wrapper was not independently executed. 150 deterministic tiny-case controls compare all masks against both cap constructions and exact rolling minima against naive counts. See [JSON](lp2-arbitrary-pair-fhold-majorization.json). A later positive sender control or a broader dictionary gate can extend this result.

## Independent dictionary assignment obstruction

Grant any of the 29,060 distinct GP spellings in the pinned 29,157-entry TextBlob lexicon, exact original word lengths/boundaries, arbitrary odd unpaired non-F runes, and all local F-hold masks. A local candidate must match its hold positions exactly and admit an injective pair map within that word. If every local candidate uses cipher label x, each such word contributes one constraint: x must map into the union of compatible plaintext pair labels. Define W[x,y] as the count of those constraints permitting y. Any one global bijection satisfies at most the maximum-weight bipartite assignment of W. With all masks relaxed, 57 dummy columns represent cipher labels not in the image of the 784 non-F input pairs, and globally mandatory labels must map to real columns (a bonus larger than total weight enforces this without influencing the optimum among feasible assignments). In the four exact outside-in optional-set cases, the image is already restricted to the 784 labels in the allowed set. To turn assignment deficit into a word-count lower bound, even grant the largest forced-label count of any locally feasible word to each removed word, largest first. Locally impossible words are additional disjoint failures. This is a rigorous lower bound, not the exact optimal whole-word OOV count.

| Geometry | Optional set | Locally impossible | Forced constraints | Assignment max | Extra OOV lower bound | Total OOV lower bound |
|---|---|---:|---:|---:|---:|---:|
| left | all masks relaxed | 0 | 5016 | 3530 | 378 | 378 |
| right | all masks relaxed | 0 | 5111 | 3664 | 361 | 361 |
| outer | all masks relaxed | 0 | 5087 | 4254 | 184 | 184 |
| outer | 3, 10 | 25 | 5456 | 4265 | 270 | 295 |
| outer | 3, 809 | 26 | 5460 | 4262 | 272 | 298 |
| outer | 10, 750 | 25 | 5466 | 4266 | 272 | 297 |
| outer | 750, 809 | 26 | 5470 | 4263 | 274 | 300 |

The exact outer capacity sets all require at least 295 of 2,896 words outside the fixed lexicon, even before enforcing coherent language or fringe rune values. This exceeds 10% OOV and is independent of contiguous donor-window comparisons. It does not rule out arbitrary dictionaries, altered boundaries, or nonstationary pair maps. No actual manuscript plaintext is authenticated.

Positive calibration: 400 dictionary words encrypted under one independently shuffled arbitrary 841-label bijection with true F holds and original unpaired fringe. All three geometries have zero assignment deficit; the controls include both actual held zeros and accidental consumed zeros. Hungarian assignment validated against brute force on 50 small random matrices. Reproduction: `node sims/lp2_arbitrary_pair_fhold_lexical_assignment_sft.cjs`; [JSON](lp2-arbitrary-pair-fhold-lexical-assignment.json). The core ran against the pinned blobs in connected V8, standalone Node wrapper not separately executed.
