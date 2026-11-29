"""CEGIS on exact necessary anchored suffixes, no plaintext/language objective."""
import argparse,json,time
from pathlib import Path
from agent49_queue_cnf import Formula,Solver
from agent49_queue_sat import anchor_pairs,step

def support(c,w,f,cap=200000):
 states={(k,)*w for k in range(29)};prev=c[0];high=len(states)
 for t,x in enumerate(c):
  nxt=set()
  for q in states:
   if x==0 and t:nxt.add(q)
   for p in {(x-q[0])%29,(prev-q[0])%29}:
    if not p:continue
    y,qs=step(q,prev,p,f,0)
    if y==x:nxt.add(qs)
  states=nxt;prev=x;high=max(high,len(states))
  if not states:return {'death':t,'max':high}
  if len(states)>cap:return {'death':None,'max':high}
 return {'death':-1,'max':high,'end':len(states)}

def full_scan(corpus,w,f,limit=None):
 out=[]
 for p in corpus['pages'][:56]:
  C=p['indices']
  for a in range(1,len(C)):
   if C[a]==0 or C[a]!=C[a-1]:continue
   r=support(C[a:],w,f)
   out.append({'page':p['page'],'a':a,'b':a+r['death'] if r['death'] is not None and r['death']>=0 else None,**r})
 return out

def main():
 ap=argparse.ArgumentParser();ap.add_argument('--corpus',default='resources/liber-primus/lp2-corpus.json');ap.add_argument('--width',type=int,default=2);ap.add_argument('--timeout',type=int,default=180000);ap.add_argument('--iterations',type=int,default=12);ap.add_argument('--initial',nargs='+',type=int,default=[0,1,2]);ap.add_argument('--previous');ap.add_argument('--pair-only',action='store_true');a=ap.parse_args()
 corpus=json.loads(Path(a.corpus).read_text());pairs=anchor_pairs(corpus);pages={p['page']:p['indices'] for p in corpus['pages']};f=Formula(29,a.width,True);s=Solver(a.timeout);used=[];done=set()
 def add(row):
  key=(row['page'],row['a'],row['b']);assert key not in done;done.add(key);used.append(key);f.interval(pages[key[0]][key[1]:key[2]+1])
 try:
  if a.previous:
   old=[json.loads(l) for l in Path(a.previous).read_text().splitlines() if l.startswith('{')];q=[x for x in old if x.get('status')=='SAT'][-1]
   for p,x,y in q['used']:add({'page':p,'a':x,'b':y})
  else:
   for i in a.initial:add(pairs[i])
  for iteration in range(a.iterations):
   r=s.solve(f);r.update({'iteration':iteration,'width':a.width,'used':used[:]});print(json.dumps(r),flush=True)
   if r['status']!='SAT':break
   marker=r['witness']['marker'];fp=r['witness']['f'];original=tuple((fp[(p+marker)%29]+marker)%29 for p in range(29))
   if a.pair_only:
    scan=[{**{k:v for k,v in row.items() if k!='c'},**support(row['c'],a.width,original)} for row in pairs]
   else:scan=full_scan(corpus,a.width,original)
   deaths=[q for q in scan if q['death'] is not None and q['death']>=0]
   print(json.dumps({'scan':{'tested':len(scan),'failed':len(deaths),'unknown':sum(q['death'] is None for q in scan),'survive':sum(q['death']==-1 for q in scan),'max':max(q['max'] for q in scan),'original_f':original},'shortest_deaths':sorted(deaths,key=lambda q:(q['death'],q['page'],q['a']))[:10]}),flush=True)
   if not deaths:break
   row=min(deaths,key=lambda q:(q['death'],q['page'],q['a']));assert (row['page'],row['a'],row['b']) not in done
   add(row)
 finally:s.close()
if __name__=='__main__':main()
