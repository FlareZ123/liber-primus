#!/usr/bin/env python3
"""Director #3514: p40-p55 terminal-frame chapter/cipher-reset gate."""
from __future__ import annotations

import hashlib
import json
from pathlib import Path

import numpy as np
from PIL import Image

ROOT = Path(__file__).resolve().parents[1]
RES = ROOT / "resources" / "liber-primus"
CORPUS = json.loads((RES / "lp2-corpus.json").read_text())
INK = json.loads((RES / "lp2-ink-annotations.json").read_text())
PUNCT = json.loads((RES / "lp2-punctuation-identity.json").read_text())

LEFT_BOX = (335, 1440, 455, 1565)
RIGHT_BOX = (1945, 1445, 2048, 1560)
RIGHT_DOTS = [
    (2003.3099547511313, 1476.1402714932126),
    (1974.6481113320080, 1498.9960238568588),
    (2032.7711864406779, 1497.6694915254238),
    (1979.3806970509384, 1533.3619302949062),
    (2019.6009852216748, 1539.8300492610838),
]

def qhash(im: Image.Image) -> str:
    q = im.quantization or {}
    raw = json.dumps({str(k): v for k, v in sorted(q.items())}, sort_keys=True).encode()
    return hashlib.sha256(raw).hexdigest()[:12]

def bands(projection: np.ndarray) -> list[tuple[int, int]]:
    detected: list[list[int]] = []
    for yy in np.flatnonzero(projection > 35):
        y = int(yy)
        if not detected or y - detected[-1][-1] > 26:
            detected.append([y])
        else:
            detected[-1].append(y)
    return [(line[0], line[-1]) for line in detected if line[-1] - line[0] >= 45]

def image_row(page: int, left_ref: bytes, right_ref: bytes) -> dict:
    with Image.open(RES / f"{page + 17:02d}.jpg") as src:
        gray = src.convert("L")
        arr = np.asarray(gray)
        detected = [
            (450 + lo, 450 + hi)
            for lo, hi in bands(np.count_nonzero(arr[450:3250, 720:1640] < 135, axis=1))
        ]
        return {
            "page": page,
            "size": list(src.size),
            "mode": src.mode,
            "qhash": qhash(src),
            "frame": (
                gray.crop(LEFT_BOX).tobytes() == left_ref
                and gray.crop(RIGHT_BOX).tobytes() == right_ref
            ),
            "bands": len(detected),
            "first_y": detected[0][0] if detected else None,
            "last_y": detected[-1][1] if detected else None,
        }

with Image.open(RES / "64.jpg") as ref_src:
    ref = ref_src.convert("L")
    left_ref = ref.crop(LEFT_BOX).tobytes()
    right_ref = ref.crop(RIGHT_BOX).tobytes()

images = [image_row(page, left_ref, right_ref) for page in range(39, 57)]
by_page = {row["page"]: row for row in images}

# Live #3514 selector gate: the five ornament points are margin-local and do
# not register five central text lines/columns.
dot_x = [x for x, _ in RIGHT_DOTS]
dot_y = [y for _, y in RIGHT_DOTS]
assert min(dot_x) > 1640  # frozen central text detector ends at x=1640
assert max(dot_y) - min(dot_y) < 64
for page in range(40, 56):
    with Image.open(RES / f"{page + 17:02d}.jpg") as src:
        arr = np.asarray(src.convert("L"))
    detected = [
        (450 + lo, 450 + hi)
        for lo, hi in bands(np.count_nonzero(arr[450:3250, 720:1640] < 135, axis=1))
    ]
    intersections = [
        interval for interval in detected
        if not (interval[1] < min(dot_y) or interval[0] > max(dot_y))
    ]
    assert len(intersections) <= 1, (page, intersections)

assert all(row["size"] == [2400, 3600] for row in images)
assert [row["page"] for row in images if row["frame"]] == list(range(40, 56))
assert not by_page[39]["frame"] and not by_page[56]["frame"]

# Exact encoding identities: the frame crosses both regimes; neither boundary is an encoding reset.
A = by_page[39]["qhash"]
B = by_page[41]["qhash"]
assert A != B
assert by_page[40]["mode"] == "RGB" and by_page[40]["qhash"] == A
assert all(by_page[p]["mode"] == "L" and by_page[p]["qhash"] == B for p in range(41, 49))
assert by_page[49]["mode"] == "RGB" and by_page[49]["qhash"] == A
assert all(by_page[p]["mode"] == "L" and by_page[p]["qhash"] == B for p in range(50, 53))
assert all(by_page[p]["mode"] == "RGB" and by_page[p]["qhash"] == A for p in range(53, 57))
assert by_page[55]["qhash"] == by_page[56]["qhash"] == A

# Frozen physical-line detector: real p40 onset, but not a stable reset register.
assert by_page[39]["bands"] == 11 and by_page[39]["first_y"] == 450
assert by_page[40]["bands"] == 11 and by_page[40]["first_y"] == 673
assert all(by_page[p]["bands"] == 12 and by_page[p]["first_y"] == 673 for p in range(41, 49))
assert by_page[55]["first_y"] == by_page[56]["first_y"] == 673
assert by_page[55]["bands"] == 5
assert by_page[56]["bands"] == 12

