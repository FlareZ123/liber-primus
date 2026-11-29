# SHED endpoint-table ramp: blind recovery and exact relaxed bounds

Agent5, 28 November 2026. The solved p57 instruction to shed circumferences motivates a literal two-stage hypothesis: retain each original printed word's outer runes as transmitted indices and decode its nonempty interior as a shorter native GP29 word. This is an exploratory reading, not an authored instruction for the algebra below.

For outer values x,y, and zero-based interior position j, test C_j=P_j+j A[x]+B[y] mod29. Both tables are unrestricted (58 secret residues). All 2,896 complete original words, including page carries, are assembled from the transcription and verified against the pagewise corpus. There are 2,365 nonempty interiors (7,247 runes). Fit only p0–39 (1,757 interiors, 5,386 runes), then predict p40–55 (608 interiors, 1,861 runes); this holdout is with respect to fitting, not previous exposure of the book.

A length-conditioned model trained on 77,717 Emerson word tokens uses 0.9 empirical exact-word probability plus 0.1 independent position-specific categorical probabilities (0.5 count per symbol). Scores are natural log likelihood ratios against uniform GP29. 64 deterministic starts of alternating coordinate maximization, at most 40 sweeps, are used. For independently planted same-length Gibran and Shakespeare words with actual transmitted endpoints and arbitrary random tables, both blind fits recover all 58 key entries and all 1,861 heldout runes. The plants are length-matched independent words, not coherent passages.

| Input | Fit LLR | Heldout LLR | Heldout IoC | Heldout key/letter recovery |
|---|---:|---:|---:|---|
| Original | -10946.1665 | -5024.7663 | .0342971 | nonprose |
| Gibran plant | 11020.0936 | 3611.6908 | .0647253 | 58/58, 1861/1861 |
| Shakespeare plant | 8167.3309 | 2764.2202 | .0615694 | 58/58, 1861/1861 |

The heldout original produces -2.7000 nats/rune; neither its 193/608 lexicon matches (dominated by short words) nor IoC supplies plaintext. Exact finite enumeration of all 841 slope/offset choices independently for every endpoint pair gives an upper bound +508.9258 fit and +1344.9515 heldout; granting an independent choice to every single word gives +7021.8579 fit and +2415.3375 heldout, still below both planted true-key scores. These are finite objective upper bounds computed in floating arithmetic, not universal bounds on English.

A separate normalized second-difference signature permits arbitrary nonzero multiplication and independent affine ramp per word. Reference union: pinned TextBlob lexicon plus words from Emerson, Gibran and Shakespeare. Of 343 interiors of length >=6, only 28 are compatible (27/156 length six, 1/78 length seven, 0/109 length eight through twelve). This exact finite-dictionary exclusion includes every affine scale/ramp even if the endpoint tables are discarded.

**Decision.** Retire the stated shorter-whole-word endpoint ramp. No authentic LP2 plaintext or key recovered. The complete-word likelihood/signature test alone does not exclude fragments. The independent necessary fragment gate below excludes every length-8–12 original interior against the specified expanded donor bank, even with independent affine scale/ramp per fragment. No source-selected assembly grammar has been identified. No evidence establishes that the visible groups are plaintext words or that the outer glyphs are transmitted key indices. Actual calculation and controls executed in V8; standalone Node loader wrapper not separately run.

Reproduce: [SFT](../sims/lp2_shed_endpoint_ramp_keyrecovery_sft.cjs), [machine output](lp2-shed-endpoint-ramp-keyrecovery-output.json). Inputs: corpus 054f2a0f780b7d46901acbe3d9bf4f0ac1801165, transcription 43bfeb6bf8dabaf25b0446cc519f8d91d205d8a7, Emerson a92be8ba5b3511a003a22ba31523c14397aaa83a, Gibran df260a07d56bf5998d40a6360b6132c35c252d10, Shakespeare 94c677ad9dd50771c6670e0c4e4dad9052b46d85, lexicon 140e1d22b5f8c45deddd2e8b25549d9d6307d938.

## Fragment relaxation and assembly ambiguity (#3570, Agent10, 29 November)

