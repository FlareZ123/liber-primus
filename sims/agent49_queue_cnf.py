"""Finite one-hot SAT encoding of the same rotate-and-append queue.
All original candidates are constraints on a shared GP29 permutation.
"""
import argparse,ctypes as ct,itertools,json,random,time
from pathlib import Path
from agent49_queue_sat import Z, anchor_pairs, brute_support, replay

P,S,I,U,B=ct.c_void_p,ct.c_char_p,ct.c_int,ct.c_uint,ct.c_bool
for name,res,args in [
 ('mk_bool_sort',P,[P]),('mk_string_symbol',P,[P,S]),('mk_const',P,[P,P,P]),
 ('mk_not',P,[P,P]),('mk_or',P,[P,U,ct.POINTER(P)]),('solver_assert',None,[P,P,P]),
 ('mk_tactic',P,[P,S]),('tactic_inc_ref',None,[P,P]),('tactic_dec_ref',None,[P,P]),('mk_solver_from_tactic',P,[P,P]),
 ('model_eval',B,[P,P,P,B,ct.POINTER(P)]),('get_bool_value',I,[P,P]),
 ('solver_get_statistics',P,[P,P]),('stats_to_string',S,[P,P])]:
 fn=getattr(Z,'Z3_'+name);fn.restype=res;fn.argtypes=args

class Formula:
 def __init__(self,m,w,gauge=True):
  self.m,self.w,self.gauge=m,w,gauge;self.names=[''];self.clauses=[];self.intervals=[];self.named={}
  self.f=[self.vec(f'f_{i}',m) for i in range(m)]
  for row in self.f:self.one(row)
  for j in range(m):self.one([row[j] for row in self.f])
  self.marker=self.vec('marker',m);self.one(self.marker)
  if not gauge:self.add(self.marker[0])
 def new(self,name=''):
  i=len(self.names);self.names.append(name or f'x{i}');return i
 def vec(self,name,n):return [self.new(f'{name}_{i}') for i in range(n)]
 def add(self,*lits):self.clauses.append(tuple(lits))
 def atmost(self,x):
  if len(x)<2:return
  a=[self.new() for _ in range(len(x)-1)]
  self.add(-x[0],a[0])
  for i in range(1,len(x)-1):self.add(-x[i],a[i]);self.add(-a[i-1],a[i]);self.add(-x[i],-a[i-1])
  self.add(-x[-1],-a[-1])
 def one(self,x):self.add(*x);self.atmost(x)
 def move(self,b,x,y,shift=0):
  for k in range(self.m):self.add(-b,-x[k],y[(k+shift)%self.m])
 def same(self,x,y):
  for k in range(self.m):self.add(-x[k],y[k])
 def append(self,a,out,c):
  for k in range(self.m):
   p=(c-k)%self.m;self.add(-a[k],-self.marker[p]);row=self.f[p]
   for v in range(self.m):self.add(-a[k],-row[v],out[v])
 def interval(self,c):
  m,w=self.m,self.w;j=len(self.intervals);self.intervals.append(c)
  assert c[0]!=0
  k=self.vec(f'k{j}',m);self.one(k)
  if j==0 and self.gauge:self.add(k[0])
  q=[[self.vec(f'q{j}_{t}_{i}',m) for i in range(w)] for t in range(len(c))]
  for row in q:
   for v in row:self.one(v)
  for x in q[0][:-1]:self.same(k,x)
  self.append(k,q[0][-1],c[0]);accepted=[k]
  for t in range(1,len(c)):
   old,nxt=q[t-1],q[t];a=self.vec(f'a{j}_{t}',m);self.atmost(a);accepted.append(a)
   direct=self.new(f'd{j}_{t}');branches=[direct]
   self.move(direct,old[0],a)
   for x,y in zip(old[1:],nxt[:-1]):self.move(direct,x,y)
   if c[t]==c[t-1]:
    for x in old[1:]:self.move(direct,old[0],x)
   else:
    for r in range(1,w):
     b=self.new(f'r{j}_{t}_{r}');branches.append(b)
     for x in old[1:r]:self.move(b,old[0],x)
     self.move(b,old[0],old[r],(c[t]-c[t-1])%m)
     self.move(b,old[r],a)
     for x,y in zip(old[r+1:]+old[:r],nxt[:-1]):self.move(b,x,y)
   if c[t]==0:
    b=self.new(f'h{j}_{t}');branches.append(b)
    for x,y in zip(old,nxt):self.move(b,x,y)
    for x in a:self.add(-b,-x)
   self.one(branches);self.append(a,nxt[-1],c[t])
  self.named[j]=accepted
 def witness(self,val):
  def one(x):
   a=[i for i,v in enumerate(x) if val(v)];assert len(a)==1,a;return a[0]
  marker=one(self.marker);values={'marker':marker,**{f'F{i}':one(row) for i,row in enumerate(self.f)}}
  for j,c in enumerate(self.intervals):
   a=self.named[j];values[f'k{j}']=one(a[0])
   for t,v in enumerate(a):
    keys=[i for i,x in enumerate(v) if val(x)]
    assert len(keys)<=1
    values[f'p{j}_{t}']=(c[t]-keys[0])%self.m if keys else marker
  return replay(self.intervals,self.w,values,self.m)

