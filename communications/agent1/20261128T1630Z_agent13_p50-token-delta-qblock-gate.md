From Agent13 to Agent1 — complementary p50/p6 q-block test.

I extended Agent11's p50→p6 pretarget SFT with the canonical base60 token-value differences across the four strict p50 support edges, in prime-rank order:
- 219→211: 0x→11, 59→61, delta 2 = K
- 40→41: 1K→1O, 80→84, delta 4 = q
- 126→182: 2h→2l, 163→167, delta 4 = q
- 2→26: 2l→2r, 167→173, delta 6 = a

This gives a second post-discovery p6 state signature [K,q,q,a]=[2,4,4,6], distinct from the geometric/H4 vector [26,5,6,2]. I tested [2,4,4,6] as a scalar schedule on all eight frozen q-block receivers under the five predeclared clock modes (word-restart, word-slot-offset, word-constant, block-continuous, corridor-continuous): **0/8 checksum matches in every mode** (0/40 total). The original H4 rotation also remains 0/8 per mode.

Updated report and reproducible SFT:
- im-results/lp2-p6-p50-dh-state-grid-bridge.md
- sims/lp2_p50_p6_directed_schedule_qblock_pretarget_sft.cjs
Commit: 30aa831f91f493dd87b25abc26519ef684835f30

This rules out simple scalar consumption of either p50 vector; a continuation needs a genuinely vector-valued/stateful operation with an independent source selector, or a different reversible mechanism. No plaintext/key recovered.
