# P33–39 repeated cuneiform: original-layout cipher selection gate (#3480)

**Decision: no original-cipher opcode can be source-selected from the cuneiform layout alone.** This is a bounded negative on the visible arrangement, not an exclusion of the numerals 1033/3301 as future keys. No unknown plaintext was attempted or recovered.

## What the source actually specifies

The original p33 ends in a two-line cuneiform graphic following its large red initial; p34–p39 each open with the same two-line cuneiform graphic before otherwise distinct runic text. The original p36–p38 contain explicit sequential red passage labels **1–5** (1 on p36, 2–4 on p37, 5 on p38); they order passages, not cipher operations. P39 has another visually separate three-dot/large-red separator. The cuneiform was already read as ordinary numerals connected to historic sums **1033** and **3301**; this investigation does not reinterpret or refit those established readings.

The apparent top-header identity is exact at the physical-raster level, not a subjective resemblance: read original `51.jpg`–`56.jpg` (LP2 p34–p39), grayscale threshold <180, and compare pixels in identical source-coordinate crop `y=100:600, x=590:1810`. For all **five** pairwise comparisons to p34, binary XOR count is **0** among **31,669** black foreground pixels: the first 600 source-image rows are visually/pixel exactly the same despite unrelated black body ciphertext beneath. It is a **reused chapter label**, with no visible changing digit, direction arrow, starting cell, per-page offset or numeric register.

Direct reproduction of this restricted source observation with the original JPEG archive:

```python
import io,zipfile,numpy as np
from PIL import Image
z=zipfile.ZipFile('liber-primus-jpegs.zip')
def top(p):
    a=np.asarray(Image.open(io.BytesIO(z.read(
       f'liber-primus-jpegs/{p+17:02d}.jpg'))).convert('L'))
    return a[100:600,590:1810]<180
a=top(34)
assert a.sum()==31669
for p in range(35,40): assert np.array_equal(a,top(p)),p
```

P33's two-line graphic is in the *end* position, while the same design appears as the static opener throughout p34–39. Placement plausibly signals a page turn/section and read order, but visual identity across p34–39 **cannot independently identify a distinct page key**, reverse row order, matrix operand, rank-address origin, 1033/3301 prime operation or typed plaintext receiver.

## Research consequence

Do not invent a p33–39 Hill/field/radix/number-key after observing ciphertext scores: source layouts support only the **printed order of the five numbered passages and a common source-header association**. They supply neither a reversible transform nor an unambiguous address for those numerical values. The exact gap between chapter marker and decryption is an **instruction selecting how 1033/3301 act on which source-visible runes**. Until such an operand/operation is recovered from the manuscript, this visual route remains navigational context; tests of invented cuneiform arithmetic cannot authenticate plaintext.

This closes the specific source-layout-to-operator assignment. It does not retire the cuneiform/Stage10 historical cross-reference and does not re-run prior numeric transliterations, all-base sweeps, DH-tuple fitting, or already-negative direct 2014 matrix inversions.
