"""Exact sparse-zero strict redraw ring solver with lazy necessary interval constraints.
Uses libz3 through its public SMT-LIB evaluator. No text statistics in the search.
"""
from __future__ import annotations
import argparse
import ctypes as ct
import ctypes.util
import json
import re
import time
from pathlib import Path

Q = 13
ALL = (1 << Q) - 1

def rot(s: int, n: int) -> int:
    n %= Q
    return ((s << n) | (s >> (Q - n))) & ALL

class Solver:
    def __init__(self, timeout_ms: int):
        name = ctypes.util.find_library('z3') or 'libz3.so.4'
        self.lib = ct.CDLL(name)
        z = self.lib
        z.Z3_mk_config.restype = ct.c_void_p
        z.Z3_mk_context.argtypes = [ct.c_void_p]
        z.Z3_mk_context.restype = ct.c_void_p
        z.Z3_del_config.argtypes = [ct.c_void_p]
        z.Z3_del_context.argtypes = [ct.c_void_p]
        z.Z3_eval_smtlib2_string.argtypes = [ct.c_void_p, ct.c_char_p]
        z.Z3_eval_smtlib2_string.restype = ct.c_char_p
        cfg = z.Z3_mk_config()
        self.ctx = z.Z3_mk_context(cfg)
        z.Z3_del_config(cfg)
        self.eval(f'(set-option :timeout {timeout_ms})(set-option :produce-models true)(set-logic QF_BV)')

    def eval(self, text: str) -> str:
        return self.lib.Z3_eval_smtlib2_string(self.ctx, text.encode()).decode().strip()

    def close(self) -> None:
        self.lib.Z3_del_context(self.ctx)


def bv(v: int, w: int) -> str:
    return f'(_ bv{v} {w})'


def init(s: Solver, Z: int, closure: bool = True) -> None:
    lines = []
    for j in range(Q):
        lines.append(f'(declare-const d{j} (_ BitVec 5))')
        lines.append(f'(assert (bvule d{j} {bv(28, 5)}))')
        lines.append(f'(assert {"" if Z >> j & 1 else "(not "}(= d{j} {bv(0, 5)}){"" if Z >> j & 1 else ")"})')
    # The largest sum is 13*28=364, so nine bits are sufficient.
    sumterm = '(bvadd ' + ' '.join(f'((_ zero_extend 4) d{j})' for j in range(Q)) + ')'
    if closure: lines.append(f'(assert (= (bvurem {sumterm} {bv(29, 9)}) {bv(0, 9)}))')
    for x in range(1,29):
        bits = [f'(ite (= d{j} {bv(x,5)}) #b1 #b0)' for j in range(Q-1,-1,-1)]
        lines.append(f'(define-fun m{x} () (_ BitVec {Q}) (concat {" ".join(bits)}))')
    s.eval('\n'.join(lines))


def add_span(s: Solver, d: list[int], Z: int, a: int, b: int, tag: int) -> None:
    # A backward path certificate: each selected node has a selected legal predecessor.
    # This is existentially equivalent to reachability, but avoids requiring the whole reachable set.
    assert d[a] == d[b] == 0 and a < b
    start = rot(Z,2)
    prev = ['true' if start>>j&1 else 'false' for j in range(Q)]
    lines = []
    for i in range(a+1,b+1):
        x=d[i]
        nxt=[]
        for j in range(Q):
            direct=(j-1)%Q;skip=(j-2)%Q
            if not x and not (Z>>skip&1): nxt.append('false');continue
            if x:
                terms=[]
                if prev[direct]!='false':terms.append(prev[direct])
                if not (Z>>skip&1) and prev[skip]!='false':terms.append(f'(and {prev[skip]} (= d{skip} {bv(x,5)}))')
                if not terms:nxt.append('false');continue
                expr=terms[0] if len(terms)==1 else '(or '+' '.join(terms)+')'
            else:expr=prev[skip]
            if expr=='false':nxt.append('false');continue
            new=f's{tag}_{i}_{j}';nxt.append(new)
            lines.append(f'(declare-const {new} Bool)(assert (=> {new} {expr}))')
        prev=nxt
    lines.append('(assert (or '+' '.join(prev)+'))')
    s.eval('\n'.join(lines))


def mask_of(D: list[int]) -> list[int]:
    M = [0]*29
    for j,v in enumerate(D): M[v] |= 1 << j
    return M


def propagate(d: list[int], M: list[int], a: int, b: int, initial: int) -> int:
    S = initial
    for i in range(a,b):
        x = d[i]
        S = rot(S,1) | rot(S & M[x],2) if x else rot(S & M[0],2)
        if not S: break
    return S


