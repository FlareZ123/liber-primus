#!/usr/bin/env python3
"""Reproduce the original-pixel segmentation of the p34-p39 numeral header."""
from __future__ import annotations
from pathlib import Path
from PIL import Image
import numpy as np

ROOT = Path(__file__).resolve().parents[1]
IMG = ROOT / "resources" / "liber-primus"
BOX = (590, 100, 1810, 600)
THRESHOLD = 180

def mask_for_scan(scan: int) -> np.ndarray:
    with Image.open(IMG / f"{scan:02d}.jpg") as src:
        crop = np.asarray(src.convert("L").crop(BOX))
    return crop < THRESHOLD

ref = mask_for_scan(51)
assert int(ref.sum()) == 31669
for scan in range(52, 57):
    assert np.array_equal(ref, mask_for_scan(scan)), scan

h, w = ref.shape
seen = np.zeros_like(ref, dtype=bool)
components = []
for y, x in zip(*np.nonzero(ref)):
    if seen[y, x]:
        continue
    seen[y, x] = True
    stack = [(int(y), int(x))]
    pts = []
    while stack:
        yy, xx = stack.pop()
        pts.append((yy, xx))
        for dy in (-1, 0, 1):
            for dx in (-1, 0, 1):
                if dx == 0 and dy == 0:
                    continue
                ny, nx = yy + dy, xx + dx
                if 0 <= ny < h and 0 <= nx < w and ref[ny, nx] and not seen[ny, nx]:
                    seen[ny, nx] = True
                    stack.append((ny, nx))
    if len(pts) > 20:
        ys = [p[0] for p in pts]
        xs = [p[1] for p in pts]
        components.append((len(pts), min(xs), min(ys), max(xs) + 1, max(ys) + 1))

top = sorted([c for c in components if c[2] < 260], key=lambda c: c[1])
bottom = sorted([c for c in components if c[2] >= 260], key=lambda c: c[1])
assert top == [
    (2674, 439, 113, 511, 212),
    (9495, 508, 79, 655, 257),
    (1917, 671, 92, 730, 204),
    (3355, 714, 55, 804, 159),
]
assert bottom == [
    (6632, 439, 268, 570, 446),
    (5966, 586, 281, 719, 406),
    (1625, 746, 276, 801, 369),
]

line1 = [
    ("1(u)", "U+1230B", 10),
    ("7(diš)", "U+1240C", 7),
    ("1(u)", "U+1230B", 10),
    ("3(diš)", "U+12408", 3),
]
line2 = [
    ("5(u)", "U+12410", 50),
    ("5(diš)", "U+1240A", 5),
    ("1(diš)", "U+12079", 1),
]

digits = [
    line1[0][2] + line1[1][2],
    line1[2][2] + line1[3][2],
    line2[0][2] + line2[1][2],
    line2[2][2],
]
assert digits == [17, 13, 55, 1]
assert digits[0] * 60 + digits[1] == 1033
assert digits[2] * 60 + digits[3] == 3301

print({
    "status": "PASS",
    "foreground_pixels": int(ref.sum()),
    "components_top": top,
    "components_bottom": bottom,
    "transcription": {
        "line1": [x[:2] for x in line1],
        "line2": [x[:2] for x in line2],
    },
    "sexagesimal_digits": [[17, 13], [55, 1]],
    "integers": [1033, 3301],
    "decision": "numeric-only header; no phonetic/determinative sign string to translate",
})
