"""LP2 weighted strict-nonrepeat observation kernels, exact equivalence and fit.

Run: python sims/lp2_nonuniform_projection_gate.py [corpus path]
Dependencies: NumPy, SciPy, SymPy. Fit p0..39; hold out p40..55.
"""
from pathlib import Path
from fractions import Fraction as F
import json
import sys
import numpy as np
from scipy.optimize import minimize
from scipy.special import expit, softmax


def counts(frames):
    tape = np.concatenate([np.asarray(frame, dtype=int) for frame in frames])
    a, b = tape[:-1], tape[1:]
    return tuple(np.bincount(x, minlength=29).astype(float)
                 for x in (a, b, a[a == b]))


def kernel(w, k):
    return (np.tile(w, (len(w), 1)) - np.diag(k)) / (1-k)[:, None]


def deletion_parameters(w, lam):
    """Construct exact selective-deletion rival to singleton silent alphabet."""
    v = len(w)
    c = (v-1)/(v-lam)
    k = [lam*x for x in w]
    p = [1-c*(1-x) for x in k]
    q = [a/b for a,b in zip(k,p)]
    return p, q


def rational_controls():
    """Direct exact absorption via rational matrix inverse; no model formula in solver."""
    from sympy import Matrix, eye, diag, Rational
    profiles = [([F(1,6),F(2,6),F(3,6)],F(2,3),[F(1,3)]),
                ([F(1,10),F(2,10),F(3,10),F(4,10)],F(3,5),[F(1,10),F(3,10)]),
                ([F(1,3)]*3,F(3,4),[F(1,12)]*3)]
    for w,lam,silent in profiles:
        n=len(w); p_hidden=[lam*x for x in w]+silent
        assert sum(p_hidden)==1
        p,q=deletion_parameters(w,lam)
        assert sum(p)==1 and all(0<x<=1 for x in q)
        def chain(probs):
            return Matrix([[Rational(0 if i==j else probs[j]/(1-probs[i]))
                            for j in range(len(probs))] for i in range(len(probs))])
        h=chain(p_hidden); V=h[:n,:n]; S=h[:n,n:]; H=h[n:,n:]; U=h[n:,:n]
        hidden=V+S*(eye(len(silent))-H).inv()*U
        d=chain(p); keep=diag(*map(Rational,q)); delete=eye(n)-keep
        observed=(eye(n)-d*delete).inv()*d*keep
        expected=Matrix([[(Rational(w[j])-int(i==j)*Rational(lam*w[i]))/Rational(1-lam*w[i])
                          for j in range(n)] for i in range(n)])
        assert hidden==observed==expected
        first_hidden=Matrix(1,len(p_hidden),list(map(Rational,p_hidden)))
        first_hidden=first_hidden[:,:n]+first_hidden[:,n:]*(eye(len(silent))-H).inv()*U
        p_row=Matrix(1,n,list(map(Rational,p)))
        first_delete=p_row*keep+p_row*delete*observed
        assert first_hidden==first_delete==Matrix(1,n,list(map(Rational,w)))
    p=np.array([.1,.2,.3,.4]); t=.7
    f=p*(1-p)/(1-t*p); w=f/f.sum(); k=t*p
    assert np.ptp(k/w)>.05
    return len(profiles)


def unpack(theta, mode):
    p=softmax(np.r_[theta[:-1],0.]); t=expit(theta[-1]); k=t*p
    if mode=='hidden':
        return p,t,p,k
    f=p*(1-p)/(1-k)
    return p,t,f/f.sum(),k


def objective(theta, stats, mode):
    row,col,diag=stats
    p,t,w,k=unpack(theta,mode); a=1-k
    delta=w-k
    if np.any(delta<=0) or np.any(w<=0):
        return np.inf,np.zeros_like(theta)
    ll=np.dot(col-diag,np.log(w))+np.dot(diag,np.log(delta))-np.dot(row,np.log(a))
    gw=(col-diag)/w+diag/delta
    gk=-diag/delta+row/a
    if mode=='hidden':
        gp=gw+t*gk; gt=np.dot(gk,p)
    else:
        f=p*(1-p)/a
        gf=(gw-np.dot(gw,w))/f.sum()
        gp=gf*(1-2*p+t*p*p)/(a*a)+t*gk
        gt=np.dot(gf,p*p*(1-p)/(a*a))+np.dot(gk,p)
    grad=np.r_[p[:-1]*(gp[:-1]-np.dot(gp,p)),gt*t*(1-t)]
    return -ll,-grad


