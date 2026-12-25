"""Concept envelopes in hull metres. Check static interfaces and explicit moving clearances."""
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
    q=json.loads((root/'plan.json').read_text())
    def fixed(t):
        return prism(next(x['box'] for x in q['fixed'] if x['id']==t))
    def path(k):
        return route(np.array(q[k]),q['pipeWidths'].get(k,.32))
    def branch_parts(k,skip):
        pts=np.array(q[k])
        return merged(*(route(pts[i:i+2],q['pipeWidths'][k]) for i in range(len(pts)-1) if i not in skip))
    pilot=merged(route(np.array(q['pilot']),.36),*[prism(b) for b in q['volumes'].values()],
                 *[prism(b) for b in q['sweeps']])
    red=path('branch')
    head=merged(prism(q['junction']),prism(q['skidOut']))
    clean,grey=path('clean'),path('grey')
    pump=merged(red,head)
    wall=prism(q['receiver'])
    hoses=merged(clean,grey,pump,wall)
    obstacles={key:key for key in 'B1 people support lattice guide outlet B LC L03 port24 lift HR HL water pipe'.split()}
    obstacles.update(K01=fixed('K01'),spine=fixed('主轴'),enlargement='addition',reserve=prism(q['returnPort']))
    retained={key:dist(hoses,obj) for key,obj in obstacles.items()}
    # water is the intentional interface. The other interfaces are dedicated penetrations.
    assert retained['water']==0 and all(v>0 for k,v in retained.items() if k!='water'),retained
    lengths={k:round(float(np.linalg.norm(np.diff(pts,axis=0),axis=1).sum()),3) for k,pts in q['runs'].items()}
    gap_branch=branch_parts('branch',[4])
    compare={'B1':dist(pump,'B1'),'drop':dist(prism(q['skidOut']),'G01'),
             'blind':dist(pump,prism(q['volumes']['blind'])),'formerBlind':dist(path('former'),prism(q['volumes']['blind'])),
             'HX':dist(pump,'people'),'B1_rail_box':dist(pump,route(np.array(q['points']),.86)),
             'toPilotBeforeTee':dist(gap_branch,pilot),'toFeed':dist(pump,prism(q['sweeps'][0]))}
    cross={'clean_grey_fixed':dist(clean,grey),'clean_pilot':dist(clean,pilot),
           'waste_pilot':dist(merged(grey,wall),pilot),'ring':dist(path('cleanTurn'),path('greyTurn')),
           'waste_B1':dist(merged(grey,wall),'B1'),'M01_waste':dist(pump,grey)}
    assert min(cross.values())>0 and compare['formerBlind']==0 and compare['B1']>.5, (cross,compare)
    free={k:branch_parts(k,q['busy'][k]) for k in ('branch','clean','grey')}
    bodies={k:{m:dist(a,m) for m in ('axis','G01','damage')} for k,a in free.items()}
    hits={k:{m:dist(path(k),m) for m in ('axis','G01')} for k in free}
    assert all(min(row.values())>0 for row in bodies.values()),bodies
    # Both branches are carried by the same rotor. The main radial leg is
    # trimmed only at the shell crossing, then checked out to the elbow.
