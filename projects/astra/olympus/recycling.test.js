import assert from 'node:assert/strict'
import {accounts,begin,settle,ledger,readings,stageName} from './recycling.js'
import {totals,request,acknowledge} from './delivery.js'
import {initial,encode,decode,deposit} from './water.js'
import {balance} from './warehouse.js'

for(const i of [0,1,2]){
 const sent=[0,0,0];sent[i]=10
 let steps
 assert.throws(()=>begin(ledger(4,i),i,true))
 for(let n=0;n<4;n++){
  const current=accounts(sent,steps)[i],job=begin(current,i,true)
  assert.equal(job.filter,!!(n%2))
  assert.equal(job.auto,!job.filter)
  assert.throws(()=>settle(sent,steps,job))
  for(let k=0;k<=100;k++){
   job.progress=k/100
   const {clean,grey,inside}=readings(current,job)
   assert.ok(clean>=0&&grey>=0&&inside>=0)
   assert.equal(Math.round(10*(clean+grey+inside+current.residue+current.held)),100)
   assert.ok(stageName(job))
  }
  steps=settle(sent,steps,job)
  assert.throws(()=>settle(sent,steps,job))
  const b=accounts(sent,steps)[i]
  assert.equal(b.clean+b.grey+b.held+b.residue,10)
  assert.equal(b.grey,n%2?0:[3,5,5][i])
  if(n===1)assert.equal(b.clean,[7,9,8][i])
 }
}
// A 30 kg receiver must keep room for the in-flight return, even after reload.
const s={...initial(),ice:60,total:60}
for(const id of ['a','b','c'])deposit(s,{id,sector:2,lane:-1,product:150})
const rows=s.r02
for(const id of ['a','b']){
 const j=request(rows,id,1,15)
 acknowledge(rows,j,j.end)
}
assert.deepEqual(decode(encode(s)),s)
s.loops=[0,1,0]
assert.throws(()=>request(rows,'c',1,2,s.loops))
const j=request(rows,'c',1,1,s.loops)
s.order={id:'c',to:1,kg:1}
assert.deepEqual(decode(encode(s)),s)
assert.ok(acknowledge(rows,j,j.end,s.loops))
delete s.order
assert.equal(totals(rows)[1],31)
assert.deepEqual(decode(encode(s)),s)
const f=begin(accounts(totals(rows),s.loops)[1],1,false)
f.progress=1;s.loops=settle(totals(rows),s.loops,f)
const b=accounts(totals(rows),s.loops)[1]
assert.equal(b.clean,30)
assert.equal(b.residue,1)
assert.equal(balance(rows).reduce((x,y)=>x+y)+s.ice+b.clean+b.residue,s.total)
assert.deepEqual(decode(encode(s)),s)
for(const loops of [[0,0,0],[1,2,0],[-1,2,0],[0,.5,0],[0,1000,0],[0,2],{},null]){
 assert.throws(()=>decode(encode({...s,loops})))
}
