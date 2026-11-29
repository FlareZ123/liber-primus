"""Exact shared-permutation rotate-and-append plaintext autokey support.
Run with python3; requires system libz3 or Z3_LIB pointing to the library.
Uses the C API only (no Python wrapper needed). Results SAT, UNSAT, UNKNOWN.
"""
import argparse
import ctypes as ct
import ctypes.util
import itertools
import json
import os
import random
import re
import time
from pathlib import Path


def load_z3():
    z = ct.CDLL(os.environ.get('Z3_LIB') or ctypes.util.find_library('z3') or 'libz3.so.4')
    P, S, I = ct.c_void_p, ct.c_char_p, ct.c_int
    for name, res, args in [
        ('mk_config', P, []), ('del_config', None, [P]),
        ('set_param_value', None, [P,S,S]), ('mk_context', P, [P]),
        ('del_context', None, [P]), ('mk_solver', P, [P]),
        ('solver_inc_ref', None, [P,P]), ('solver_dec_ref', None, [P,P]),
        ('solver_from_string', None, [P,P,S]), ('solver_check', I, [P,P]),
        ('solver_get_model', P, [P,P]), ('model_to_string', S, [P,P]),
        ('solver_get_reason_unknown', S, [P,P]), ('get_error_code', I, [P]),
        ('get_error_msg', S, [P,I]), ('get_full_version', S, [])]:
        fn = getattr(z, 'Z3_' + name); fn.restype = res; fn.argtypes = args
    return z

Z = load_z3()

def and_(*x):
    return '(and ' + ' '.join(x) + ')' if x else 'true'

def or_(*x):
    return '(or ' + ' '.join(x) + ')' if x else 'false'

def eq(x,y): return f'(= {x} {y})'
def ne(x,y): return f'(not (= {x} {y}))'


def encode(intervals, w, m=29, gauge=True):
    bits = (m-1).bit_length()
    sort = f'(_ BitVec {bits})'
    bv = lambda n: f'(_ bv{n} {bits})'
    z = bv(0)
    lines = []
    decl = lambda x: lines.append(f'(declare-const {x} {sort})')
    ass = lambda x: lines.append(f'(assert {x})')
    def sub(c,k):
        return f'(ite (bvuge {bv(c)} {k}) (bvsub {bv(c)} {k}) (bvsub (bvadd {bv(c)} {bv(m)}) {k}))'
    def bound(x): return f'(bvult {x} {bv(m)})'
    assert m < 2**bits
    lines.append(f'(declare-fun f ({sort}) {sort})')
    for i in range(m):
        decl(f'F{i}'); ass(eq(f'F{i}', f'(f {bv(i)})')); ass(bound(f'F{i}'))
    ass('(distinct ' + ' '.join(f'F{i}' for i in range(m)) + ')')
    decl('marker'); ass(bound('marker'))
    if not gauge: ass(eq('marker',z))
    for j, c in enumerate(intervals):
        assert len(c)>=2 and c[0]!=0 and c[-1]!=0 and c[-1]==c[-2]
        k = f'k{j}'; decl(k); ass(bound(k))
        if gauge and j==0: ass(eq(k,z))
        p = [f'p{j}_{t}' for t in range(len(c))]
        q = [[f'q{j}_{t}_{i}' for i in range(w)] for t in range(len(c)-1)]
        for x in p: decl(x); ass(bound(x))
        for row in q:
            for x in row: decl(x); ass(bound(x))
        ass(eq(p[0],sub(c[0],k))); ass(ne(p[0],'marker'))
        for i in range(w-1): ass(eq(q[0][i],k))
        ass(eq(q[0][-1],f'(f {p[0]})'))
        for t in range(1,len(c)-1):
            old,nxt = q[t-1],q[t]
            a = old[0]; homogeneous = and_(*(eq(a,x) for x in old[1:]))
            append = eq(nxt[-1],f'(f {p[t]})')
            consume = ne(p[t],'marker')
            branches = []
            if c[t]==0:
                branches.append(and_(eq(p[t],'marker'),*(eq(x,y) for x,y in zip(nxt,old))))
            direct = [eq(p[t],sub(c[t],a)),consume,append,
                      *(eq(x,y) for x,y in zip(nxt[:-1],old[1:]))]
            if c[t]==c[t-1]: direct.append(homogeneous)
            branches.append(and_(*direct))
            if c[t]!=c[t-1]:
                for r in range(1,w):
                    first_distinct = [*(eq(a,x) for x in old[1:r]),ne(a,old[r])]
                    retry = old[r+1:]+old[:r]
                    branches.append(and_(consume,append,*first_distinct,
                                         eq(p[t],sub(c[t-1],a)),eq(p[t],sub(c[t],old[r])),
                                         *(eq(x,y) for x,y in zip(nxt[:-1],retry))))
            ass(or_(*branches))
        old = q[-1]; a=old[0]
        ass(and_(*(eq(a,x) for x in old[1:])))
        ass(eq(p[-1],sub(c[-1],a))); ass(ne(p[-1],'marker'))
    return '\n'.join(lines)