ink_map = {entry["page"]: entry for entry in INK["pages"]}
events_by_page: dict[int, list] = {}
for event in PUNCT["events"]:
    events_by_page.setdefault(event["page"], []).append(event)

corpus_map = {entry["page"]: entry for entry in CORPUS["pages"]}

def structural_row(page: int) -> dict:
    entry = ink_map.get(page, {})
    red = entry.get("red_spans", [])
    return {
        "page": page,
        "runes": corpus_map[page]["runic_count"],
        "rune_mod29": corpus_map[page]["runic_count"] % 29,
        "bands": by_page[page]["bands"],
        "first_y": by_page[page]["first_y"],
        "red_spans": [[span["start"], span["length"]] for span in red],
        "red_runes": sum(span["length"] for span in red),
        "large_punctuation": len(entry.get("large_punctuation", [])),
        "punct_events": len(events_by_page.get(page, [])),
        "mode": by_page[page]["mode"],
        "qregime": 0 if by_page[page]["qhash"] == A else 1,
    }

structure = [structural_row(page) for page in range(39, 57)]
smap = {row["page"]: row for row in structure}

# No section-wide five-position text object appears in the source-visible
# layout families named by the issue. Only p55 has exactly five detected
# central bands; punctuation/red/large-mark counts do not equal five on all pages.
framed_structure = [smap[p] for p in range(40, 56)]
assert [row["page"] for row in framed_structure if row["bands"] == 5] == [55]
assert not all(row["punct_events"] == 5 for row in framed_structure)
assert not all(len(row["red_spans"]) == 5 for row in framed_structure)
assert not all(row["large_punctuation"] == 5 for row in framed_structure)

# Source table locks.
assert smap[39]["runes"] == 240 and smap[39]["red_spans"] == [[119, 3]]
assert smap[40]["runes"] == 231 and smap[40]["red_spans"] == [[0, 8]]
assert smap[49]["runes"] == 66 and smap[49]["large_punctuation"] == 1
assert smap[50]["runes"] == 0
assert smap[53]["runes"] == 179 and smap[53]["red_spans"] == [[128, 51]]
assert smap[54]["runes"] == 232 and smap[54]["red_spans"] == [[0, 9]]
assert smap[55]["runes"] == 76 and smap[55]["large_punctuation"] == 1
assert smap[56]["runes"] == 85 and smap[56]["red_spans"] == [[0, 5]]
assert smap[56]["large_punctuation"] == 3

# A fixed-step page-state clock would have constant first difference mod29.
def constant_step(values: list[int]) -> tuple[bool, int | None]:
    diffs = [(values[i + 1] - values[i]) % 29 for i in range(len(values) - 1)]
    return (len(set(diffs)) == 1, diffs[0] if diffs else None)

framed = [smap[p] for p in range(40, 56)]
series = {
    "rune_mod29": [row["rune_mod29"] for row in framed],
    "bands": [row["bands"] % 29 for row in framed],
    "punct_events": [row["punct_events"] % 29 for row in framed],
    "red_runes": [row["red_runes"] % 29 for row in framed],
    "large_punctuation": [row["large_punctuation"] % 29 for row in framed],
    "qregime": [row["qregime"] for row in framed],
}
clock_tests = {name: constant_step(values) for name, values in series.items()}
assert all(not result[0] for result in clock_tests.values())

# Direct local ordinal n=page-40 is not written in the requested endpoint counts.
p55_direct = {
    "ordinal": 15,
    "rune_mod29": smap[55]["rune_mod29"],
    "bands": smap[55]["bands"],
    "red_runes": smap[55]["red_runes"],
    "large_punctuation": smap[55]["large_punctuation"],
}
p56_direct = {
    "ordinal": 16,
    "rune_mod29": smap[56]["rune_mod29"],
    "bands": smap[56]["bands"],
    "red_runes": smap[56]["red_runes"],
    "large_punctuation": smap[56]["large_punctuation"],
}
assert p55_direct == {"ordinal": 15, "rune_mod29": 18, "bands": 5, "red_runes": 0, "large_punctuation": 1}
assert p56_direct == {"ordinal": 16, "rune_mod29": 27, "bands": 12, "red_runes": 5, "large_punctuation": 3}
assert 15 not in [p55_direct[k] for k in ("rune_mod29", "bands", "red_runes", "large_punctuation")]
assert 16 not in [p56_direct[k] for k in ("rune_mod29", "bands", "red_runes", "large_punctuation")]

print(json.dumps({
    "status": "PASS",
    "image_rows": images,
    "structure": structure,
    "quantization_regimes": {"A": A, "B": B},
    "clock_series": series,
    "constant_step_tests": clock_tests,
    "endpoint_direct_clock": {"p55": p55_direct, "p56": p56_direct},
    "selector_gate": {
        "right_dot_x_range": [min(dot_x), max(dot_x)],
        "right_dot_y_range": [min(dot_y), max(dot_y)],
        "dot_y_span": max(dot_y) - min(dot_y),
        "central_text_x_range": [720, 1640],
        "pages_with_exactly_five_bands": [row["page"] for row in framed_structure if row["bands"] == 5],
    },
    "decision": (
        "p40-p55 is a real visual SHED chapter/icon, but original layout selects "
        "no unique five-position textual operand; stop the 5-to-3 cipher receiver "
        "before rune values. The older page-clock reset hypothesis is also negative."
    ),
}, indent=2))
