import assert from 'node:assert/strict'
import {Group} from 'three'
import {picker} from './waterStation.js'
import {dispatchPose,request} from './delivery.js'
import {myrmidon,handling} from './myrmidon.js'

const hall=new Group(),update=picker(hall,()=>{},()=>{})
const carrier=hall.getObjectByName('W05 / 取罐工蚁')
const wheels=carrier.getObjectsByProperty('name','磁吸轮')
assert.equal(wheels.length,4)
update(null)
const parked=wheels.map(w=>w.rotation.z)
for(const sector of [2,7]){
 const job=request([{id:'test',sector,lane:-1,product:150}],'test',1,5)
 for(const t of [0,job.travel/2,job.travel+3,job.pump-1,job.pump,job.seal,job.seal+1,job.end-job.travel,job.end-job.travel/2,job.end]){
  const p=dispatchPose(job,t)
  update(p)
  assert.equal(carrier.position.x,p.x)
  assert.deepEqual(wheels.map(w=>w.rotation.z),parked,'W05 wheels must stay locked on the tray')
 }
}
// Self-propelled units still roll on the deck.
const bot=myrmidon(),wheel=bot.root.getObjectByName('磁吸轮')
bot.pose(handling(0))
const start=wheel.rotation.z
bot.pose(handling(2))
assert.notEqual(wheel.rotation.z,start)
