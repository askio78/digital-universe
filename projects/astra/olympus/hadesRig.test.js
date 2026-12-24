import * as T from 'three'
import assert from 'node:assert/strict'
import {hadesTransit} from './hadesTransit.js'
import {hadesCargo} from './hadesCargo.js'
import {buildHades} from './hadesRig.js'
import {intakePose,lifts,pointFor,serviceStroke} from './hadesSpec.js'
import {crossRig} from './crossRig.js'
import {pressure} from './pressure.js'
import {fittings} from './portTransit.js'
import {pose} from './crossLine.js'
import {occupied} from './hadesLedger.js'
const pen=new Proxy({},{get:(o,k)=>o[k]||(()=>{})})
globalThis.document={createElement:()=>({getContext:()=>pen})}
const ship=new T.Group(),line=crossRig(ship,true)
const lock=pressure(fittings(24)),staff=hadesTransit({x:313,y:0,z:0},lock)
const data={recovered:[0,0,0,0,16,0],bLine:{loads:[4,4,4,4]}}
const orders={state:{demo:true},training:{state:data},syncIntake(){}}
const ctl=hadesCargo({refresh(){}},orders,{powered:()=>true},lock)
const model=buildHades(ship,line,staff,lock,{entries:[]})
const sync=()=>model.sync(ctl,{demo:true,receipts:occupied(data.bLine)})
sync()
const shapes=[]
function inspect(assembly){
 assembly.updateWorldMatrix(true,true)
 assembly.traverseVisible(o=>{
  if(!o.isMesh||o.material.transparent||o.userData.intakeParcel)return
  const geom=o.geometry,coords=geom.attributes.position,m=new T.Matrix4(),offset=new T.Matrix4()
  let id=o.name||o.parent?.name||assembly.name
  for(let j=0;j<(o.isInstancedMesh?o.count:1);j++){
   m.copy(o.matrixWorld)
   if(o.isInstancedMesh){o.getMatrixAt(j,offset);m.multiply(offset)}
   const v=k=>new T.Vector3().fromBufferAttribute(coords,geom.index?geom.index.getX(k):k).applyMatrix4(m)
   for(let k=0;k<(geom.index?.count||coords.count);k+=3){
    const tri=new T.Triangle(v(k),v(k+1),v(k+2)),bounds=new T.Box3().setFromPoints([tri.a,tri.b,tri.c])
    shapes.push({tri,bounds,id})
   }
  }
 })
}
for(const part of [line.fixed,model.frame,model.shell,model.hall.room,model.hall.roof,model.external,model.under,model.outlet,
 model.route.getObjectByName('接收锁室及护缘'),model.gallery.root])inspect(part)
