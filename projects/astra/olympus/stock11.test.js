import assert from 'node:assert/strict'
import {passages} from './passages.js'
import {exercise11,trialData11} from './stockPractice.js'
import {select11,launch11,restore11,sign11,wh11} from './stockLedger.js'
import {stroke11,unit11} from './stockStroke.js'
import {post11} from './stockCrew.js'
import {journal,stockKey,forgeKey,custodyKey} from './inventoryJournal.js'
import {waterFull,balance} from './warehouse.js'
import {encode,decode,deposit} from './water.js'

const map=passages(undefined,undefined,true,true)
const fresh=()=>exercise11(map,'manual')
for(const key of ['in','back','loss','clear','full']){
 const {api:m,tick,d,act,status}=exercise11(map,key)
 const live=d.mission.live
 assert(post11(d.position()))
 if(key==='full'){
  assert.equal(live.rows().length,48)
  assert(waterFull(live.rows())&&!m.job()&&status.stop)
  assert.match(status.report,/货架已满/)
  continue
 }
 if(key==='loss'){
  const j=m.job(),p=m.s.frame
  assert(j.hold&&p.loaded)
  assert.equal(d.rail.gate,1)
  assert(Math.abs(p.z-103)<.065)
  assert(!act('sign')&&!act('go')&&!act('check'))
  assert(act('power'));tick(15)
  assert.equal(m.job().t,j.t)
  assert.deepEqual(m.s.frame,p)
  assert.equal(d.rail.gate,1)
 }
 if(key==='loss'||key==='clear'){
  assert(d.grid.main()&&m.job().hold)
  assert(act('check'));assert(!m.act('check'))
 }
 tick(300)
 assert.equal(m.job().t,m.s.frame.end)
 assert.equal(m.unit().wh,wh11(m.job()))
 assert.equal(d.rail.gate,0)
 assert.equal(m.signed(),0)
 assert(act('sign'));assert(!act('sign'))
 tick(30)
 assert(status.done&&!m.booked())
 assert.equal(m.signed(),1)
 assert(!m.unit().job&&d.crew.list.every(a=>!a.yield11))
 assert.deepEqual(balance(live.rows()),[15,0,1])
 assert(!select11(live.state))
 assert(!act('arm'))
 const raw=encode(live.state)
 assert.equal(encode(decode(raw)),raw)
 assert(Math.abs(d.grid.balance())<1e-5)
}
{
 const {d,api:m,tick,act,tram}=fresh()
 const a=m.unit()
 assert.equal(a.core,unit11)
 for(const k of ['job','yield06','yield07']){
  a[k]=1;assert(!act('arm'));a[k]=0
 }
 a.wh=65;assert(!act('arm'));a.wh=240
 assert(!act('go')&&!act('sign')&&act('arm'))
 assert(!act('go'))
 tick(4);assert(act('cancel'))
 tick(24);assert(!m.booked())
 assert(act('arm'));tick(30)
 assert.equal(d.rail.gate,0)
 assert(act('go'))
 assert(!act('go'))
 assert.equal(a.job,-11)
 assert.equal(m.watts(),90)
 tick(32.8)
 const cover=m.s.frame
 assert(cover.loaded&&cover.gate===1&&a.job===-11&&!a.charge)
 tram.step(0,0,.99);tram.step(0,2.68,0);tram.step(0,0,6)
 assert(d.position().z<=99.514)
 tick(.15);assert(m.job().hold&&m.stop())
 tram.step(0,-2.68,0);tram.step(0,0,-.99)
 assert(act('check'))
 for(const fault of ['cargo','scan','water','crew','shop','pump']){
  const t=m.job().t
  // Stage-zero supplies have no manual breaker. Inject a downstream
  // contact loss on the device side only, leaving switchgear unchanged.
  const feed=d.grid.powered,breaker=d.grid.isolate(fault)
  if(!breaker)d.grid.powered=k=>k!==fault&&feed(k)
  tick(.4)
  assert(m.job().hold,fault)
  assert.equal(m.job().t,t)
  assert(!m.act('sign'))
  if(breaker)assert(d.grid.isolate(fault))
  else d.grid.powered=feed
  tick(.3)
  assert.equal(m.job().t,t)
  assert(act('check'))
 }
 d.rail.gate=0
 tick(.05);assert.match(m.stop(),/门锁/)
 assert(!m.act('sign'))
}
{
 const {d,api:m,tick,act}=fresh()
 assert(act('arm'));tick(30);assert(act('go'))
 tick(36)
 const prev=structuredClone(m.job())
 const live=d.mission.live
 live.unchanged=()=>{throw Error('conflict')}
 tick(.5)
 assert.deepEqual(m.job(),prev)
 assert(m.stop())
 assert(!act('check')&&!act('sign'))
}
const all=trialData11(48)
const unit={core:unit11,type:'B01',active:true,wh:233}
const account=balance(all.r02)
for(const row of all.r02){
 const r=stroke11(row)
 all.stock11=launch11(all,row,unit)
 assert.throws(()=>launch11(all,row,unit))
 assert.throws(()=>deposit(all,{...row,id:'N+1'}))
 const job=all.stock11.trip
 for(const t of [0,r.arm,r.seat,r.cross,r.close,r.away,r.end-r.seat,r.end]){
  job.t=t
  const old=decode(encode(all))
  assert.deepEqual(r.pose(old.stock11.trip.t).tank,r.pose(job.t).tank)
  if(t<r.end)assert.throws(()=>sign11(old))
  for(const bad of [{id:'NEW'},{t:-.01},{base:301},{t:r.end+.001},{core:'MYR-11'},{bin:7},{sector:-1}]){
   assert.throws(()=>restore11(old,{signed:[],trip:{...job,...bad}}))
  }
  assert.throws(()=>restore11(old,{signed:[row.id],trip:job}))
 }
 all.stock11=sign11(all)
 assert.throws(()=>sign11(all))
}
assert.equal(all.stock11.signed.length,48)
assert.deepEqual(balance(all.r02),account)
assert.deepEqual(decode(encode(all)).stock11,all.stock11)
assert.throws(()=>restore11(all,{signed:['R02-1','R02-1']}))
// V1–6 are never overwritten by a custody job. A stale tab cannot
// overwrite V7 while waiting on the original per-origin exclusive lock.
{
 const data=trialData11(),old=encode(data),bytes=new Map([[stockKey,old]])
 const storage=()=>({getItem:k=>bytes.get(k)??null,setItem:(k,x)=>bytes.set(k,x)})
 const open=()=>journal(decode,()=>{},storage)
 const a=open(),b=open()
 data.stock11=launch11(data,select11(data),unit)
 const value=encode(data)
 assert(a.write(value,false,false,false,false,false,true))
 assert.equal(a.generation(),7)
 assert.equal(bytes.get(stockKey),old)
 assert.equal(bytes.get(custodyKey),value)
 assert(!bytes.has(forgeKey))
 assert(!b.write(old)&&b.conflict())
 assert.equal(open().generation(),7)
 assert.throws(()=>decode(value.replace('water/7','water/1')))
}
console.log('11 dual handoff, 48 loaded return cycles, 6 branch stops, blackout, door evidence, V7 generation, owner and ledger verified')

// A successful enqueue alone is not a receipt. Force a second writer
// between the request and storage acknowledgement.
for(const conflict of [false,true]){
 const a=exercise11(map,'back'),{api:m,d}=a
 a.tick(120)
 const live=d.mission.live
 let queued=false
 live.saving=()=>queued
 live.write=()=>{queued=true;return true}
 assert(m.act('sign'))
 assert(m.s.settling&&m.booked()&&m.signed()===0&&m.unit().job===-11)
 assert(!m.act('sign'))
 m.advance(.1)
 assert(!m.signed())
 if(conflict)live.unchanged=()=>{throw Error('stale')}
 queued=false
 m.advance(.1)
 if(conflict){
  assert(m.stop()&&m.job()&&m.unit().job===-11&&!m.signed())
 }else assert(!m.job()&&!m.unit().job&&m.signed()===1)
}