def loglik(stats,w,k):
    row,col,diag=stats
    return float(np.dot(col-diag,np.log(w))+np.dot(diag,np.log(w-k))-np.dot(row,np.log1p(-k)))


def fit(stats, mode):
    row,col,diag=stats; n=row.sum(); v=len(row)
    t=(1-v*diag.sum()/n)/(1-diag.sum()/n)
    theta=np.r_[np.zeros(v-1),np.log(t/(1-t))]
    from scipy.optimize import check_grad
    z=theta+np.linspace(-.2,.2,v)
    f=lambda x: objective(x,stats,mode)[0]/n
    g=lambda x: objective(x,stats,mode)[1]/n
    assert check_grad(f,g,z)<3e-6
    starts=[theta,theta+np.linspace(-.3,.3,v),theta+np.linspace(.3,-.3,v)]
    opt=[minimize(lambda x: (f(x),g(x)),x,jac=True,method='BFGS',options={'gtol':1e-10,'maxiter':1000}) for x in starts]
    best=min(opt,key=lambda x:x.fun)
    assert np.max(np.abs(g(best.x)))<2e-7
    assert max(x.fun for x in opt)-best.fun<1e-9
    p,t,w,k=unpack(best.x,mode)
    return {'p':p,'t':t,'w':w,'k':k,'fit':loglik(stats,w,k),'gradient_inf':float(np.max(np.abs(g(best.x))))}


def kl(w,k,W,K):
    a,b=kernel(w,k),kernel(W,K)
    pi=w*(1-k); pi/=pi.sum()
    return float(np.sum(pi[:,None]*a*np.log(a/b)))


def run(train,hold,all_stats):
    n=all_stats[0].sum(); assert n==12955 and all_stats[2].sum()==86
    assert train[0].sum()==9639 and hold[0].sum()==3315
    result={'rational_controls':rational_controls(),'scopes':{}}
    for name,stats,test in [('fit_hold',train,hold),('all',all_stats,all_stats)]:
        v=len(stats[0]); r=stats[2].sum()/stats[0].sum()
        t=(1-v*r)/(1-r); w=np.full(v,1/v)
        models={'uniform':{'p':w,'t':t,'w':w,'k':t*w,'fit':loglik(stats,w,t*w)},
                'weighted_hidden':fit(stats,'hidden'),'fixed_deletion':fit(stats,'delete')}
        for m in models.values(): m['evaluation']=loglik(test,m['w'],m['k'])
        h,d=models['weighted_hidden'],models['fixed_deletion']
        P,Q=deletion_parameters(h['w'].tolist(),h['t'])
        P,Q=np.array(P),np.array(Q); K=P*Q; f=K*(1-P)/(1-K); W=f/f.sum()
        assert np.max(np.abs(kernel(h['w'],h['k'])-kernel(W,K)))<1e-14
        models['equivalent_selective_deletion']={'p':P,'keep':Q,'w':W,'k':K,'fit':loglik(stats,W,K),'evaluation':loglik(test,W,K)}
        result['scopes'][name]={'models':models,'hidden_to_fixed_KL_per_transition':kl(h['w'],h['k'],d['w'],d['k']),
            'fixed_to_hidden_KL_per_transition':kl(d['w'],d['k'],h['w'],h['k']),
            'conditional_zero_gap_hidden':h['t'],'conditional_zero_gap_selective':h['t']*(v-h['t'])/(v-1)}
    return result


def main():
    default=Path(__file__).resolve().parents[1]/'resources/liber-primus/lp2-corpus.json'
    corpus=json.loads(Path(sys.argv[1] if len(sys.argv)>1 else default).read_text(encoding='utf-8'))
    pages=[p for p in corpus['pages'] if p['page']<56 and p['indices']]
    assert len(pages)==55
    a=[p['indices'] for p in pages if p['page']<40]; b=[p['indices'] for p in pages if p['page']>=40]
    output=run(counts(a),counts(b),counts(a+b))
    print(json.dumps(output,default=lambda x:x.tolist() if isinstance(x,np.ndarray) else float(x),indent=2))

if __name__=='__main__': main()
