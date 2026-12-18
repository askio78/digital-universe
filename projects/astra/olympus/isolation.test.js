import assert from 'node:assert/strict'
import {samples,check,held,review} from './quarantine.js'
import {cargoCell,finish} from './cargoCell.js'
import {slots,processState,yieldKg,duration} from './isolation.js'
const sample=samples[2],cell=cargoCell(),queue=[]
for(const x of slots){
 let prev=0
 for(let n=0;n<=held*60;n++){
  const q=check(n/60,sample,'hold',queue.length)
  if(q.side)assert.deepEqual([q.entry,q.exit,q.seal,q.rise,q.isolation],[0,0,1,1,1])
  if(q.x!==prev)assert.equal(q.side,1)
  assert.ok(Math.abs(q.x-prev)<.021)
  prev=q.x
 }
 assert.equal(prev,x)
 queue.push(sample)
 cell.pose(finish,review,sample,'',queue)
 const parked=cell.root.getObjectByName('封装托盘 '+queue.length)
 assert.ok(parked.visible)
 assert.equal(parked.position.x,x)
 for(const part of parked.children)assert.equal(part.position.z,0)
}
assert.equal(check(held,sample,'hold',queue.length).limit,review)
assert.equal(check(held,samples[0],'release',queue.length).x,-.67)
assert.deepEqual(yieldKg(sample,'reuse'),[11,5])
assert.deepEqual(yieldKg(sample,'waste'),[0,16])
for(const item of samples)for(const mode of ['reuse','waste']){
 assert.equal(yieldKg(item,mode).reduce((a,b)=>a+b),16)
 for(let n=0;n<=duration*60;n++){
  const p=processState(n/60,mode)
  if(p.output)assert.ok(p.consumed)
  if(p.press)assert.equal(p.travel,1)
 }
}
