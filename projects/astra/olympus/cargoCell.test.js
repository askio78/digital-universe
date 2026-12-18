import assert from 'node:assert/strict'
import * as T from 'three'
import {cargoCell,standard,transfer,gate,finish} from './cargoCell.js'
const {root,tool,crate,pose,bot,hooks}=cargoCell()
const near=(a,b)=>assert.ok(Math.abs(a-b)<1e-6,a+' ≠ '+b)
const p=new T.Vector3()
const joints=[]
root.getObjectByName("A01 / 固定卸货臂").traverse(m=>{
 const data=m.userData.physics
 if(!data?.joint)return
 assert.ok(data.massKg>0&&data.collider.halfExtents.every(x=>x>0))
 joints.push(m)
})
assert.equal(joints.length,7)
assert.equal(standard.gripSpan,.366)
const jaws=bot.root.getObjectsByProperty('name','浮动压块')
assert.equal(jaws.length,4)
for(let i=0;i<=finish*120;i++){
 const t=i/120,q=pose(t)
 root.updateMatrixWorld()
 tool.getWorldPosition(p)
 near(p.distanceTo(q.wrist),0);near(tool.getWorldQuaternion(new T.Quaternion()).angleTo(new T.Quaternion()),0)
 for(const m of joints){
  const {type,axis,limits:[lo,hi]}=m.userData.physics.joint
  const value=type==='prismatic'?m.position.x*axis[0]:m.rotation[axis[1]?'y':'z']
  assert.ok(value>=lo-1e-8&&value<=hi+1e-8)
 }
 assert.ok(crate.position.y>=.57)
 if(t>=1.5&&t<=5.9){
  near(q.lock,1);near(p.y-.142,crate.position.y+.16)
  for(const [j,hook] of hooks.entries()){
   hook.getWorldPosition(p)
   near(p.x-crate.position.x,(j?1:-1)*.143);near(p.z,0)
  }
 }
 if(t>=gate){
  assert.equal(q.lock,0)
  assert.ok(q.wrist.y-.158>crate.position.y+.16)
 }
 if(q.robot.carrying)for(const pad of jaws){
  pad.getWorldPosition(p)
  near(p.x,crate.position.x)
  near(Math.abs(p.z-crate.position.z),.183+.045)
 }
 if(q.crate.y>.570001)assert.ok(q.lock===1||q.robot.grip===1)
}
near(transfer(gate).crate.y-.16,.41)
near(transfer(finish).crate.z,-1.5)
near(transfer(finish).crate.y-.16,.41)
assert.deepEqual(transfer(3.3),pose(3.3))
for(const t of [1.5,3.8,5.9]){
 pose(t);root.updateMatrixWorld()
 for(const hook of hooks){
  const toe=new T.Box3().setFromObject(hook.getObjectByName('锁舌'),true)
  near(toe.max.y,crate.position.y+.15)
  near(Math.abs(toe.getCenter(p).x-crate.position.x),.127)
 }
}
