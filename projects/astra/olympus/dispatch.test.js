import assert from 'node:assert/strict'
import {Vector3} from 'three'
import {cargoCell,finish} from './cargoCell.js'
import {delivered} from './dispatch.js'
import {samples,check,review} from './quarantine.js'

const {root,pose,crate}=cargoCell()
const runner=root.getObjectByName('W02 / 出料工蚁')
const pads=runner.getObjectsByProperty('name','浮动压块')
assert.ok(pads.length>=2)
const near=(a,b)=>assert.ok(Math.abs(a-b)<1e-6,a+' vs '+b)
const pos=new Vector3()
for(const [i,k] of [-1,1].entries()){
 const machine=root.getObjectByName(i?'B / 选矿压制':'A / 融冰净化')
 const loads=[machine.getObjectByName(i?'精矿锭':'净水转运罐'),machine.getObjectByName('残料匣'),crate]
 let lastX=0
 for(let n=24*60;n<=delivered*60;n++){
  const {mill}=pose(finish,n/60,samples[i],'dispatch').qc
  const {jobs,arm,index,robot}=mill.delivery
  assert.ok(Math.abs(lastX-robot)<.04)
  lastX=robot
  for(let j=0;j<3;j++){
   const job=jobs[j]
   if(!job.arm.carrying&&!job.received)continue
   loads[j].getWorldPosition(pos)
   near(pos.x-(j===1?k*.235:0),job.x)
   near(pos.z,job.z)
   near(pos.y+[i ? .108:.16,.195,0][j],job.y)
   if(job.received)near(job.y,.57)
  }
  if(arm.carrying){
   near(arm.grip,1)
   for(const pad of pads){
    pad.getWorldPosition(pos)
    near(Math.abs(pos.x-jobs[index].x),.228)
    near(pos.z,jobs[index].z)
   }
  }
  if(n===delivered*60){
   assert.ok(jobs.every(job=>job.received))
   near(robot,0)
   near((mill.product+mill.residue)/10+crate.userData.physics.massKg,20)
  }
 }
}
const q=check(55,samples[2],'dispatch')
assert.equal(q.limit,review)
assert.ok(!q.mill.delivery.jobs.some(j=>j.received))
pose(0)
near(crate.rotation.y,0)
