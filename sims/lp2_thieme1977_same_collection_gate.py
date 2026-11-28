"""Source-frozen same-publication screen, Director #3556."""
import hashlib, io, json
from pathlib import Path
from urllib.request import Request,urlopen
import cv2,numpy as np
from PIL import Image
OUT=Path("out_agent18_thieme_collection");OUT.mkdir(exist_ok=True)
ROOT=Path("resources/liber-primus")
SOURCES={"fig4_control":"thieme_90.jpg","fig17_acherontia":"thieme_278_4.jpg","fig20_tibicen":"thieme_124_2.jpg"}
TARGETS={"p24_control":("41.jpg",(30,1100,530,1750)),"p2_cicada":("19.jpg",(876,2642,1566,2827)),"p14_mayfly":("31.jpg",(1000,2070,1850,2600)),"p27_wing":("44.jpg",(600,450,1850,890)),"p53_moth":("70.jpg",(564,2663,1834,3213)),"p55_moth":("72.jpg",(630,2730,1900,3280))}
def acquire(filename):
    attempts=[]
    for host in ("https://www.metafysica.nl","https://metafysica.nl","http://www.metafysica.nl"):
        url=f"{host}/wings/{filename}"
        try:
            with urlopen(Request(url,headers={"User-Agent":"Mozilla/5.0 (compatible; primary-source-research/1.0)"}),timeout=25) as r:
                raw=r.read(10000001)
                row={"url":url,"final_url":r.geturl(),"status":r.status,"media_type":r.headers.get_content_type(),"bytes":len(raw),"sha256":hashlib.sha256(raw).hexdigest()}
            attempts.append(row)
            if len(raw)>10000000 or raw[:3]!=b"\xff\xd8\xff":continue
            with Image.open(io.BytesIO(raw)) as pic:im=np.array(pic.convert("L"))
            row["shape"]=list(im.shape)
            # Artifact-only study thumbnails for direct contour adjudication.
            preview=Image.open(io.BytesIO(raw)).convert("RGB")
            preview.thumbnail((700,700))
            preview.save(OUT/(filename+".study.png"))
            return im,attempts
        except (OSError,ValueError) as exc:attempts.append({"url":url,"error":str(exc)[:200]})
    return None,attempts
def features(im,mode):
    h,w=im.shape;scale=1000/max(h,w)
    im=cv2.resize(im,None,fx=scale,fy=scale,interpolation=cv2.INTER_CUBIC if scale>1 else cv2.INTER_AREA)
    if mode=="edges":im=cv2.Canny(im,40,120)
    if mode=="equalized":im=cv2.createCLAHE(clipLimit=3.0,tileGridSize=(8,8)).apply(im)
    k,d=cv2.SIFT_create(nfeatures=3000,contrastThreshold=.015).detectAndCompute(im,None)
    return im,k,d
def compare(a,b):
    ia,ka,da=a;ib,kb,db=b
    if da is None or db is None or len(da)<2 or len(db)<2:return {"matches":0,"inliers":0}
    good=[m for pair in cv2.BFMatcher().knnMatch(da,db,k=2) if len(pair)==2 for m,n in [pair] if m.distance<.75*n.distance]
    if len(good)<4:return {"matches":len(good),"inliers":0}
    x=np.float32([ka[m.queryIdx].pt for m in good]);y=np.float32([kb[m.trainIdx].pt for m in good])
    mat,mask=cv2.estimateAffine2D(x,y,method=cv2.RANSAC,ransacReprojThreshold=4,maxIters=3000,confidence=.999)
    if mat is None or mask is None:return {"matches":len(good),"inliers":0}
    keep=mask.ravel().astype(bool);pts=y[keep]
    hull=float(cv2.contourArea(cv2.convexHull(pts)))/(ib.shape[0]*ib.shape[1]) if len(pts)>=3 else 0
    return {"matches":len(good),"inliers":int(keep.sum()),"target_hull_fraction":hull,"det":float(np.linalg.det(mat[:,:2]))}
cv2.setRNGSeed(3556)
modes=("raw","equalized","edges")
target_features={}
for name,(filename,box) in TARGETS.items():
    with Image.open(ROOT/filename) as im:crop=np.array(im.convert("L").crop(box))
    for m in modes:target_features[name,m]=features(crop,m)
records={}
for name,filename in SOURCES.items():
    im,attempts=acquire(filename)
    row={"attempts":attempts,"comparisons":{}}
    if im is not None:
        sf={(r,m):features(cv2.flip(im,1) if r else im,m) for r in (False,True) for m in modes}
        for t in TARGETS:
            hits=[{"reflect":r,"source_mode":m,"target_mode":n,**compare(a,target_features[t,n])} for (r,m),a in sf.items() for n in modes]
            row["comparisons"][t]=sorted(hits,key=lambda z:(z["inliers"],z.get("target_hull_fraction",0)),reverse=True)
    records[name]=row
control=compare(target_features["p53_moth","raw"],target_features["p55_moth","raw"])
result={"issue":3556,"source_page":"https://www.metafysica.nl/wings/wings_14.html","targets":TARGETS,"internal_positive":control,"sources":records}
(OUT/"comparison.json").write_text(json.dumps(result,indent=2)+"\n",encoding="utf-8")
print(json.dumps({"internal_positive":control,"sources":{n:{"attempts":r["attempts"],"best":{t:v[:1] for t,v in r["comparisons"].items()}} for n,r in records.items()}},indent=2))
