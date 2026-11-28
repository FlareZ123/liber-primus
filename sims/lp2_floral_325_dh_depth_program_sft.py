#!/usr/bin/env python3
"""SFT: static p40-p55 floral dot cardinalities select the e/K/g depths
of the independently established p47 -> p55 -> p49 Q/ROAD+MAP program.

Requires Pillow. Read-only; uses only original repo JPEGs and canonical JSON.
Run from repository root:
    python sims/lp2_floral_325_dh_depth_program_sft.py
"""
from __future__ import annotations

import json
import math
from pathlib import Path

from PIL import Image

ROOT = Path(__file__).resolve().parents[1]
IMAGES = ROOT / "resources" / "liber-primus"
MOD = 29
ORDER = 840

# Existing source-fixed dot centers, top -> upper right -> lower right ->
# lower left -> upper left, in original 2400x3600 pixels.
LEFT = ((398, 1475), (425, 1500), (421, 1534), (380, 1542), (367, 1500))
RIGHT = ((2003, 1475), (2034, 1495), (2021, 1536), (1980, 1534), (1975, 1497))
DOT_CROPS = {
    "left": (330, 1440, 450, 1580),
    "right": (1950, 1440, 2070, 1580),
}


def mod(value: int, modulus: int = MOD) -> int:
    return value % modulus


def filled(image: Image.Image, x: int, y: int) -> int:
    """Classify a source dot by its 11x11 center; pale rings have bright centers."""
    patch = [
        image.getpixel((x + dx, y + dy))
        for dx in range(-5, 6)
        for dy in range(-5, 6)
    ]
    dark = sum(value < 128 for value in patch)
    assert dark == 0 or dark >= 100, (x, y, dark)
    if dark == 0:
        ring = [
            image.getpixel(
                (
                    x + round(10 * math.cos(n * math.pi / 36)),
                    y + round(10 * math.sin(n * math.pi / 36)),
                )
            )
            for n in range(72)
        ]
        assert sum(ring) / len(ring) < 251, (x, y, "missing pale ring")
    return int(dark >= 100)


def multiply(x: tuple[int, int], y: tuple[int, int]) -> tuple[int, int]:
    # GF(29^2), u^2 = 3u + 8.
    return (
        mod(x[0] * y[0] + 8 * x[1] * y[1]),
        mod(x[0] * y[1] + x[1] * y[0] + 3 * x[1] * y[1]),
    )


def evaluate(values: list[int]) -> tuple[int, int]:
    total = (0, 0)
    power = (1, 0)
    for coefficient in values:
        total = (
            mod(total[0] + coefficient * power[0]),
            mod(total[1] + coefficient * power[1]),
        )
        power = multiply(power, (0, 1))
    return total


def pow_mod(base: int, exponent: int, modulus: int) -> int:
    out = 1 % modulus
    while exponent:
        if exponent & 1:
            out = out * base % modulus
        base = base * base % modulus
        exponent //= 2
    return out


