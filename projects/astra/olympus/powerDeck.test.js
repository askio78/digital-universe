import assert from 'node:assert/strict'
import * as T from 'three'
import {powerDeck,equipment,plantLayer,loopLamp} from './powerDeck.js'
import {prometheus} from './prometheus.js'
import {layout} from './shipPlan.js'
import {servicePoints} from './powerSpec.js'
import {engineering} from './engineering.js'
import {furniture,TOP} from './lift.js'

const plant=powerDeck(),g=prometheus(),crew=engineering(g)
const vec=(...args)=>new T.Vector3(...args)
const box=b=>new T.Box3().setFromCenterAndSize(vec(...b.slice(0,3)),vec(...b.slice(3)))
const plan=layout()
for(const [id,b,future=false] of equipment){
 const item=plan.find(p=>p.id===id)
 assert.equal(item.planned,future)
 assert.deepEqual(item.box,b)
 if(plant.byName[id])assert.ok(box(b).expandByScalar(.001).containsBox(new T.Box3().setFromObject(plant.byName[id])),id)
}
const vacant=equipment.filter(a=>a[2]).map(a=>box(a[1]))
const hall=box([570.6,0,8,88.1,3.7,3.6]),room=box([524,0,8,5.4,3.7,12.2])
const checks=[hall,room,...vacant]
let n=0,safety=Infinity
// Test real triangles, not just the placement datum or a single coarse box.
// Header connections may pierce only the existing radiator wall, never P3.
plant.root.updateMatrixWorld(true)
plant.root.traverse(o=>{
 assert.equal(o.layers.mask,1<<plantLayer)
 if(!o.isMesh)return
 const p=o.geometry.attributes.position,idx=o.geometry.index,tri=new T.Triangle()
 for(let i=0;i<idx.count;i+=3){
  tri.setFromAttributeAndIndices(p,idx.getX(i),idx.getX(i+1),idx.getX(i+2))
  for(const v of [tri.a,tri.b,tri.c]){
   v.applyMatrix4(o.matrixWorld)
   assert.ok(v.x>=519.99&&v.x<=599.1&&Math.abs(v.z)<=41.01&&v.y>=-16.05)
   if(Math.abs(v.z)>25.2)assert.match(o.parent.name,/换热总管/)
   if(v.z>=6.2&&v.z<=9.8)safety=Math.min(safety,-1.85-v.y)
  }
  for(const b of checks)assert.ok(!b.intersectsTriangle(tri),o.parent.name)
  n++
 }
})
assert.ok(n>1000&&n<60000)
assert.ok(safety>2)
assert.deepEqual(vacant.map(b=>b.getSize(vec()).toArray()),[[9,8,8],[9,8,8]])
assert.equal(TOP,servicePoints.emergency.y)
assert.ok(Math.abs(servicePoints.emergency.x-equipment.find(([id])=>id==="PM-E 舰桥")[1][0])<.5&&servicePoints.emergency.z===3.42)
assert.ok(crew.near(servicePoints.grid)>=0)
const angle=()=>plant.rotors.map(m=>m.rotation.x)
g.advance(1);plant.sync(g,1)
const first=angle()
assert.ok(first.every(a=>a>0))
g.switchSet(0);g.advance(1);plant.sync(g,1)
assert.equal(angle()[0],first[0]);assert.ok(angle()[1]>first[1])
g.fault(0);g.advance(1);plant.sync(g,1)
assert.equal(plant.loops[0].color.getHex(),0xf64b35)
assert.equal(plant.loops[1].color.getHex(),loopLamp(g,1))
g.fault(1);g.advance(3);plant.sync(g,3)
assert.equal(plant.loops[2].color.getHex(),0xffaa41)
const stopped=angle()
g.advance(1);plant.sync(g,1)
assert.deepEqual(angle(),stopped)
assert.equal(crew.s.thermal,'E 应急散热')
console.log('PM deck ·',n,'triangles · empty cradles / P3 / station / rotor and loop telemetry OK')
