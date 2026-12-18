import assert from 'node:assert/strict'
import * as T from 'three'
import {workshop,exchange,height,slots} from './workshop.js'

const rig=workshop()
const point=new T.Vector3()
const near=(a,b)=>assert.ok(Math.abs(a-b)<1e-7)
assert.equal(rig.root.getObjectsByProperty('name','CORE-01 / 通用上身').length,1)
for(const [i,m] of rig.modules.entries()){
 assert.ok(m.name.startsWith(slots[i]))
 assert.ok(new T.Box3().setFromObject(m,true).max.y<.36)
}
for(const from of slots)for(const to of slots){
 if(from===to)continue
 const start=exchange(from,to,0),end=exchange(from,to,13)
 assert.ok(Math.abs(end.angle-start.angle)<=4*Math.PI/5+1e-8)
 for(let i=0;i<=780;i++){
  const q=exchange(from,to,i/60)
  if(q.grip>0)near(q.extend,1)
  if(q.unlock>0)near(q.grip,1)
  if(q.angle!==start.angle&&q.angle!==end.angle)near(q.y,.54)
  if(q.unlock<1)near(q.y,height[i<390?from:to])
 }
 for(const [id,t] of [[from,0],[to,13],[from,2],[to,11.1]]){
  rig.pose(from,to,t)
  const m=rig.modules[slots.indexOf(id)]
  m.getWorldPosition(point)
  near(point.x,0);near(point.z,.81)
  near(point.y+height[id],rig.core.position.y)
  near(m.getWorldDirection(point).z,1)
 }
 rig.pose(from,to,6)
 for(const jaw of rig.root.getObjectsByProperty('name','托臂')){
  jaw.getWorldPosition(point)
  near(Math.abs(point.x),.133);near(point.y,.63)
  near(point.z+.086,.81-.111)
 }
}