def reject_witness(d: list[int], repeats: list[int], gaps: list[tuple[int,int]], D: list[int]) -> tuple[int,int] | None:
    M = mask_of(D)
    initial = rot(M[0],2)
    # Cheapest necessary conditions first.
    for a,b in gaps:
        if not propagate(d,M,a+1,b+1,initial): return a,b
    # Connected reachability cannot be replaced by independent interval feasibility.
    S = initial
    for idx,(a,b) in enumerate(zip(repeats,repeats[1:])):
        S = propagate(d,M,a+1,b+1,S)
        if not S:
            # Find the shortest suffix of this repeat sequence that is independently impossible.
            for aa in reversed(repeats[:idx+1]):
                if not propagate(d,M,aa+1,b+1,initial): return aa,b
            raise RuntimeError('missing connected failure witness')
    return None


def model(s: Solver) -> tuple[str,list[int] | None]:
    status = s.eval('(check-sat)')
    if status != 'sat': return status,None
    text = s.eval('(get-value ('+' '.join(f'd{j}' for j in range(Q))+'))')
    pairs = re.findall(r'\(d(\d+) #b([01]+)\)',text)
    if len(pairs) != Q: raise RuntimeError('invalid model '+text)
    D = [0]*Q
    for j,v in pairs: D[int(j)] = int(v,2)
    return status,D


def block(s: Solver, D: list[int]) -> None:
    s.eval('(assert (not (and '+' '.join(f'(= d{j} {bv(v,5)})' for j,v in enumerate(D))+')))')


def search(c: list[int], Z: int, max_seconds: float, max_legal: int, timeout_ms: int) -> dict:
    d = [-1] + [(b-a)%29 for a,b in zip(c,c[1:])]
    repeats = [i for i,v in enumerate(d) if v == 0]
    gaps = sorted(zip(repeats,repeats[1:]),key=lambda ab:ab[1]-ab[0])
    if not repeats: raise RuntimeError('no repeat event')
    s = Solver(timeout_ms)
    init(s,Z,False)
    start = time.monotonic()
    spans: set[tuple[int,int]] = set()
    legal: list[list[int]] = []
    models = 0
    status = 'not started'
    try:
        # Independent gaps with at most 29 interior transitions and no all-normal path.
        for a,b in gaps:
            if b-a-1<=29 and not rot(Z,b-a+1)&Z:
                add_span(s,d,Z,a,b,len(spans));spans.add((a,b))
        print(json.dumps({'Z':Z,'initialSpans':len(spans),'repeats':len(repeats)}),flush=True)
        while time.monotonic()-start<max_seconds and len(legal)<max_legal:
            status,D = model(s)
            if status!='sat': break
            assert D is not None and mask_of(D)[0]==Z
            models += 1
            w = reject_witness(d,repeats,gaps,D)
            if w is None:
                # Close the ring only after a complete phase path exists.
                if sum(D)%29 != 0:
                    sumterm='(bvadd '+' '.join(f'((_ zero_extend 4) d{j})' for j in range(Q))+')'
                    s.eval(f'(assert (= (bvurem {sumterm} {bv(29, 9)}) {bv(0, 9)}))')
                    continue
                legal.append(D)
                print(json.dumps({'Z':Z,'legal':len(legal),'D':D,'models':models,'spans':len(spans),'seconds':round(time.monotonic()-start,3)}),flush=True)
                block(s,D)
            else:
                if w in spans: raise RuntimeError('solver violated an asserted span')
                add_span(s,d,Z,*w,len(spans));spans.add(w)
                if models%10==0: print(json.dumps({'Z':Z,'models':models,'spans':len(spans),'legal':len(legal),'seconds':round(time.monotonic()-start,3)}),flush=True)
        if status=='sat': status='legal cap' if len(legal)>=max_legal else 'wall cap'
        return {'Z':Z,'status':status,'models':models,'legal':legal,'spans':sorted(spans),'seconds':round(time.monotonic()-start,3)}
    finally:
        s.close()


def main() -> None:
    ap = argparse.ArgumentParser()
    ap.add_argument('packed',type=Path)
    ap.add_argument('mask',type=int)
    ap.add_argument('--seconds',type=float,default=900)
    ap.add_argument('--legal-cap',type=int,default=1000)
    ap.add_argument('--check-ms',type=int,default=120000)
    args=ap.parse_args()
    c=[int(ch,29) for ch in ''.join(args.packed.read_text().split())]
    h=2166136261
    for v in c:h=((h^v)*16777619)&0xffffffff
    assert len(c)==12956 and h==4267951341
    print(json.dumps({'result':search(c,args.mask,args.seconds,args.legal_cap,args.check_ms)}),flush=True)

if __name__=='__main__':main()
