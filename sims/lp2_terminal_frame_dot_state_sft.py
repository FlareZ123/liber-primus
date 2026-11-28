#!/usr/bin/env python3
"""
Terminal p40-p55 frame: exact SHED-icon, state descriptors, and bounded consumers.

Run from repository root:
  python sims/lp2_terminal_frame_dot_state_sft.py

Requires Pillow. Reads only original JPEGs, the canonical LP2 transcription/corpus,
the authenticated 2016 message, and the solved LP1 plaintext reference.
"""
from __future__ import annotations

import hashlib
import json
import re
from pathlib import Path
from PIL import Image

ROOT = Path(__file__).resolve().parents[1]
IMG = ROOT / "resources" / "liber-primus"
TRANSCRIPTION = (ROOT / "resources" / "lp2-transcription.txt").read_text()
CORPUS = json.loads((IMG / "lp2-corpus.json").read_text())
SIGNED = (ROOT / "resources" / "historical" / "cicada2016-4gq25-outguess.asc").read_text()
LP1_TEXT = (IMG / "lp1-plaintext-reference.txt").read_text()
MOD = 29
RUNIC = re.compile(r"[\u16A0-\u16FF]")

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

def ioc(values: list[int]) -> float:
    assert len(values) >= 2
    counts = [0] * MOD
    for value in values:
        counts[value] += 1
    n = len(values)
    return sum(c * (c - 1) for c in counts) / (n * (n - 1))

def bit_value(bits: list[int]) -> int:
    value = 0
    for bit in bits:
        value = 2 * value + bit
    return value

# ---- Original-image registration and threshold-robust occupancy ----

RIGHT = [
    (2003.3099547511313, 1476.1402714932126),
    (1974.6481113320080, 1498.9960238568588),
    (2032.7711864406779, 1497.6694915254238),
    (1979.3806970509384, 1533.3619302949062),
    (2019.6009852216748, 1539.8300492610838),
]
WIDTH = 2400
LEFT = [(WIDTH - x, y) for x, y in RIGHT]
LEFT_BOX = (335, 1440, 455, 1565)
RIGHT_BOX = (1945, 1445, 2048, 1560)

with Image.open(IMG / "64.jpg") as src:
    p47 = src.convert("L")
    assert p47.size[0] == WIDTH
    pix = p47.load()

    def dark_count(center: tuple[float, float], threshold: int, radius: int = 12) -> int:
        cx, cy = center
        x0, x1 = round(cx - radius), round(cx + radius + 1)
        y0, y1 = round(cy - radius), round(cy + radius + 1)
        return sum(
            1 for y in range(y0, y1) for x in range(x0, x1)
            if pix[x, y] < threshold
        )

    threshold_counts = {}
    for threshold in (96, 128, 160, 180, 200):
        right = [dark_count(c, threshold) for c in RIGHT]
        left = [dark_count(c, threshold) for c in LEFT]
        assert all(value >= 300 for value in right), (threshold, right)
        assert left[0] == 0 and left[4] == 0, (threshold, left)
        assert all(value >= 300 for value in left[1:4]), (threshold, left)
        threshold_counts[threshold] = {"right": right, "left": left}

    right_dark = threshold_counts[128]["right"]
    left_dark = threshold_counts[128]["left"]
    right_bits = [1 if value >= 300 else 0 for value in right_dark]
    left_bits = [1 if value >= 300 else 0 for value in left_dark]
    assert right_bits == [1, 1, 1, 1, 1]
    assert left_bits == [0, 1, 1, 1, 0]

    left_ref = p47.crop(LEFT_BOX).tobytes()
    right_ref = p47.crop(RIGHT_BOX).tobytes()

assert hashlib.sha256(left_ref).hexdigest() == "e7aa2b92d9ff188db691b29dd0c28dc2b561bd1c64bd8fc5c9f6161a1586520a"
assert hashlib.sha256(right_ref).hexdigest() == "d6725ef10bc22e10d22e1baa3bc934cebd97d1762ac2dbeb66cfe71ddcedca04"

repeat_pages = []
for page in range(56):
    with Image.open(IMG / f"{page + 17:02d}.jpg") as src:
        im = src.convert("L")
        if im.crop(LEFT_BOX).tobytes() == left_ref and im.crop(RIGHT_BOX).tobytes() == right_ref:
            repeat_pages.append(page)
