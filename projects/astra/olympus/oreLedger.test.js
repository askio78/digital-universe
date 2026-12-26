import assert from 'node:assert/strict'
import {sample,assay,weigh,capture,insert,issue,reserve} from './oreLedger.js'
import {decode,encode,initial,deposit} from './water.js'
import {balance,shelves} from './warehouse.js'
import {journal,flowKey,oreKey} from './inventoryJournal.js'
import {canBook} from './recovery.js'
const s=initial(),box=sample('ORE-04','HR-01'),scale=assay(box)
assert.deepEqual(scale,{product:122,tail:38,loss:0,seal:''})
for(const q of [{seal:false},{metal:59},{ice:20},{tare:0},{id:' '},{metal:99}])assert.throws(()=>assay({...box,...q}))
assert.throws(()=>weigh(box,{...scale,tail:36}))
assert.throws(()=>weigh(box,{...scale,tail:36,loss:2}))
weigh(box,{...scale,tail:36,loss:2,seal:'LOSS-ORE-04'})
const full=Array.from({length:48},(_,i)=>({sector:1+Math.floor(i/6),lane:1,product:122}))
assert.throws(()=>reserve(full))
assert.equal(reserve(full.slice(0,-1)).sector,8)
assert.equal(reserve(Array.from({length:12},()=>({sector:4,lane:-1,retired:1}))).sector,5)
const round=()=>assert.deepEqual(decode(encode(s)),s)
Object.assign(s,{ice:40,total:40})
const water=i=>deposit(s,{id:'ice'+i,sector:4,lane:-1,product:150})
water(1)
assert.equal(capture(s,box),true)
assert.equal(capture(s,box),false)
assert.throws(()=>capture(s,{...box,metal:66}))
assert.throws(()=>water(2))
round()
insert(s,scale);assert.equal(insert(s,scale),false)
assert.deepEqual(balance(s.r02),[15,12.2,4.8]);round()
assert.throws(()=>issue(s,'tail'))
issue(s,'metal');round();assert.throws(()=>issue(s,'metal'))
issue(s,'tail');round();assert.throws(()=>issue(s,'tail'))
water(2);round()
assert.equal(s.r02[2].bin,1)
assert.deepEqual(balance(s.r02),[30,0,2])
assert.deepEqual(shelves(s.r02,4,1).stored.filter(r=>r.kind===2).map(r=>r.i),[0,2])
for(const f of [d=>d.ore.stock='x',d=>d.ore.tail.mass++,d=>d.ore.slot.r++,d=>d.r02[1].sent=[1,0,0],d=>delete d.ore.metal,d=>d.ore.filter={}]){
 const d=JSON.parse(encode(s));f(d);assert.throws(()=>decode(JSON.stringify(d)))
}
const rows=[{id:'water',lane:-1,retired:1},{id:'ore',lane:1},{id:'next',lane:-1}]
assert.equal(canBook(rows,{since:1,moves:[{kind:'can',at:1,id:'water'}]}).used.get('water'),'next')
const raw='preserve',m=new Map([[flowKey,raw]])
const j=journal(()=>{},()=>{},()=>({getItem:k=>m.get(k)??null,setItem:(k,v)=>m.set(k,v)}),null)
j.write(encode(s),false,false,false,true)
assert.equal(m.get(oreKey),encode(s));assert.equal(m.get(flowKey),raw)
console.log('PASS paired addresses, independent weights, V5, trace, duplicate and water FIFO')
