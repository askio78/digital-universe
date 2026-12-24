import assert from 'node:assert/strict'
import * as T from 'three'
import {sweeps} from './hades.js'
import {crossRig} from './crossRig.js'
import {pose,limit,end,seal} from './crossLine.js'
import {riseOptions} from './harbour.js'
import {portCabins} from './portCabins.js'
import {portTransit} from './portTransit.js'
import {fitModule,moduleShift} from './portStructure.js'
import {portSections} from './atlas.js'
import {portBlocks} from './shipPlan.js'

// Geometry tests use the shipped meshes. Text textures have no bearing on clearance.
const context=new Proxy({},{get:(o,k)=>o[k]??(()=>({addColorStop(){}}))})
globalThis.document={createElement:()=>({getContext:()=>context})}
const {homePort,stages,library,ports,rings}=await import('./hull.js')
const occupant={x:318,y:0,z:0}
const operations=portTransit(occupant,24,(fit,pos,unit)=>homePort.sync(fit.fleet,pos,unit))
const root=homePort.world
const interior=portCabins(new T.Group(),operations)
const deck=()=>root.children.find(o=>o.visible&&o.name.startsWith('母港 C'))
function volume(o){o.updateWorldMatrix(true,true);return new T.Box3().setFromObject(o,true)}
assert.ok(stages[4].includes(root))
// Rotating a ring around X leaves each vertex's radius and axial station
// unchanged. Validate the full swept bound used by both nozzle tests.
for(const [i,ring] of rings.entries()){
 const [x,,,length,height,width]=sweeps[i],v=new T.Vector3(),matrix=new T.Matrix4()
 let count=0
 ring.updateWorldMatrix(true,true)
 ring.traverseVisible(m=>{
  if(!m.isMesh)return
  const points=m.geometry.attributes.position
  for(let j=0;j<(m.isInstancedMesh?m.count:1);j++){
   if(m.isInstancedMesh){m.getMatrixAt(j,matrix);matrix.premultiply(m.matrixWorld)}
   else matrix.copy(m.matrixWorld)
   for(let k=0;k<points.count;k++){
    v.fromBufferAttribute(points,k).applyMatrix4(matrix)
    assert.ok(Math.abs(v.x-x)<=length/2&&Math.hypot(v.y,v.z)<=Math.min(height,width)/2)
    count++
   }
  }
 })
 assert.ok(count>10000)
}
const first=deck()
assert.ok(first)
const sockets=['前承力架','后承力架','短颈承力肋与快拆座','检修层外壳','L03 斜行升降井']
const support=first.getObjectByName('母港短颈')
const bases=sockets.map(name=>volume(first.getObjectByName(name)))
for(const rise of [...riseOptions,24]){
 assert.ok(operations.refit(rise))
 const {fit}=operations.s
 interior.sync()
 interior.root.updateMatrixWorld(true)
 interior.root.traverseVisible(o=>{
  // Every rail must leave the two X-facing landing doorways unobstructed.
  if(o.name!=='环轨导轨'||o.position.x<0)return
  const box=volume(o)
  assert.ok(box.max.z< -4.8||box.min.z>4.8)
 })
 const current=deck()
 assert.equal(root.children.filter(o=>o.name.startsWith('母港 C')&&o.visible).length,1)
 assert.equal(current.name,'母港 C'+rise)
 const top=fit.fleet[0].at[1]+fit.fleet[0].box[4]/2
 assert.ok(volume(current).min.y-top>=operations.central.envelope.travel.distance)
 assert.equal(current.getObjectByName('母港短颈'),support)
 for(const part of ['左舷双梁与登舰廊','右舷双梁与登舰廊','中央泊位导轨','可拆外甲'])assert.ok(current.getObjectByName(part))
 sockets.forEach((s,i)=>{
  const g=current.getObjectByName(s)
  assert.ok(g.layers.isEnabled(16)&&g.layers.isEnabled(15)&&g.layers.isEnabled(0))
  assert.deepEqual(volume(g),bases[i])
 })
 const sections=portSections(fit),blocks=portBlocks(fit)
 assert.equal(sections.length,9)
 assert.equal(blocks.find(b=>b.id==='01 泊位安全台').box[1],fit.sites.lower[1])
 const desk=interior.root.getObjectByName('01 泊位安全台')
 assert.ok(desk&&desk.layers.isEnabled(17))
 assert.ok(desk.getWorldPosition(new T.Vector3()).distanceTo(new T.Vector3(334.265,fit.sites.lower[1]+.075,0))<1e-5)
 assert.ok(Math.abs(sections[5][5]-fit.sites.lower[1]+1.7)<1e-6)
 for(const f of fit.fleet){
  assert.equal(f.roll,0)
  assert.deepEqual(blocks.find(o=>o.id===f.name).box,f.box)
  assert.equal(sections[6+f.i][5],f.at[1]-1.7)
  const hull=root.getObjectByName(f.name)
  assert.ok(hull.layers.isEnabled(18))
  const at=volume(hull)
  assert.ok(operations.dispatch([f.i]))
  for(let j=0;j<310&&operations.sim.queue.length;j++)operations.advance(.1)
  assert.equal(operations.sim.queue.length,0)
  const shift=volume(hull).min.sub(at.min)
  assert.ok(shift.distanceTo(new T.Vector3(0,-46,0))<1e-5)
  assert.ok(operations.dispatch([f.i]))
  for(let j=0;j<310&&operations.sim.queue.length;j++)operations.advance(.1)
  assert.equal(operations.sim.queue.length,0)
  assert.deepEqual(volume(hull),at)
 }
}
assert.equal(first,deck())
const mountGuards=[]
for(const [i,p] of ports.entries())for(const mod of library){
 const mount=new T.Group()
 mount.position.copy(p.at)
 mount.rotation.x=p.s<0?Math.PI:0
 fitModule(mount,i,mod)
 assert.equal(mount.children[0].name,mod.id)
 const dx=moduleShift(i,mod.id)
 assert.equal(mount.children[0].position.x,dx)
 if(i<2||!['TK-01','FR-02'].includes(mod.id)){
  assert.equal(dx,0);assert.equal(mount.children.length,1)
 }else{
  assert.equal(dx,i===2?-7.5:7.5)
  assert.ok(mount.getObjectByName('K1 偏置转接座'))
  const box=volume(mount)
  assert.ok((i===2?box.min.x-225:407-box.max.x)>=3)
  assert.ok(Math.max(p.x-box.min.x,box.max.x-p.x)<=40)
 }
 const mounted=volume(mount)
 assert.ok(operations.modules([{name:mod.id,box:[...mounted.getCenter(new T.Vector3()).toArray(),...mounted.getSize(new T.Vector3()).toArray()]}]))
 assert.equal(operations.central.envelope.issue,'',mod.id+' / K1 '+i)
 if(i>=2){
  // Group surfaces with equal Y limits. This preserves the small shelf
  // overhang and avoids treating the open antenna stand as a solid column.
  mount.updateMatrixWorld(true)
  const slices=new Map()
  mount.traverseVisible(o=>{
   if(!o.isMesh)return
   const geo=o.geometry,pos=geo.attributes.position
   const pts=[new T.Vector3(),new T.Vector3(),new T.Vector3()]
   for(let j=0;j<(geo.index?.count??pos.count);j+=3){
    pts.forEach((a,k)=>a.fromBufferAttribute(pos,geo.index?geo.index.getX(j+k):j+k).applyMatrix4(o.matrixWorld))
    const box=new T.Box3().setFromPoints(pts)
    if(box.max.x<282||box.min.x>350)continue
    // Divide long sloping struts into bounded slices at actual edge crossings.
    const n=Math.ceil((box.max.y-box.min.y)/1.5)||1
    for(let k=0;k<n;k++){
     const low=T.MathUtils.lerp(box.min.y,box.max.y,k/n)
     const high=T.MathUtils.lerp(box.min.y,box.max.y,(k+1)/n)
     const id=[low,high].map(x=>x.toFixed(3)).join(',')
     if(!slices.has(id))slices.set(id,new T.Box3())
     const slice=slices.get(id)
     for(let u=0;u<3;u++){
      const p=pts[u],q=pts[(u+1)%3]
      if(p.y>=low&&p.y<=high)slice.expandByPoint(p)
      for(const y of [low,high])if((p.y-y)*(q.y-y)<0)slice.expandByPoint(p.clone().lerp(q,(y-p.y)/(q.y-p.y)))
     }
    }
   }
  })
  mountGuards.push(...slices.values())
 }
}

