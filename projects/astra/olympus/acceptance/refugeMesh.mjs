// Reconstruct the installed room, cars and crew, including seats and knees.
import assert from 'node:assert/strict'
import * as T from 'three'
import {person} from '../gaiaPerson.js'
import {pose08} from '../gaiaPeople.js'
import {cleanRoom,personnel} from '../hadesInterior.js'
import {floor,lifts,upper} from '../hadesSpec.js'
import {deckClear} from '../hadesTransit.js'
import {place08} from '../refugeRoute.js'
import {gaps08} from '../refugeRig.js'
const stub=()=>new Proxy({},{get:(a,k)=>a[k]??stub})
globalThis.document={createElement:()=>({getContext:stub})}
const root=new T.Group(),{room}=cleanRoom(root)
const rig=personnel(root,{cars:lifts.map(()=>({y:0,gate:1}))},{s:{id:''}})
root.updateMatrixWorld(true)
const [x,z]=floor.refuge
const width=(obj,x,y,z)=>{
 const parts=[]
 obj.traverse(m=>{if(m.isMesh&&!m.material.map){m.layers.enable(0);parts.push(m)}})
 return +[-1,1].map(i=>new T.Raycaster(new T.Vector3(x,y,z),new T.Vector3(i,0,0))
  .intersectObjects(parts,false)[0].distance).reduce((a,b)=>a+b).toFixed(3)
}
const cabins=rig.units.map((u,i)=>width(u.cab,lifts[i],-.78,upper))
const bench=width(room,x,-10.16,z)
const edges=lifts.map(u=>width(room,u,-9,-43.18))
let radius=0
while(deckClear(x+radius+.0005,z,()=>true)&&deckClear(x-radius-.0005,z,()=>true))radius+=.0005
const guard=Math.round((2*radius+.66)*1000)/1000
let knee=Infinity,side=Infinity
for(let id=0;id<12;id++){
 const bodies=[0,1,2,3].map(i=>{
  const f=person(root,(id+i)%12,0,false)
  pose08(f,{...place08(i),sit:1,angle:(i%2?-1:1)*Math.PI/2,s:0})
  return new T.Box3().setFromObject(f.root,true)
 })
 for(const j of [0,2])knee=Math.min(knee,bodies[j+1].min.x-bodies[j].max.x)
 for(const j of [0,1])side=Math.min(side,bodies[j].min.z-bodies[j+2].max.z)
}
console.log({cabins,edges,bench,guard,knee,side})
assert.deepEqual(cabins,[2.218,2.218])
assert.deepEqual(edges,[2.56,2.56])
assert.equal(bench,1.94)
assert.equal(guard,gaps08[0].w)
assert.deepEqual(gaps08.map(x=>x.mm),[-260,-40,-310])
assert(knee>1.1&&side>.1)
