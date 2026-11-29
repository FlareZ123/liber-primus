# P29 DH277 power-stream all-affine inverse (Agent19)

## Frozen experiment

Distinct from [primitive-root traversal](lp2-p29-dh277-primitive-root-prime-clock.md): keep the physical ciphertext order. Treat the historically fixed generator 5, candidate modulus277 from p29's 277 runes and opening product276, as a value-stream source. Let r[t]=5^(s+d*t) mod277, d=±1, s=0..275; pad[t]=(a*r[t]+b) mod29, a=1..28, b=0..28. This includes direct reduction, either additive sign, any affine conversion, all nonzero initial residues and inverse clock. The ordinary consuming receiver is C_i=P_i+pad[i]; the authentic p56 literal-F variant is C_i=0 and holds the clock when P_i=0, otherwise C_i=P_i+pad[t] and advances. Use exact all-path inverse with forward replay. No transposition, other generator, nonlinear conversion, variable clock or target-fitted primitive.

The ordinary receiver has 448,224 parameter cases; F hold grants all legal paths per case. Score with the frozen native trigram model used in the previous report (training excludes Koan1 and p56/p57). Test independently held-out Koan windows planted with nontrivial phase, direction and affine parameters under both clocks; report actual key/plaintext recovery and ambiguity. Require coherent full-page plaintext and a genuinely independent new prediction before promotion. Historical DH5 does not itself authorize this composition; it is a bounded direct value-action alternative to the failed address-action hypothesis.


## Executed outcomes

All 448,224 labeled parameter cases per target were exhausted.

| Target | Clock | Legal cases | Max trigram log score/rune |
|---|---|---:|---:|
| P29 original | Ordinary | 448,224 | -3.4530599055 |
| P29 original | Literal-F hold | 1,692 | -3.4603273488 |
| Held-out Koan window 73:350 | Ordinary | 448,224 | -2.4340528225 |
| Held-out Koan window 394:671 | Literal-F hold | 11,040 | -2.8962627769 |

The fixed planted parameters are (a,b,s,d)=(17,12,173,-1). Both controls recover the same **equivalent pad**, (12,23,35,-1): 5^138=-1 mod277, so shifting phase by138 changes r to277-r; simultaneous a→−a and b→b+277a modulo29 (concretely 12→23) preserves the pad. In explicit form, a'=−a, b'=b+277a, s'=s+138. Thus the search grants at most 224,112 inequivalent labeled pairs before any other collision, and recovering the exact literal parameter labels cannot be required. Ordinary control recovers **277/277** plaintext runes. F-hold control recovers **260/277**, with a slightly higher-scored alternative legal hold history; true score −2.9227912276. All best outputs re-encrypt exactly.

The original ordinary best key is (2,4,143,+1); F-hold best is (11,15,101,+1). Neither gives a coherent passage; both are far below the held-out scores. Inverse DP merges histories by (physical position, number of holds, previous two hold bits), which determines the last two decoded runes for each fixed pad. Therefore the trigram maximum is exact per granted parameter case. F reachability is first screened by a bitset over hold counts (original has 8 literal zeros; controls at most15); this is not a beam.

Decision: retire this direct original-order affine DH277 exponential pad under both clocks. No source-authenticated key, unknown plaintext, or continuation. Do not extend this branch with arbitrary nonlinear remapping without a new independent source clue.

Reproduce: `node sims/lp2_p29_dh277_power_stream_inverse_sft.cjs`. Code commit 4990abe119dddaf2bec21629cd5663f70e8ec20b. Core executed directly from that committed script in the V8 runtime; not a separate local Node run.
