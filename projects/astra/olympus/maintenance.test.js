import assert from 'node:assert/strict'
import {walkway,inWay} from './crewWay.js'
import {duration,inspectionRun,inShop,surveyPose} from './maintenance.js'
import {layout} from './shipPlan.js'
const p={x:339.5,y:0,z:-18.32},hall=walkway()
function walk(x,z,n=1){
 for(let i=0;i<n;i++){
  hall.move(p,x,z);hall.tick(p,.1)
  assert.ok(inWay(p))
 }
}
walk(0,-5)
assert.ok(!inShop(p))
walk(0,0,8);walk(0,-24-p.z)
assert.ok(inShop(p))
walk(7.5,0);walk(0,-.2,9)
walk(0,-10)
assert.ok(p.z< -32&&p.z> -33)
walk(10,0);assert.ok(p.x<353)
walk(0,10);assert.ok(p.z< -27.5)
walk(347-p.x,0);walk(0,0,8);walk(0,-24-p.z)
walk(-7.5,0);walk(0,.2,30)
assert.ok(!inShop(p)&&p.z> -20)
const run=inspectionRun()
assert.ok(run.start()&&!run.start())
let next=0
for(let t=0;t<duration*60;t++){
 const q=run.pose
 if(q.scanning){
  assert.equal(q.extend,1)
  assert.ok(Math.abs(q.x-(345.4+3.2*q.count))<1e-6)
  next|=1<<q.count
 }
 run.tick(1/60)
}
assert.equal(next,7);assert.equal(run.pose.count,3)
assert.ok(!run.active&&Math.abs(run.pose.x-surveyPose(0).x)<1e-6)
assert.ok(run.start())
for(const id of ['M02','O2'])assert.ok(layout().some(p=>p.id===id&&!p.planned))
