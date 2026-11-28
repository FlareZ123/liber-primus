"use strict";

/**
 * Director #3516: p47 local-group selector from layout only.
 *
 * This SFT never decodes a rune identity or GP value. Runes are counted as
 * anonymous glyphs. It uses only canonical separators/line breaks plus the
 * original p47 JPEG hash/dimensions.
 */
const assert=require("node:assert/strict");
const crypto=require("node:crypto");
const fs=require("node:fs");
const path=require("node:path");
const ROOT=path.resolve(__dirname,"..");
const read=p=>fs.readFileSync(path.join(ROOT,p));

const raw=read("resources/lp2-transcription.txt").toString("utf8").replace(/\r/g,"");
const image=read("resources/liber-primus/64.jpg");
const imageSha256=crypto.createHash("sha256").update(image).digest("hex");
assert.equal(imageSha256,"08ed86be5561c09ce5c773d8001b290cc505436db89637d66ea0f5a15818d1c8");

/** @param {Buffer} buffer */
function jpegDimensions(buffer){
  assert.equal(buffer[0],0xff);
  assert.equal(buffer[1],0xd8);
  let offset=2;
  while(offset+9<buffer.length){
    while(offset<buffer.length&&buffer[offset]!==0xff)offset+=1;
    while(offset<buffer.length&&buffer[offset]===0xff)offset+=1;
    if(offset>=buffer.length)break;
    const marker=buffer[offset];
    offset+=1;
    if(marker===0xd8||marker===0xd9)continue;
    if(offset+2>buffer.length)break;
    const length=buffer.readUInt16BE(offset);
    if(length<2||offset+length>buffer.length)break;
    if(
      marker===0xc0||marker===0xc1||marker===0xc2||marker===0xc3||
      marker===0xc5||marker===0xc6||marker===0xc7||
      marker===0xc9||marker===0xca||marker===0xcb||
      marker===0xcd||marker===0xce||marker===0xcf
    ){
      return {
        height:buffer.readUInt16BE(offset+3),
        width:buffer.readUInt16BE(offset+5),
      };
    }
    offset+=length;
  }
  throw new Error("JPEG SOF marker not found");
}
assert.deepEqual(jpegDimensions(image),{width:2400,height:3600});

const parts=raw.split(/^\s*%\s*$/m);
const rune=/[\u16A0-\u16FF]/u;

/** @param {number} page */
function physicalPart(page){
  return parts[page<=49?page:page-1]||"";
}

/**
 * Parse only anonymous glyph sites and printed line numbers. No rune identities
 * are retained.
 * @param {number} page
 */
function groups(page){
  const out=[];
  let current=null;
  let line=1;
  let offset=0;
  const finish=()=>{if(current)out.push(current);current=null;};
  for(const ch of physicalPart(page)){
    if(rune.test(ch)){
      if(!current)current={sites:[]};
      current.sites.push({line,offset});
      offset+=1;
    }else if(ch==="/"){
      line+=1;
    }else if(/\s/u.test(ch)){
      // visual line wrapping does not delimit a canonical group
    }else{
      finish();
    }
  }
  finish();
  return out;
}

/** @param {{sites:{line:number,offset:number}[]}[]} gs */
function metadata(gs){
  return gs.map((group,index)=>{
    const counts=new Map();
    for(const site of group.sites)counts.set(site.line,(counts.get(site.line)||0)+1);
    const lines=[...counts.entries()];
    return {
      group:index+1,
      length:group.sites.length,
      startLine:group.sites[0].line,
      endLine:group.sites.at(-1).line,
      startOffset:group.sites[0].offset,
      endOffset:group.sites.at(-1).offset,
      split:lines.length>1?lines.map(([,count])=>count):null,
    };
  });
}

const p47=metadata(groups(47));
assert.equal(p47.length,59);
const p47Spanning=p47.filter(row=>row.split);
assert.deepEqual(
  p47Spanning.map(row=>[row.group,row.split]),
  [
    [10,[4,2]],
    [14,[1,3]],
    [25,[4,4]],
    [30,[1,1]],
    [47,[1,5]],
    [52,[2,4]],
    [55,[4,3]],
  ],
);

// Freeze the image/layout-only predicate: a canonical group carries exactly
// one anonymous rune at the end of one printed line and continues with exactly
// five anonymous runes on the next line before its delimiter.
const isOneFive=row=>JSON.stringify(row.split)===JSON.stringify([1,5]);
assert.deepEqual(p47.filter(isOneFive).map(row=>row.group),[47]);

const allOneFive=[];
const ordinal47=[];
const selfIndexedSpanning=[];
for(let page=0;page<=55;page+=1){
  if(page===50)continue;
  const rows=metadata(groups(page));
  for(const row of rows){
    if(isOneFive(row))allOneFive.push({page,group:row.group,split:row.split});
    if(row.group===47)ordinal47.push({page,group:47,split:row.split,length:row.length});
    if(row.group===page&&row.split)selfIndexedSpanning.push({page,group:row.group,split:row.split});
  }
}

assert.deepEqual(allOneFive,[
  {page:7,group:37,split:[1,5]},
  {page:8,group:43,split:[1,5]},
  {page:13,group:52,split:[1,5]},
  {page:15,group:8,split:[1,5]},
  {page:17,group:25,split:[1,5]},
  {page:28,group:12,split:[1,5]},
  {page:31,group:22,split:[1,5]},
  {page:36,group:8,split:[1,5]},
  {page:37,group:27,split:[1,5]},
  {page:39,group:26,split:[1,5]},
  {page:47,group:47,split:[1,5]},
]);
assert.equal(allOneFive.length,11);

// Same ordinal control: among every physical p0-p55 page that has a group47,
// p47 is the only page where group47 has the 1|5 wrap.
assert.deepEqual(
  ordinal47.filter(row=>isOneFive(row)).map(row=>row.page),
  [47],
);

// Self-indexed line-wrap control: among page==group ordinal spanning groups,
// p47/group47 is likewise the sole 1|5 case.
assert.deepEqual(
  selfIndexedSpanning.filter(row=>isOneFive(row)),
  [{page:47,group:47,split:[1,5]}],
);

console.log(JSON.stringify({
  status:"PASS",
  classification:"image/layout-only local selector; rune identities unopened",
  originalImage:{
    path:"resources/liber-primus/64.jpg",
    sha256:imageSha256,
    dimensions:jpegDimensions(image),
  },
  p47:{
    canonicalGroups:p47.length,
    spanning:p47Spanning.map(row=>({group:row.group,split:row.split})),
    oneFiveSelector:p47.filter(isOneFive).map(row=>row.group),
    selected:p47.find(row=>row.group===47),
  },
  controls:{
    bookwideOneFiveCount:allOneFive.length,
    bookwideOneFive:allOneFive,
    ordinal47Pages:ordinal47.length,
    ordinal47OneFivePages:ordinal47.filter(isOneFive).map(row=>row.page),
    selfIndexedSpanningCount:selfIndexedSpanning.length,
    selfIndexedOneFive:selfIndexedSpanning.filter(isOneFive),
  },
  decision:"The sole p47 canonical group with a printed 1|5 line wrap is group47. This selects the local ordinal without rune values, sums, DH descriptors, or language output; it does not retroactively make the already-seen packet a held-out test.",
},null,2));
