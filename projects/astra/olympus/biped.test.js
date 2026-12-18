import assert from 'node:assert/strict'
import * as T from 'three'
import {myrmidon} from './myrmidon.js'
import {consoleRig,service} from './biped.js'

const bot=myrmidon(),find=name=>bot.root.getObjectsByProperty('name',name)
bot.configure('L02')
const feet=find('防滑靴'),hips=find('髋关节'),knees=find('膝关节'),hands=find('腕部快换接口')
assert.equal(feet.length,2)
const bench=consoleRig()
bench.rig.rotation.y=0
const keys=['解锁键','复位键'].map(name=>bench.rig.getObjectByName(name))
let last=service(0)
for(let frame=0;frame<=3120;frame++){
 const t=frame/240,q=bot.exhibit(t,true,0)
 bench.update(q)
 bot.root.updateMatrixWorld()
 assert.ok(q.feet.some(f=>f.y<1e-9))
 assert.ok(!q.reset||q.unlocked)
 for(let i=0;i<2;i++){
  const foot=q.feet[i]
  assert.ok(foot.y>=0)
  if(foot.y<1e-9&&last.feet[i].y<1e-9)assert.ok(last.feet[i].distanceTo(foot)<1e-9)
  if(q.feet[1-i].y>1e-9){
   assert.ok(Math.abs(q.offset.x-foot.x)<.067)
   assert.ok(Math.abs(q.offset.z-foot.z)<.085)
  }
  const ankle=feet[i].position.clone()
  ankle.y+=.051
  for(const point of [hips[i].position,ankle])assert.ok(Math.abs(point.distanceTo(knees[i].position)-.148)<1e-8)
  if(q.extend===1){
   const tip=new T.Box3().setFromObject(hands[i],true).translate(q.offset)
   const key=new T.Box3().setFromObject(keys[i],true)
   assert.ok(Math.abs(key.min.z-tip.max.z)<1e-7)
   assert.ok(tip.containsPoint(keys[i].position.clone().setZ(key.min.z-1e-6)))
  }
 }
 last=q
}
assert.equal(last.offset.length(),0)
assert.deepEqual(bot.exhibit(5.98,true,0),service(5.98))
for(const id of ['T01','B01','L04','W01']){
 bot.configure(id)
 assert.equal(find('防滑靴').length,0)
}
assert.equal(find('磁吸轮').length,4)