def main() -> None:
    # Whole-book exact decoded-RGB control: this precise dot ornament occurs
    # exactly on archive scans 57..72 = physical LP2 p40..p55.
    with Image.open(IMAGES / "64.jpg") as jpeg:
        reference = jpeg.convert("RGB")
        assert reference.size == (2400, 3600)
        reference_crops = {
            name: reference.crop(box).tobytes()
            for name, box in DOT_CROPS.items()
        }

    exact_matches = []
    for scan in range(75):
        with Image.open(IMAGES / f"{scan:02}.jpg") as jpeg:
            rgb = jpeg.convert("RGB")
            if all(
                rgb.crop(DOT_CROPS[name]).tobytes() == reference_crops[name]
                for name in DOT_CROPS
            ):
                exact_matches.append(scan)
    assert exact_matches == list(range(57, 73)), exact_matches

    masks = []
    for physical_page in range(40, 56):
        with Image.open(IMAGES / f"{physical_page + 17:02}.jpg") as jpeg:
            gray = jpeg.convert("L")
            left = [filled(gray, x, y) for x, y in LEFT]
            right = [filled(gray, x, y) for x, y in RIGHT]
        assert left == [0, 1, 1, 0, 1], (physical_page, left)
        assert right == [1, 1, 1, 1, 1], (physical_page, right)
        masks.append((left, right))

    left, right = masks[0]
    visual = {
        "left_filled": sum(left),
        "left_outlined": len(left) - sum(left),
        "right_filled": sum(right),
    }
    assert visual == {"left_filled": 3, "left_outlined": 2, "right_filled": 5}

    corpus = json.loads((IMAGES / "lp2-corpus.json").read_text(encoding="utf-8"))
    grid = json.loads((IMAGES / "lp2-grid-256.json").read_text(encoding="utf-8"))
    p47 = next(page["indices"] for page in corpus["pages"] if page["page"] == 47)

    X = p47[38:42]
    Y = p47[42:44]
    assert X == [1, 3, 15, 4]
    assert Y == [7, 25]

    # Ordinary source descriptors recover the historical DH state.
    q = len(X)
    p = mod(sum(X))
    a = math.prod(X) % MOD
    K = len(Y)
    e = mod(sum(Y))
    b = X[2]
    g = q + 1
    A = pow_mod(g, a, p)
    B = pow_mod(g, b, p)
    assert pow_mod(B, a, p) == pow_mod(A, b, p) == K
    assert (p, g, a, b, A, B, K, e) == (23, 5, 6, 15, 8, 19, 2, 3)

    # Crucial transfer: the visual categories reproduce exactly the three
    # independently required transition depths.
    assert visual["left_filled"] == e
    assert visual["left_outlined"] == K
    assert visual["right_filled"] == g

    Q = (17, 24)
    dlog: dict[tuple[int, int], int] = {}
    state = (1, 0)
    for exponent in range(ORDER):
        dlog[state] = exponent
        state = multiply(state, Q)
    assert state == (1, 0)

    tokens = [token for page in grid["pages"] for token in page["tokens"]]
    alphabet = grid["alphabet"]

    def token_value60(token: str) -> int:
        return alphabet.index(token[0]) * 60 + alphabet.index(token[1])

    def next_road(exponent: int) -> int:
        address = exponent % MOD
        return (exponent + token_value60(tokens[address])) % ORDER

    def road_path(start: int, depth: int) -> list[int]:
        out = [start]
        for _ in range(depth):
            start = next_road(start)
            out.append(start)
        return out

    p47_state = dlog[evaluate(X)]
    assert p47_state == 690
    by_e = road_path(p47_state, visual["left_filled"])
    assert by_e == [690, 777, 24, 133]

    def map60_path(start: int, depth: int) -> list[int]:
        out = [start]
        for _ in range(depth):
            assert 0 <= start < 256
            start = grid["bytes"][start]
            out.append(start)
        return out

    by_g = map60_path(by_e[-1], visual["right_filled"])
    assert by_g == [133, 141, 46, 199, 47, 76]
    p49_start = grid["bytes"][by_g[-1]]
    assert p49_start == 114
    by_K = map60_path(p49_start, visual["left_outlined"])
    assert by_K == [114, 197, 115]
    assert tokens[by_K[-1]] == "47"

    print(json.dumps({
        "schema": "lp2-floral-325-dh-depth-program-v1",
        "classification": (
            "post-discovery source-visible regional depth legend / "
            "cross-mechanism route cross-lock; no plaintext"
        ),
        "whole_book_pixel_control": {
            "dot_crop_bounds_xyxy": DOT_CROPS,
            "exact_matching_archive_scans": exact_matches,
            "physical_lp2_pages": [scan - 17 for scan in exact_matches],
        },
        "floral_mask": {
            "left_top_clockwise": left,
            "right_top_clockwise": right,
            "cardinalities": visual,
        },
        "p47_packet": {
            "X": X,
            "Y": Y,
            "recovered_DH23": {
                "p": p, "g": g, "a": a, "b": b,
                "A": A, "B": B, "K": K, "e": e,
            },
            "visual_role_match": {
                "left_filled": "e",
                "left_outlined": "K",
                "right_filled": "g",
            },
        },
        "typed_program": {
            "p47_Q_state": p47_state,
            "ROAD_by_e": by_e,
            "MAP_by_g": by_g,
            "p49_start": p49_start,
            "MAP_by_K": by_K,
            "final_token": tokens[by_K[-1]],
        },
        "decision": (
            "The already-known static floral dot mask carries the exact visible "
            "cardinalities e=3, K=2, g=5 across precisely p40-p55. Those values "
            "reproduce the three independently typed transition depths of the "
            "frozen p47->p55->p49->WITHIN115->literal47 program. This is a "
            "regional visual selector/cross-lock, not evidence for the older "
            "binary row13/31 cipher hypotheses and not a plaintext recovery."
        ),
    }, indent=2))
    print("SFT PASS: floral 3/2/5 cardinalities -> e/K/g -> closed p47 depth program")


if __name__ == "__main__":
    main()
