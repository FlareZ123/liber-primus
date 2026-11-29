"""Phase-factored shared-edge QF_BV model of the terminal q8 common-cycle cipher.

47 complete p54 body words and ten-rune mandatory carry prefix constrain fit.
No p55 rune enters the constraints. Three-OOV budget, 40,751-form lexicon.
Requires a Z3 shared library (libz3.so.4 on Linux); no Python package required.
"""
import argparse, collections, ctypes, ctypes.util, functools, json, pathlib, random, re, time

SYM = '0123456789abcdefghijklmnopqrs'
ALPHA = 'F U TH O R C G W H N I J EO P X S T B E M L NG OE D A AE Y IA EA'.split()
A = {x:i for i,x in enumerate(ALPHA)}
A['IO'] = A['IA']; A['ING'] = A['NG']
P54 = 'rndl17oj gol l2r7f8 a5 pdp63 jao i3 g73 0q1gb 2bsi59s 5si 431e n78hl0o5b1 3brsak68 h1b eo57r j3dqnrkd ca24 q6j em6f jdbmn mgrm gla jlqop l 4qb 9k1eh 8db3s 6p7 efn5 1g m8c9dg sqh16 6oc 963ikjh2 qrmcq j5m2 ik4cd4nq en lqd fie7 560n4i ni73cm 83m hf 8so5ajebji jk 63g2eis46q'
P55 = 'l pja7 fh ej fc6n2p 0roh51 74 hs0eaj15d8lkc jfnrd0 h8c5 ci sia6e6f ifc22if 2m 5saj5e nb1 hia'
ADDED = 'akk1fr9f a9fgo4 7anf3j a9fg415gr9 d4ajif g3gai9g 0195gr9 i954qdgin p2i4sk h100i4f 5o49ok 3hf514o j3ha1f o9ok36 53o9 539f5r1f9iff a98ohagl hi8o1r4f 539f1jdgr9 hikia1i ni5idgr9 d4ifi41ogr9 d4ajokagq 57ifgr9 8of8if do4ohki g199ikl 5a451j0i4i95if'

def words(s):return [tuple(SYM.index(c) for c in w) for w in s.split()]

def variants(w):
    w=w.upper().replace('QU','CW').replace('V','U').replace('K','C').replace('Q','C').replace('Z','S')
    @functools.cache
    def rec(i):
        if i==len(w):return ((),)
        return tuple((A[t],)+v for n in (1,2,3) if len(t:=w[i:i+n])==n and t in A for v in rec(i+n))
    return rec(0)

def dictionary(path):
    D=collections.Counter()
    for w,n in re.findall(r'^([a-z]+)\s+(\d+)$',pathlib.Path(path).read_text(),re.M):
        for v in variants(w):D[v]+=int(n)
    for v in words(ADDED):D[v]+=1
    return D

def encode(p,pi,k,s):
    inv=[pi.index(x) for x in range(29)]; c=[]
    for x in p:
        if x==0:c.append(0)
        else:c.append(inv[(pi[x]+k[s])%29]);s=(s+1)%8
    return tuple(c)

def decode(c,pi,k,D):
    inv=[pi.index(x) for x in range(29)]; result=set()
    def walk(i,s,p):
        if i==len(c):
            if p in D:result.add(p)
            return
        if c[i]==0:walk(i+1,s,p+(0,))
        x=inv[(pi[c[i]]-k[s])%29]
        if x:walk(i+1,(s+1)%8,p+(x,))
    for s in range(8):walk(0,s,())
    return result

def action(pi,k):
    inv=[pi.index(x) for x in range(29)]
    a=[tuple(inv[(pi[x]+v)%29] for x in range(29)) for v in k]
    return min(tuple(a[i:]+a[:i]) for i in range(8))

def local(w,c):
    maps=[{} for _ in range(8)]; rev=[{} for _ in range(8)]; fixed=[None]*8
    edges=[];j=0
    for p,x in zip(w,c):
        if p==0:
            if x!=0:return None
            continue
        same=p==x;m=maps[j];r=rev[j]
        if (p in m and m[p]!=x) or (x in r and r[x]!=p) or (fixed[j] is not None and fixed[j]!=same):return None
        m[p]=x;r[x]=p;fixed[j]=same;edges.append((p,x,j));j=(j+1)%8
    for m,fix in zip(maps,fixed):
        if fix is False:
            for p in m:
                x=m[p];n=1
                while x in m and x!=p and n<29:x=m[x];n+=1
                if x==p and n<29:return None
    for a in range(8):
        for b in range(a):
            m,n=maps[a],maps[b]
            for x in m.keys() & n.keys():
                y,z=m[x],n[x]
                if y in n and z in m and n[y]!=m[z]:return None
    return edges

