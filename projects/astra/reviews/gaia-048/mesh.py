"""V0.48.0 review, read-only V0.47.0 mesh. Run python3 -B mesh.py [--record] with NumPy, Node and a C++17 compiler."""
from pathlib import Path
from functools import lru_cache
import ctypes as ct
import numpy as np
import json, sys, subprocess as sp, tempfile

src=Path(__file__).resolve().parent.parent/'hades-043'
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
    specs=json.loads(sp.check_output(['node','--input-type=module','-e',"import {boxes} from './design.js';console.log(JSON.stringify(boxes))"],cwd=Path(__file__).parent))
    results={}
    for k,box in specs.items():
        p=prism(box)
        results[k]={m:dist(p,m) for m in ['lattice','HR','axis','G01','L03','LC','water','sockets','damage','B1','support']}
        for name,delta in results[k].items():
            assert delta>0 or (k,name) in [("inletM","G01"),("inletO","G01"),("exit","axis")],(k,name)
    f=Path(__file__).with_name("mesh.json")
    if "--record" in sys.argv:f.write_text(json.dumps(results,indent=2)+"\n")
    assert json.loads(f.read_text())==results
    print("PASS",len(results),"envelopes")
with tempfile.TemporaryDirectory() as d:survey(Path(d),True)
