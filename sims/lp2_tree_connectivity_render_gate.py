"""Original p8–14 tree connectivity: render-phase counterexample.
Usage: python sims/lp2_tree_connectivity_render_gate.py [image-directory-or-zip]
Dependencies: Pillow, NumPy, OpenCV, SciPy.
"""
from pathlib import Path
from zipfile import ZipFile
from io import BytesIO
import sys
import cv2
import numpy as np
from PIL import Image
from scipy.ndimage import gaussian_filter

source = Path(sys.argv[1] if len(sys.argv) > 1 else 'resources/liber-primus')

def read_image(n):
    name = f'{n:02d}.jpg'
    if source.suffix.lower() == '.zip':
        with ZipFile(source) as archive:
            entry = next(p for p in archive.namelist() if p.rsplit('/', 1)[-1] == name)
            return Image.open(BytesIO(archive.read(entry)))
    return Image.open(source / name)

def tree(n):
    im = read_image(n).convert('L')
    x = 1800 if n % 2 == 0 else 0
    a = np.asarray(im.crop((x, 600, x + 550, 2950)))
    return np.pad(a, ((0, 0), (16, 0)), constant_values=255)[:, :550] if x else a

def darkest(a, y0, y1, x0, x1):
    y, x = np.unravel_index(np.argmin(a[y0:y1, x0:x1]), (y1-y0, x1-x0))
    return (int(y+y0), int(x+x0))

def bottleneck(a, seeds, connectivity=8):
    lo, hi = 200, 256
    while hi-lo > 1:
        mid = (lo+hi)//2
        _, labels = cv2.connectedComponents((a < mid).astype('uint8'), connectivity=connectivity)
        if labels[seeds[0]] and labels[seeds[0]] == labels[seeds[1]]:
            hi = mid
        else:
            lo = mid
    return hi

expected = {25: [250, 249, 248, 247, 237], 26: [253, 252, 252, 250, 238],
            27: [252, 251, 250, 247, 237]}
for n in range(25, 32):
    a = tree(n)
    seeds = [darkest(a, 790, 820, 277, 300), darkest(a, 855, 915, 330, 380)]
    v = []
    for sigma in [0, .4, .6, 1, 2]:
        f = gaussian_filter(a.astype(float), sigma) if sigma else a
        thresholds = [bottleneck(f, seeds, connectivity=c) for c in [4, 8]]
        assert thresholds[0] == thresholds[1]
        v.append(thresholds[0])
    group = 25 if n == 25 else 26 if n % 2 == 0 else 27
    assert v == expected[group], (n, v)
    print(f'p{n-17}: {v} anchors={seeds}')

im = read_image(27)
q = im.quantization[0]
roi = np.array(im.convert('L').crop((240, 1320, 440, 1736)))
seeds = [(71, 49), (194, 123)]
assert bottleneck(roi, seeds) == 252
values = []
for dy in range(8):
    row = []
    for dx in range(8):
        pad = np.pad(roi, ((16+dy, 16-dy), (16+dx, 16-dx)), mode='edge')
        f = BytesIO()
        Image.fromarray(pad).save(f, format='JPEG', qtables=[q], subsampling=0)
        f.seek(0)
        v = np.asarray(Image.open(f))[16+dy:16+dy+roi.shape[0],16+dx:16+dx+roi.shape[1]]
        row.append(bottleneck(v, seeds))
    values.append(row)
values = np.asarray(values)
print('DCT phase threshold matrix, rows dy, cols dx:\n', values)
print('Histogram:', dict(zip(*np.unique(values, return_counts=True))))
assert np.sum(values <= 250) == 13
assert (values.min(), values.max()) == (248, 254)
print('PASS: connectivity at T=250 is not invariant under placement/recompression of unchanged art.')
