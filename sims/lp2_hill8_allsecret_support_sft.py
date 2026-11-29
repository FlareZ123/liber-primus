"""Reproduce the complete width-eight GP27 support and key-recovery experiments.
Requires Python 3.10+, NumPy, GCC C++20/OpenMP, AVX512F and AVX512VPOPCNTDQ.
Run from checkout: python sims/lp2_hill8_allsecret_support_sft.py
Uses a temporary work directory; no external network or repository writes.
"""
import itertools, json, math, os, random, re, subprocess, tempfile
from pathlib import Path
import numpy as np
ROOT=Path(__file__).resolve().parent.parent
ABC='0123456789ABCDEFGHIJKLMNOPQRS'
Q=29
TRAIN=280
TOTAL=(29**8-1)//28
def decode(s):return np.array([ABC.index(c) for c in s.strip()],dtype=np.int64)
def encode(v):return ''.join(ABC[int(x)] for x in np.ravel(v))
def fnv(s):
 h=14695981039346656037
 for c in s:h=((h^ord(c))*1099511628211)&((1<<64)-1)
 return f'{h:x}'
def rank(vs):
 a=np.array(vs,dtype=np.int64).reshape(-1,8).copy();r=0
 for j in range(8):
  ix=np.flatnonzero(a[r:,j]%Q)
  if not len(ix):continue
  k=r+ix[0];a[[r,k]]=a[[k,r]];a[r]=a[r]*pow(int(a[r,j]),-1,Q)%Q
  for i in range(r+1,len(a)):a[i]=(a[i]-a[i,j]*a[r])%Q
  r+=1
  if r==len(a):break
 return r
def load_sources():
 c=json.loads((ROOT/'resources/liber-primus/lp2-corpus.json').read_text(encoding='utf-8'))
 n=json.loads((ROOT/'resources/external/relikd-solved-gp29-native-v1.json').read_text(encoding='utf-8'))
 original=np.array([i for p in c['pages'] if 40<=p['page']<=53 for i in p['indices']],dtype=np.int64).reshape(-1,8)
 native=np.array([c['runes'].index(z) for s in n['sections'] for z in s['source_text'] if z in c['runes']],dtype=np.int64)
 assert fnv(encode(original))=='d4c563ec6ccdb953' and fnv(encode(native))=='18b5b5b0c0465714'
 assert len(original)==376 and len(native)==2979 and not np.isin(native,[12,22]).any()
 text=(ROOT/'resources/control/gibran_prophet_58585.txt').read_text(encoding='utf-8')
 alpha=sorted(enumerate(c['translit']),key=lambda x:-len(x[1]))
 seq=[]
 text=text.upper().replace('QU','CW').replace('V','U').replace('K','C').replace('Q','C').replace('Z','S')
 for w in re.findall('[A-Z]+',text):
  i=0
  while i<len(w):
   if w.startswith('ING',i):seq.append(21);i+=3
   elif w.startswith('IO',i):seq.append(27);i+=2
   else:
    j,s=next((j,s) for j,s in alpha if w.startswith(s,i));seq.append(j);i+=len(s)
 prior=np.bincount(seq,minlength=29);bi=np.zeros((29,29),dtype=np.int64)
 np.add.at(bi,(seq[:-1],seq[1:]),1)
 assert len(seq)==62492 and prior[18]==7354 and bi.sum()==62491
 lp=np.log((prior+.5)/(prior.sum()+14.5))
 logbig=np.log((bi+.5)/(bi.sum(1)[:,None]+14.5))
 p=np.resize(native,3008).reshape(-1,8)
 rng=random.Random(730184)
 while True:
  M=np.array([[rng.randrange(Q) for _ in range(8)] for _ in range(8)])
  if rank(M)==8:break
 bias=np.array([rng.randrange(Q) for _ in range(8)])
 plant=(p@M.T+bias)%Q
 x=original.ravel();prev=np.r_[next(p['indices'][-1] for p in c['pages'] if p['page']==39),x[:-1]]
 assert prev[0]==11
 cyclic=((x-prev-1)%Q).reshape(-1,8)
 sorted_rank=np.where(x==prev,28,x-(x>prev)).reshape(-1,8)
 return {'orig':original,'ctrl':plant,'cyc':cyclic,'sort':sorted_rank},p,lp,logbig,M,bias
def scan(exe,work,label,C,train=TRAIN):
 input_file=work/(label+'.txt');input_file.write_text(encode(C)+'\n',encoding='ascii')
 hits=[];total=0;groups=(29**4+15)//16
 # Use the same lexical ordering of shard names as the original local experiment.
 for lo in sorted(range(0,groups,4000),key=str):
  hi=min(groups,lo+4000)
  run=subprocess.run([str(exe),str(input_file),str(train),str(lo),str(hi)],capture_output=True,text=True,check=True)
  print(label,run.stderr.splitlines()[-1],flush=True)
  total+=int(re.search(r'scanned (\d+)',run.stderr).group(1))
  for line in run.stdout.splitlines():
   s,t,u=line.split();hits.append((decode(s),int(t),int(u)))
 assert total==TOTAL and len(set(encode(v) for v,t,u in hits))==len(hits)
 return hits
def transformations(mask):
 missing=[i for i in range(Q) if not mask>>i&1]
 for i,j in itertools.permutations(missing,2):
  s=10*pow((j-i)%Q,-1,Q)%Q
  yield s,(12-s*i)%Q
