import assert from 'node:assert/strict'
import {initial,deposit,encode,decode} from './water.js'
import {balance} from './warehouse.js'
import {sources,request,dispatchPose,acknowledge,totals,capacity} from './delivery.js'

const s={...initial(),ice:60,total:60}
for(const id of ['a','b','c'])deposit(s,{id,sector:2,lane:-1,product:150})
assert.deepEqual(decode(encode(s)),s)
assert.deepEqual(balance(s.r02),[45,0,3])
for(const kg of [0,1.5,-1,16,NaN])assert.throws(()=>request(s.r02,'a',0,kg))
for(const i of [-1,NaN,3,1.5])assert.throws(()=>request(s.r02,'b',i,1))
assert.throws(()=>request([{...s.r02[0],lane:1}],'a',0,1))
s.order={id:'a',to:1,kg:5}
const saved=decode(encode(s))
assert.deepEqual(saved.order,s.order)
const rows=saved.r02
function deliver(id,to,kg){
 const job=request(rows,id,to,kg),old=balance(rows),a=job.travel
 assert.equal(acknowledge(rows,job,job.seal-.001),false)
 assert.deepEqual(balance(rows),old)
 const grip=dispatchPose(job,a+2.8)
 assert.equal(grip.x,job.source.slot.x)
 assert.equal(grip.grip,1)
 assert.equal(grip.fork,1)
 const dock=dispatchPose(job,job.pump+1)
 assert.equal(dock.x,0)
 assert.equal(dock.sealValve,1)
 assert.equal(dispatchPose(job,job.end).progress,1)
 assert.equal(dispatchPose(job,job.end).moving,false)
 for(const t of [0,a,a+2.7,a+4,job.pump]){
  const left=dispatchPose(job,t),right=dispatchPose(job,job.end-t)
  for(const key of ['x','y','z','grip','fork','reach','lift'])assert.ok(Math.abs(left[key]-right[key])<1e-8)
 }
 assert.equal(acknowledge(rows,job,job.seal),true)
 assert.equal(acknowledge(rows,job,job.end),false)
 assert.deepEqual(balance(rows),[old[0]-kg,0,3])
 assert.equal([...balance(rows),...totals(rows),saved.ice].reduce((a,b)=>a+b),saved.total)
}
const stale=request(rows,'a',1,5)
deliver('a',1,5);delete saved.order
assert.throws(()=>acknowledge(rows,stale,stale.end))
assert.deepEqual(decode(encode(saved)),saved)
deliver('a',2,10)
assert.equal(sources(rows)[0].kg,0)
assert.throws(()=>request(rows,'a',0,1))
deliver('b',0,15)
assert.throws(()=>request(rows,'c',0,15+1))
deliver('c',0,15)
assert.deepEqual(totals(rows),[capacity,5,10])
assert.deepEqual(decode(encode(saved)),saved)
const next=[...rows,{id:'d',sector:2,lane:-1,product:150}]
assert.throws(()=>request(next,'d',0,1))
for(const sent of [[1],[-1,0,0],[0,1.2,0],[0,0,16],[1,0,0]]){
 const bad=structuredClone(saved);bad.r02[0].sent=sent
 assert.throws(()=>decode(encode(bad)))
}
assert.throws(()=>decode(encode({...saved,order:s.order})))
