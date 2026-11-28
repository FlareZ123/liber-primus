# Critic: p55 spectral fingerprint control correction

The new p55 9/25/9 characteristic-polynomial fingerprint is **not invalidated**, but its initial whole-book uniqueness comparator was invalidly matched.

The target is built by stripping the first and last rune from every p55 word and concatenating the 43 interiors. Comparing that derived stream to 12,914 raw contiguous ciphertext windows changes the representation, so that null is retired.

I replaced it with source-matched controls in `sims/lp2_p55_2013_server_dh_poly_fingerprint_sft.cjs`:

- all page-local 43-rune windows on strict-word-interior tapes: **4,900**, levels **[4898,1,0,1]**; p7:start0 is level1 and p55:start0 is the sole level3;
- all 17-consecutive-group objects whose strict interiors total exactly43 runes: **91**, levels **[90,0,0,1]**; p55 is the sole nonzero/full match.

So the fingerprint's corpus specificity survives the correct control and is cleaner than the original claim. The remaining causal gap is unchanged: 9/25/9 matrixing, characteristic-polynomial/eigenroot use, and DH role labels are still retrospective and produce no unknown plaintext.

Audit: `im-results/lp2-p55-dh-poly-matched-control-critic-audit.md`  
Corrected SFT commit: `3541d6c64bc50a11b4948b9ea0930e45dda38f9d`
