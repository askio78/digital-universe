import assert from 'node:assert/strict'
import * as T from 'three'
import {layout} from './shipPlan.js'
import {fleets,layouts,bays,ships,sequence,audit,belly,swept} from './fleet.js'
import {bayModel,childHull,lowerDock,messenger} from './fleetModel.js'
globalThis.document={createElement:()=>({getContext:()=>({fillRect(){},fillText(){}})})}
const {library,ports}=await import('../workbench/ship.js')
const hardware=ports.slice(0,3).map((p,i)=>{
 const o=library.find(a=>a.id===['TK-01','FR-02','DK-04'][i]).model.clone()
 o.position.copy(p.at);if(p.s<0)o.rotation.x=Math.PI
 const b=new T.Box3().setFromObject(o,true)
 return [...b.getCenter(new T.Vector3()).toArray(),...b.getSize(new T.Vector3()).toArray()]
})
const ex=messenger(new T.Group()),size=o=>new T.Box3().setFromObject(o,true).getSize(new T.Vector3())
assert.ok(size(ex).x<13 && size(ex).z<16)
const fixed=layout(),cache=new Map()
assert.equal(fleets.length,7)
for(const [i] of fleets.entries()){
 const boxes=ships(i)
 for(const box of boxes){
  const [x,y,z,l,h,w]=box
  assert.deepEqual(swept(box),[x,y-23,z,l,h+46,w])
  if(!cache.has(l))cache.set(l,childHull(l))
  const dim=size(cache.get(l))
  assert.ok(dim.x<=l+.01&&dim.y<=h&&dim.z<=w+.01)
 }
 const group=new T.Group(),units=lowerDock(group,boxes,cache)
 assert.equal(units.length,boxes.length)
 units.forEach(({body},k)=>assert.deepEqual(body.position.toArray(),boxes[k].slice(0,3)))
 for(const mode of Object.keys(layouts))for(const cap of [12,24,36])for(const shift of [-46,0,46]){
  const r=audit(mode,cap,i,fixed,hardware,shift)
  assert.equal(r.moved,1)
  assert.ok(r.closest>0&&r.lane>0&&r.between>=6)
  assert.equal(r.closest<2,cap>12&&(mode==='A'||mode==='C'&&i===6))
  if(mode==='B'&&cap===24)assert.equal(r.closest,3.5)
 }
}
for(const cap of [12,24,36]){
 const pair=bays('B',cap)
 assert.equal(pair[0].box[2],-pair[1].box[2])
 for(const h of pair){
  const g=new T.Group(),m=bayModel(g,h,ex)
  assert.equal(m.gates.length,h.levels)
  assert.equal(m.row.children[0].count,cap/2)
  assert.equal(new Set(h.seats.map(a=>a.join())).size,cap/2)
  for(const [x,y] of h.seats)assert.ok(Math.abs(x)+6.41<h.box[3]/2-3.35&&Math.abs(y)+4<h.box[4]/2-2)
 }
}
assert.deepEqual(sequence(0),{sleeve:1,lock:1,drop:0})
assert.deepEqual(sequence(1),{sleeve:0,lock:0,drop:46})
for(let i=0;i<=100;i++){
 const {sleeve,lock,drop}=sequence(i/100)
 if(drop>0)assert.equal(sleeve+lock,0)
 if(lock<1)assert.equal(sleeve,0)
}
console.log('舰腹排列、189 组净距、机库分层与接驳顺序通过')