def step(q,prev,p,f,marker):
    m = len(f)
    if p==marker: return 0, q
    a=q[0]; c=(p+a)%m
    if c==prev:
        r=next((i for i,x in enumerate(q) if x!=a),len(q))
        if r<len(q):
            c=(p+q[r])%m
            return c,q[r+1:]+q[:r]+(f[p],)
    return c,q[1:]+(f[p],)


def replay(intervals,w,values,m):
    f=tuple(values[f'F{i}'] for i in range(m)); marker=values['marker']
    assert sorted(f)==list(range(m)) and 0<=marker<m
    witnesses=[]
    for j,c in enumerate(intervals):
        k=values[f'k{j}']; q=(k,)*w; prev=c[0]
        p=[values[f'p{j}_{t}'] for t in range(len(c))]
        for t,x in enumerate(p):
            if t==0: assert len(set(q))==1 and x!=marker
            got,q=step(q,prev,x,f,marker)
            assert got==c[t],(j,t,c[t],got)
            prev=got
        witnesses.append({'k':k,'p':p,'terminal':q})
    return {'f':f,'marker':marker,'intervals':witnesses}


def solve(intervals,w,m=29,timeout=60000,gauge=True,seed=0):
    source=encode(intervals,w,m,gauge)
    cfg=Z.Z3_mk_config(); Z.Z3_set_param_value(cfg,b'timeout',str(timeout).encode())
    ctx=Z.Z3_mk_context(cfg); Z.Z3_del_config(cfg)
    s=Z.Z3_mk_solver(ctx); Z.Z3_solver_inc_ref(ctx,s)
    started=time.monotonic()
    try:
        Z.Z3_solver_from_string(ctx,s,(f'(set-option :smt.random_seed {seed})\n'+source).encode())
        code=Z.Z3_get_error_code(ctx)
        if code: raise RuntimeError(Z.Z3_get_error_msg(ctx,code).decode())
        ans=Z.Z3_solver_check(ctx,s)
        out={'status':{1:'SAT',-1:'UNSAT',0:'UNKNOWN'}[ans], 'width':w, 'modulus':m,
             'interval_count':len(intervals), 'seconds':time.monotonic()-started,
             'constraints_bytes':len(source),'seed':seed,'gauge':gauge}
        if ans==0: out['reason']=Z.Z3_solver_get_reason_unknown(ctx,s).decode()
        elif ans==1:
            md=Z.Z3_model_to_string(ctx,Z.Z3_solver_get_model(ctx,s)).decode()
            vals={k:int(v[2:],2 if v.startswith('#b') else 16) for k,v in re.findall(r'(?m)^([A-Za-z][A-Za-z0-9_]*)\s*->\s*(#[bx][0-9a-f]+)\s*$',md)}
            out['witness']=replay(intervals,w,vals,m)
        return out
    finally:
        Z.Z3_solver_dec_ref(ctx,s); Z.Z3_del_context(ctx)


