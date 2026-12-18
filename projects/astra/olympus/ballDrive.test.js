import * as T from 'three'
import assert from 'node:assert/strict'
import {roll} from './ballDrive.js'
import {myrmidon} from './myrmidon.js'

const bot=myrmidon(),root=bot.root,core=root.getObjectByName('CORE-01 / 通用上身')
const count=name=>root.getObjectsByProperty('name',name).length
assert.ok(core)
bot.configure(true)
assert.equal(count('磁吸轮'),0)
for(const part of ['防滑垫','伸缩杆','外展支脚'])assert.equal(count(part),0)
const frame=root.getObjectByName('IMU / 陀螺仪与球轮驱动座')
assert.ok(frame)
const shell=root.getObjectByName('B01 / 包覆式轮舱')
const wheel=root.getObjectByName('全向球轮')
const diameter=2*wheel.children[0].geometry.parameters.radius
const clearance=()=>new T.Box3().setFromObject(shell,true).min.y
root.updateMatrixWorld()
assert.ok(Math.abs(clearance()/diameter-.25)<1e-6)
let minimum=clearance()
function checkShell(){
 frame.updateMatrixWorld()
 minimum=Math.min(minimum,clearance())
}
let peak=0,reverse=false
for(let i=0;i<=960;i++){
 const q=bot.exhibit(true,0,false,0,i/240)
 checkShell()
 peak=Math.max(peak,Math.abs(q.lean.z))
 if(i>120&&q.lean.z>0)reverse=true
 assert.ok(q.offset.length()<.14)
 assert.ok(Math.abs(q.spin.angleTo(roll(0).spin)-Math.abs(q.offset.z)/.12)<1e-6)
 assert.equal(core.rotation.x,frame.rotation.x)
 assert.ok(Math.abs(core.position.z-.188*Math.sin(q.lean.z))<1e-8)
 if(i>=480)assert.ok(q.offset.length()<.01&&Math.abs(q.lean.z)<.01)
}
assert.ok(peak>.09&&peak<.16&&reverse)
assert.equal(core.rotation.x,0)
let last=roll(0)
for(let i=1;i<=780;i++){
 const q=bot.exhibit(true,i/60,true,0)
 checkShell()
 const travel=q.offset.distanceTo(last.offset)
 assert.ok(Math.abs(last.spin.angleTo(q.spin)-travel/.12)<1e-6)
 last=q
}
console.log("Minimum clearance (m)",minimum)
assert.ok(minimum>.04)
assert.ok(last.offset.length()<1e-9)
assert.deepEqual(roll(3),bot.exhibit(true,3,true,0))
bot.exhibit(true,0,false,1)
assert.ok(core.position.y>.45)
for(const on of [false,true,false])bot.configure(on)
assert.equal(core,root.getObjectByName(core.name))
assert.equal(core.position.y,.201)
assert.equal(count('磁吸轮'),4)
assert.equal(count('防滑垫'),0)
