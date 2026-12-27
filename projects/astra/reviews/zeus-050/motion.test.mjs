// Check measured moving parts in the same meshes used by the review page.
// Latch clearances are not certification of a pressure seal or its supports.
import {strict as assert} from 'node:assert'
import * as T from 'three'
import {cycle,study,decks} from './design.js'
import {deck} from './model.js'
const ctx=new Proxy({},{get:(o,k)=>o[k]??(()=>({addColorStop(){}}))})
globalThis.document={createElement:()=>({getContext:()=>ctx})}
const rect=o=>new T.Box3().setFromObject(o)
let samples=0,least=Infinity,opening=Infinity
for(const [k,{x,d}] of decks.entries()){
 const root=new T.Group(),room=deck(root,k,{detail:true,people:false})
 root.updateMatrixWorld(true)
 for(let i=0;i<=110;i++){
  const stroke=study.stroke*i/110
  room.draw.position.z=-stroke;room.draw.userData.rail.position.z=-stroke/2
  root.updateMatrixWorld(true)
  const q=rect(room.draw),rail=rect(room.draw.userData.rail)
  const near=d>0?q.min.z:-q.max.z
  least=Math.min(least,near-study.deckway-study.aisle/2)
  assert(rail.intersectsBox(q)&&near>=7.80-1e-6)
  // Both stages retain longitudinal engagement even at maximum travel.
  assert(Math.min(rail.max.z,q.max.z)-Math.max(rail.min.z,q.min.z)>.57)
  assert(Math.min(rail.max.z,study.bank*d+.60)-Math.max(rail.min.z,study.bank*d-.60)>.59)
 }
 assert(Math.abs(least-.5)<1e-6)
 const moving=room.root.children[1]
 for(const [index,set] of room.locks.entries()){
  room.reset()
  const center=x+d*(index?4:-4)
  for(let i=0;i<=1400;i++){
   const {inner,outer,z}=cycle(i/100)
   set(outer,inner)
   const gates=moving.children.slice(2*index,2*index+2)
   assert.equal(gates.length,2)
   for(const [j,door] of gates.entries()){
    const q=j?study.inner:study.outer,ratio=j?inner:outer
    const ranges=door.children.map(m=>{
     m.updateWorldMatrix(true,true)
     const b=rect(m)
     assert(Math.max(Math.abs(b.min.x-center),Math.abs(b.max.x-center))<=study.portal*.5)
     assert(Math.max(Math.abs(d*b.min.z-q),Math.abs(d*b.max.z-q))<.09)
     return b
    })
    const pos=ranges.filter(b=>b.min.x>=center).map(b=>b.min.x)
    const neg=ranges.filter(b=>b.max.x<=center).map(b=>b.max.x)
    assert.equal(pos.length,3);assert.equal(neg.length,3)
    const gap=Math.min(...pos)-Math.max(...neg)
    if(ratio===0)assert(gap<.003)
    if(Math.abs(z-q)<study.radius+.09){
     opening=Math.min(opening,gap)
     assert(gap>=study.hatch&&ratio===1)
    }
   }
   samples++
  }
 }
}
console.log('PASS',samples,'double door samples, 222 drawer samples. Leaf gap',opening.toFixed(3),'m, aisle reserve',least.toFixed(3),'m.')