def solve(C,hits,lp,full=False):
 n=len(C) if full else TRAIN;pool=[]
 for v,t,u in hits:
  mask=u if full else t
  if mask.bit_count()>27:continue
  x=C@v%Q;counts=np.bincount(x[:n],minlength=Q)
  assert sum(1<<int(i) for i in np.flatnonzero(counts))==mask
  best=None
  for s,d in transformations(mask):
   score=counts@lp[(s*np.arange(Q)+d)%Q]
   if best is None or score>best[0]:best=(score,v,s,d,(s*x+d)%Q)
  pool.append(best)
 # Vector directions form a linear matroid; greedy is exact max-weight basis.
 pool.sort(key=lambda x:x[0],reverse=True);basis=[]
 for x in pool:
  if rank([z[1] for z in basis]+[x[1]])>len(basis):basis.append(x)
  if len(basis)==8:break
 P=np.stack([x[4] for x in basis],axis=1) if basis else np.empty((len(C),0),dtype=np.int64)
 out={'directions':len(pool),'rank':len(basis),'basis':[{'v':encode(v),'scale':int(s),'offset':int(d),'score':float(score/n)} for score,v,s,d,_ in basis],'fit':float(lp[P[:n]].mean()) if basis else None,'held':float(lp[P[TRAIN:]].mean()) if basis else None,'held_bad':int(np.isin(P[TRAIN:],[12,22]).sum())}
 return out,P
def order(P,n,logs):
 A=np.array([[logs[P[:n,i],P[:n,j]].sum() for j in range(8)] for i in range(8)])
 B=np.array([[logs[P[:n-1,i],P[1:n,j]].sum() for j in range(8)] for i in range(8)])
 perm=max(itertools.permutations(range(8)),key=lambda v:sum(A[i,j] for i,j in zip(v,v[1:]))+B[v[-1],v[0]])
 return perm,P[:,perm]
def score(P,logs):
 x=P.ravel();return float(logs[x[:-1],x[1:]].mean())
def exact_bigram(exe,work,C,hits,logs):
 vs=[];opts=[];meta=[]
 for v,t,u in hits:
  if u.bit_count()>27:continue
  assert u.bit_count()==27
  vs.append(v)
  for s,d in transformations(u):
   opts.append((s*(C@v)+d)%Q);meta.append([encode(v),s,d])
 rounded=np.rint(1e6*logs).astype(np.int64)
 A=[[rounded[x,y].sum() for y in opts] for x in opts]
 B=[[rounded[x[:-1],y[1:]].sum() for y in opts] for x in opts]
 path=work/'bigram_dp.txt'
 with path.open('w') as f:
  f.write(str(len(vs))+'\n');np.savetxt(f,vs,fmt='%d');np.savetxt(f,A,fmt='%d');np.savetxt(f,B,fmt='%d')
 run=subprocess.run([str(exe),str(path)],capture_output=True,text=True,check=True)
 print(run.stderr,flush=True)
 val,ids=run.stdout.splitlines();val=int(val);ids=list(map(int,ids.split()))
 selected=[meta[i] for i in ids];P=np.stack([opts[i] for i in ids],axis=1);flat=P.ravel()
 assert rounded[flat[:-1],flat[1:]].sum()==val and rank([decode(v) for v,s,d in selected])==8
 return {'integer_score':val,'score_per_transition':val/(len(flat)-1)/1e6,'valid_sets':int(re.search(r'valid sets (\d+)',run.stderr).group(1)),'selected':selected,'preview':encode(P)[:96]}
def main():
 tapes,p,lp,logs,M,bias=load_sources()
 out={'directions_each':TOTAL,'plant_matrix':M.tolist(),'plant_bias':bias.tolist(),'truth_unigram':float(lp[p].mean()),'truth_bigram':score(p,logs)}
 os.environ.setdefault('OMP_NUM_THREADS','4')
 with tempfile.TemporaryDirectory() as temp:
  work=Path(temp);exe=work/'support.exe';dp=work/'dp.exe'
  for name,outfile in [('lp2_hill8_projective_support.cpp',exe),('lp2_hill8_exact_bigram_dp.cpp',dp)]:
   subprocess.run(['g++','-O3','-march=native','-std=c++20','-fopenmp',str(ROOT/'sims'/name),'-o',str(outfile)],check=True)
  for label,C in tapes.items():
   hits=scan(exe,work,label,C);d={'train_hits':len(hits),'full_hits':sum(u.bit_count()<=27 for _,_,u in hits),'full_rows':[[encode(v),t,u] for v,t,u in hits if u.bit_count()<=27]}
   for full in (False,True):
    z,P=solve(C,hits,lp,full)
    if P.shape[1]==8:
     perm,P=order(P,len(C) if full else TRAIN,logs)
     z.update(order=list(perm),bigram_fit=score(P[:TRAIN],logs),bigram_held=score(P[TRAIN:],logs),bigram_all=score(P,logs),preview=encode(P)[:96])
     if label=='ctrl':z.update(matches=int((P==p).sum()),held_matches=int((P[TRAIN:]==p[TRAIN:]).sum()))
    d['full' if full else 'train']=z
   if label in ('orig','sort'):d['exact_bigram']=exact_bigram(dp,work,C,hits,logs)
   out[label]=d
  assert [out[k]['train_hits'] for k in ('orig','ctrl','cyc','sort')]==[14679,26368,14746,14923]
  assert [out[k]['full_hits'] for k in ('orig','ctrl','cyc','sort')]==[11,41,7,19]
  assert out['ctrl']['train']['matches']==3008 and out['ctrl']['train']['held_matches']==768
  assert out['orig']['exact_bigram']['integer_score']==-13178627339 and out['sort']['exact_bigram']['integer_score']==-13056084277
 print(json.dumps(out,indent=2))
if __name__=='__main__':main()
