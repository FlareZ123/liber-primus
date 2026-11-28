#!/usr/bin/env python3
"""
Director #3504: image-only census for the p47 paired five-dot motif.

Run from repository root:
  python sims/lp2_p47_fivedot_frame_census.py

Requires Pillow. No rune/transcription input is read.
"""
from __future__ import annotations

from hashlib import sha256
from pathlib import Path
from PIL import Image

ROOT = Path(__file__).resolve().parents[1]
IMG = ROOT / "resources" / "liber-primus"

# Fixed after blind inspection of original p47 / scan64.
# Both boxes contain the visible dot cluster plus a small amount of its vine context.
LEFT_BOX = (335, 1440, 455, 1565)
RIGHT_BOX = (1945, 1445, 2048, 1560)
REF_SCAN = 64
REF_PAGE = 47


def crop_bytes(scan: int, box: tuple[int, int, int, int]) -> bytes:
    with Image.open(IMG / f"{scan:02d}.jpg") as im:
        return im.convert("L").crop(box).tobytes()


def digest(data: bytes) -> str:
    return sha256(data).hexdigest()


left_ref = crop_bytes(REF_SCAN, LEFT_BOX)
right_ref = crop_bytes(REF_SCAN, RIGHT_BOX)
assert digest(left_ref) == "e7aa2b92d9ff188db691b29dd0c28dc2b561bd1c64bd8fc5c9f6161a1586520a"
assert digest(right_ref) == "d6725ef10bc22e10d22e1baa3bc934cebd97d1762ac2dbeb66cfe71ddcedca04"

matches = []
left_only = []
right_only = []
for page in range(56):
    scan = page + 17
    left = crop_bytes(scan, LEFT_BOX) == left_ref
    right = crop_bytes(scan, RIGHT_BOX) == right_ref
    if left and right:
        matches.append(page)
    elif left:
        left_only.append(page)
    elif right:
        right_only.append(page)

# Exact repeated-frame class; no pre-p40 page has either exact paired crop.
assert matches == list(range(40, 56))
assert left_only == []
assert right_only == []

# Confirm the five filled dots in the right crop without external CV libraries.
# Threshold <128, 8-neighbor connected components; filter the small round blobs.
im = Image.open(IMG / f"{REF_SCAN:02d}.jpg").convert("L")
pix = im.load()
x0, y0, x1, y1 = RIGHT_BOX
black = {(x, y) for y in range(y0, y1) for x in range(x0, x1) if pix[x, y] < 128}
components = []
while black:
    seed = black.pop()
    stack = [seed]
    comp = [seed]
    while stack:
        x, y = stack.pop()
        for dy in (-1, 0, 1):
            for dx in (-1, 0, 1):
                if dx == 0 and dy == 0:
                    continue
                q = (x + dx, y + dy)
                if q in black:
                    black.remove(q)
                    stack.append(q)
                    comp.append(q)
    components.append(comp)

dots = []
for comp in components:
    xs = [p[0] for p in comp]
    ys = [p[1] for p in comp]
    area = len(comp)
    width = max(xs) - min(xs) + 1
    height = max(ys) - min(ys) + 1
    if 300 <= area <= 600 and width <= 30 and height <= 30:
        dots.append({
            "area": area,
            "bbox": [min(xs), min(ys), width, height],
            "centroid": [sum(xs) / area, sum(ys) / area],
        })

assert len(dots) == 5
dots.sort(key=lambda d: (d["centroid"][1], d["centroid"][0]))

print({
    "status": "PASS",
    "reference": {"page": REF_PAGE, "scan": REF_SCAN},
    "crop_boxes": {"left": LEFT_BOX, "right": RIGHT_BOX},
    "crop_sha256": {"left": digest(left_ref), "right": digest(right_ref)},
    "exact_paired_crop_pages": matches,
    "right_filled_dot_components": dots,
    "decision": "motif is an exact p40-p55 repeated-frame invariant; it cannot uniquely select p47",
})