def brute_support(c,w,f):
    m=len(f); states={(k,)*w for k in range(m)}; prev=c[0]
    for t,x in enumerate(c):
        ns=set()
        for q in states:
            if t in (0,len(c)-1) and len(set(q))!=1: continue
            for p in range(m):
                if t in (0,len(c)-1) and p==0: continue
                y,r=step(q,prev,p,f,0)
                if y==x: ns.add(r)
        states=ns;prev=x
    return bool(states)


def calibrate():
    rng=random.Random(49); checks=0; statuses={}; cases=[]
    for m in (3,5):
        for w in (2,3,4):
            perms=list(itertools.permutations(range(m)))
            traces=[(a,x,b,b) for a in range(1,m) for x in range(m) for b in range(1,m)]
            samples=[(a,) for a in traces] if m==3 else [(rng.choice(traces),) for _ in range(8)]
            samples += [tuple(rng.choice(traces) for _ in range(2)) for _ in range(12)]
            for cs in samples:
                expected=any(all(brute_support(c,w,f) for c in cs) for f in perms)
                for gauge in (False,True):
                    out=solve(cs,w,m,timeout=10000,gauge=gauge)
                    assert out['status']==('SAT' if expected else 'UNSAT'),(cs,w,m,out)
                    checks+=1;statuses[out['status']]=statuses.get(out['status'],0)+1
            cases.append((m,w,len(samples)))
    for w in (2,3,4):
        f=list(range(29));rng.shuffle(f); cs=[]
        for j in range(5):
            k=rng.randrange(29);q=(k,)*w;p=rng.randrange(1,29);a=(p+k)%29
            while a==0:p=rng.randrange(1,29);a=(p+k)%29
            a,q=step(q,a,p,f,0);c=[a];prev=a
            p=rng.choice([p for p in range(1,29) if (p+f[p])%29])
            for i in range(5*w+10):
                x,q=step(q,prev,p,f,0);c.append(x)
                if x!=0 and x==prev:break
                prev=x
            else: raise RuntimeError('plant did not repeat')
            cs.append(c)
        out=solve(cs,w,29,timeout=60000)
        assert out['status']=='SAT',(w,out)
        checks+=1;statuses['SAT']+=1
    return {'checks':checks,'statuses':statuses,'tiny_cases':cases,'z3':Z.Z3_get_full_version().decode()}


def anchor_pairs(corpus):
    result=[]
    for p in corpus['pages'][:56]:
        seq=p['indices'];last=None
        for i in range(1,len(seq)):
            if seq[i]==seq[i-1] and seq[i]!=0:
                if last is not None: result.append({'page':p['page'],'a':last,'b':i,'c':seq[last:i+1]})
                last=i
    return sorted(result,key=lambda x:(len(x['c']),x['page'],x['a']))


def main():
    ap=argparse.ArgumentParser();ap.add_argument('--corpus',default='resources/liber-primus/lp2-corpus.json');ap.add_argument('--fixture');ap.add_argument('--width',type=int,default=4);ap.add_argument('--count',type=int,default=6);ap.add_argument('--indices',nargs='+',type=int);ap.add_argument('--timeout',type=int,default=60000);ap.add_argument('--seed',type=int,default=0);ap.add_argument('--calibrate',action='store_true');ap.add_argument('--no-gauge',action='store_true');a=ap.parse_args()
    if a.calibrate:
        print(json.dumps(calibrate(),indent=2));return
    rows=json.loads(Path(a.fixture).read_text()) if a.fixture else anchor_pairs(json.loads(Path(a.corpus).read_text(encoding='utf-8')))
    subset=[rows[i] for i in a.indices] if a.indices is not None else rows[:a.count]
    out=solve([x['c'] for x in subset],a.width,timeout=a.timeout,gauge=not a.no_gauge,seed=a.seed)
    out.update({'pairs':[{k:v for k,v in x.items() if k!='c'} for x in subset],'z3':Z.Z3_get_full_version().decode()})
    print(json.dumps(out,indent=2))
if __name__=='__main__':main()
