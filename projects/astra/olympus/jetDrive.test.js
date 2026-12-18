import assert from 'node:assert/strict'
import * as T from 'three'
import {flight,inspection} from './jetDrive.js'
import {myrmidon} from './myrmidon.js'

const bot=myrmidon(),root=bot.root
const find=name=>root.getObjectsByProperty('name',name)
const core=find('CORE-01 / 通用上身')[0]
bot.configure(false,true)
assert.equal(find('脉冲喷口').length,12)
const fixture=inspection()
const plumes=find('冷气脉冲')
for(let i=0;i<=1300;i++){
 const t=i/100,q=bot.exhibit(false,t,true,0)
 const lit=plumes.filter(p=>p.visible)
 assert.equal(lit.length,4*Math.abs(q.vertical)+2*Math.abs(q.axial)+2*Math.abs(q.torque),JSON.stringify([t,q]))
 assert.ok(q.offset.y>=0&&q.offset.y<=.245)
 assert.ok(q.offset.z>=0&&q.offset.z<=.2)
 for(const p of lit){
  const g=p.parent
  const exhaust=new T.Vector3(0,1,0).applyQuaternion(g.quaternion)
  if(Math.abs(exhaust.y)>.5)assert.ok(q.vertical*exhaust.y<0)
  else if(q.torque)assert.ok(q.torque*g.parent.position.x*exhaust.z>0)
  else assert.ok(q.axial*exhaust.z<0)
 }
}
assert.ok(flight(13).offset.length()<1e-8)
const q=bot.exhibit(false,6.5,true,0)
fixture.panel.rotation.y=0
const pads=fixture.panel.getObjectsByProperty('name','检修触点')
for(const hand of find('夹爪')){
 root.updateMatrixWorld()
 const bounds=new T.Box3().setFromObject(hand,true).translate(q.offset)
 const pad=pads.find(p=>Math.sign(p.position.x)===Math.sign(hand.position.x))
 const panel=new T.Box3().setFromObject(pad,true)
 assert.ok(bounds.containsPoint(pad.position.clone().setZ(panel.min.z+.0).addScalar(-1e-7)))
 assert.ok(Math.abs(bounds.max.z-panel.min.z)<1e-6)
}
bot.configure(true)
assert.equal(find('脉冲喷口').length,0)
bot.configure(false)
assert.equal(core,find(core.name)[0])
assert.equal(find('磁吸轮').length,4)
