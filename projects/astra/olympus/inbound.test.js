import assert from 'node:assert/strict'
import {initial,decode,encode,deposit,process} from './water.js'
import {bayReport} from './stockWalk.js'
import {balance} from './warehouse.js'
import {samples} from './quarantine.js'
import {refining,complete} from './refining.js'
const product=refining(complete,-1,samples[0]).product
const row={id:'first',lane:-1,sector:2,product}
const s=decode(encode({...initial(),cargo:20,total:20}))
assert.throws(()=>deposit(s,row))
assert.ok(process(s,'unload',['TK-01'],true))
assert.deepEqual(decode(encode(s)),s)
deposit(s,row)
assert.equal(s.ice,4)
assert.deepEqual(balance(s.r02),[15,0,1])
assert.deepEqual(bayReport(s.r02,2).slots.map(x=>x.name),['W-01','R-01'])
assert.deepEqual(decode(encode(s)),s)
assert.throws(()=>decode(encode({...s,ice:20})))
assert.throws(()=>decode(encode({...s,r02:[{...row,lane:1}]})))
const full={...initial(),ice:100,total:100}
for(let i=0;i<6;i++)deposit(full,{...row,id:String(i)})
full.ice+=20;full.total+=20
assert.throws(()=>deposit(full,{...row,id:'0'}))
assert.throws(()=>deposit(full,row))
assert.equal(full.ice,24)
deposit(full,{...row,sector:3})
assert.equal(full.ice,8)
assert.deepEqual(decode(encode(full)),full)