def bv(x,n=5):return f'(_ bv{x} {n})'
def OR(xs):
    xs=list(xs);return 'false' if not xs else xs[0] if len(xs)==1 else '(or '+' '.join(xs)+')'
def AND(xs):
    xs=list(xs);return 'true' if not xs else xs[0] if len(xs)==1 else '(and '+' '.join(xs)+')'

def build(C,D,ms,budget,oracle=None,seed=3301):
    by=collections.defaultdict(list)
    for w in sorted(D):by[len(w)].append(w)
    E=set();options=[];stats=[]
    t=time.monotonic()
    for g,c in enumerate(C):
        opts=set();nd=0
        for w in by[len(c)+(g==47)]:
            e=local(w,c)
            if e is None:continue
            nd+=1
            opts.add(frozenset(e))
        so=sorted(opts,key=lambda q:(len(q),sorted(q)))
        minimal=[];earlier=set()
        for q in so:
            if frozenset() in earlier or any(q-{e} in earlier for e in q):continue
            minimal.append(q);earlier.add(q);E.update(q)
        options.append(minimal);stats.append([g,len(c),nd,len(opts),len(minimal)])
    out=['(set-logic QF_BV)',f'(set-option :timeout {ms})',f'(set-option :sat.random_seed {seed})','(set-option :produce-models true)'];emit=out.append
    P=[f'a{i}' for i in range(29)];K=[f'k{i}' for i in range(8)]
    for x in P+K:
        emit(f'(declare-fun {x} () (_ BitVec 5))');emit(f'(assert (bvult {x} {bv(29)}))')
    emit(f'(assert (= a0 {bv(0)}))');emit('(assert (distinct '+' '.join(P)+'))');emit(f'(assert (= k0 {bv(1)}))');emit('(assert '+OR(f'(distinct k{i} k{i+4})' for i in range(4))+')')
    emit(f'(define-fun sub29 ((a (_ BitVec 5)) (b (_ BitVec 5))) (_ BitVec 5) (ite (bvuge a b) (bvsub a b) (bvadd (bvsub a b) {bv(29)})))')
    for p,x in sorted({(p,x) for p,x,j in E}):
        emit(f'(define-fun d{p}_{x} () (_ BitVec 5) (sub29 a{x} a{p}))')
    def name(e,g):return 'e%d_%d_%d_%d'%(g,*e)
    def key_at(phase):
        return f'(ite (= {phase} {bv(0,3)}) k0 '+''.join(f'(ite (= {phase} {bv(i,3)}) k{i} ' for i in range(1,7))+'k7'+')'*7
    sup=[]
    for g,opts in enumerate(options):
        st=f't{g}';emit(f'(declare-fun {st} () (_ BitVec 3))')
        for j in sorted({j for q in opts for p,x,j in q}):
            emit(f'(define-fun t{g}_{j} () (_ BitVec 5) {key_at(f"(bvadd {st} {bv(j,3)})")})')
        for p,x,j in sorted({e for q in opts for e in q}):
            q=name((p,x,j),g);emit(f'(declare-fun {q} () Bool)');emit(f'(assert (= {q} (= d{p}_{x} t{g}_{j})))')
        s=f's{g}';emit(f'(declare-fun {s} () Bool)');emit(f'(assert (=> {s} '+OR(AND(name(e,g) for e in sorted(q)) for q in opts)+'))')
        if g==47:emit(f'(assert {s})')
        else:sup.append(s)
    emit('(assert (bvuge (bvadd '+' '.join(f'(ite {s} {bv(1,6)} {bv(0,6)})' for s in sup)+f') {bv(47-budget,6)}))')
    if oracle:
        for x,v in zip(P+K,oracle[0]+oracle[1]):
            if v is not None:emit(f'(assert (= {x} {bv(v)}))')
    emit('(check-sat)')
    print('formula',len(E),'shared relative edge types',sum(len(o) for o in options),'options',time.monotonic()-t,'seconds',flush=True)
    print('domains',stats,flush=True)
    return '\n'.join(out)+'\n',P+K,stats

