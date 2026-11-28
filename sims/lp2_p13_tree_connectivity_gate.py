#!/usr/bin/env python3
"""Issue #3503: test whether the selected tree raster fixes one branch graph.

Uses only original source pixels. It does not inspect p47 rune values or enumerate
possible leaf permutations. 8-connected components are charged at several very
permissive grayscale thresholds on the p13 tree and its repeated clean copy.
"""
from pathlib import Path
from PIL import Image
import numpy as np

ROOT=Path(__file__).resolve().parents[1]
SOURCES={
    "p12_copy":(ROOT/"resources/liber-primus/29.jpg",(0,600,600,2950)),
    "p13_selected":(ROOT/"resources/liber-primus/30.jpg",(1800,600,2350,2950)),
}
THRESHOLDS=(200,210,230,250)

def components(path,crop,threshold,min_area=100):
    gray=np.array(Image.open(path).convert("L").crop(crop))
    dark=gray < threshold
    seen=np.zeros(dark.shape,dtype=bool)
    h,w=dark.shape
    out=[]
    for y,x in zip(*np.nonzero(dark)):
        if seen[y,x]:
            continue
        stack=[(int(y),int(x))]
        seen[y,x]=True
        area=0
        minx=miny=10**9
        maxx=maxy=-1
        while stack:
            cy,cx=stack.pop()
            area+=1
            minx=min(minx,cx); maxx=max(maxx,cx)
            miny=min(miny,cy); maxy=max(maxy,cy)
            for ny in range(max(0,cy-1),min(h,cy+2)):
                for nx in range(max(0,cx-1),min(w,cx+2)):
                    if dark[ny,nx] and not seen[ny,nx]:
                        seen[ny,nx]=True
                        stack.append((ny,nx))
        if area>=min_area:
            out.append({
                "area":area,
                "bbox":[minx+crop[0],miny+crop[1],
                        maxx-minx+1,maxy-miny+1],
            })
    return sorted(out,key=lambda row:-row["area"])

observed={}
for name,(path,crop) in SOURCES.items():
    observed[name]={}
    for threshold in THRESHOLDS:
        observed[name][threshold]=components(path,crop,threshold)

# Exact original-pixel checks.
p13=observed["p13_selected"]
assert p13[200][0]=={"area":46627,"bbox":[1827,810,484,2077]}
assert p13[200][1]=={"area":12268,"bbox":[1946,680,204,487]}
# The top crown joins the main body only after changing the threshold.
assert p13[210][0]=={"area":62782,"bbox":[1827,678,484,2211]}
# A substantial right-hand twig remains detached even at near-white threshold250.
assert p13[230][1]=={"area":3373,"bbox":[2090,1432,88,233]}
assert p13[250][1]=={"area":5181,"bbox":[2088,1431,112,240]}

p12=observed["p12_copy"]
# The repeated clean copy preserves the same disconnected branch geometry.
assert p12[230][1]=={"area":3391,"bbox":[306,1432,88,233]}
assert p12[250][1]=={"area":5195,"bbox":[304,1431,112,240]}
# Its main body is the same placement translated to the opposite margin.
assert p12[230][0]["bbox"][1:]==p13[230][0]["bbox"][1:]
assert p13[230][0]["bbox"][0]-p12[230][0]["bbox"][0]==1784

print({
    "status":"PASS",
    "thresholds":THRESHOLDS,
    "selected_p13":{
        t:rows[:3] for t,rows in p13.items()
    },
    "repeated_p12":{
        t:rows[:3] for t,rows in p12.items()
    },
    "decision":(
        "No unique raster branch graph is source-selected. Top-crown connectivity "
        "changes between thresholds 200 and210, while a substantial right twig "
        "remains disconnected even at threshold250 and repeats in the clean copy. "
        "A DFS leaf permutation therefore requires an unsourced binarization/gap-"
        "bridging convention; stop before p47."
    ),
})
