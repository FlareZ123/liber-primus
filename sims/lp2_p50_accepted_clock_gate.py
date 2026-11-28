"""Exact latent accepted-event vs printed-event p50 gate (iid state model).
Dependencies: NumPy, SciPy, Numba. Read canonical corpus and grid or pass JSON of
extracted original event offsets/bytes for a reproducible local core execution.
"""
import json, sys
from pathlib import Path
import numpy as np
from numba import njit
from scipy.optimize import minimize_scalar

V = 29

@njit
def backward(weights_eq, weights_neq, mask, N, r_open):
    """All starting phases, exact silent-gap geometric closure; scaled log result."""
    P = len(mask); h = N-V
    r = np.ones(P)
    r[mask] = r_open
    den = N-r
    direct_eq = (1-r)/den
    direct_neq = (V-1)/den
    enter_hidden = h/den
    hidden_cont = (h-r)/den
    leave_hidden = V/den
    product = np.prod(hidden_cont)
    beta = np.ones(P)
    current = np.empty(P)
    logscale = 0.
    for i in range(len(weights_eq)-1, -1, -1):
        e, q = weights_eq[i], weights_neq[i]
        hidden_factor = (e+(V-1)*q)/V
        temp = 0.
        for j in range(P-1,-1,-1):
            nxt = (j+1)%P
            temp = leave_hidden[j]*hidden_factor*beta[nxt]+hidden_cont[j]*temp
        temp /= 1-product
        for j in range(P-1,-1,-1):
            nxt = (j+1)%P
            current[j] = (e*direct_eq[j]+q*direct_neq[j])*beta[nxt]+enter_hidden[j]*temp
            temp = leave_hidden[j]*hidden_factor*beta[nxt]+hidden_cont[j]*temp
        scale = np.max(current)
        if scale == 0:
            return np.full(P,-np.inf)
        logscale += np.log(scale)
        beta,current = current/scale,beta
    return np.log(beta)+logscale


def loglik(events,mask,N,r):
    e=events.astype(float)
    return backward(e,1-e,mask,N,r)


def source_scores(events,mask,N,r):
    clock=np.arange(len(events))%len(mask)
    rr=np.where(mask[clock],r,1.)
    q=(N-V*rr)/(V*(N-rr))
    return np.where(events,np.log(q),np.log1p(-q))


def uniform(events):
    p=events.mean()
    return np.where(events,np.log(p),np.log1p(-p))


def exact_controls():
    for N,mask,r in [(31,np.array([True,False,True]),.25),(35,np.array([False,True,False,False]),0.)]:
        P=len(mask); h=N-V; rr=np.where(mask,r,1.)
        H=np.zeros((P,P)); E=np.zeros((P,P)); L=np.zeros((P,P)); D=np.zeros((P,P)); J=np.zeros((P,P))
        for j,x in enumerate(rr):
            k=(j+1)%P; den=N-x
            H[j,k]=(h-x)/den; E[j,k]=h/den; L[j,k]=V/den
            D[j,k]=(1-x)/den; J[j,k]=(V-1)/den
        B=E@np.linalg.solve(np.eye(P)-H,L)
        R=D+B/V; C=J+B*(V-1)/V
        assert np.max(abs((R+C).sum(axis=1)-1))<1e-14
        for seq in ([1,0,1,0,0],[0]*30,[1]*3,[0,1,0,0,1,1,0]):
            beta=np.ones(P)
            for x in seq[::-1]: beta=(R if x else C)@beta
            assert np.max(abs(loglik(np.array(seq,bool),mask,N,r)-np.log(beta)))<1e-11
        weights=np.array([1.,2.,3.,.5,1.5]); z=np.ones(P)
        for w in weights[::-1]:z=(w*R+C)@z
        assert np.max(abs(backward(weights,np.ones(5),mask,N,r)-np.log(z)))<1e-11
    m=np.zeros(256,bool); e=np.array([1,0,0,0,1,0],bool)
    assert np.max(abs(loglik(e,m,35,0)-source_scores(e,m,35,0).sum()))<1e-11
    return 11


