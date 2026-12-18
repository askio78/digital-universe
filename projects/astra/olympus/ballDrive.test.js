import assert from 'node:assert/strict'
import {roll} from './ballDrive.js'
import {myrmidon} from './myrmidon.js'

const bot=myrmidon(),root=bot.root,core=root.getObjectByName('CORE-01 / 通用上身')
const count=name=>root.getObjectsByProperty('name',name).length
assert.ok(core)
bot.configure(true)
assert.equal(count('磁吸轮'),0)
assert.equal(count('防滑垫'),3)
const pad=root.getObjectByName('防滑垫')
let last=roll(0)
assert.equal(last.foot,1)
for(let i=1;i<=780;i++){
 const q=bot.exhibit(true,i/60,true,0)
 const travel=q.offset.distanceTo(last.offset)
 if(travel>0)assert.equal(q.foot,0)
 assert.ok(Math.abs(last.spin.angleTo(q.spin)-travel/.12)<1e-6)
 assert.ok(pad.position.y>=0)
 last=q
}
assert.equal(last.foot,1)
assert.ok(last.offset.length()<1e-9)
assert.deepEqual(roll(3),bot.exhibit(true,3,true,0))
bot.exhibit(true,0,false,1)
assert.ok(core.position.y>.45)
for(const on of [false,true,false])bot.configure(on)
assert.equal(core,root.getObjectByName(core.name))
assert.equal(core.position.y,.201)
assert.equal(count('磁吸轮'),4)
assert.equal(count('防滑垫'),0)
