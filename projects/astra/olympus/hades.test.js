import assert from 'node:assert/strict'
import * as T from 'three'
import {variants,bounds,review,gap,links,zones} from './hades.js'
import {pilotEnd,lengthOf} from './poseidon.js'
import {receiver} from './returnRoutes.js'
import {layout} from './shipPlan.js'
import {armour,cradle,deck} from './hadesModel.js'
globalThis.document={createElement:()=>({getContext:()=>({fillRect(){},fillText(){}})})}
const {library,ports}=await import('../workbench/ship.js')
const hardware=ports.slice(0,3).map((p,i)=>{
 const o=library.find(a=>a.id===['TK-01','FR-02','DK-04'][i]).model.clone()
 o.position.copy(p.at);if(p.s<0)o.rotation.x=Math.PI
 const b=new T.Box3().setFromObject(o,true)
 return [...b.getCenter(new T.Vector3()).toArray(),...b.getSize(new T.Vector3()).toArray()]
})
assert.equal(zones.length,5)
assert.equal(new Set(zones.map(z=>z[0])).size,5)
assert.deepEqual(Object.values(variants).map(v=>Math.sign(v.at[2])),[1,-1,0])
const hull=new T.Group();armour(hull)
const dims=new T.Box3().setFromObject(hull,true).getSize(new T.Vector3())
assert.ok(dims.x<40.2&&dims.y<22.2&&dims.z<36.2)
for(let i=0;i<4;i++){
 const g=new T.Group();deck(g,i)
 const size=new T.Box3().setFromObject(g,true).getSize(new T.Vector3())
 assert.ok(size.x<=(i===3?26.2:40)&&size.z<=36&&size.y<=8)
}
for(const id of Object.keys(variants)){
 const boxes=bounds(id,true)
 assert.deepEqual(bounds(id,false),[boxes[0]])
 assert.equal(gap(...boxes),0)
 for(const expanded of [true,false]){
  // Preserve the baseline before fitting C, then verify the two new conflicts.
  const r=review(id,expanded,layout().filter(o=>o.k!==7),hardware)
  const fitted=review(id,expanded,layout(),hardware)
  if(id==='B')assert.ok(fitted.service>2&&fitted.harbour>2)
  else assert.equal(fitted.service,0)
  assert.equal(fitted.service,Math.min(r.service,fitted.harbour))
  assert.ok(r.service>2&&r.flight>2&&r.rings>2,JSON.stringify(r))
  assert.equal(review(id,expanded,layout(),[boxes[0]]).service,0)
 }
 const g=new T.Group();cradle(g,id)
 assert.ok(new T.Box3().setFromObject(g,true).containsPoint(V(links(id).pipe.at(-1))))
 const lines=links(id)
 assert.deepEqual(lines.cargo[0],receiver);assert.deepEqual(lines.pipe[0],pilotEnd)
 for(const path of Object.values(lines)){
  assert.ok(lengthOf(path)>0)
  for(let i=1;i<path.length;i++)assert.equal(path[i].filter((n,k)=>n!==path[i-1][k]).length,1)
  const b=boxes[0]
  assert.ok(path.at(-1).every((n,j)=>Math.abs(n-b[j])<=b[j+3]/2))
 }
}
function V(p){return new T.Vector3(...p)}
