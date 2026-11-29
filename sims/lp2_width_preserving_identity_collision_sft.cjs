'use strict';
/** Known-seed fixed-width identity-feedback collisions, all widths >=2. */
const run=function run(){
 const check=(v,m)=>{if(!v)throw Error(m)};
 function encrypt(seed,P){let q=seed.slice(),prev=0,draws=0,output=[],trace=[];for(const p of P){if(p===0){prev=0;output.push(0);trace.push({q:q.slice(),r:0});continue;}let c=(p+q[0])%29,r=0;if(c===prev){const i=q.findIndex(x=>x!==q[0]);if(i>=0){r=i;c=(p+q[r])%29;}}q=q.slice(r+1).concat(q.slice(0,r),p);draws+=r+1;prev=c;output.push(c);trace.push({q:q.slice(),r});}return {q,output,draws,trace};}
 function pair(w){const seed=Array(w-1).fill(1).concat(2);let a,b,c,terminal,draws;
 if(w===2){a=[3,2,3,2];b=[3,3,2,2];c=[4,5,5,4];terminal=[3,2];draws=5;}
 else if(w===3){a=[1,1,0,2,0,2,1];b=[1,2,0,1,0,2,1];c=[2,3,0,3,0,3,2];terminal=[2,2,1];draws=6;}
 else if(w===4){a=[2,1,1,2,2,2,2,1];b=[2,1,2,2,2,2,1,1];c=[3,2,3,4,3,4,3,2];terminal=[2,2,2,1];draws=12;}
 else {a=[2,2,1,1,1,1,2,2];b=[2,2,2,1,1,1,1,2];c=[3,4,3,2,3,2,3,4];terminal=seed.slice();draws=3*w+2;}
 const A=encrypt(seed,a),B=encrypt(seed,b),same=(x,y)=>x.join()===y.join();
 check(!same(a,b)&&same(a.map(x=>x===0),b.map(x=>x===0)),'distinct messages same F mask');
 for(const t of [A,B])check(same(t.output,c)&&same(t.q,terminal)&&t.draws===draws,'same output, terminal, draws w='+w);
 if(w>=5){const one=n=>Array(n).fill(1),two=n=>Array(n).fill(2),cat=(...x)=>x.flat();const qa=[cat(one(w-2),two(2)),cat(2,one(w-2),2),cat(one(w-2),2,1),cat(one(w-3),2,1,1),one(w),one(w),seed,seed];const qb=[qa[0],qa[1],cat(one(w-3),two(3)),cat(one(w-4),two(3),1),cat(two(2),one(w-2)),cat(one(w-3),two(2),1),cat(2,one(w-1)),seed];const ra=[0,w-2,0,0,w-3,0,0,w-1],rb=[0,w-2,1,0,w-4,2,w-3,0];for(let i=0;i<8;i++)check(same(A.trace[i].q,qa[i])&&same(B.trace[i].q,qb[i])&&A.trace[i].r===ra[i]&&B.trace[i].r===rb[i],'symbolic trace w='+w+' t='+i);}
 return {width:w,seed,a,b,c,terminal,draws};}
 const examples=[2,3,4,5,8,13,29].map(pair);for(let w=2;w<=1024;w++)pair(w);return {checkedWidths:1023,examples};
};module.exports={run};if(require.main===module)console.log(JSON.stringify(run(),null,2));