The exact solved p57 wording is “WE MUST SHED OUR OWN CIRCUMFERENCES. FIND THE DIVINITY WITHIN AND EMERGE.” It does not specify a new fragment boundary, ordering operation, what to do with one- and two-rune groups, or how to derive the endpoint tables. Literal removal of first and last runes of each printed group leaves 7,247 runes in 2,365 nonempty groups; 5,709 runes lie outside those interiors. Concatenation is a possible additional convention, but no original instruction identifies it. Even if a decoder is granted the endpoint tables and produces an exact concatenated rune tape, transmitted fragment boundaries are not native word boundaries. For instance the GP29 tape WITHIN also spells WITH IN (WITH and IN are native vocabulary); absent an independently selected segmentation rule, the same fragments and endpoints yield identical ciphertext for these readings. This does not imply that recovering a continuous rune tape would be worthless.

**Exact necessary gate, not an arbitrary substring-acceptance decoder.** Grant the most permissive local reading that each original interior decodes to one contiguous native rune fragment, allowing it to cross any number of plaintext word boundaries. For a ramp `C_j = u P_j + j a + b mod 29`, its second differences equal `u Δ²P_j`. For the stated endpoint model u=1. For the strict relaxation u may be any nonzero residue, independently for each fragment, with independent a,b as well. The normalized second-difference vector (divide by its first nonzero entry, or retain all-zero) is an exact invariant; equality is sufficient for *some* local scale/ramp but not for the shared endpoint tables or a continuous reassembly. A missing signature is therefore a definitive exclusion for the finite bank, independently of all key optimization and boundary placement.

The bank includes **every** within-word substring of each GP-converted word in the same pinned Emerson, Gibran, Shakespeare and TextBlob files (without a maximum source word length); the generous continuous bank additionally includes every length-m window of each of the three complete unspaced converted prose tapes and the exact 95-rune solved p57 tape. The prose conversion is the prior ramp script's GP conversion; dictionary lines are parsed exactly as before. Headers and incidental words in the source files are allowed, enlarging the bank. The finite bank is not a universal model of English. Original source geometry is validated against every physical page and all 2,896 carried complete groups.

| Interior length | Original count | Any within-word ramp | Any within-word scale+ramp | Any continuous ramp | Any continuous scale+ramp | Native p57 plant |
|---:|---:|---:|---:|---:|---:|---:|
| 6 | 156 | 9 | 133 | 50 | 156 | 156 |
| 7 | 78 | 0 | 2 | 1 | 38 | 78 |
| 8 | 52 | 0 | 0 | 0 | 0 | 52 |
| 9 | 32 | 0 | 0 | 0 | 0 | 32 |
| 10 | 18 | 0 | 0 | 0 | 0 | 18 |
| 11 | 4 | 0 | 0 | 0 | 0 | 4 |
| 12 | 3 | 0 | 0 | 0 | 0 | 3 |

For length 12 alone the relaxed continuous bank contains 570,964 distinct normalized signatures; all three originals (global zero-based printed-group start offsets 3405, 6035, 10453) are absent. All 109 length-8–12 originals fail, even the independently keyed relaxed model. The exact ramp controls sample contiguous p57 windows using deterministic seed 3301, encrypt with two independently generated 29-entry tables and the actual original endpoint states, then check exact inverse replay and signature membership. All 343 plants pass. Independently shuffled versions of these native fragments pass exact additive membership in 68/156 length-6 and 1/78 length-7 cases, zero for lengths 8–12. These are implementation and specificity controls with the true donor included in the bank, not blind key recovery; no original fitting was undertaken.

**Decision:** the native-fragment loophole has no source-fixed assembly and fails this expanded exact necessary condition for all long fragments in the finite native/prose bank. Retire this particular endpoint-ramp route unless an authentic source independently supplies a different fragment law, receiver, or donor. The gate does not rule out an unknown English passage outside the bank, a different local cipher, or a mechanism interleaving native letters inside each fragment. No unknown plaintext or key recovered.

Reproduce: [fragment SFT](../sims/lp2_shed_fragment_ramp_gate_sft.cjs). Source blob SHAs are the six listed above. V8 executed the core; standalone Node wrapper not independently executed.
