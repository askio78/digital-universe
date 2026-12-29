import assert from 'node:assert/strict'
import * as T from 'three'
import {pressure} from './pressure.js'
import {banks,capacity,gatePoint,gateBox,muster,stationAt} from './pressureSpec.js'
import {pressureRig,inspectionLayer} from './pressureRig.js'
import {rescueRail} from './rescueRail.js'
import {rescueLift} from './rescueLift.js'
import {layout} from './shipPlan.js'
import {fittings} from './portTransit.js'
import {sections} from './atlas.js'

const dc=pressure(fittings()),b=rescueLift({x:100,y:0,z:-4.55}),rail=rescueRail(b),rig=pressureRig(dc,rail)
const overlaps=({box:a},{box:b})=>a.slice(0,3).every((x,i)=>2*Math.abs(x-b[i])<a[i+3]+b[i+3]-1e-9)
assert.equal(capacity,banks.reduce((sum,b)=>sum+b.capacity,0))
assert.equal(rig.posts.length,2)
assert.equal(rig.entries.length,29)
assert.ok(!rig.root.children.includes(rig.inspection.root))
for(const rise of [18,24,30]){
 const fit=fittings(rise),list=layout(fit)
 dc.refit(fit);rig.sync()
 for(const a of list.filter(q=>/^DC-[GX]/.test(q.id))){
  assert.ok(list.every(b=>a===b||!overlaps(a,b)),a.id)
  assert.equal(a.planned,a.id.includes('-X'))
 }
 for(const p of muster){
  const n=stationAt({...p,plane:'axis'})
  assert.equal(n.id,p.id)
  assert.ok(Math.abs(n.postZ-n.z)>2)
 }
 assert.deepEqual(list.filter(o=>o.id==='L01-B').map(o=>list.filter(b=>b!==o&&overlaps(o,b)).map(b=>b.id)),[['舰桥']])
 for(const item of rig.entries){
  const z=dc.zone(item.id),g=item.primary?z.primary:z.gates[item.j]
  const xyz=item.parent.localToWorld(new T.Vector3(0,0,g.length))
  assert.ok(xyz.distanceTo(new T.Vector3(...gatePoint(g,g.length)))<1e-6)
  if(item.id==='BR'){
   // The original controller remains available for frozen drills. The live
   // drawing replaces the single aggregate envelope with two physical locks.
   assert.deepEqual(list.filter(b=>/^BR [PS] 短闸/.test(b.id)).map(b=>b.box),[
    [96.03,29.4,-1.26,2.9,2.2,2.52],[96.03,29.4,1.26,2.9,2.2,2.52]])
   assert.equal(list.filter(b=>/^[PS] 待援室/.test(b.id)).length,2)
   assert(!list.some(b=>b.id==='BR 双闸'))
  }else assert.ok(list.some(b=>b.box.every((v,i)=>v===gateBox(g)[i])))
  if(item.primary)continue
  assert.equal(rig.study(z.id,0,item.j),item.parent)
  assert.ok(item.parent.layers.isEnabled(inspectionLayer))
  assert.equal(rig.entries.filter(q=>q.parent.layers.isEnabled(inspectionLayer)).length,1)
  assert.ok(rig.inspection.root.children.length)
 }
}
const hr=rig.study('HR2',0,0),leaf=hr.getObjectByName('叠合闸板')
assert.ok(!leaf.visible)
assert.ok(dc.isolate('HR2','leak'))
dc.advance(2);rig.sync()
assert.ok(leaf.visible&&leaf.scale.x===1)
for(const i of [1,2])rig.study('HR2',i,0)
assert.ok(sections.some(s=>s[0]==='机库撤离闸'))
console.log('DC · 24 组门框、两组储气、两处空位、剖视与三档实体端点通过')
