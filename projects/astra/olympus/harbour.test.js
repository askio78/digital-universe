import assert from 'node:assert/strict'
import * as T from 'three'
import {defaults,designs,layoutOf,checkSpace,drill,rackDrive,jointPose,upper,fore,berthSection} from './harbour.js'
import {harbourModel} from './harbourModel.js'
import {sequence} from './fleet.js'

const initial=defaults(),base=layoutOf(initial),near=(a,b)=>assert.ok(Math.abs(a-b)<1e-5)
assert.deepEqual(base.map(f=>f.length),[120,105,110])
assert.equal(initial.mode,'C')
assert.deepEqual(base.map(f=>f.degrees),[0,30,30])
const c=checkSpace(base)
near(c.width,135.980762)
near(c.between,19.009619)
near(c.ring,31)
near(c.plant,15.571797)
globalThis.document={createElement:()=>({getContext:()=>({fillRect(){},fillText(){}})})}
const model=harbourModel(new T.Group(),new T.Group())
let cases=0
for(const mode of Object.keys(designs)){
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
 model.update(layoutOf({...initial,mode}),mode,[0,.5,1])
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

// Release through the open throat. The 30 x 16 m rectangular envelope fits
// inside the liner and moves away from the arch. Allow for inset light strips.
const {inside,halfAngle}=berthSection
assert.ok(halfAngle>=90)
assert.ok(inside-.24>Math.hypot(15,8))
assert.ok(inside*Math.sin(halfAngle*Math.PI/180)>15)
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
