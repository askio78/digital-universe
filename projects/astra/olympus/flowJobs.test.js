import test from 'node:test'
import assert from 'node:assert/strict'
import {initial,encode,decode} from './water.js'
import {accounts} from './recycling.js'
import {makeJob,duration,greyMeter,finish,canBook,freightMeter} from './flowJobs.js'
import {balance} from './warehouse.js'
import {totals} from './delivery.js'
import {stockKey,pilotKey,flowKey,journal} from './inventoryJournal.js'
const seed=()=>decode(encode({...initial(),ice:12,total:60,loops:[1,8,4],recovered:[0,0,4,0,4,0],
 r02:[[0,15,0],[15,0,0],[0,0,10]].map((sent,i)=>({sent,id:'ice'+i,sector:4+i,lane:-1,product:150,...(i?{}:{retired:3})}))}))
function run(s,kind){
 s.flow=makeJob(s,kind)
 const j=s.flow.job
 assert.deepEqual(encode(decode(encode(s))),encode(s))
 j.t=duration(j)
 finish(s,j)
 assert.throws(()=>finish(s,j))
 assert.deepEqual(encode(decode(encode(s))),encode(s))
}
test('E02 · 转送不再产生本地回注、浓液或滤芯',()=>{
 const s=seed()
 for(let t=0;t<32;t+=.125){
  const {source,line,pending}=greyMeter({t})
  assert.equal(source+line+pending,3000)
 }
 run(s,'grey')
 const b=accounts(totals(s.r02),s.loops,s.flow.grey)[0]
 assert.deepEqual([b.clean,b.held,b.grey,b.residue,b.reclaimed],[10,2,0,0,0])
 assert.throws(()=>makeJob(s,'grey'))
 for(const grey of [[2],[1,1],[3],[-1]])assert.throws(()=>decode(encode({...s,flow:{...s.flow,grey}})))
 s.recovered[1]++
 assert.throws(()=>decode(encode(s)))
})
test('W05 · 同一原批可分盘回送，单盘只签一次，残料待验',()=>{
 const s=seed()
 run(s,'can')
 assert.equal(canBook(s.r02,s.flow).ready.length,1)
 assert.throws(()=>makeJob(s,'can'))
 run(s,'residue')
 assert.deepEqual(balance(s.r02),[5,0,2])
 for(let t=0;t<=67;t+=.1){
  const m=freightMeter({t},-t*.16)
  assert.ok(!(m.inner&&m.outer))
 }
 s.flow.moves.push(s.flow.moves[1])
 assert.throws(()=>decode(encode(s)))
})
test('V4 · 不改旧字节，跨页冲突、读档、复验与留容',()=>{
 const s=seed(),db=new Map([[stockKey,encode(s)],[pilotKey,'frozen']])
 const j=journal(()=>{},()=>{},()=>({getItem:k=>db.get(k)??null,setItem:(k,v)=>db.set(k,v)}),null)
 for(const kind of ['proof','lab','service'])run(s,kind)
 assert.throws(()=>makeJob(s,'lab'))
 assert.ok(j.write(encode(s),false,false,true))
 assert.equal(db.get(flowKey),encode(s))
 assert.equal(db.get(pilotKey),'frozen')
 assert.equal(db.get(stockKey),encode(seed()))
 db.set(flowKey,'changed');assert.equal(j.write(encode(s)),false)
})