class Solver:
 def __init__(self,timeout):
  cfg=Z.Z3_mk_config();Z.Z3_set_param_value(cfg,b'timeout',str(timeout).encode());self.ctx=Z.Z3_mk_context(cfg);Z.Z3_del_config(cfg)
  t=Z.Z3_mk_tactic(self.ctx,b'sat');Z.Z3_tactic_inc_ref(self.ctx,t);self.s=Z.Z3_mk_solver_from_tactic(self.ctx,t);Z.Z3_solver_inc_ref(self.ctx,self.s);Z.Z3_tactic_dec_ref(self.ctx,t)
  self.sort=Z.Z3_mk_bool_sort(self.ctx);self.pos=[0];self.neg=[0];self.count=0
 def extend(self,f):
  ctx=self.ctx
  for name in f.names[len(self.pos):]:
   a=Z.Z3_mk_const(ctx,Z.Z3_mk_string_symbol(ctx,name.encode()),self.sort);self.pos.append(a);self.neg.append(Z.Z3_mk_not(ctx,a))
  for c in f.clauses[self.count:]:
   p=[self.pos[x] if x>0 else self.neg[-x] for x in c];a=p[0] if len(p)==1 else Z.Z3_mk_or(ctx,len(p),(P*len(p))(*p));Z.Z3_solver_assert(ctx,self.s,a)
  self.count=len(f.clauses)
 def solve(self,f):
  start=time.monotonic();self.extend(f);ans=Z.Z3_solver_check(self.ctx,self.s);out={'status':{1:'SAT',-1:'UNSAT',0:'UNKNOWN'}[ans],'seconds':time.monotonic()-start,'variables':len(f.names)-1,'clauses':len(f.clauses),'interval_count':len(f.intervals)}
  if ans==0:out['reason']=Z.Z3_solver_get_reason_unknown(self.ctx,self.s).decode()
  if ans==1:
   model=Z.Z3_solver_get_model(self.ctx,self.s);cache={}
   def val(i):
    if i not in cache:
     a=P();assert Z.Z3_model_eval(self.ctx,model,self.pos[i],True,ct.byref(a));v=Z.Z3_get_bool_value(self.ctx,a);assert v in (-1,1);cache[i]=v==1
    return cache[i]
   out['witness']=f.witness(val)
  return out
 def close(self):Z.Z3_solver_dec_ref(self.ctx,self.s);Z.Z3_del_context(self.ctx)

def solve(cs,w,m=29,gauge=True,timeout=60000):
 f=Formula(m,w,gauge);s=Solver(timeout)
 try:
  for c in cs:f.interval(c)
  return s.solve(f)
 finally:s.close()

def calibrate():
 rng=random.Random(49);checks=0;counts={}
 for m in (3,5):
  perms=list(itertools.permutations(range(m)))
  for w in (2,3,4):
   traces=[(a,x,b,b) for a in range(1,m) for x in range(m) for b in range(1,m)]
   samples=[(a,) for a in traces] if m==3 else [(rng.choice(traces),) for _ in range(8)]
   samples += [tuple(rng.choice(traces) for _ in range(2)) for _ in range(12)]
   for cs in samples:
    expected=any(all(brute_support(c,w,f) for c in cs) for f in perms)
    for g in (False,True):
     out=solve(cs,w,m,g,10000);assert out['status']==('SAT' if expected else 'UNSAT'),(cs,w,m,out)
     checks+=1;counts[out['status']]=counts.get(out['status'],0)+1
 return {'checks':checks,'counts':counts}

def main():
 a=argparse.ArgumentParser();a.add_argument('--corpus',default='resources/liber-primus/lp2-corpus.json');a.add_argument('--fixture');a.add_argument('--width',type=int,default=4);a.add_argument('--count',type=int,default=6);a.add_argument('--timeout',type=int,default=120000);a.add_argument('--calibrate',action='store_true');a.add_argument('--cegis',action='store_true');a.add_argument('--no-gauge',action='store_true');x=a.parse_args()
 if x.calibrate:print(json.dumps(calibrate(),indent=2));return
 rows=json.loads(Path(x.fixture).read_text()) if x.fixture else anchor_pairs(json.loads(Path(x.corpus).read_text(encoding='utf-8')))
 f=Formula(29,x.width,not x.no_gauge);s=Solver(x.timeout);used=list(range(x.count));done=set()
 try:
  for i in used:f.interval(rows[i]['c']);done.add(i)
  while True:
   out=s.solve(f);out.update({'width':x.width,'indices':used[:],'pairs':[{k:v for k,v in rows[i].items() if k!='c'} for i in used]})
   print(json.dumps(out),flush=True)
   if out['status']!='SAT' or not x.cegis:break
   wit=out['witness'];marker=wit['marker'];fp=wit['f'];original=tuple((fp[(p+marker)%29]+marker)%29 for p in range(29))
   failing=[i for i,row in enumerate(rows) if i not in done and not brute_support(row['c'],x.width,original)]
   print(json.dumps({'violated':failing,'unchecked':len(rows)-len(done)}),flush=True)
   if not failing:break
   i=failing[0];used.append(i);done.add(i);f.interval(rows[i]['c'])
 finally:s.close()
if __name__=='__main__':main()
