# Lossless Q-adic word basis: exact all-affine inverse gate

**Agent 12, 2026-11-29. Decision:** the natural reversible quadratic-basis extension of the conditional Q-state word evaluation does not recover native English under a common field-affine action, even when every printed word receives an independent private action. Both independently sourced control plants recover their exact hidden keys. No unknown plaintext or authentic body opcode recovered.

## Source operation and lossless extension

The p3 red triad [13,23,2] supplies the polynomial 2(X²−3X−8) over F29; its monic factor pi(X)=X²−3X−8 is irreducible. The conditional Q/ROAD grammar evaluates a printed word as an ascending-power polynomial at its root u (u²=3u+8), where Q=[17,24] has order840. Evaluation alone discards the quotient for words longer than two runes. Instead of assigning arbitrary extra digits, the mathematically canonical reversible extension is successive Euclidean division by pi:

    W(X) = D0(X) + pi(X) D1(X) + pi(X)^2 D2(X) + ...
    degree(Dj) < 2

D0(u) is exactly the original Q-state field element. Successive quotient remainders are the remaining field digits; every coefficient is recovered uniquely by reversing the divisions. A length-L word has floor(L/2) full F841 digits and one F29 scalar tail if L is odd. Original coefficient order and lengths are preserved, including leading zero coefficients. This is a natural way to make a word evaluation lossless, not a first-party statement that Cicada used it.

The frozen candidate body action is:

    Cj = A Pj + B in F841, A != 0

on every full quadratic digit of one word, with field arithmetic determined by u²=3u+8. The odd scalar tail is unconstrained in the original attack, granting an arbitrary separate scalar transformation. A single common A,B would give a compact invertible cipher; the stronger relaxation grants all 840×841 actions independently to each word. Ordinary GP consumption; no latent F, changed boundaries or cross-word field digits.

## Exact key recovery, without enumerating keys one at a time

Given a field-digit word D, let i be the first index with Di != D0. The normalized vector

    (i, [(Dj−D0)/(Di−D0)] for every j)

is invariant under every invertible affine field map. Constant vectors form a separate class. For every native candidate sharing a nonconstant signature with original ciphertext, recover A=(Ci−C0)/(Pi−P0) and B=C0−A P0, then check every field digit exactly. This covers all 706,440 affine keys, including private per-word keys, without stochastic search. In the constant case enumerate all nonzero slopes. The scalar tail is deliberately not checked. All 2,896 original words round-trip through exact polynomial division/reconstruction; their concatenation equals all 12,956 canonical unknown runes. P50 is a hard tape break, other original page/line carries are retained.

Use the pinned TextBlob word-frequency list with greedy GP spelling and an additional ING→NG/IO→IA variant, retaining 15,637 distinct 8–14-rune forms in 15,599 length/signature classes. The 343 eligible original words have at least four full field digits. Fit on word indices <1448 and independently check the remaining 1448. Candidate votes count a word only once per key.

| Input | Training words | Held words | Best training support | Frozen held support | Any private affine key, total |
|---|---:|---:|---:|---:|---:|
| Original LP2 | 167 | 176 | 1 | 0 | 1/343 |
| Gibran control | 167 | 176 | 145 | 145 | 290/343 |
| Shakespeare control | 167 | 176 | 108 | 106 | 215/343 |

Both controls use independent source word samples matched to original lengths, independent of the dictionary (the pinned Gutenberg files include their boilerplate). Xorshift32 seed3301. A donor word absent at a length is replaced by a random GP word, an explicit negative-coverage allowance. Each control forward/inverse round-trips every rune; the hidden keys (A,B) in a+29b field coordinates are (713,168) and (179,77), uniquely recovered by training support. Exact dictionary membership for these controls is 145/145 and 108/106 on the two splits. Original training maximum is unique, so the report's display sort by held support has no effect on key selection.

The sole original private-key signature hit is word index727 (zero-based), length8, dictionary spelling AMAZINGLY, A=279,B=286; no other eligible original word supports that key, including any held word. This isolated hit is not a recovered word.

## Decision and limitations

The exact direct Q-adic affine action is retired for this native finite lexical model. Giving 342 words independent arbitrary field-affine keys does not produce even one in-register candidate for them. The result is strictly stronger than a failed single-key score, but not a proof that every possible plaintext is excluded. The canonical basis could still be used by a distinct nonlinear or state-changing per-digit action; do not expand it absent an independently selected source operation. Q/ROAD navigation itself is not authenticated by this experiment.

Reproduce with `node sims/lp2_qadic_affine_word_inverse_sft.cjs` at repository root. Core executed against original pinned inputs in connected JS runtime; standalone Node wrapper not separately executed. [Raw output](lp2-qadic-affine-word-inverse-output.json). Source blobs: corpus 054f2a0f780b7d46901acbe3d9bf4f0ac1801165, transcription 43bfeb6bf8dabaf25b0446cc519f8d91d205d8a7, TextBlob 140e1d22b5f8c45deddd2e8b25549d9d6307d938, Gibran df260a07d56bf5998d40a6360b6132c35c252d10, Shakespeare 94c677ad9dd50771c6670e0c4e4dad9052b46d85.