// Continuous swept volume for each straight movement. The casing is
// 416 × 342.5 × 340 mm incl. catches. Use the full bounding volume.
// Verify the maintenance swept volume and not just the two end poses.
const pack=model.route.getObjectByName('LC-01 / 可拆密封件')
const box=new T.Box3().setFromObject(pack,true)
const stowed=pack.position.y
box.max.y+=serviceStroke
assert.ok(ctl.inspect()&&!ctl.start(0,'I'))
ctl.advance(5.5);sync()
assert.equal(pack.position.y,stowed+serviceStroke)
assert.equal(ctl.load(),.18)
ctl.advance(7);sync()
assert.equal(pack.position.y,stowed)
assert.equal(ctl.snapshot().checks,1)
for(const {tri,bounds,id} of shapes)if(box.intersectsBox(bounds)){
 assert.ok(!box.intersectsTriangle(tri),'seal cartridge vs '+id+' '+bounds.min.toArray().join('/'))
}
// The B1 trolley can pass, deliver and return in any phase of inspection.
const moving=line.rig.children.filter(o=>o!==line.fixed&&!o.isLight)
for(let i=0;i<4;i++)for(let k=0;k<=400;k++){
 const t=26+.05*k
 line.sync({line:pose(t,i),receipts:[4,4,4,4]})
 for(const o of moving)if(o.visible){
  const other=new T.Box3().setFromObject(o,true)
  assert.ok(!box.intersectsBox(other),'B1 vs cartridge seat '+i+' t='+t+' '+o.name)
 }
}
sync()
inspect(pack)
const extent=new T.Vector3(.208,.17125,.17)
const errors=new Map()
function sweep(a,b,cage=false){
 const at=v=>new T.Vector3(v[0],v[1]+.00975,v[2])
 const box=new T.Box3().setFromPoints([at(a),at(b)]).expandByVector(extent)
 if(cage){
  // Casing, latches and complete sliding cage in one conservative box.
  box.min.y=Math.min(a[1],b[1])-.259
  box.min.x-=.0785;box.max.x+=.0785;box.min.z-=.035;box.max.z+=.035
 }
 for(const {tri,bounds,id} of shapes){
  if(!box.intersectsBox(bounds)||!box.intersectsTriangle(tri))continue
  const mid=bounds.getCenter(new T.Vector3())
  const key=id+' '+mid.toArray().map(n=>n.toFixed(1)).join(' ')
  if(!errors.has(key))errors.set(key,{a,b,bounds})
 }
}
for(const seat of [0,1,2,3])for(const lane of ['I','Q'])for(let index=0;index<6;index++){
 const pose=t=>intakePose({seat,lane,index,t}).box
 const times=[3,5,6.4,7,9,11.65,13.45,14,17,17.5,18.2,19,28,29.5,31,35,36.7,39.7,40.5,42.6,48,49,52,53]
 for(let j=1;j<times.length;j++){
  const t=times[j]
  if(t<=7&&(index||lane==='Q')||t>7&&t<48&&(index||lane==='Q'||seat)||t>=48&&seat)continue
  const a=pose(times[j-1]),b=pose(t)
  assert.ok(a.filter((x,k)=>Math.abs(x-b[k])>1e-5).length<=1)
  sweep(a,b)
 }
}
// Include parked arms and sealing frames for every axis change after
// acquisition. The four telescopic leaves cycle under separate tests.
inspect(model.route.getObjectByName('四座侧取执行器'))
for(const part of model.route.children)if(/^输出盒封门|^接收闸/.test(part.name)){
 const open=part.clone()
 open.children.filter(o=>o.name==='自锁伸缩闸板').forEach(o=>o.visible=false)
 inspect(open)
}
for(const seat of [0,1,2,3]){
 const pose=t=>intakePose({seat,lane:'Q',index:2,t}).box
 const times=[6.4,7,9,11.65,13.45,14,17,17.5,18.2,19,28,29.5,31,35,36.7,39.7,40.5]
 for(let i=1;i<times.length;i++){
  if(times[i]>9&&seat)continue
  sweep(pose(times[i-1]),pose(times[i]),true)
 }
}
if(errors.size){
 for(const [k,v] of errors)console.log(k,'|',v.a.map(n=>n.toFixed(2)).join(' '),'→',v.b.map(n=>n.toFixed(2)).join(' '),'|',v.bounds.min.toArray().map(n=>n.toFixed(3)).join(' '),'..',v.bounds.max.toArray().map(n=>n.toFixed(3)).join(' '))
 assert.equal(errors.size,0)
}
// Anchored case, moving case and locked cassette must never duplicate.
for(const seat of [3,1,0,2]){
 assert.ok(ctl.start(seat,seat%2?'I':'Q'))
 for(let i=0;i<=270;i++){
  if(i)ctl.advance(.2)
  sync()
  const count=line.loads.filter(o=>o.crate.visible).length+model.boxes.filter(o=>o.visible).length+Number(model.active.visible)
  assert.equal(count,4)
  const j=ctl.job()
  if(model.active.visible)assert.deepEqual(model.active.position.toArray(),intakePose(j).box)
 }
 ctl.advance(.001)
}
assert.equal(ctl.snapshot().held,16)
const xyz=new Set()
for(const [i,b] of ctl.snapshot().store.entries()){
 const q=pointFor(b)
 xyz.add(q.join(' '))
 assert.deepEqual(model.boxes[i].position.toArray(),q)
}
assert.equal(xyz.size,4)
assert.equal(model.gallery.units.length,lifts.length)
console.log('HAD-01 · checked swept cases against '+shapes.length+' fixed triangles, 4 seats × 12 destinations and unique visible custody')
