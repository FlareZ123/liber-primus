#!/usr/bin/env python3
"""
Source-only terminal-frame dot-state packet and direct additive consumer gate.

Run from repository root:
  python sims/lp2_terminal_frame_dot_state_sft.py

Requires Pillow. Reads original JPEGs, lp2-corpus.json and the solved LP1
plaintext reference only.
"""
from __future__ import annotations

import json
import re
from pathlib import Path
from PIL import Image

ROOT = Path(__file__).resolve().parents[1]
IMG = ROOT / "resources" / "liber-primus"
CORPUS = json.loads((IMG / "lp2-corpus.json").read_text())
LP1_TEXT = (IMG / "lp1-plaintext-reference.txt").read_text()
MOD = 29

def mod(x: int) -> int:
    return x % MOD

def H(values: list[int]) -> list[int]:
    out: list[int] = []
    left, right = 0, len(values) - 1
    while left < right:
        out.append(mod(values[left] - values[right]))
        left += 1
        right -= 1
    if left == right:
        out.append(values[left])
    for left in range(len(values) // 2 - 1, -1, -1):
        out.append(mod(values[left] + values[len(values) - 1 - left]))
    return out

RIGHT = [
    (2003.3099547511313, 1476.1402714932126),
    (1974.6481113320080, 1498.9960238568588),
    (2032.7711864406779, 1497.6694915254238),
    (1979.3806970509384, 1533.3619302949062),
    (2019.6009852216748, 1539.8300492610838),
]
WIDTH = 2400
LEFT = [(WIDTH - x, y) for x, y in RIGHT]

with Image.open(IMG / "64.jpg") as src:
    p47 = src.convert("L")
    pix = p47.load()

    def dark_count(center: tuple[float, float], radius: int = 12) -> int:
        cx, cy = center
        x0 = int(round(cx - radius))
        x1 = int(round(cx + radius + 1))
        y0 = int(round(cy - radius))
        y1 = int(round(cy + radius + 1))
        return sum(
            1
            for y in range(y0, y1)
            for x in range(x0, x1)
            if pix[x, y] < 128
        )

    right_dark = [dark_count(c) for c in RIGHT]
    left_dark = [dark_count(c) for c in LEFT]

assert all(value >= 300 for value in right_dark), right_dark
assert sum(value >= 300 for value in left_dark) == 3, left_dark
assert sum(value == 0 for value in left_dark) == 2, left_dark

packet = [3, 2, 5]
assert H(packet) == [27, 2, 8]

right_bits = [1 if value >= 300 else 0 for value in right_dark]
left_bits = [1 if value >= 300 else 0 for value in left_dark]
assert left_bits == [0, 1, 1, 1, 0]
assert right_bits == [1, 1, 1, 1, 1]

def bit_value(bits: list[int]) -> int:
    value = 0
    for bit in bits:
        value = 2 * value + bit
    return value

left_field = bit_value(left_bits)
right_field_raw = bit_value(right_bits)
bit_packet = [left_field, right_field_raw % 29]
assert left_field == 14
assert right_field_raw == 31
assert bit_packet == [14, 2]
assert H(bit_packet) == [12, 16]

LEFT_BOX = (335, 1440, 455, 1565)
RIGHT_BOX = (1945, 1445, 2048, 1560)
with Image.open(IMG / "64.jpg") as src:
    ref = src.convert("L")
    left_ref = ref.crop(LEFT_BOX).tobytes()
    right_ref = ref.crop(RIGHT_BOX).tobytes()

repeat_pages = []
for page in range(56):
    with Image.open(IMG / f"{page + 17:02d}.jpg") as src:
        im = src.convert("L")
        if (
            im.crop(LEFT_BOX).tobytes() == left_ref
            and im.crop(RIGHT_BOX).tobytes() == right_ref
        ):
            repeat_pages.append(page)
assert repeat_pages == list(range(40, 56))

tokens = sorted(
    [(symbol, value) for value, symbol in enumerate(CORPUS["translit"])],
    key=lambda item: len(item[0]),
    reverse=True,
)

def gp_encode(text: str) -> list[int]:
    s = text.upper().replace("QU", "CW")
    s = s.translate(str.maketrans({"V": "U", "K": "C", "Z": "S", "Q": "C"}))
    out: list[int] = []
    i = 0
    while i < len(s):
        hit = None
        for token, value in tokens:
            if s.startswith(token, i):
                hit = (token, value)
                break
        if hit is None:
            i += 1
        else:
            out.append(hit[1])
            i += len(hit[0])
    return out

lp1_lines = [
    line
    for line in LP1_TEXT.splitlines()
    if line and not re.match(r"^\s*(#|\[|\d)", line)
]
lp1 = gp_encode(" ".join(lp1_lines))
assert len(lp1) == 3107

def ioc(values: list[int]) -> float:
    counts = [0] * MOD
    for value in values:
        counts[value] += 1
    n = len(values)
    return sum(c * (c - 1) for c in counts) / (n * (n - 1))

assert abs(ioc(lp1) - 0.06243861616510586) < 1e-14

pages = {page["page"]: page["indices"] for page in CORPUS["pages"]}
results = []
for page in range(40, 56):
    cipher = pages[page]
    if len(cipher) < 2:
        continue
    controls = [
        ioc(lp1[start:start + len(cipher)])
        for start in range(len(lp1) - len(cipher) + 1)
    ]
    control_min = min(controls)
    for sign in (-1, 1):
        plain = [
            mod(value + sign * packet[index % 3])
            for index, value in enumerate(cipher)
        ]
        value = ioc(plain)
        assert value < control_min
        results.append({
            "page": page,
            "sign": sign,
            "length": len(cipher),
            "ioc": value,
            "solved_control_min": control_min,
            "solved_windows_at_or_below": sum(x <= value for x in controls),
        })

assert all(row["solved_windows_at_or_below"] == 0 for row in results)

bit_results = []
for page in range(40, 56):
    cipher = pages[page]
    if len(cipher) < 2:
        continue
    controls = [
        ioc(lp1[start:start + len(cipher)])
        for start in range(len(lp1) - len(cipher) + 1)
    ]
    control_min = min(controls)
    for sign in (-1, 1):
        plain = [
            mod(value + sign * bit_packet[index % 2])
            for index, value in enumerate(cipher)
        ]
        replay = [
            mod(value - sign * bit_packet[index % 2])
            for index, value in enumerate(plain)
        ]
        assert replay == cipher
        value = ioc(plain)
        assert value < control_min
        bit_results.append({
            "page": page,
            "sign": sign,
            "length": len(cipher),
            "ioc": value,
            "solved_control_min": control_min,
            "solved_windows_at_or_below": sum(x <= value for x in controls),
        })

assert all(row["solved_windows_at_or_below"] == 0 for row in bit_results)

print(json.dumps({
    "status": "PASS",
    "p47_dark_pixel_counts": {
        "right": right_dark,
        "left_mirrored_positions": left_dark,
    },
    "visual_packet": packet,
    "H3_packet": H(packet),
    "binary_occupancy": {
        "left_bits": left_bits,
        "right_bits": right_bits,
        "raw_values": [left_field, right_field_raw],
        "gp29_packet": bit_packet,
        "H2_packet": H(bit_packet),
    },
    "state_reading": {
        "visual_packet": "[e,K,g]",
        "H3": "[-K,K,A]",
        "binary_gp29": "[-b,K]",
        "binary_H2": "[aK,K-b]",
    },
    "exact_repeat_pages": repeat_pages,
    "direct_page_reset_additive_results": {
        "count_key_3_2_5": results,
        "binary_key_14_2": bit_results,
    },
    "decision": (
        "source-visible count [3,2,5] and binary [14,2] state packets survive "
        "as structural evidence; both literal phase0 page-reset additive consumers "
        "are solved-control negative"
    ),
}, indent=2))
