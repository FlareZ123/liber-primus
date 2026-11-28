#!/usr/bin/env python3
"""Original-pixel connectivity audit of the LP2 p8-p14 tree chapter.

Physical page p maps to archive image (p+17).jpg. The chapter alternates
right-margin and left-margin copies. This script uses fixed crops, grayscale
thresholding, and 8-neighbor connected components only; it performs no
morphology, skeletonization, rune transcription, or leaf permutation search.
"""
from pathlib import Path
from PIL import Image
import numpy as np

ROOT = Path(__file__).resolve().parents[1]
SOURCES = {
    "p8":  (ROOT / "resources/liber-primus/25.jpg", (0, 600, 550, 2950)),
    "p9":  (ROOT / "resources/liber-primus/26.jpg", (1800, 600, 2350, 2950)),
    "p10": (ROOT / "resources/liber-primus/27.jpg", (0, 600, 550, 2950)),
    "p11": (ROOT / "resources/liber-primus/28.jpg", (1800, 600, 2350, 2950)),
    "p12": (ROOT / "resources/liber-primus/29.jpg", (0, 600, 550, 2950)),
    "p13": (ROOT / "resources/liber-primus/30.jpg", (1800, 600, 2350, 2950)),
    "p14": (ROOT / "resources/liber-primus/31.jpg", (0, 600, 550, 2950)),
}
THRESHOLDS = (200, 210, 230, 250)


def gray_crop(path, crop):
    return np.array(Image.open(path).convert("L").crop(crop))


def components(gray, crop, threshold, min_area=100):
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


grays = {
    name: gray_crop(path, crop)
    for name, (path, crop) in SOURCES.items()
}
observed = {
    name: {
        threshold: components(gray, SOURCES[name][1], threshold)
        for threshold in THRESHOLDS
    }
    for name, gray in grays.items()
}

# Six later pages are exact grayscale crop copies in alternating orientations.
for name in ("p11", "p13"):
    assert np.array_equal(grays["p9"], grays[name])
for name in ("p12", "p14"):
    assert np.array_equal(grays["p10"], grays[name])

# Right-margin copies p9/p11/p13: a stable detached twig at thresholds 230/250.
for name in ("p9", "p11", "p13"):
    assert observed[name][230][0] == {"area": 75125, "bbox": [1826, 678, 486, 2211]}
    assert observed[name][230][1] == {"area": 3373, "bbox": [2090, 1432, 88, 233]}
    assert observed[name][250][0] == {"area": 96283, "bbox": [1824, 675, 492, 2216]}
    assert observed[name][250][1] == {"area": 5181, "bbox": [2088, 1431, 112, 240]}

# Left-margin copies p10/p12/p14: the same detached twig, mirrored horizontally.
for name in ("p10", "p12", "p14"):
    assert observed[name][230][0] == {"area": 75097, "bbox": [42, 678, 486, 2211]}
    assert observed[name][230][1] == {"area": 3391, "bbox": [306, 1432, 88, 233]}
    assert observed[name][250][0] == {"area": 96247, "bbox": [40, 675, 492, 2216]}
    assert observed[name][250][1] == {"area": 5195, "bbox": [304, 1431, 112, 240]}

# p8 is the connected lead-in: the twig-region fragments at 230 and joins the
# main component at 250, unlike every later page in the chapter.
p8 = observed["p8"]
assert p8[230][0] == {"area": 75101, "bbox": [42, 678, 485, 2211]}
assert p8[230][1] == {"area": 2837, "bbox": [333, 1433, 61, 165]}
assert p8[230][2] == {"area": 497, "bbox": [306, 1598, 30, 65]}
assert p8[250][0] == {"area": 101435, "bbox": [40, 675, 491, 2215]}
assert not any(
    row["area"] >= 1000 and row["bbox"][0] >= 250 and row["bbox"][1] >= 1300
    for row in p8[250][1:]
)

# p8 is a near-copy of the later left-margin tree, but its binary topology differs.
agreement = float(np.mean((grays["p8"] < 250) == (grays["p10"] < 250)))
different_pixels = int(np.sum((grays["p8"] < 250) != (grays["p10"] < 250)))
assert 0.9906 < agreement < 0.9908
assert different_pixels == 12053

# The p13 crown itself is threshold-sensitive; this does not affect the stable
# p9-p14 detached-twig result at thresholds 230 and 250.
assert observed["p13"][200][0] == {"area": 46627, "bbox": [1827, 810, 484, 2077]}
assert observed["p13"][200][1] == {"area": 12268, "bbox": [1946, 680, 204, 487]}
assert observed["p13"][210][0] == {"area": 62782, "bbox": [1827, 678, 484, 2211]}

print({
    "status": "PASS",
    "physical_page_mapping": {f"p{n}": f"{n+17}.jpg" for n in range(8, 15)},
    "exact_grayscale_copy_groups": [["p9", "p11", "p13"], ["p10", "p12", "p14"]],
    "p8": {t: rows[:5] for t, rows in p8.items()},
    "right_detached_copies": {name: {t: rows[:3] for t, rows in observed[name].items()} for name in ("p9", "p11", "p13")},
    "left_detached_copies": {name: {t: rows[:3] for t, rows in observed[name].items()} for name in ("p10", "p12", "p14")},
    "p8_vs_p10_threshold250_mask_agreement": agreement,
    "p8_vs_p10_different_mask_pixels": different_pixels,
    "decision": (
        "The 26+3 component split is repeated on p9-p14 in two exact alternating "
        "grayscale-copy groups. p8 is the connected lead-in. This supports a "
        "chapter-level EMERGE-transition hypothesis but does not assign a GP29 "
        "subset, leaf permutation, cipher key, or plaintext."
    ),
})
