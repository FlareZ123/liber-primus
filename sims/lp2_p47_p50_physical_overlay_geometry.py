"""Reconstruct the p47/p50 physical overlay schedule from original JPEGs.
Run: python sims/lp2_p47_p50_physical_overlay_geometry.py [image-directory-or-zip]
Requires Pillow and numpy. Outputs map bytes as SHA256 plus JSON arrays.
"""
from pathlib import Path
from collections import defaultdict
import hashlib
import io
import json
import re
import sys
import zipfile
import numpy as np
from PIL import Image

root = Path(__file__).resolve().parents[1]
resource = root / "resources/liber-primus"
gp = json.loads((resource / "lp2-corpus.json").read_text(encoding="utf-8"))
R = "".join(gp["runes"])
C = next(p["indices"] for p in gp["pages"] if p["page"] == 47)
target = "".join(R[i] for i in C)
transcription = (resource / "lp2-transcription.txt").read_text(encoding="utf-8")
page = next(p for p in transcription.split("%") if "".join(ch for ch in p if ch in R) == target)
L = [s.removesuffix("/") for s in page.strip().splitlines()]
assert len(L) == 12
source = Path(sys.argv[1]) if len(sys.argv) > 1 else resource

def load(n):
    name = f"{n:02}.jpg"
    if source.is_file():
        with zipfile.ZipFile(source) as z:
            matches = [p for p in z.namelist() if Path(p).name == name]
            assert len(matches) == 1
            return np.array(Image.open(io.BytesIO(z.read(matches[0]))).convert("L"))
    return np.array(Image.open(source / name).convert("L"))

def runs(a):
    d = np.diff(np.pad(np.asarray(a, dtype=np.int8), 1))
    return [(int(x), int(y)) for x, y in zip(np.flatnonzero(d == 1), np.flatnonzero(d == -1))]

def text_rows(a, thr):
    b = a < thr
    b[:500] = False
    b[3000:] = False
    b[:, :585] = False
    b[:, 1815:] = False
    return b, [(x, y) for x, y in runs(b.sum(1) > 2) if y - x > 30]

def get_words(a, threshold):
    b, yr = text_rows(a, threshold)
    assert len(yr) == len(L)
    words, width = [], defaultdict(list)
    for li, (y0, y1) in enumerate(yr):
        p = b[y0:y1].sum(0)
        groups, cur = [], []
        for x0, x1 in runs(p > 0):
            if p[x0:x1].max() < 25:
                if cur:
                    groups.append(cur)
                    cur = []
            else:
                cur.append((x0, x1))
        if cur:
            groups.append(cur)
        expected = [x for x in re.split("[-.]", L[li]) if x]
        assert len(groups) == len(expected), (li, groups, expected)
        for grp, s in zip(groups, expected):
            assert all(v in R for v in s)
            if len(grp) == len(s):
                for (x0, x1), v in zip(grp, s):
                    width[v].append(x1 - x0)
            words.append(dict(line=li, y=(y0+y1-1)/2, intervals=grp,
                              chars=s, box=(grp[0][0], grp[-1][1])))
    return words, width

def get_tokens(a, threshold):
    b, yr = text_rows(a, threshold)
    assert len(yr) == 13
    out = []
    for li, (y0, y1) in enumerate(yr):
        xs = runs(b[y0:y1].sum(0) > 0)
        assert len(xs) == 16, (li, xs)
        for i in range(8):
            x0, x1 = xs[2*i][0], xs[2*i+1][1]
            out.append(((x0+x1-1)/2, (y0+y1-1)/2))
    return out

def rune_centers(words, w):
    out, merged = [], []
    for g in words:
        s, seg = g["chars"], g["intervals"][:]
        if len(seg) != len(s):
            i = max(range(len(seg)), key=lambda i: seg[i][1]-seg[i][0]-np.median(w[s[i]]))
            x0, x1 = seg[i]
            mid = (x0+x1)/2
            assert len(seg)+1 == len(s) and abs(np.median(w[s[i]])-np.median(w[s[i+1]])) <= 2
            merged.append((g["line"], s[i:i+2]))
            seg[i:i+1] = [(x0, mid), (mid, x1)]
        assert len(seg) == len(s)
        for (a,b), r in zip(seg,s):
            out.append((R.index(r), (a+b-1)/2, g["y"]))
    assert [r for r, _, _ in out] == C
    return out, merged

def maps(a,b,thr):
    words,w = get_words(a,thr)
    tokens = get_tokens(b,thr)
    runes, merged = rune_centers(words,w)
    def near(x,y,mode,mirror):
        x = 2399-x if mirror else x
        if mode == "2d":
            return min(range(104), key=lambda i:(tokens[i][0]-x)**2+(tokens[i][1]-y)**2)
        row = min(range(13),key=lambda i:abs(tokens[8*i][1]-y))
        return min(range(8*row,8*row+8),key=lambda i:abs(tokens[i][0]-x))
    out = {}
    for mirror in (False, True):
        for mode in ("2d","row"):
            name = mode + ("-mirror" if mirror else "-direct")
            out["rune-"+name] = [near(x,y,mode,mirror) for _,x,y in runes]
            out["fragment-"+name] = [
                near((g["box"][0]+g["box"][1]-1)/2,g["y"],mode,mirror)
                for g in words for _ in g["chars"]]
    return out, merged

a,b = load(64),load(67)
assert a.shape == b.shape == (3600,2400)
for x, count in [(slice(0,560),113679),(slice(1840,2400),114436)]:
    aa,bb = a[700:2900,x]<100,b[700:2900,x]<100
    assert np.array_equal(aa,bb) and aa.sum() == count
m, merged = maps(a,b,100)
assert len(merged) == 2 and all(len(v)==274 for v in m.values())
sensitivity = {}
for thr in (70,85,115,130):
    v,_ = maps(a,b,thr)
    sensitivity[thr] = {k:sum(x!=y for x,y in zip(m[k],v[k])) for k in m}
print(json.dumps({"merged":merged,"sensitivity":sensitivity,
                  "sha256":{k:hashlib.sha256(bytes(v)).hexdigest() for k,v in m.items()},
                  "maps":m},indent=2))
