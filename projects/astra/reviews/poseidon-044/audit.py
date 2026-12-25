"""Independent layout check, reusing the installed ship survey and triangle distance kernel."""
from pathlib import Path
from functools import lru_cache
import ctypes as ct
import numpy as np
import json, sys, subprocess as sp, tempfile, itertools

src=Path(__file__).resolve().parent
base=src.parent/'hades-043'
def survey(root):
    sp.run(['node',str(src/'verify.mjs'),str(root)],check=True)
    sp.run(['node',str(base/'survey.mjs'),str(root),'--live'],check=True)
    sp.run(['c++','-std=c++17','-O3','-fPIC','-shared',str(base/'clearance.cpp'),'-o',str(root/'measure.so')],check=True)
    gap=ct.CDLL(str(root/'measure.so')).gap
    vec=np.ctypeslib.ndpointer(dtype='float64',flags=['C_CONTIGUOUS'])
    gap.argtypes=[vec,ct.c_int,vec,ct.c_int,vec];gap.restype=None
    @lru_cache(None)
    def mesh(name):
        return np.fromfile(root/(name+'.bin'),dtype=np.float64).reshape(-1,3,3)
    def tr(k):return mesh(k) if isinstance(k,str) else k
    def merged(*args):return np.vstack(list(map(tr,args)))
    def prism(box):
        xyz=np.array(list(itertools.product([-.5,.5],repeat=3)))*box[3:]+box[:3]
        return xyz[np.array([[0,1,3],[0,2,3],[4,5,7],[4,6,7],[0,1,5],[0,4,5],[2,3,7],[2,6,7],[0,2,6],[0,4,6],[1,3,7],[1,5,7]])]
    def dist(a,b):
        x,y=np.ascontiguousarray(tr(a)),np.ascontiguousarray(tr(b))
        assert len(x) and len(y)
        r=np.empty(7)
        gap(x,len(x),y,len(y),r)
        return round(float(r[0]),4)
    def route(points,w):
        return merged(*(prism([*(a+b)/2,*(abs(a-b)+w)]) for a,b in zip(points,points[1:])))
    d=json.loads((root/'geometry.json').read_text())
    r=json.loads((root/'drawing.json').read_text())
    p=np.array(r['pilot'])
    assert d['pilot']==r['pilot'] and len(p)==10
    name=r['volumes']
    boxes={k:prism(b) for k,b in {**name,**r['extract']}.items()}
    pipe=route(p,r['tube'])
    free=route(p[1:],r['tube'])
    neck=route(p[4:8],r['tube'])
    hardware=merged(*(boxes[k] for k in ('feed','drain','inlet','receiver','blind')))
    trial=merged(hardware,pipe,'pipe') # 'pipe' in the live survey is the capped X02 reservation only
    body=merged(hardware,free,'pipe')
    checks=['B1','G01','people','LC','guide','outlet','support','lattice','axis','L03','port24','water']
    rows={k:{other:dist(m,other) for other in checks} for k,m in {
        'old':boxes['old'],'receiver':boxes['receiver'],'feed':boxes['feed'],'valve':boxes['drain'],
        'branch':'pipe','branchRoot':boxes['blind'],'neck':neck,'free':free,'allFree':body,
        'fit':trial,'service':route(p[1:],r['service'])}.items()}
    assert rows['fit']['G01']==0 # Original intentional M02 drop, requires local penetration design
    assert min(rows['allFree'].values())>0 and rows['fit']['B1']>2
    assert rows['receiver']['B1']>rows['old']['B1'] and min(rows['receiver'].values())>2
    reserved={}
    for target in r['reserved']:
        k=target['id']
        reserved[k]=min(reserved.get(k,1e6),dist(trial,prism(target['box'])))
    # X02 bulkhead is the endpoint. Shared faces at the cap are intentional.
    assert reserved.pop('HAD-01 清洁侧')==0
    for k in ('grey','clean'):reserved[k]=dist(trial,boxes[k])
    assert all(x>0 for x in reserved.values()),reserved
    arch={}
    for s,lanes in d['lanes'].items():
        arch[s]=dict(arch=dist(trial,'port'+s),gates=dist(trial,'gate'+s),
              cold=min(dist(trial,prism(b)) for b in lanes),cap=dist('pipe','port'+s),
              neck=dist(neck,'port'+s))
    k1={k:dist(trial,k) for k in ['upperA','upperB']+[tag+'_'+str(i) for tag in d['ports'] for i in [2,3]]}
    protected={k:dist(trial,k) for k in ['HR','HL','sockets','lift','O2','window','addition']}
    protected['lanes']=min(dist(trial,prism([x,y,s*128,17,12.8,108])) for x,y,s in d['cells'])
    protected['rings']=min(dist(trial,prism([x,0,0,48,212,212])) for x in [201,431])
    assert min(*k1.values(),*protected.values(),*(min(v.values()) for v in arch.values()))>0
    assert len(d['cells'])==16 and len(k1)==10
    assert dist(route(np.array(r['takeoff']),r['trunk']),'B1')==rows['branch']['B1']
    return dict(lengths=r['lengths'],paths=r['costs'],rows=rows,arch=arch,protected=protected,k1=k1,reserved=reserved)
if __name__=='__main__':
    with tempfile.TemporaryDirectory() as tmp:data=survey(Path(tmp))
    target=src/'clearances.json'
    if '--record' in sys.argv:target.write_text(json.dumps(data,indent=2,ensure_ascii=False)+'\n')
    else:assert json.loads(target.read_text())==data
    print('OK · B1, branch, two removable units, three rises, K1, flight and maintenance reservations')
