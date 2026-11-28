#!/usr/bin/env node
"use strict";
const fs=require("node:fs"),path=require("node:path"),assert=require("node:assert/strict");
const cp=JSON.parse(fs.readFileSync(path.resolve(__dirname,"../resources/liber-primus/lp2-corpus.json"),"utf8"));
const A=[23,11,1,17,18,10],R=[...A].reverse(),AR=A.concat(R),RA=R.concat(A);
function hits(pattern,pages=cp.pages.filter(p=>p.page>=0&&p.page<=55)){const out=[];for(const p of pages)for(let i=0;i+pattern.length<=p.indices.length;i++)if(pattern.every((x,j)=>p.indices[i+j]===x))out.push([p.page,i]);return out}
assert.deepEqual(hits(A),[[27,28],[55,70]]);assert.deepEqual(hits(R),[]);assert.deepEqual(hits(AR),[]);assert.deepEqual(hits(RA),[]);
const p27=cp.pages.find(p=>p.page===27).indices,p55=cp.pages.find(p=>p.page===55).indices;
assert.deepEqual(p27.slice(28,34),A);assert.deepEqual(p55.slice(70,76),A);assert.notDeepEqual(p27.slice(28,40),AR);assert.notDeepEqual(p55.slice(64,76),RA);
const synthetic=[{page:999,indices:[9,...AR,8,...RA,7]}];assert.deepEqual(hits(AR,synthetic),[[999,1]]);assert.deepEqual(hits(RA,synthetic),[[999,14]]);
console.log(JSON.stringify({schema:"p27-p55-wing-mirror-completion-v1",anchor:A,reversed:R,sourceRule:"one wing -> whole moth: serialize the copied six-rune wing with its horizontal mirror",chargedPresentations:["A||reverse(A)","reverse(A)||A"],hits:{anchor:hits(A),reversedAnchor:hits(R),wholeAR:hits(AR),wholeRA:hits(RA)},neighborhoods:{p27FromAnchor:p27.slice(28,40),p55Last12:p55.slice(64,76)},decision:"NEGATIVE: the literal wing-to-whole mirror serialization is absent from p27, p55, and the entire unknown corpus. The repeated DJU-BEI block remains a raw bookend anchor; the artwork does not by itself choose reset, plaintext identity, address, key, or clock."},null,2));
