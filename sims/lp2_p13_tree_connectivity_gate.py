#!/usr/bin/env python3
"""Original-pixel connectivity audit for the LP2 tree illustration.

Physical-page mapping follows resources/liber-primus/README.md:
  p8  -> 25.jpg
  p12 -> 29.jpg
  p13 -> 30.jpg

The test uses grayscale thresholding and 8-neighbor connected components only.
It performs no erosion, dilation, closing, skeletonization, or other morphology.
It does not inspect rune values or enumerate leaf permutations.
"""
from pathlib import Path
from PIL import Image
import numpy as np

ROOT = Path(__file__).resolve().parents[1]
SOURCES = {
    "p8": (ROOT / "resources/liber-primus/25.jpg", (0, 600, 550, 2950)),
    "p12": (ROOT / "resources/liber-primus/29.jpg", (0, 600, 600, 2950)),
    "p13": (ROOT / "resources/liber-primus/30.jpg", (1800, 600, 2350, 2950)),
}
THRESHOLDS = (200, 210, 230, 250)


def components(path, crop, threshold, min_area=100):
    gray = np.array(Image.open(path).convert("L").crop(crop))
    dark = gray < threshold
    seen = np.zeros(dark.shape, dtype=bool)
    h, w = dark.shape
    out = []
    for y, x in zip(*np.nonzero(dark)):
        if seen[y, x]:
            continue
        stack = [(int(y), int(x))]
        seen[y, x] = True
        area = 0
        minx = miny = 10**9
        maxx = maxy = -1
        while stack:
            cy, cx = stack.pop()
            area += 1
            minx = min(minx, cx)
            maxx = max(maxx, cx)
            miny = min(miny, cy)
            maxy = max(maxy, cy)
            for ny in range(max(0, cy - 1), min(h, cy + 2)):
                for nx in range(max(0, cx - 1), min(w, cx + 2)):
                    if dark[ny, nx] and not seen[ny, nx]:
                        seen[ny, nx] = True
                        stack.append((ny, nx))
        if area >= min_area:
            out.append({
                "area": area,
                "bbox": [
                    minx + crop[0], miny + crop[1],
                    maxx - minx + 1, maxy - miny + 1,
                ],
            })
    return sorted(out, key=lambda row: -row["area"])


observed = {
    name: {
        threshold: components(path, crop, threshold)
        for threshold in THRESHOLDS
    }
    for name, (path, crop) in SOURCES.items()
}

# P13: crown connectivity changes from threshold 200 to 210.
p13 = observed["p13"]
assert p13[200][0] == {"area": 46627, "bbox": [1827, 810, 484, 2077]}
assert p13[200][1] == {"area": 12268, "bbox": [1946, 680, 204, 487]}
assert p13[210][0] == {"area": 62782, "bbox": [1827, 678, 484, 2211]}
# P13 retains a detached twig at thresholds 230 and 250.
assert p13[230][1] == {"area": 3373, "bbox": [2090, 1432, 88, 233]}
assert p13[250][1] == {"area": 5181, "bbox": [2088, 1431, 112, 240]}

# P12 is the repeated clean copy that preserves the detached twig.
p12 = observed["p12"]
assert p12[230][1] == {"area": 3391, "bbox": [306, 1432, 88, 233]}
assert p12[250][1] == {"area": 5195, "bbox": [304, 1431, 112, 240]}
assert p13[230][0]["bbox"][0] - p12[230][0]["bbox"][0] == 1784
assert p13[250][1]["bbox"][0] - p12[250][1]["bbox"][0] == 1784

# Actual p8 (25.jpg) has no separate twig at threshold 250.
p8 = observed["p8"]
assert p8[230][0] == {"area": 75101, "bbox": [42, 678, 485, 2211]}
assert p8[230][1] == {"area": 2837, "bbox": [333, 1433, 61, 165]}
assert p8[230][2] == {"area": 497, "bbox": [306, 1598, 30, 65]}
assert p8[250][0] == {"area": 101435, "bbox": [40, 675, 491, 2215]}
assert not any(
    row["area"] >= 1000
    and row["bbox"][0] >= 250
    and row["bbox"][1] >= 1300
    for row in p8[250][1:]
)

# The p8/p13 masks are highly similar after the fixed 1784px translation,
# but small source-pixel differences change the component topology.
p8_gray = np.array(Image.open(SOURCES["p8"][0]).convert("L"))[600:2950, 16:566]
p13_gray = np.array(Image.open(SOURCES["p13"][0]).convert("L"))[600:2950, 1800:2350]
agreement = float(np.mean((p8_gray < 250) == (p13_gray < 250)))
assert 0.990 < agreement < 0.992

print({
    "status": "PASS",
    "physical_page_mapping": {"p8": "25.jpg", "p12": "29.jpg", "p13": "30.jpg"},
    "p8": {t: rows[:5] for t, rows in p8.items()},
    "p12": {t: rows[:3] for t, rows in p12.items()},
    "p13": {t: rows[:3] for t, rows in p13.items()},
    "p8_p13_threshold250_mask_agreement": agreement,
    "decision": (
        "The detached twig repeats on p12/p13, not p8. The actual p8 twig "
        "joins the main tree at threshold 250; its 230-threshold fragments "
        "show that a 26+3 component partition is not source-stable across "
        "p8/p13. No GP29 subset or leaf permutation is selected."
    ),
})
