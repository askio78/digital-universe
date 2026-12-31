// Cross-check actual medical meshes against the installed planes in ship coordinates.
// Fixed 125 ms samples supplement the 10 ms envelope sweeps. No GPU required.
import assert from 'node:assert/strict'
import * as T from 'three'
import {medicalParty,place07} from '../medicalScenes.js'
import {passages} from '../passages.js'
import {exercise} from '../medicalPlant.js'
import {axis07 as X,doors07,profile,spec07,stopDistance} from '../shaftLimits.js'
import {boxes} from '../escape.js'
const stub=()=>new Proxy({},{get:(a,k)=>a[k]??stub})
globalThis.document={createElement:()=>({getContext:stub})}
const ship=new T.Group(),cut=new T.Group(),full=medicalParty(ship),desk=medicalParty(cut)
const map=passages(undefined,undefined,true,true,true)
const v=new T.Vector3(),p=new T.Vector3()
const mm=v=>Math.round(v*1e6)/1e3
const min={leaf:10,frame:10,c4:10,landing:10},max={palm:0,error:0,throat:0,axis:0,axisExtent:0}
const triggers={}
function record(k,x,state){
 if(x<min[k]){min[k]=x;triggers[k]=state}
}
let poses=0
for(const reverse of [false,true])for(const offset of [0,-.05,.05]){
 const e=exercise(map,reverse?'ax316':'cDown'),dt=.125
 assert(e.command('offset07',offset))
 assert(e.command('dispatch07',reverse))
 const seen=new Set()
 let prev
 for(let i=0;i<1550&&e.run;i++){
  const r=e.run,a=r.step(),q=r.pose(),time=e.clock(),moving=!r.s.hold&&!r.s.stopped
  place07(full,q,time,moving,0,true);place07(desk,q,time,moving,X)
  ship.updateMatrixWorld();cut.updateMatrixWorld()
  poses++
  const gate=e.dc.escape.state.doors
  assert(!gate.every(Boolean))
  if(!q.team||q.grip)for(const [j,h] of full.team.entries())for(const limb of h.joints){
   const palm=limb.elbow.children.at(-1).getWorldPosition(v)
   full.cart.worldToLocal(palm)
   const sign=j?-1:1
   const u=q.side?palm.x:palm.z,w=q.side?palm.z:palm.x
   const error=Math.hypot(Math.abs(u)-spec07.span,w-sign*(q.side?spec07.sideBar:spec07.handle),palm.y-spec07.height)
   max.palm=Math.max(max.palm,error)
   assert(error<1e-5,JSON.stringify({reverse,offset,i,j,error,q}))
  }
  const vector=[full.cart,...full.team.map(t=>t.root)]
  const mirror=[desk.cart,...desk.team.map(t=>t.root)]
  // Track the outer 2 m separately to catch an unintended speed change.
  // Constrain the turn, both gate approaches and the landing independently.
  const outer=q.x<=318+1e-8&&Math.abs(q.z)<1e-8
  if(prev){
   const key=outer&&prev.x<=318+1e-8?'axis':'throat'
   max[key]=Math.max(max[key],Math.hypot(q.x-prev.x,q.z-prev.z)/dt)
  }
  prev=q
  for(const [k,node] of vector.entries()){
   node.getWorldPosition(v);mirror[k].getWorldPosition(p)
   const err=Math.hypot(v.x-X-p.x,v.z-p.z)
   max.error=Math.max(max.error,err)
   if(!outer&&Math.abs(v.x-X)>1.5&&v.x<323.05)continue
   const tag=[reverse,offset,i,a.kind,a.j??'',k]
   const b=new T.Box3().setFromObject(node,true)
   if(outer){
    max.axisExtent=Math.max(max.axisExtent,Math.abs(q.x-b.min.x),Math.abs(b.max.x-q.x))
    continue
   }
   if(v.x>=323.05){
    if(b.max.x>333.75)record('c4',335.35+1.44-b.max.x,tag)
    if(b.min.x<333.75)record('landing',1.115-Math.max(b.max.z+9.25,-9.25-b.min.z),tag)
   }
   for(const [j,z]of doors07.entries()){
    const d=Math.max(z-b.max.z,b.min.z-z)
    if(gate[j]<1)record('leaf',d-spec07.halfLeaf-spec07.leafError-spec07.dockingError,tag)
    if(d<.09){
     assert(gate[j]===1,JSON.stringify(tag))
     record('frame',profile.throat/2-Math.max(X-b.min.x,b.max.x-X)-spec07.leafError-spec07.dockingError,tag)
     seen.add(k+'/'+j)
    }
   }
  }
  e.tick(dt)
 }
 assert(!e.run&&e.s.last07?.cycles===3&&seen.size===6)
 console.log('PASS',reverse,offset,e.s.last07.at,e.s.last07.seconds)
}
// Use the full protected party length, even if its outermost vertex is closer.
// First check the physical mouth. Also check a wider 2.38 m reference strip
// centred at X, as a conservative projected stop line on the axis.
const budget=X-318-profile.end/2-stopDistance(max.axis)-spec07.leafError-spec07.dockingError
min.mouth=budget-boxes.exit[3]/2
min.reference=budget-profile.turn/2
console.log(JSON.stringify({poses,mm:Object.fromEntries(Object.entries(min).map(([k,x])=>[k,mm(x)])),triggers,max}))
assert(max.error<1e-7&&max.throat<=spec07.speed+1e-8)
assert(max.axis<=spec07.speed+1e-8&&max.axisExtent<=profile.end/2)
assert(Object.values(min).every(d=>d>0))
