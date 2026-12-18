import assert from 'node:assert/strict'
import {myrmidon,handling} from './myrmidon.js'
import {reaction,recoveryTime} from './reaction.js'
import {balance} from './ballDrive.js'
import {Vector3} from 'three'

const bot=myrmidon()
bot.configure('B01')
const wrists=bot.root.getObjectsByProperty('name','腕部快换接口')
const last=[]
assert.equal(reaction(.05).spread,0)
assert.equal(reaction(.7).spread,1)
assert.equal(reaction(1.8).scratch,0)
assert.equal(reaction(2.8).scratch,1)
for(let i=0;i<=240*recoveryTime;i++){
 const t=i/240,q=bot.exhibit(t,false,0,t),r=reaction(t)
 bot.root.position.copy(q.offset)
 if(r.scratch){
  assert.equal(r.spread+r.follow,0)
  assert.ok(Math.abs(balance(t).angle)<.01)
 }
 wrists.forEach((m,j)=>{
  const p=m.getWorldPosition(new Vector3())
  if(i)assert.ok(last[j].distanceTo(p)*240<1.2)
  last[j]=p
 })
}
assert.deepEqual(balance(recoveryTime),{angle:0,x:0})
assert.equal(reaction(recoveryTime).scratch,0)
bot.configure('W01')
bot.root.position.set(0,0,0)
for(let i=0;i<=13*60;i++){
 const q=handling(i/60)
 bot.pose(q)
 if(q.inset>0){
  assert.equal(q.grip,1)
  assert.ok(q.lift>.82)
 }
 if(q.carrying){
  for(const pad of bot.root.getObjectsByProperty('name','浮动压块')){
   const p=pad.getWorldPosition(new Vector3())
   assert.ok(Math.abs(p.z+q.sample.x-.62)<1e-7)
   assert.ok(Math.abs(Math.abs(p.x)-.045-.183)<1e-7)
  }
 }
}
assert.equal(handling(6).inset,.24)
