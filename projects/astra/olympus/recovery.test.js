import assert from 'node:assert/strict'
import {initial,decode,encode,deposit} from './water.js'
import {sources,totals} from './delivery.js'
import {shelves,balance,waterFull} from './warehouse.js'
import {queueFor,returnPose,recoveryBook,signReturn,dropX} from './recovery.js'
import {clearLoop} from './loop.js'
import {clearLab} from './analysisRoom.js'
import {clearShop} from './maintenance.js'
const s={...initial(),total:100,ice:100}
for(let i=0;i<6;i++)deposit(s,{id:'case'+i,sector:2,lane:-1,product:150})
s.r02[2].sent=[5,5,5];s.loops=[2,2,2]
const queue=queueFor(s.r02,s,-1)
assert.equal(queue.length,7)
assert.equal(queueFor(s.r02,s,0,'1').length,1)
const old=balance(s.r02)
const water=totals(s.r02)
for(const task of queue){
 const {seal,i}=task
 assert.equal(signReturn(s.r02,s,task,seal-.001),false)
 assert.equal(returnPose(task,task.end).progress,1)
 if(i===3){
  assert.equal(returnPose(task,task.pump).x,0)
  assert.equal(returnPose(task,seal).hoist,1)
 }else{
  for(let n=0;n<=1750;n++){
   const p=returnPose(task,n*.01)
   if(n>=470&&n<=1250){
    assert.equal(p.cargoX,p.x)
    assert.ok(Math.abs(p.cargoZ-(1.45-.62+p.inset))<1e-6)
    assert.equal(p.grip,1)
   }
   if(n>0){
    const a=returnPose(task,(n-1)*.01)
    assert.ok(Math.hypot(p.cargoX-a.cargoX,p.cargoZ-a.cargoZ)<.025)
   }
  }
  assert.equal(returnPose(task,12).cargoX,dropX[i])
 }
 assert.equal(signReturn(s.r02,s,task,seal),true)
 assert.equal(signReturn(s.r02,s,task,task.end),false)
 assert.deepEqual(decode(encode(s)),s)
}
assert.equal(queueFor(s.r02,s,-1).length,0)
assert.deepEqual(s.recovered,[1,1,1,1,2,1])
assert.deepEqual(balance(s.r02),old)
assert.deepEqual(totals(s.r02),water)
assert.equal(recoveryBook(s.r02,s).spare,1)
assert.deepEqual(sources(s.r02).map(a=>a.i),[0,1,3,4,5])
assert.deepEqual(shelves(s.r02,2,-1).targets.map(a=>a.name),['W-03','R-07'])
s.ice+=20;s.total+=20
deposit(s,{id:'refill',sector:2,lane:-1,product:150})
assert.equal(s.r02.at(-1).bin,2)
assert.equal(recoveryBook(s.r02,s).reused,1)
assert.deepEqual(decode(encode(s)),s)
assert.deepEqual(balance(s.r02),[90,0,7])
for(const bad of [[1,1,1,1,2,2],[-1,0,0,0,0,0],[1,1],null]){
 assert.throws(()=>decode(encode({...s,recovered:bad})))
}
for(const [index,value] of [[0,7],[2,2],[2,7],[2,8]]){
 const copy=structuredClone(s);copy.r02[index].retired=value
 assert.throws(()=>decode(encode(copy)))
}
const full=Array.from({length:48},(_,i)=>({sector:1+Math.floor(i/6),lane:-1,bin:i%6}))
assert.ok(waterFull(full))
full[5].retired=48
assert.ok(!waterFull(full))
for(let t=0;t<=1;t+=.02){
 const x=dropX.map(d=>d*t)
 assert.ok(clearLoop(4+x[0],0,true))
 assert.ok(clearLab(288.66+x[1],-24,1))
 assert.ok(clearShop(344.18+x[2],-24,[1,1,1]))
 assert.ok(!clearLoop(4+x[0],-1.09,true))
 assert.ok(!clearLab(288.66+x[1],-25.09,1))
 assert.ok(!clearShop(344.18+x[2],-25.06,[1,1,1]))
}