assert repeat_pages == list(range(40, 56))

# ---- Natural positional descriptors of full / inner / shed sets ----

FULL = {1, 2, 3, 4, 5}
INNER = {2, 3, 4}
SHED = {1, 5}

def product(values: set[int]) -> int:
    out = 1
    for value in values:
        out = mod(out * value)
    return out

def occupancy(values: set[int]) -> int:
    return mod(bit_value([1 if position in values else 0 for position in range(1, 6)]))

def descriptor(values: set[int]) -> dict[str, int]:
    return {
        "count": len(values),
        "sum": mod(sum(values)),
        "product": product(values),
        "bits": occupancy(values),
    }

descriptors = {
    "full": descriptor(FULL),
    "inner": descriptor(INNER),
    "shed": descriptor(SHED),
}
assert descriptors == {
    "full": {"count": 5, "sum": 15, "product": 4, "bits": 2},
    "inner": {"count": 3, "sum": 9, "product": 24, "bits": 14},
    "shed": {"count": 2, "sum": 6, "product": 5, "bits": 17},
}
assert len(FULL) + len(INNER) == 8

count_packet = [3, 2, 5]
bit_packet = [14, 2]
assert H(count_packet) == [27, 2, 8]
assert H(bit_packet) == [12, 16]

# ---- Canonical GP encoding and authenticated-source lexical charge ----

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

signed_clear = SIGNED.split("-----BEGIN PGP SIGNATURE-----")[0]
signed_words = [
    token.upper()
    for token in re.split(r"[^A-Za-z0-9]+", signed_clear[signed_clear.index("Hello."):])
    if re.fullmatch(r"[A-Za-z]+", token)
]
assert len(signed_words) == 43

lexical_vectors = {
    "count-forward": count_packet,
    "count-forward-H": H(count_packet),
    "count-reverse": list(reversed(count_packet)),
    "count-reverse-H": H(list(reversed(count_packet))),
    "bits-forward": bit_packet,
    "bits-forward-H": H(bit_packet),
    "bits-reverse": list(reversed(bit_packet)),
    "bits-reverse-H": H(list(reversed(bit_packet))),
}
for vector in lexical_vectors.values():
    assert not any(
        vector == list(range(start, start + len(vector)))
        for start in range(len(signed_words) - len(vector) + 1)
    )

# ---- Build rune->GP0 map from exact p0 transcription/corpus alignment ----

p0_text = TRANSCRIPTION.split("%")[0]
p0_chars = [ch for ch in p0_text if RUNIC.fullmatch(ch)]
p0_values = next(page["indices"] for page in CORPUS["pages"] if page["page"] == 0)
assert len(p0_chars) == len(p0_values)
rune_to_value: dict[str, int] = {}
for ch, value in zip(p0_chars, p0_values):
    if ch in rune_to_value:
        assert rune_to_value[ch] == value
    rune_to_value[ch] = value
assert len(rune_to_value) == 29

# Same word semantics as sims/lp2_word_pages.cjs.
segments = TRANSCRIPTION.split("%")[:55]
stream = "%".join(segments)
words = []
current: list[int] = []
start_page = 0
last_rune_page = 0
page_index = 0

def physical_page(index: int) -> int:
    return index + 1 if index >= 50 else index

def finish_word() -> None:
    global current
    if not current:
        return
    words.append({
        "values": current.copy(),
        "start": physical_page(start_page),
        "end": physical_page(last_rune_page),
    })
    current = []

for ch in stream:
    if RUNIC.fullmatch(ch):
        if not current:
            start_page = page_index
        current.append(rune_to_value[ch])
        last_rune_page = page_index
    elif ch == "%":
        page_index += 1
    elif ch == "/" or ch.isspace():
        pass
    else:
        finish_word()
finish_word()

framed_words = [
    word for word in words
    if 40 <= word["start"] <= 55 and word["start"] == word["end"]
]
assert len(framed_words) == 723

five_words = [word for word in framed_words if len(word["values"]) == 5]
assert len(five_words) == 80

