"""Exact width-preserving feedback support via Z3 C API. Run from repo root.

Reads original repeat-anchor pairs from canonical LP2. Z3 4.13.3 was used in
the local 15-pair six-minute tests. The original local execution used the
same equations and embedded pinned fixtures extracted from the corpus.
"""
import argparse, ctypes, ctypes.util, itertools, json, time
from pathlib import Path

def source_intervals(path):
    out=[]
    for page,item in enumerate(json.loads(Path(path).read_text(encoding='utf-8'))['pages'][:56]):
        c=item['indices'];a=None
        for i in range(1,len(c)):
            if c[i] and c[i]==c[i-1]:
                if a is not None:out.append([page,a,i,c[a:i+1]])
                a=i
    return sorted(out,key=lambda x:(x[2]-x[1],x[0],x[1]))

class SMT:
    def __init__(self,q=29,perm=True,normalize=True,timeout=60000,uf=False):
        self.q=q;self.bits=q.bit_length();self.ty=f'(_ BitVec {self.bits})';self.lines=[];self.uf=uf;self.normalize=normalize;self.n=0
        self.emit(f'(set-option :timeout {timeout})');self.emit('(set-option :produce-models true)');self.emit(f'(set-logic {"QF_UFBV" if uf else "QF_BV"})');self.var('m')
        if not normalize:self.ass(self.eq('m',self.bv(0)))
        if uf:
            self.emit(f'(declare-fun f ({self.ty}) {self.ty})');self.fs=[f'(f {self.bv(i)})' for i in range(q)]
            for f in self.fs:self.ass(f'(bvult {f} {self.bv(q)})')
        else:self.fs=[self.var(f'f{i}') for i in range(q)]
        if perm:self.ass(f'(distinct {" ".join(self.fs)})')
        self.emit(f'(define-fun sub ((c {self.ty}) (k {self.ty})) {self.ty} (ite (bvuge c k) (bvsub c k) (bvsub (bvadd c {self.bv(q)}) k)))');self.model_vars=['m',*self.fs]
    def emit(self,s):self.lines.append(s)
    def ass(self,s):self.emit(f'(assert {s})')
    def bv(self,x):return f'(_ bv{x} {self.bits})'
    def eq(self,a,b):return f'(= {a} {b})'
    def neq(self,a,b):return f'(distinct {a} {b})'
    def AND(self,x):return '(and '+' '.join(x)+')'
    def OR(self,x):return '(or '+' '.join(x)+')'
    def var(self,n):
        self.emit(f'(declare-const {n} {self.ty})');self.ass(f'(bvult {n} {self.bv(self.q)})');return n
    def sub(self,c,k):return f'(sub {self.bv(c)} {k})'
    def lookup(self,p,v):
        if self.uf:self.ass(self.eq(f'(f {p})',v))
        else:
            for i,f in enumerate(self.fs):self.ass(f'(=> {self.eq(p,self.bv(i))} {self.eq(v,f)})')
    def add(self,c,w):
        n=self.n;self.n+=1;s=f'a{n}_';k=self.var(s+'k');self.model_vars.append(k)
        if n==0 and self.normalize:self.ass(self.eq(k,self.bv(0)))
        p=self.var(s+'p0');v=self.var(s+'v0');self.ass(self.eq(p,self.sub(c[0],k)));self.ass(self.neq(p,'m'));self.lookup(p,v);Q=[k]*(w-1)+[v];self.model_vars.append(p)
        for i in range(1,len(c)):
            T=[self.var(s+f'q{i}_{j}') for j in range(w)];p=self.var(s+f'p{i}');v=self.var(s+f'v{i}');self.lookup(p,v);self.model_vars.append(p);prev,cur=c[i-1],c[i]
            direct=[self.neq(p,'m'),self.eq(p,self.sub(cur,Q[0]))]+[self.eq(x,y) for x,y in zip(T,Q[1:]+[v])]
            if cur==prev:direct += [self.eq(x,Q[0]) for x in Q[1:]]
            cases=[self.AND(direct)]
            if cur!=prev:
                for j in range(1,w):cases.append(self.AND([self.neq(p,'m'),self.eq(p,self.sub(prev,Q[0])),self.eq(p,self.sub(cur,Q[j])),self.neq(Q[j],Q[0])]+[self.eq(x,Q[0]) for x in Q[1:j]]+[self.eq(x,y) for x,y in zip(T,Q[j+1:]+Q[:j]+[v])]))
            if cur==0:cases.append(self.AND([self.eq(p,'m')]+[self.eq(x,y) for x,y in zip(T,Q)]))
            self.ass(self.OR(cases));Q=T
    def script(self,model=False):
        return '\n'.join(self.lines+['(check-sat)']+(['(get-value ('+' '.join(self.model_vars)+'))'] if model else []))