// One door per platform opens at a stopped car. During travel both landings
// must be shut, including the empty lift on a disconnected berth.
function opened(){
 interior.sync()
 const open=[]
 interior.root.traverse(o=>{
  if(o.userData.platform&&!o.getObjectByName('站台联锁门').visible)open.push(o.userData.platform)
 })
 return open.sort()
}
assert.deepEqual(opened(),['axis','dock1','dock2'])
operations.walk(0,-4.4)
assert.ok(operations.ride('hall'))
operations.advance(.8)
assert.deepEqual(opened(),['dock1','dock2'])
operations.advance(9)
assert.deepEqual(opened(),['dock1','dock2','hall'])
assert.ok(operations.dispatch([1]))
assert.deepEqual(opened(),['dock2','hall'])
// Compute conservative swept boxes of the actual four loaded/empty trips.
// Keep fixed instances separate so an empty part of a rail is not solid.
const scene=new T.Group(),rig=crossRig(scene),line=scene.children[0]
const fixed=[],swept=new Map(),temp=new T.Box3(),mx=new T.Matrix4()
function record(o,key){
 if(!o.isMesh)return
 if(!o.geometry.boundingBox)o.geometry.computeBoundingBox()
 for(let i=0;i<(o.isInstancedMesh?o.count:1);i++){
  temp.copy(o.geometry.boundingBox)
  if(o.isInstancedMesh){o.getMatrixAt(i,mx);temp.applyMatrix4(mx)}
  temp.applyMatrix4(o.matrixWorld)
  if(temp.max.x<295||temp.min.x>338||temp.max.z< -18||temp.min.z>18||temp.min.y> -4)continue
  if(key===undefined){fixed.push(temp.clone());continue}
  const id=o.id*1000+key
  if(!swept.has(id))swept.set(id,new T.Box3())
  swept.get(id).union(temp)
 }
}
scene.updateMatrixWorld(true)
for(const part of line.children.slice(0,2))part.traverseVisible(o=>record(o))
const returns={counts:[0,0,0,0,16]}
for(let i=0;i<limit;i++){
 const old=Array(i).fill(4),full=old.concat(4)
 for(let frame=0;frame<=end*30;frame++){
  const t=frame/30
  rig.sync({line:pose(t,i),receipts:t<seal?old:full,returns})
  for(const part of line.children.slice(2))if(part.visible&&!part.isLight){
   part.updateMatrixWorld(true)
   part.traverseVisible(o=>record(o,i*100+Math.floor(t)))
  }
 }
}
assert.ok(fixed.length>100&&swept.size>80)
const motions=[...swept.values()]


