import assert from 'node:assert/strict'
import * as T from 'three'
import {defaults,designs,layoutOf,checkSpace,drill,rackDrive,jointPose,upper,fore,walkway,arcProfile,shoulder,riseOptions} from './harbour.js'
import {harbourModel,loopAxis} from './harbourModel.js'
import {sequence,plant} from './fleet.js'
import {segments,trunkBox,reservations} from './returnRoutes.js'

const initial=defaults(),base=layoutOf(initial),near=(a,b)=>assert.ok(Math.abs(a-b)<1e-5)
assert.deepEqual(base.map(f=>f.length),[120,105,110])
assert.equal(initial.mode,'C')
assert.deepEqual(base.map(f=>f.degrees),[0,0,0])
assert.deepEqual(base.map(f=>f.at),[[316,-88,0],[316,-66,62],[316,-66,-62]])
const c=checkSpace(base)
near(c.width,154)
near(c.between,Math.hypot(32,6))
near(c.ring,31)
near(c.plant,22)
globalThis.document={createElement:()=>({getContext:()=>({fillRect(){},fillText(){}})})}
const model=harbourModel(new T.Group(),new T.Group())
let cases=0
for(const mode of Object.keys(designs).filter(key=>key!=='C')){
 const angles=mode==='B'?[0]:[15,30,45,60]
 for(const angle of angles)for(let trim=-24;trim<=24;trim+=2)for(let lower=0;lower<=14;lower++){
  const fleet=layoutOf({...initial,mode,angle,trim,lower}),r=checkSpace(fleet)
  assert.equal(fleet[0].at[0],316+trim)
  assert.equal(fleet[0].at[1]-fleet[1].at[1],designs[mode][3]-designs[mode][4])
  near(fleet[1].roll,-fleet[2].roll)
  near(fleet[1].degrees,angle)
  assert.ok(r.between>2&&Math.min(...r.lanes)>2&&r.ring>=7)
  for(const f of fleet){
   const from=f.point(0),to=f.point(-46)
   assert.ok(to[1]<from[1]&&Math.abs(to[2])>=Math.abs(from[2]))
   near(Math.hypot(...from.map((v,i)=>v-to[i])),46)
   for(const d of [0,-46])for(let i=0;i<3;i++)
    assert.ok(Math.abs(f.point(d)[i]-f.lane[i])+f.box[i+3]*.5<=f.lane[i+3]/2+.0001)
  }
  cases++
 }
 model.update(layoutOf(defaults(mode)),mode,[0,.5,1])
 model.world.updateMatrixWorld(true)
 model.world.traverseVisible(o=>assert.ok(o.matrixWorld.elements.every(Number.isFinite)))
}
for(const angle of [15,30,45,60])for(let i=0;i<=200;i++){
 const f=layoutOf({...initial,mode:'D',angle,spread:i/100})
 assert.ok(checkSpace(f).between>4)
 if(i===0)near(f[1].degrees,12)
 if(i===100)near(f[1].degrees,angle)
 if(i===200)near(f[1].degrees,0)
}
const sim=drill(),all=[0,1,2]
function finish(order){
 const seen=new Set()
 for(let i=0;i<1800&&sim.queue.length;i++){
  seen.add(sim.queue[0]);sim.step(.02)
  assert.ok(sim.pos.filter(t=>t>0&&t<1).length<=1)
  for(const t of sim.pos){
   const {sleeve,lock,drop}=sequence(t)
   if(drop>0)assert.equal(lock+sleeve,0)
  }
 }
 assert.deepEqual([...seen],order)
 assert.equal(sim.queue.length,0)
}
sim.start([1]);sim.start(all);finish([1])
assert.deepEqual(sim.pos,[0,1,0])
sim.start(all);finish([0,2])
assert.deepEqual(sim.pos,[1,1,1])
sim.start(all);finish([2,1,0])
assert.deepEqual(sim.pos,[0,0,0])
sim.start(all);sim.step(.5);sim.reset()
assert.deepEqual(sim.pos,[0,0,0])
assert.equal(sim.queue.length,0)
console.log(cases,'挂载组合、D 运动采样、三舰顺序释放与回接通过')

