// Export the same fitted mesh as the running ship. The historical survey
// intentionally leaves the five M02 inserts installed.
import * as T from 'three'
import {writeFileSync} from 'node:fs'
import {join} from 'node:path'
import assert from 'node:assert/strict'
import {pose,end,seal} from '../crossLine.js'
import {buildPilot} from '../pilotRig.js'
import {pilot,takeoff,stroke,swept,volumes} from '../pilotSpec.js'
const folder=process.argv[2]
const ctx=new Proxy({},{get:(o,k)=>o[k]??(()=>({addColorStop(){}}))})
globalThis.document={createElement:()=>({getContext:()=>ctx})}
const {baseline}=await import('../../reviews/hades-043/baseline.js')
const {crewHall,transport}=baseline(true)
const line=buildPilot(null,crewHall)
const review=await import('../../reviews/poseidon-044/plan.js')
for(const [key,value] of Object.entries({pilot,takeoff,stroke}))assert.deepEqual(value,review[key])
for(const [k,v] of Object.entries(volumes))assert.deepEqual(v,review.volumes[k])
const v=new T.Vector3(),mt=new T.Matrix4()
function mesh(name,...groups){
 const floats=[]
 for(const group of groups){
  group.updateWorldMatrix(true,true)
  group.traverseVisible(o=>{
   if(!o.isMesh)return
   const g=o.geometry,a=g.attributes.position,w=o.matrixWorld.clone()
   for(let k=0;k<(o.isInstancedMesh?o.count:1);k++){
    if(o.isInstancedMesh){o.getMatrixAt(k,mt);w.copy(o.matrixWorld).multiply(mt)}
    for(let j=0;j<(g.index?.count??a.count);j++){
     v.fromBufferAttribute(a,g.index?g.index.getX(j):j).applyMatrix4(w)
     floats.push(v.x,v.y,v.z)
    }
   }
  })
 }
 assert.ok(floats.length&&floats.length%9===0&&floats.every(Number.isFinite))
 writeFileSync(join(folder,name+'.bin'),new Float64Array(floats))
}
mesh('fittedHall',crewHall.root)
mesh('fixedPilot',line.pipe,line.blind,line.sleeve,line.hangers)
mesh('hangers',line.hangers)
mesh('pilotTube',line.pipe)
mesh('installed',line.root)
function dims(box){
 return [...box.getCenter(new T.Vector3()).toArray(),...box.getSize(new T.Vector3()).toArray()]
}
const sweptBoxes={},kit=Object.keys(stroke)
for(const k of kit){
 line.adjust(0)
 const box=new T.Box3().setFromObject(line[k],true)
 line.adjust(1)
 const extended=box.clone().union(new T.Box3().setFromObject(line[k],true))
 for(const {m,id} of line.sliders)if(id===k)extended.union(new T.Box3().setFromObject(m,true))
 assert.equal(line[k].position.y,-stroke[k])
 sweptBoxes[k]=dims(extended)
}
mesh('extracted',line.root)
// Each subassembly translates along one axis per straight leg. Take
// the union of successive end boxes, including each timing breakpoint.
const dynamic=transport.rig.children.filter(o=>o!==transport.fixed&&!o.isLight)
const regions=new Map()
for(let i=0;i<4;i++){
 const last=new Map()
 for(const t of [...new Set([...Array.from({length:2*end+1},(_,j)=>j/2),3.4,4.4,63.8])].sort((a,b)=>a-b)){
  const receipts=Array(i+Number(t>=seal)).fill(4)
  transport.sync({line:pose(t,i),receipts})
  for(const o of dynamic)if(o.visible){
   const b=new T.Box3().setFromObject(o)
   if(b.isEmpty())continue
   const u=last.has(o)?last.get(o).union(b):b
   const r=dims(u);regions.set(r.map(x=>x.toFixed(6)).join(','),r)
   last.set(o,b)
  }
 }
}
writeFileSync(join(folder,'motion.json'),JSON.stringify({sweptBoxes,regions:[...regions.values()]}))
console.log('Installed hardware, downward strokes and B1 swept boxes',regions.size)
