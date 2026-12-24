import assert from 'node:assert/strict'
import * as T from 'three'
import {installedHarbour} from './harbourModel.js'
import {portTransit} from './portTransit.js'
import {riseOptions} from './harbour.js'
import {travel01,seatOffset} from './berthSpec.js'

const parent=new T.Group(),model=installedHarbour(parent)
const ops=portTransit({x:120,y:0,z:0},24,(fit,pos,unit)=>model.sync(fit.fleet,pos,unit))
const root=model.world,part=name=>root.getObjectByName(name)
const near=(u,v)=>assert.ok(Math.abs(u-v)<1e-4,u+' ≠ '+v)
const box=o=>new T.Box3().setFromObject(o,true)
const feet=[part('01 前锁脚'),part('01 后锁脚')],s=ops.central.s
const ship=part('远征探索舰'),rig=part('01 可拆安全组件'),lower=part('探索舰隔离闸前'),upper=part('母港隔离闸前')
const collar=part('01 密封伸缩廊')
assert.equal(collar.children.length,5)
function footApproach(){
 return feet.every(foot=>foot.layers.isEnabled(15)&&foot.scale.equals(new T.Vector3(1,1,1)))
}
for(const rise of riseOptions){
 assert.ok(ops.refit(rise))
 const fit=ops.s.fit,f=fit.fleet[0],[x,y]=f.at
 root.updateMatrixWorld(true)
 const swept=new T.Box3().setFromCenterAndSize(new T.Vector3(...f.at),new T.Vector3(...f.box.slice(3)))
 assert.ok(swept.expandByScalar(1e-5).containsBox(box(ship)))
 near(box(part('01 舰背接口')).max.y,y+7.86)
 for(const [i,foot] of feet.entries()){
  near(foot.position.x,(i?1:-1)*seatOffset(f.length))
  near(box(foot).min.y,y+7.85)
 }
 near(box(collar).min.y,y+7.86)
 assert.ok(ops.configure(1600,0,'aft')&&ops.dispatch([0]))
 for(const direction of [1,-1]){
  if(direction<0)assert.ok(ops.dispatch([0]))
  let steps=0
  while(ops.sim.queue.length&&steps++<310){
   ops.advance(.1)
   root.updateMatrixWorld(true)
   const snapshot=ops.central.snapshot()
   assert.equal(snapshot.boarding,ops.berthed(0))
   assert.ok(!('events' in snapshot)&&!('record' in snapshot))
   near(ship.getWorldPosition(new T.Vector3()).y,y-snapshot.dropM)
   for(const [i,t] of [s.fore,s.aft].entries())near(feet[i].position.y,7.2*(1-t))
   near(lower.position.x,upper.position.x);near(lower.position.x,-.86-1.8*s.hatch)
   near(collar.children[4].position.y,15.06-7.2*s.sleeve)
   assert.ok(footApproach()&&rig.layers.isEnabled(21)&&ship.layers.isEnabled(21))
   if(!s.held)continue
   assert.equal(direction,1)
   assert.equal(s.aft,.32);assert.equal(s.fore,0)
   assert.ok(feet[0].position.y>feet[1].position.y)
   assert.ok(ops.command('clear')&&ops.command('resume'))
  }
  assert.ok(steps<310)
  if(direction===1){
   near(ops.stroke(0).drop,travel01)
   const envelope=box(rig)
   assert.ok(envelope.min.y>=y+15&&envelope.max.y<=y+23)
   assert.ok(envelope.min.x>=x-31&&envelope.max.x<=x+31)
   assert.ok(envelope.min.z>=-16&&envelope.max.z<=16)
  }else near(ops.stroke(0).drop,0)
 }
}
console.log('01 · 实装锁座接触面、双闸、五节廊筒、收拢边界、故障姿态与导出读数通过')