signed_by_runes: dict[tuple[int, ...], list[str]] = {}
for word in signed_words:
    signed_by_runes.setdefault(tuple(gp_encode(word)), []).append(word)
five_core_hits = []
for word in five_words:
    core = tuple(word["values"][1:-1])
    if core in signed_by_runes:
        five_core_hits.append((word["start"], core, signed_by_runes[core]))
assert five_core_hits == []

one_step = [
    value
    for word in framed_words if len(word["values"]) > 2
    for value in word["values"][1:-1]
]
centers = [
    word["values"][len(word["values"]) // 2]
    for word in framed_words if len(word["values"]) % 2 == 1
]
circumference = [
    value
    for word in framed_words
    for value in (
        [word["values"][0]]
        if len(word["values"]) == 1
        else [word["values"][0], word["values"][-1]]
    )
]
assert [len(one_step), len(centers), len(circumference)] == [1792, 353, 1431]

lp1_lines = [
    line for line in LP1_TEXT.splitlines()
    if line and not re.match(r"^\s*(#|\[|\d)", line)
]
lp1 = gp_encode(" ".join(lp1_lines))
assert len(lp1) == 3107
assert abs(ioc(lp1) - 0.06243861616510586) < 1e-14

def solved_control(values: list[int]) -> dict[str, float | int]:
    score = ioc(values)
    controls = [
        ioc(lp1[start:start + len(values)])
        for start in range(len(lp1) - len(values) + 1)
    ]
    return {
        "length": len(values),
        "ioc": score,
        "control_min": min(controls),
        "windows": len(controls),
        "at_or_below": sum(value <= score for value in controls),
    }

shed_streams = {
    "one_step_interiors": solved_control(one_step),
    "recursive_centers": solved_control(centers),
    "shed_circumferences": solved_control(circumference),
}
assert shed_streams == {
    "one_step_interiors": {
        "length": 1792, "ioc": 0.0344012971604052,
        "control_min": 0.06147366295764537, "windows": 1316, "at_or_below": 0,
    },
    "recursive_centers": {
        "length": 353, "ioc": 0.03442892093741952,
        "control_min": 0.05825070821529745, "windows": 2755, "at_or_below": 0,
    },
    "shed_circumferences": {
        "length": 1431, "ioc": 0.03464641577849125,
        "control_min": 0.06150816339495585, "windows": 1677, "at_or_below": 0,
    },
}

# ---- Literal numeric periodic consumers, page-reset phase0 only ----

pages = {page["page"]: page["indices"] for page in CORPUS["pages"]}
periodic_results = {}
for label, key in (("count_3_2_5", count_packet), ("bits_14_2", bit_packet)):
    rows = []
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
            output = [mod(value + sign * key[index % len(key)]) for index, value in enumerate(cipher)]
            replay = [mod(value - sign * key[index % len(key)]) for index, value in enumerate(output)]
            assert replay == cipher
            score = ioc(output)
            assert score < control_min
            rows.append({
                "page": page, "sign": sign, "length": len(cipher),
                "ioc": score, "control_min": control_min,
                "at_or_below": sum(value <= score for value in controls),
            })
    assert len(rows) == 30
    assert all(row["at_or_below"] == 0 for row in rows)
    periodic_results[label] = rows

print(json.dumps({
    "status": "PASS",
    "threshold_counts": threshold_counts,
    "occupancy": {"right": right_bits, "left": left_bits},
    "exact_repeat_pages": repeat_pages,
    "descriptors": descriptors,
    "total_filled": len(FULL) + len(INNER),
    "count_packet": count_packet,
    "H3_count_packet": H(count_packet),
    "bit_packet": bit_packet,
    "H2_bit_packet": H(bit_packet),
    "lexical_vectors": lexical_vectors,
    "framed_words": len(framed_words),
    "five_rune_words": len(five_words),
    "five_core_authenticated_hits": five_core_hits,
    "shed_streams": shed_streams,
    "periodic_results": periodic_results,
    "decision": (
        "p40-p55 artwork is an exact full5-to-inner3 circumference-SHED icon and "
        "state-shaped structural packet; literal SHED payload streams and direct "
        "periodic-key consumers are solved-control negative"
    ),
}, indent=2))
