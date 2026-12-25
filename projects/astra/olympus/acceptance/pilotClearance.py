"""Compare the fitted P-01 geometry and continuous tool travel to 1.81 and B1."""
from pathlib import Path
from functools import lru_cache
import ctypes as ct
import importlib.util as util
import numpy as np
import json, sys, subprocess as sp, tempfile, itertools

here = Path(__file__).resolve().parent
path = here.parents[1]/'reviews'/'poseidon-044'
module = util.spec_from_file_location('approved', path/'audit.py')
approved = util.module_from_spec(module)
module.loader.exec_module(approved)

def measure(root):
    review = approved.survey(root)
    assert review == json.loads((path/'clearances.json').read_text())
    sp.run(['node', str(here/'pilotSurvey.mjs'), str(root)], check=True)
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
    motion=json.loads((root/'motion.json').read_text())
    forecast=r['extract']
    for k,b in motion['sweptBoxes'].items():
        # Three.js exports single precision coordinates. One tenth of
        # a millimetre covers rounding of positions near x=340 m.
        offset=abs(np.array(b[:3])-forecast[k][:3])
        assert np.all(offset+(np.array(b[3:])-forecast[k][3:])*.5 < .0001), (k,b,forecast[k])
    rail=merged(*(prism(b) for b in motion['regions']))
    tools=merged(*(prism(v) for v in forecast.values()))
    sw=merged('fixedPilot',tools)
    area=merged(sw,route(p,r['tube']),prism(r['volumes']['inlet']),prism(r['volumes']['blind']))
    hardware=merged('installed','extracted')
    distances={k:{'fixed':dist(m,'B1'),'moving':dist(m,rail)} for k,m in {
        'actual':hardware,'designEnvelope':area,'tools':tools,'hangers':'hangers',
        'receiver':prism(forecast['receiver']),'feed':prism(forecast['feed']),
        'V2':prism(forecast['drain']),'inlet':prism(r['volumes']['inlet'])}.items()}
    tube=mesh('pilotTube')
    # Product port inside M02 is intentional. Exclude ONLY the interface
    # above the base. Plate and frame attachments are checked separately.
    below=tube[tube[:,:,1].max(axis=1)<-.60]
    closures={'passage':dist(below,'fittedHall'),'deckMount':dist('hangers','fittedHall'),
              'lcMount':dist('hangers','LC'),'w06':dist('hangers','B1')}
    fixed={k:dist(area,k) for k in ['L03','axis','support','people','outlet','guide','lattice',
           'water','sockets','window','lift','damage','O2','upperA','upperB','HL','HR','addition']}
    fixed['egress']=min(dist(area,prism([x,y,s*128,17,12.8,108])) for x,y,s in d['cells'])
    fixed['rings']=min(dist(area,prism([x,0,0,48,212,212])) for x in [201,431])
    k1={tag+'_'+str(i):dist(area,tag+'_'+str(i)) for tag in d['ports'] for i in [2,3]}
    fit={k:dict(harbour=dist(area,'port'+k),gates=dist(area,'gate'+k),
         cold=[dist(area,prism(b)) for b in lanes]) for k,lanes in d['lanes'].items()}
    reserve={k:dist(area,prism(r['volumes'][k])) for k in ['grey','clean']}
    for t in r['reserved']:
        k=t['id']
        reserve[k]=min(reserve.get(k,1e4),dist(area,prism(t['box'])))
    result=dict(b1=distances,closures=closures,protected=fixed,k1=k1,rises=fit,reserved=reserve,
                movingBoxes=len(motion['regions']))
    assert min(distances[k]['fixed'] for k in distances)>2,distances
    assert min(distances[k]['moving'] for k in ['tools','hangers','feed','V2','receiver'])>2
    assert distances['actual']['moving']>1.7 and distances['designEnvelope']['moving']>1.65
    assert closures['passage']>.009 and not closures['deckMount'] and not closures['lcMount'],closures
    assert all(min(v['harbour'],v['gates'],*v['cold'])>0 for v in fit.values())
    assert min(*fixed.values(),*k1.values(),*reserve.values())>0,result
    return result

if __name__=='__main__':
    with tempfile.TemporaryDirectory() as tmp:
        result=measure(Path(tmp))
    target=here/'pilot-clearances.json'
    if '--record' in sys.argv:
        target.write_text(json.dumps(result,ensure_ascii=False,indent=2)+'\n')
    else:
        assert json.loads(target.read_text())==result
    print('P-01 fitted, B1 motion, 3 strokes, 3 rises, 9 cold drops, 16 exits, K1 and reservations OK')