# A sweep about X preserves (x,r). Bound each static triangle's projection
    # by a rectangle, then compare the whole swept moving box, not just phase 0.
    def strip(a):
        lo,hi=a.min(1),a.max(1)
        nearest=np.maximum(0,np.maximum(lo[:,1:],-hi[:,1:]))
        return (np.column_stack((lo[:,0],np.linalg.norm(nearest,axis=1))),
                np.column_stack((hi[:,0],np.linalg.norm(a[:,:,1:],axis=2).max(1))))
    # Subdivide long diagonal triangles before taking their bounding rectangles.
    # The union still covers the original mesh, including truss edges crossing the axial plane.
    facets=mesh('stationary')
    for _ in range(2):
        split=np.ptp(facets[:,:,0],axis=1)>3
        a,b,c=facets[split].transpose(1,0,2)
        h,j,k=(a+b)/2,(a+c)/2,(b+c)/2
        pieces=[(a,h,j),(h,b,k),(j,k,c),(h,j,k)]
        facets=np.concatenate([facets[~split]]+[np.stack(t,axis=1) for t in pieces])
    low,high=strip(facets)
    def full_circle(path):
        lo,hi=strip(path)
        r=1e5
        for a,b in zip(lo,hi):
            gap=np.maximum(0,np.maximum(a-high,low-b))
            r=min(r,np.linalg.norm(gap,axis=1).min())
        return round(float(r),4)
    lattice=mesh('lattice')
    # Witness the old conflict by intersecting each rejected riser with a
    # real truss triangle at the phase of a crossing edge.
    def witness(x):
        for k in range(3):
            a,b=lattice[:,k],lattice[:,(k+1)%3]
            ids=(a[:,0]-x)*(b[:,0]-x)<0
            seg=b[ids]-a[ids]
            points=a[ids]+seg*((x-a[ids,0])/seg[:,0])[:,None]
            for pt in points:
                r=np.linalg.norm(pt[1:])
                if not 12.5<r<24:continue
                angle=np.arctan2(-pt[1],pt[2])
                ray=np.array([[x,0,12],[x,0,80]])
                ray[:,1:]=ray[:,2:]*np.array([-np.sin(angle),np.cos(angle)])
                v=dist(route(ray,.32),'lattice')
                if v==0:return [x,round(float((-np.degrees(angle))%360),3),v]
        raise AssertionError('Recheck old turn')
    rejected=[witness(x) for x in q['rejectedRisers']]
    moving={}
    for k in ['cleanTurn','greyTurn']:
        pts=np.array(q[k])
        cut=np.array([pts[2],pts[3]]);cut[0,2]=29
        cut[1,2]=80
        out=route(cut,.32)
        deck=merged(path(k))
        moving[k]={'spoke':dist(out,'rear'),'fullTurnLowerBound':full_circle(deck),'hubSkin':dist(route(np.array([pts[2],[pts[2,0],0,29]]),.32),'rear'),
                   'outerSkin':dist(route(pts[3:],.32),'rear'),'stator_at_zero':dist(deck,'stator'),
                   'carAxial':round(float(pts[0,0]-431-.16-2.53),3),
                   'bearingAxial':round(float(431+18-pts[:,0].max()-.16),3)}
        row=moving[k]
        assert row['fullTurnLowerBound']>0 and row['spoke']>0 and row['hubSkin']==row['outerSkin']==0 and row['bearingAxial']>0,row
# The handling coordinates belong to the unrolled hall, not the hull.
    # Envelope per item in transfer. Clamp, ceiling and release contacts are separate.
    h=q['handling']
    c,r=np.array(h['can']),np.array(h['residue'])
    wc=np.array([.394,.454,.36])
    wr=np.array([.42,.38,.45])
    def lift(pts,size):
        lo,hi=pts.copy(),pts.copy()
        lo[-1,1]=1.22
        hi[0,1]=2.23
        return merged(route(lo,size),route(hi,size))
    clr=merged(route(c[1:4],wc),lift(c[3:5],wc),route(c[4:],wc))
    solid=merged(route(r[1:3],wr),lift(r[2:4],wr),route(r[3:],wr))
    swept_items=[route(c,wc),route(r,wr)]
    storage={'clamp':dist(route(c[:2],wc),'depot'),
             'cleanHatch':dist(prism(q['portals']['can']),'depot'),
             'wasteHatch':dist(prism(q['portals']['residue']),'depot'),
             'afterLowering':dist(clr,'depot'),'afterLifting':dist(solid,'depot'),
             'lane':dist(merged(*swept_items),prism(h['lane'])),
             'between':dist(*swept_items)}
    assert all(storage[k]==0 for k in ['clamp','cleanHatch','wasteHatch']),storage
    assert all(storage[k]>0 for k in ['afterLowering','afterLifting','lane','between']),storage
    return dict(lengths=lengths,branch=compare,retained=retained,fluidGaps=cross,
                clearRuns=bodies,interfaces=hits,rotation=moving,rejected=rejected,storage=storage)

if __name__=='__main__':
    with tempfile.TemporaryDirectory() as name:
        result=survey(Path(name))
    output=src/'clearances.json'
    if '--record' in sys.argv:
        output.write_text(json.dumps(result,ensure_ascii=False,indent=2)+'\n')
    else:
        assert result==json.loads(output.read_text()), 'Check the geometry before updating the review.'
    print('PASS independent drawing envelopes, fixed exceptions, moving branches and the isolated B1 line')
