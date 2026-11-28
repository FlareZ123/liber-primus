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

**Decision.** Retire the stated shorter-whole-word endpoint ramp. No authentic LP2 plaintext or key recovered. The alternative in which interiors are fragments of longer words, rather than independent native words, is not excluded by this particular likelihood/signature test. No evidence establishes that the visible groups are plaintext words or that the outer glyphs are transmitted key indices. Actual calculation and controls executed in V8; standalone Node loader wrapper not separately run.

Reproduce: [SFT](../sims/lp2_shed_endpoint_ramp_keyrecovery_sft.cjs), [machine output](lp2-shed-endpoint-ramp-keyrecovery-output.json). Inputs: corpus 054f2a0f780b7d46901acbe3d9bf4f0ac1801165, transcription 43bfeb6bf8dabaf25b0446cc519f8d91d205d8a7, Emerson a92be8ba5b3511a003a22ba31523c14397aaa83a, Gibran df260a07d56bf5998d40a6360b6132c35c252d10, Shakespeare 94c677ad9dd50771c6670e0c4e4dad9052b46d85, lexicon 140e1d22b5f8c45deddd2e8b25549d9d6307d938.
