"""Read-only V0.43.0 review. Run python3 -B audit.py [--record] with NumPy, Node and a C++17 compiler."""
from pathlib import Path
from functools import lru_cache
import ctypes as ct
import numpy as np
import json, sys, subprocess as sp, tempfile, itertools

src=Path(__file__).resolve().parent
def survey(root,active=False):
    sp.run(['node',str(src/'survey.mjs'),str(root)]+(['--live'] if active else []),check=True)
    sp.run(['c++','-std=c++17','-O3','-fPIC','-shared',str(src/'clearance.cpp'),'-o',str(root/'measure.so')],check=True)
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
    d=json.loads((root/'geometry.json').read_text())
    assert d['riseOptions']==[18,24,30]
    out={'lengths':{k:round(v,3) for k,v in d['lengths'].items()},'arch':{},'routes':{},'K1':{}}
    add=merged('addition','Bextended')
    base=merged('B',add)
    install=merged(base,'guide','pipe','people','support')
    for rise,lanes in d['lanes'].items():
        port='port'+rise
        samples={n:dist(n,port) for n in ['A','B','C','Boriginal','support','guide','people','pipe']}
        samples['add']=dist(add,port)
        samples['gate']=dist(install,'gate'+rise)
        samples['sweep']=min(dist(install,prism(b)) for b in lanes)
        assert all(samples[k]==0 for k in ['A','C','Boriginal'])
        assert min(v for k,v in samples.items() if k not in ('A','C','Boriginal'))>2
        out['arch'][rise]=samples
    # The output cassette docks to the LC-01 wall. B1's carrier track is
    # separated at the plane before the LC-01 cell (wall at Z=6.65).
    b1=mesh('B1')
    main=b1[b1[:,:,2].min(1)<6.32]
    assert dist('guide','B1')==0 and dist('people','G01')==0,(dist('guide','B1'),dist('people','G01'))
    assert dist('support','lattice')==0
    assert dist('Boriginal','port24')==0
    assert dist('C','damage')==0
    near=out['routes']
    for k,m in dict(hull=base,staff='people',cargo='guide',frame='support',pilot='pipe').items():
        row={n:dist(m,n) for n in ['G01','HR','HL','lattice','axis','LC','water','B1','sockets','upperA','upperB','lift','O2','L03']}
        row['track']=dist(m,main)
        if k=='frame':
            # Verify contacts only at the shoe, not along the free spans.
            for n in ('lattice','axis'):
                parts=tr(m)
                assert dist(parts[parts[:,:,2].max(1)<-13.31],n)>0
        for n,v in row.items():
            if (k,n) in [('frame','axis'),('frame','lattice'),('staff','G01'),('cargo','B1'),('cargo','LC')]:continue
            assert v>=2,(k,n,v)
        near[k]=row
    assert near['cargo']['LC']>1
    # New output requires the LC-01 outer panel. Test the retracted
    # collector against seats, parked crane and interior frame separately.
    inner=b1[b1[:,:,2].min(1)>6.95]
    out['cell']={'fork':dist('outlet',inner),'toTrack':dist('outlet',main),
        'toWindowBox':dist('guide','window'),'toWall':dist('outlet','B1')}
    assert out['cell']['fork']>.19 and out['cell']['toWall']==0 and out['cell']['toTrack']>2,out['cell']
    out['pairs']={a+'_'+b:dist(a,b) for a,b in itertools.combinations(['guide','pipe','support','people'],2)}
    assert min(out['pairs'].values())>2
    # Four possible hardware items at each of the two ventral sockets.
    for k in d['ports']:
        for j in [2,3]:
            tag=k+'_'+str(j)
            out['K1'][tag]=dist(install,tag)
    assert min(out['K1'].values())>2
    flight=[prism([x,y,s*128,17,12.8,108]) for x,y,s in d['cells']]
    out['air']=dist(install,merged(*flight))
    out['rings']=min(dist(install,prism([hub,0,0,48,212,212])) for hub in [201,431])
    assert out['air']>2 and out['rings']>2
    assert len(d['cells'])==16 and len(out['K1'])==8
    assert out['lengths']==dict(pilot=67.19,rail=51.41,reserve=21.8,B1=72.892)
    return out
if __name__=='__main__':
    with tempfile.TemporaryDirectory() as t:
        live='--live' in sys.argv
        data=survey(Path(t),live)
    target=(src/'../../olympus/acceptance/hades-clearances.json' if live else src/'clearances.json')
    if '--record' in sys.argv:
        target.write_text(json.dumps(data,indent=2,ensure_ascii=False)+'\n')
    else:
        assert json.loads(target.read_text())==data
    print('OK · 3 rises, 3 cold paths each, 16 lanes, 8 ventral fittings, cassette route and contact exceptions')
