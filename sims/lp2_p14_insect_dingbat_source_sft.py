"""Bounded pre-2014 insect-dingbat source comparison. No font files are stored.
Only a same-master geometric match can transfer a character code.
Dependencies: Pillow, NumPy; run from repository root.
"""
from pathlib import Path
import base64, hashlib, io, json, re, urllib.request, zipfile
from urllib.parse import urljoin
import numpy as np
from PIL import Image, ImageDraw, ImageFont, ImageFilter, ImageOps

SOURCES = {
    "WM Insects": "https://dl.dafont.com/dl/?f=wminsects",
    "ChileanBugs": "https://dl.dafont.com/dl/?f=chileanbugs",
    "LP Insects": "https://dl.dafont.com/dl/?f=lp_insects",
    "Insects": "https://www.ffonts.net/Insects.font.download",
    "Insects07": "https://www.ffonts.net/Insects07.font.download",
    "InsectsMK": "https://www.ffonts.net/InsectsMK.font.download",
    "InsectsTwo": "https://www.ffonts.net/InsectsTwo.font.download",
    "AEZinsects": "https://www.ffonts.net/AEZinsects.font.download",
}
SIZE=144
def retrieve(url):
    req=urllib.request.Request(url,headers={"User-Agent":"Mozilla/5.0"})
    with urllib.request.urlopen(req,timeout=18) as r:
        return r.read(10_000_001),r.geturl()
def font_members(data):
    if len(data)>10_000_000:
        raise ValueError("source exceeds 10 MB")
    if data.startswith((b"OTTO",b"\x00\x01\x00\x00")):
        return [("raw-font",data)]
    if not zipfile.is_zipfile(io.BytesIO(data)):
        raise ValueError("not a font or ZIP")
    with zipfile.ZipFile(io.BytesIO(data)) as z:
        return [(i.filename,z.read(i)) for i in z.infolist()
                if i.filename.lower().endswith((".ttf",".otf"))
                and i.file_size<5_000_000]
def silhouette(im,cutoff=155):
    a=np.asarray(im.convert("L"))<cutoff
    ys,xs=np.where(a)
    if len(xs)<40:
        return None
    im=Image.fromarray((a[ys.min():ys.max()+1,xs.min():xs.max()+1]*255).astype("uint8"))
    return im
def feature(im):
    a=im.resize((SIZE,SIZE),Image.Resampling.LANCZOS)
    v=np.asarray(a,dtype=float)/255
    b=np.asarray(a.filter(ImageFilter.GaussianBlur(2)),dtype=float)/255
    return v,b
def score(im,target):
    v,b=feature(im)
    x,y=target
    soft=2*np.minimum(b,y).sum()/(b.sum()+y.sum())
    hard=2*np.minimum(v,x).sum()/(v.sum()+x.sum())
    return float((hard+soft)/2)
def rotations(im):
    # Reflection and modest source-angle changes allowed; no pixel-dependent warping.
    for mirror in (False,True):
        cur=ImageOps.mirror(im) if mirror else im
        for a in (0,15,-15,30,-30,90,180,270):
            cand=cur.rotate(a,resample=Image.Resampling.BICUBIC,expand=True)
            b=cand.getbbox()
            if b:
                yield mirror,a,cand.crop(b)
def render(font,code):
    ch=chr(code); box=font.getbbox(ch)
    if box is None or box[2]-box[0]<3 or box[3]-box[1]<3:
        return None
    im=Image.new("L",(box[2]-box[0]+12,box[3]-box[1]+12),255)
    ImageDraw.Draw(im).text((6-box[0],6-box[1]),ch,font=font,fill=0)
    return silhouette(im)
def preview(label,rows):
    canvas=Image.new("RGB",(800,130*len(rows)),"white")
    d=ImageDraw.Draw(canvas)
    for i,(val,code,mirror,a,glyph) in enumerate(rows):
        glyph=ImageOps.invert(glyph).convert("RGB")
        glyph.thumbnail((340,110))
        canvas.paste(glyph,(15,130*i))
        d.text((380,130*i+12),f"{label} U+{code:04X} {val:.4f} flip={mirror} angle={a}",fill="black")
    buf=io.BytesIO();canvas.save(buf,format="JPEG",quality=75)
    data=base64.b64encode(buf.getvalue()).decode()
    for i in range(0,len(data),900):
        print(f"PREVIEW {label} {i//900:04d}:{data[i:i+900]}",flush=True)
def main():
    target=Image.open(Path("resources/liber-primus/31.jpg")).crop((1010,2090,1850,2600))
    im=silhouette(target)
    assert im is not None
    tgt=feature(im)
    # Control: anisotropic size and small rotation are in the tested family.
    plant=im.resize((281,162),Image.Resampling.BICUBIC).rotate(15,expand=True).crop(im.resize((281,162)).rotate(15,expand=True).getbbox())
    print("CONTROL",max(score(x,tgt) for _,_,x in rotations(plant)),flush=True)
    successful=0
    for name,url in SOURCES.items():
        try:
            data,resolved=retrieve(url)
            fonts=font_members(data)
            if not fonts: raise ValueError("no font member")
            for member,raw in fonts:
                f=ImageFont.truetype(io.BytesIO(raw),size=300)
                rows=[];seen=set()
                for code in range(32,256):
                    g=render(f,code)
                    if g is None: continue
                    h=hashlib.sha256(g.tobytes()).hexdigest()
                    if h in seen: continue
                    seen.add(h)
                    v,mirror,a,glyph=max(((score(t,tgt),m,a,t) for m,a,t in rotations(g)),key=lambda t:t[0])
                    rows.append((v,code,mirror,a,glyph))
                rows.sort(key=lambda r:-r[0])
                print("FONT",json.dumps({"family":name,"member":member,"resolved":resolved,"sha256":hashlib.sha256(raw).hexdigest(),"unique_rasters":len(rows),"top":[[v,code,m,a] for v,code,m,a,_ in rows[:8]]}),flush=True)
                if rows: preview(name.replace(" ","_"),rows[:5]);successful+=1
        except (OSError,ValueError,zipfile.BadZipFile) as exc:
            print("UNAVAILABLE",name,type(exc).__name__,str(exc)[:300],flush=True)
    print("ACQUIRED_FONT_MEMBERS",successful,flush=True)
    if not successful: raise SystemExit("No historical font members acquired.")
if __name__=="__main__":
    main()
