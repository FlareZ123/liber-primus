from pathlib import Path
import re

import numpy as np
from PIL import Image

ROOT = Path(__file__).resolve().parents[1]
IMG = ROOT / "resources" / "liber-primus"
SIGNED = ROOT / "resources" / "historical" / "cicada2016-4gq25-outguess.asc"

REF_PAGE = 12
CROP_LEFT = (25, 600, 560, 2950)
CROP_RIGHT = (1810, 600, 2345, 2950)
SIZE = (107, 470)
THRESHOLD = 0.9

def page_image(page: int) -> Image.Image:
    return Image.open(IMG / f"{page + 17:02d}.jpg").convert("L")

def crop_array(image: Image.Image, box: tuple[int, int, int, int]) -> np.ndarray:
    return np.asarray(image.crop(box).resize(SIZE), dtype=np.float64)

def correlation(left: np.ndarray, right: np.ndarray) -> float:
    a = left - left.mean()
    b = right - right.mean()
    denom = np.sqrt(np.square(a).sum() * np.square(b).sum())
    return float((a * b).sum() / denom) if denom else 0.0

reference = crop_array(page_image(REF_PAGE), CROP_LEFT)
scores = []
for page in range(56):
    image = page_image(page)
    left = correlation(reference, crop_array(image, CROP_LEFT))
    right = correlation(reference, crop_array(image, CROP_RIGHT))
    scores.append((page, left, right, max(left, right)))

hits = [(page, score) for page, _left, _right, score in scores if score >= THRESHOLD]
assert [page for page, _score in hits] == list(range(8, 15)), hits
assert max(score for page, _l, _r, score in scores if page not in range(8, 15)) < 0.081

signed = SIGNED.read_text(encoding="utf-8")
clear = signed.split("-----BEGIN PGP SIGNATURE-----", 1)[0]
clear = clear[clear.index("Hello."):]
words = [word.upper() for word in re.findall(r"[A-Za-z]+", clear)]
assert words[10] == "PRIMUS"
assert words[29] == "DIRECTION"
assert words[23] == "ROAD"
assert words[8:15] == ["DEVOTED", "LIBER", "PRIMUS", "IS", "THE", "WAY", "ITS"]
assert words[7:14] == ["THE", "DEVOTED", "LIBER", "PRIMUS", "IS", "THE", "WAY"]

print("PASS tree chapter image gate")
for page, score in hits:
    print(f"p{page}: {score:.6f}")
print("next_best:", max((score, page) for page, _l, _r, score in scores if page not in range(8, 15)))
print("zero_origin_8_14:", " ".join(words[8:15]))
print("one_based_positions_8_14:", " ".join(words[7:14]))
print("route: p49 red10 -> PRIMUS10 -> p10 tree29 -> DIRECTION29 -> p29 -> ROAD23")
