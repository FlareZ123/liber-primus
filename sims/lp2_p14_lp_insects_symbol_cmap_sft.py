"""Complete the previously untested LP Insects symbol-encoded font lane.
No font bytes are persisted. Run from the repository root.
"""
from io import BytesIO
import json
import hashlib
import struct
from pathlib import Path
from PIL import Image, ImageFont
from lp2_p14_insect_dingbat_source_sft import (
    retrieve, font_members, silhouette, feature, rotations, render, score, preview
)
def cmap_codes(raw):
    # The target is a TrueType font. Enumerate mapped BMP points from its cmap,
    # including Windows symbol subtables (private-use F020 etc.).
    u16=lambda b,p:struct.unpack_from(">H",b,p)[0]
    u32=lambda b,p:struct.unpack_from(">I",b,p)[0]
    tables={raw[p:p+4]: (u32(raw,p+8),u32(raw,p+12))
            for p in range(12,12+16*u16(raw,4),16)}
    offset,length=tables[b"cmap"]
    cmap=raw[offset:offset+length]
    codes=set()
    details=[]
    for i in range(u16(cmap,2)):
        p=4+8*i
        platform,encoding=struct.unpack_from(">HH",cmap,p)
        sub=u32(cmap,p+4)
        fmt=u16(cmap,sub)
        details.append((platform,encoding,fmt))
        if fmt==0:
            codes.update(c for c in range(256) if cmap[sub+6+c])
        elif fmt==4:
            n=u16(cmap,sub+6)//2
            ends=sub+14
            starts=ends+2*n+2
            for i in range(n):
                a,b=u16(cmap,starts+2*i),u16(cmap,ends+2*i)
                codes.update(range(a,min(b,0xfffe)+1))
        elif fmt==6:
            first,count=struct.unpack_from(">HH",cmap,sub+6)
            codes.update(range(first,first+count))
        elif fmt in (12,13):
            for i in range(u32(cmap,sub+12)):
                a,b=struct.unpack_from(">II",cmap,sub+16+12*i)
                codes.update(range(a,b+1))
    return sorted(codes),details
def main():
    rawzip,url=retrieve("https://dl.dafont.com/dl/?f=lp_insects")
    target=feature(silhouette(Image.open(Path("resources/liber-primus/31.jpg")).crop((1010,2090,1850,2600))))
    for name,raw in font_members(rawzip):
        f=ImageFont.truetype(BytesIO(raw),size=300)
        codes,details=cmap_codes(raw)
        print("CMAP",json.dumps({"member":name,"sha256":hashlib.sha256(raw).hexdigest(),"subtables":details,"codepoints":codes}),flush=True)
        seen=set();rows=[]
        for code in codes:
            g=render(f,code)
            if g is None: continue
            h=hashlib.sha256(g.tobytes()).hexdigest()
            if h in seen: continue
            seen.add(h)
            v,m,a,im=max(((score(t,target),m,a,t) for m,a,t in rotations(g)),key=lambda x:x[0])
            rows.append((v,code,m,a,im))
        rows.sort(key=lambda x:-x[0])
        print("RESULT",json.dumps({"unique_rasters":len(rows),"top":[[v,code,m,a] for v,code,m,a,_ in rows[:8]]}),flush=True)
        if rows: preview("LP_Insects_cmap",rows[:5])
if __name__=="__main__":
    main()