def mgf_bound(mask,output_mask,N,r,target):
    w=np.ones(len(output_mask))
    def fn(theta):
        e=np.where(output_mask,np.exp(theta),1.)
        return float(np.max(backward(e,w,mask,N,r))-theta*target)
    opt=minimize_scalar(fn,bounds=(0,5),method='bounded',options={'xatol':1e-6})
    return {'theta':float(opt.x),'upperBound':float(np.exp(opt.fun))}


def fit_grid(events,mask,cut):
    a=events[:cut]
    records=[]
    for N in range(30,43):
        for r in (0.,.25,.5,.75,1.):
            ll=loglik(a,mask,N,r)
            records.append({'N':N,'r':r,'phase0':float(ll[0]),'bestPhase':int(np.argmax(ll)),
                            'best':float(ll.max()),'visible':float(source_scores(a,mask,N,r).sum())})
    out={}
    for name,score in [('acceptedPhase0','phase0'),('acceptedAllPhase','best'),('printedPhase0','visible')]:
        x=max(records,key=lambda a:a[score]); N,r=x['N'],x['r']
        phase=x['bestPhase'] if name=='acceptedAllPhase' else 0
        if name=='printedPhase0':
            s=source_scores(events,mask,N,r); full=float(s.sum()); train=float(s[:cut].sum())
        else:
            full=float(loglik(events,mask,N,r)[phase]); train=float(loglik(a,mask,N,r)[phase])
        out[name]={'N':N,'r':r,'phase':phase,'fit':train,'holdout':full-train,'full':full}
    out['uniform']={'fit':float(uniform(a).sum()),'holdout':float(np.where(events[cut:],np.log(a.mean()),np.log1p(-a.mean())).sum())}
    return out


def analyze(events,table,cut=9639):
    assert len(events)==12955 and events.sum()==86 and len(table)==256
    m0=table<60; mD=table<10
    assert m0.sum()==60 and mD.sum()==5
    output={'exactControls':exact_controls(),'splitTransitionIndex':cut,'masks':{}}
    for name,mask in [('leadingZero',m0),('smallDecimal',mD)]:
        omask=mask[np.arange(len(events))%256]
        target=int((events&omask).sum())
        fit=fit_grid(events,mask,cut)
        N,r=(35,0.) if name=='smallDecimal' else (fit['printedPhase0']['N'],fit['printedPhase0']['r'])
        ll=loglik(events,mask,N,r)
        printed=source_scores(events,mask,N,r)
        out={'opportunities':int(omask.sum()),'hits':target,'fitGrid':fit,'fixedModel':{'N':N,'r':r,
             'acceptedPhase0':float(ll[0]),'acceptedBestPhase':int(np.argmax(ll)),'acceptedBest':float(ll.max()),'printedPhase0':float(printed.sum()),
             'acceptedWorstPhaseChernoff':mgf_bound(mask,omask,N,r,target)}}
        output['masks'][name]=out
    return output


def main():
    root=Path(__file__).resolve().parents[1]
    if len(sys.argv)>1:
        raw=json.loads(Path(sys.argv[1]).read_text()); tape=np.zeros(raw['n']-1,bool);tape[raw['events']]=True;table=np.array(raw['bytes'])
    else:
        c=json.loads((root/'resources/liber-primus/lp2-corpus.json').read_text(encoding='utf-8'))
        g=json.loads((root/'resources/liber-primus/lp2-grid-256.json').read_text(encoding='utf-8'))
        a=np.array([r for p in c['pages'] if p['page']<56 for r in p['indices']]); tape=a[1:]==a[:-1]
        table=np.array([b for p in g['pages'] for b in p['bytes']])
    print(json.dumps(analyze(tape,table),indent=2))

if __name__=='__main__': main()