// Split only those triangle bounds which cannot establish the minimum distance.
// Each child box encloses its triangle, so passing does not depend on checking
// just the vertices or the centerline of the rail.
function apart(a,b,d){
 const x=Math.max(0,b.min.x-a.max.x,a.min.x-b.max.x)
 if(x>=d)return true
 const y=Math.max(0,b.min.y-a.max.y,a.min.y-b.max.y)
 if(y>=d)return true
 const z=Math.max(0,b.min.z-a.max.z,a.min.z-b.max.z)
 return x*x+y*y+z*z>=d*d
}
function clear(verts,b,d,depth=0){
 if(apart(new T.Box3().setFromPoints(verts),b,d))return true
 if(depth>=22)return false
 const [a,c,e]=verts
 const lens=[a.distanceToSquared(c),c.distanceToSquared(e),e.distanceToSquared(a)]
 const i=lens.indexOf(Math.max(...lens))
 const p=verts[i],q=verts[(i+1)%3],r=verts[(i+2)%3],m=p.clone().lerp(q,.5)
 return clear([p,m,r],b,d,depth+1)&&clear([m,q,r],b,d,depth+1)
}
const liftPath=new T.Box3(new T.Vector3(316.15,-18.2,-6.21),new T.Vector3(319.85,.55,-2.55))
function check(group,guards,belly=false){
 group.updateWorldMatrix(true,true)
 group.traverseVisible(o=>{
  if(!o.isMesh)return
  const g=o.geometry,pos=g.attributes.position
  const v=[0,1,2].map(()=>new T.Vector3()),t=new T.Box3()
  for(let i=0;i<(g.index?.count??pos.count);i+=3){
   v.forEach((p,k)=>p.fromBufferAttribute(pos,g.index?g.index.getX(i+k):i+k).applyMatrix4(o.matrixWorld))
   t.setFromPoints(v)
   if(belly){
    if(t.max.y< -66||t.min.y> -15||t.min.z>31||t.max.z< -31||t.min.x>=303&&t.max.x<=329)continue
   }else if(t.min.x>348||t.max.x<290||t.min.y>2||t.max.y< -20||t.min.z>22||t.max.z< -22)continue
   for(const [envelopes,d] of guards)for(const b of envelopes)if(!apart(t,b,d)){
    assert.ok(clear(v,b,d),group.name+' · '+d+' m '+JSON.stringify({t,b}))
   }
  }
 })
}
for(const rise of riseOptions){
 const frame=root.getObjectByName('母港 C'+rise)
 const before=frame.visible
 frame.visible=true
 check(frame,[[mountGuards,2]],true)
 frame.visible=before
}
check(deck().getObjectByName('母港短颈'),[[fixed,2.8],[motions,3.35]])
for(const group of stages[0].slice(0,2))check(group,[[fixed,2],[motions,2.5],[[liftPath],.55]])
console.log('母港 C · 实装三档、泊位行程、K1、B1 固定设施和四座往返、龙骨与 L03 净空通过')