// Check actual stationary triangles, including the shoulder supports, against
// the swept hull boxes and the commissioned M02 return line under the keel.
const bounds=b=>new T.Box3().setFromCenterAndSize(new T.Vector3(...b.slice(0,3)),new T.Vector3(...b.slice(3)))
const returns=[...segments('B','M02').map(link=>trunkBox(link)),reservations[0][1]]
function testFrame(station,fleet,midY){
 const guards=[...returns,plant('B'),...fleet.map(f=>f.lane)].map(b=>bounds(b).expandByScalar(2))
 guards.push(bounds([316,midY,0,60,21,36]))
 const tri=new T.Triangle(),box=new T.Box3()
 let count=0
 station.traverseVisible(m=>{
  if(!m.isMesh)return
  const g=m.geometry,index=g.index,attr=g.attributes.position
  const read=(v,i)=>v.fromBufferAttribute(attr,index?index.getX(i):i).applyMatrix4(m.matrixWorld)
  for(let i=0;i<(index?.count??attr.count);i+=3){
   read(tri.a,i);read(tri.b,i+1);read(tri.c,i+2)
   box.setFromPoints([tri.a,tri.b,tri.c])
   for(const guard of guards)if(box.intersectsBox(guard)){
    assert.ok(!guard.intersectsTriangle(tri),'固定框架侵入预留区 '+JSON.stringify(guard))
   }
   count++
  }
 })
 assert.ok(count>0)
}
assert.throws(()=>layoutOf({...initial,rise:70}),RangeError)
for(const rise of riseOptions){
 const fleet=layoutOf({...initial,rise,angle:60,trim:24,lower:14}),[mid,...sides]=fleet
 assert.deepEqual(mid.at,[316,-112+rise,0])
 assert.equal(mid.at[1]-8,-120+rise)
 assert.equal(checkSpace(fleet).ring,31)
 assert.ok(mid.at[1]-8>-105)
 const pts=loopAxis(rise).getSpacedPoints(900),midY=(-28-93+rise)/2
 assert.ok(pts[0].distanceTo(pts.at(-1))<.00001)
 for(const p of pts)assert.ok(Math.hypot(p.y-midY,p.z)>17)
 for(const f of sides){
  assert.deepEqual(f.at,base[f.i].at)
  const sidePath=walkway(f,f.s),route=walkway(mid,f.s)
  assert.deepEqual(route.slice(0,shoulder+3),sidePath.slice(0,-1))
  assert.deepEqual(sidePath.at(-1),f.point(19))
  near(sidePath.at(-1)[1],sidePath.at(-2)[1])
  assert.deepEqual(route.at(-1),mid.point(19))
  assert.equal(route.length,arcProfile(rise).length+2)
  assert.ok(route.slice(3,-1).every(a=>a[2]*f.s>0))
 }
 for(const f of fleet){
  assert.equal(f.roll,0)
  assert.deepEqual(f.point(-46),[316,f.at[1]-46,f.at[2]])
 }
 for(const t of [0,.22,.4,.7,1]){
  model.update(fleet,'C',[t,t,t])
  model.world.updateMatrixWorld(true)
  const station=model.world.getObjectByName('母港 C'+rise)
  assert.ok(station.visible)
  if(!t)testFrame(station,fleet,midY)
  const motion=sequence(t)
  for(const f of fleet){
   const ship=model.world.getObjectByName(f.name)
   const position=ship.getWorldPosition(new T.Vector3())
   assert.ok(position.distanceTo(new T.Vector3(...f.point(-motion.drop)))<1e-6)
   if(!f.s)continue
   const feet=ship.parent.getObjectByName('前后锁脚')
   const pads=ship.getObjectByName('舰背承接板')
   assert.ok(feet.visible&&pads.visible)
   const gap=new T.Box3().setFromObject(feet,true).min.y-new T.Box3().setFromObject(pads,true).max.y
   near(gap,4.1*(1-motion.lock)+motion.drop)
  }
 }
}
console.log('三档弧底、双侧水平接驳、中空区域、B1 预留与刚性锁脚检查通过')
const distance=(a,b)=>Math.hypot(...a.map((v,i)=>v-b[i]))
let sampleCount=0
for(const angle of [15,30,45,60])for(const lower of [0,7,14]){
 const cfg={...defaults(),mode:'D',angle,lower},driver=rackDrive(cfg)
 const exercise=()=>{
  let prev=layoutOf(cfg)
  for(let i=0;i<1250&&driver.active();i++){
   driver.step(1/60)
   const next=layoutOf(cfg)
   for(const j of [1,2]){
    const f=next[j],{base,elbow,tip,a,b}=jointPose(f)
    near(distance(base,elbow),upper);near(distance(elbow,tip),fore)
    near(elbow[1],base[1]+upper*Math.cos(a))
    near(elbow[2],base[2]+upper*Math.sin(a))
    near(tip[1],elbow[1]+fore*Math.cos(b))
    near(tip[2],elbow[2]+fore*Math.sin(b))
    if(driver.transfer>0)near(distance(tip,jointPose(prev[j]).tip),0)
    assert.ok(distance(tip,jointPose(prev[j]).tip)<.65)
    sampleCount++
   }
   prev=next
  }
  assert.ok(!driver.active())
 }
 driver.preview();exercise()
 near(cfg.spread,1);near(driver.transfer,1)
 driver.change(0);exercise()
 near(cfg.spread,0);near(driver.transfer,0)
 driver.change(1);exercise()
 driver.change(1,60);exercise()
 near(cfg.angle,60);near(driver.transfer,1)
}
console.log(sampleCount,'关节采样通过')