def run_z3(src,names):
    lib=ctypes.CDLL(ctypes.util.find_library('z3') or 'libz3.so.4');ptr=ctypes.c_void_p
    lib.Z3_mk_config.restype=ptr;lib.Z3_mk_context.argtypes=[ptr];lib.Z3_mk_context.restype=ptr
    lib.Z3_del_config.argtypes=[ptr];lib.Z3_del_context.argtypes=[ptr]
    lib.Z3_eval_smtlib2_string.argtypes=[ptr,ctypes.c_char_p];lib.Z3_eval_smtlib2_string.restype=ctypes.c_char_p
    cfg=lib.Z3_mk_config();ctx=lib.Z3_mk_context(cfg);lib.Z3_del_config(cfg)
    t=time.monotonic();r=lib.Z3_eval_smtlib2_string(ctx,src.encode()).decode().strip();secs=time.monotonic()-t
    print('solver',r,secs,flush=True);vals=None
    if r=='sat':
        out=lib.Z3_eval_smtlib2_string(ctx,('(get-value ('+' '.join(names)+'))').encode()).decode();pairs=re.findall(r'\((\w+) (#b[01]+|#x[0-9a-f]+)\)',out);tab={n:int(v[2:],2 if v[1]=='b' else 16) for n,v in pairs};vals=[tab[n] for n in names]
    elif r=='unknown':print(lib.Z3_eval_smtlib2_string(ctx,b'(get-info :reason-unknown)').decode(),flush=True)
    lib.Z3_del_context(ctx);return r,secs,vals

def main():
    ap=argparse.ArgumentParser();ap.add_argument('--lex',required=True);ap.add_argument('--seed',type=int,default=3301);ap.add_argument('--ms',type=int,default=600000);ap.add_argument('--budget',type=int,default=3);ap.add_argument('--original',action='store_true');ap.add_argument('--oracle',action='store_true');ap.add_argument('--out',required=True);ap.add_argument('--oracle-pi',action='store_true');ap.add_argument('--oracle-k',action='store_true');a=ap.parse_args()
    D=dictionary(a.lex);print('dictionary',len(D),flush=True);assert len(D)==40751
    orig=words(P54);hold=words(P55);assert len(orig)==48 and sum(map(len,orig))==223 and len(hold)==17 and sum(map(len,hold))==76
    full=orig[:-1]+[orig[-1]+hold[0]]+hold[1:];assert len(full)==64 and sum(map(len,full))==299
    truth=None;key=None
    if a.original:C=full
    else:
        rng=random.Random(a.seed);by=collections.defaultdict(list)
        for w in sorted(D):by[len(w)].append(w)
        truth=[rng.choices(by[len(c)],weights=[D[w] for w in by[len(c)]],k=1)[0] for c in full]
        for i in (12,30):
            while True:
                v=tuple(rng.randrange(1,29) for _ in truth[i])
                if v not in D:truth[i]=v;break
        pi=[0]+rng.sample(list(range(1,29)),28);k=[1]+[rng.randrange(29) for _ in range(7)];assert any(k[i]!=k[i+4] for i in range(4))
        starts=[rng.randrange(8) for _ in truth];C=[encode(w,pi,k,s) for w,s in zip(truth,starts)];key=(pi,k)
        assert all(w in decode(c,pi,k,D) for i,(w,c) in enumerate(zip(truth,C)) if i not in (12,30))
    training=C[:47]+[C[47][:10]]
    oracle=key if a.oracle else (key[0],[None]*8) if a.oracle_pi else ([None]*29,key[1]) if a.oracle_k else None
    src,names,stats=build(training,D,a.ms,a.budget,oracle,a.seed)
    print('SMT bytes',len(src),flush=True)
    status,secs,v=run_z3(src,names);res={'status':status,'seconds':secs,'seed':a.seed,'original':a.original,'oracle':a.oracle,'oracle_pi':a.oracle_pi,'oracle_k':a.oracle_k,'dictionary':len(D),'domains':stats}
    if v:
        pi,k=v[:29],v[29:];dec=[decode(c,pi,k,D) for c in C]
        supported=sum(bool(d) for d in dec[:47]);assert supported>=47-a.budget
        prefix_supported=any(p[:10] in {w[:10] for w in D if len(w)==11} for p in decode_prefix(training[-1],pi,k,D))
        assert prefix_supported
        res.update(pi=pi,k=k,train_supported=supported,held_support=sum(bool(d) for d in dec[47:]),held_decoded=[[''.join(SYM[x] for x in w) for w in sorted(ds)] for ds in dec[47:]])
        if truth is not None:res.update(exact=action(pi,k)==action(*key),held_truth=sum(t in d for t,d in zip(truth[47:],dec[47:])),train_truth=sum(t in d for t,d in zip(truth[:47],dec[:47])))
    pathlib.Path(a.out).write_text(json.dumps(res,indent=2)+'\n');print(json.dumps(res),flush=True)

def decode_prefix(c,pi,k,D):
    return decode(c,pi,k,{w[:10] for w in D if len(w)==11})

if __name__=='__main__':main()