class Z3:
    def __init__(self):
        self.z=ctypes.CDLL(ctypes.util.find_library('z3') or 'libz3.so.4');z=self.z
        for name,args,rest in [('Z3_mk_config',[],ctypes.c_void_p),('Z3_mk_context',[ctypes.c_void_p],ctypes.c_void_p),('Z3_del_config',[ctypes.c_void_p],None),('Z3_del_context',[ctypes.c_void_p],None),('Z3_eval_smtlib2_string',[ctypes.c_void_p,ctypes.c_char_p],ctypes.c_char_p)]:
            fn=getattr(z,name);fn.argtypes=args;fn.restype=rest
    def run(self,script):
        z=self.z;c=z.Z3_mk_config();ctx=z.Z3_mk_context(c);z.Z3_del_config(c)
        try:return z.Z3_eval_smtlib2_string(ctx,script.encode()).decode()
        finally:z.Z3_del_context(ctx)

def sender(p,Q,prev,f,q,m=0):
    if p==m:return 0,Q
    c=(p+Q[0])%q
    if c==prev:
        j=next((j for j,x in enumerate(Q) if x!=Q[0]),None)
        if j is not None:c=(p+Q[j])%q;Q=Q[j:]+Q[:j]
    return c,Q[1:]+(f[p],)

def brute(intervals,w,q,perm):
    for f in (itertools.permutations(range(q)) if perm else itertools.product(range(q),repeat=q)):
        ok=True
        for c in intervals:
            states={(k,)*(w-1)+(f[(c[0]-k)%q],) for k in range(q) if (c[0]-k)%q}
            for prev,cur in zip(c,c[1:]):
                states={r for s in states for p in range(q) for v,r in [sender(p,s,prev,f,q)] if v==cur}
                if not states:break
            if not states:ok=False;break
        if ok:return True
    return False

def controls(z):
    import random
    rng=random.Random(3600);counts={}
    for q in [3,5]:
        for perm in [False,True]:
            for w in [2,3,4]:
                for i in range(10):
                    iv=[]
                    for j in range(1+i%3):
                        c=[rng.randrange(1,q)]+[rng.randrange(q) for _ in range(2+i%4)];c[-1]=c[-1] or 1;c.append(c[-1]);iv.append(c)
                    expected=brute(iv,w,q,perm);b=SMT(q,perm,True,10000)
                    for c in iv:b.add(c,w)
                    ans=z.run(b.script()).strip();assert ans in ('sat','unsat') and (ans=='sat')==expected,(q,w,perm,iv,expected,ans)
                counts[str((q,w,perm))]=10
    return counts

def main():
    ap=argparse.ArgumentParser();ap.add_argument('--source',default='resources/liber-primus/lp2-corpus.json');ap.add_argument('--width',type=int,default=2);ap.add_argument('--count',type=int,default=6);ap.add_argument('--timeout',type=int,default=60000);ap.add_argument('--controls',action='store_true');ap.add_argument('--arbitrary',action='store_true');ap.add_argument('--uf',action='store_true');ap.add_argument('--no-normalize',action='store_true');ap.add_argument('--smt',type=Path);args=ap.parse_args();z=Z3()
    if args.controls:print(json.dumps(controls(z)),flush=True);return
    iv=source_intervals(args.source)
    selected=iv[:args.count];b=SMT(29,not args.arbitrary,not args.no_normalize,args.timeout,args.uf)
    for p,a,e,c in selected:b.add(c,args.width)
    if args.smt:args.smt.write_text(b.script(),encoding='utf-8')
    t=time.monotonic();result=z.run(b.script()).strip();print(json.dumps({'width':args.width,'count':len(selected),'arbitrary':args.arbitrary,'uf':args.uf,'normalized':not args.no_normalize,'result':result,'seconds':time.monotonic()-t,'intervals':[x[:3] for x in selected]}),flush=True)
if __name__=='__main__':main()
