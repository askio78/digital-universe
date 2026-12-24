import assert from 'node:assert/strict'
import {advance,manifest,launch,slot,restoreLine} from './crossLine.js'
import {forward,beginIntake,occupied,latch,startBlock,releaseAt,clearAt,completeAt,capacity,posted} from './hadesLedger.js'
import {intakePose,pointFor,cantilever,lockDoors} from './hadesSpec.js'
import {hadesCargo} from './hadesCargo.js'
import {initial,deposit,encode,decode} from './water.js'
import {journal,intakeKey,stockKey} from './inventoryJournal.js'
import {prometheus} from './prometheus.js'
const s={...initial(),total:40,ice:40}
for(let i=0;i<2;i++)deposit(s,{id:'run'+i,sector:i+2,lane:-1,product:150})
for(const row of s.r02)row.sent=[0,0,15]
s.loops=[0,0,20];s.recovered=[0,0,0,0,18,3]
for(let n=0;n<4;n++)s.bLine=advance(launch(s),64)
const old=encode(s)
const balance=state=>{
 const m=manifest(state)
 assert.equal(m.free+m.transit+m.received+m.moving+m.held,state.recovered[4])
 assert.deepEqual(decode(encode(state)),state)
}
const gap=(p,q)=>Math.hypot(...p.map((v,i)=>v-q[i]))
balance(s)
for(let seat=0;seat<4;seat++){
 const a=beginIntake(s.bLine,seat,'I'),j=a.had.job
 assert.deepEqual(intakePose(j).box,slot(seat))
 let prev=slot(seat)
 for(let frame=0;frame<=completeAt*60;frame++){
  const t=frame/60,p=intakePose({...j,t}),[a,b,c,d]=p.doors
  assert.equal(a*b+c*d,0)
  assert.ok(gap(p.box,prev)<.15)
  for(const [i,z] of lockDoors.entries())if(Math.abs(p.box[2]-z)<.21)assert.equal(p.doors[i],1)
  prev=p.box
 }
 assert.deepEqual(prev,pointFor(j))
 for(const t of [0,3,4.99,5,6,9,10,11,12,14,32,36,40,46,52.53,54]){
  const line=forward(a,t),test={...s,bLine:line}
  const q=manifest(test)
  assert.equal(q.received,t<releaseAt?16:12)
  assert.equal(q.moving,t>=releaseAt&&t<completeAt?4:0)
  assert.equal(q.held,t>=completeAt?4:0)
  for(let i=0;i<4;i++)assert.equal(occupied(line)[i]||0,i!==seat||t<releaseAt?4:0)
  balance(test)
  if(t<clearAt)assert.throws(()=>launch(test))
  else {
   const run=launch(test)
   assert.equal(manifest({...test,bLine:run}).seat,seat)
   assert.ok(startBlock(run,seat,'I'))
   const signed=advance(run,40)
   assert.equal(posted(signed).at(-1).seat,seat)
   assert.deepEqual(posted(signed).at(-1),{seat,id:5})
   balance({...test,bLine:signed})
   const final=forward(advance(signed,64),54)
   balance({...test,bLine:final})
   assert.equal(manifest({...test,bLine:final}).free,0)
  }
  const stop=latch(line,'power')
  assert.equal(forward(stop,100),stop)
 }
}
let b=forward(beginIntake(s.bLine,1,'Q'),54)
b=beginIntake(b,3,'I')
for(const change of [
 h=>h.store[0].id=1,h=>h.store[0].id=10,h=>h.store[0].kg=0,h=>h.store[0].index=2,
 h=>h.seats[1].seat=0,h=>h.seats[1].seat=4,h=>h.job.seat=0,h=>h.job.hold='other',h=>h.job.t=56,h=>h.job.lane='O',
 h=>h.job.kg=1,h=>h.job.id=2,h=>h.job.index=1,h=>h.job.t=7]){
 const copy=structuredClone(b);change(copy.had)
 assert.throws(()=>restoreLine(s,copy))
}
const early=forward(beginIntake(s.bLine,1,'I'),7)
early.had.seats[0].seat=1
assert.throws(()=>restoreLine(s,early))
assert.throws(()=>decode(old.replace('water/1','water/2')))
const full={recovered:[0,0,0,0,64,0]}
for(const lane of ['I','Q']){
 for(let i=0;i<capacity;i++){
  full.bLine=advance(launch(full),64)
  full.bLine=forward(beginIntake(full.bLine,0,lane),54)
  assert.deepEqual(restoreLine(full,full.bLine),full.bLine)
 }
 full.bLine=advance(launch(full),64)
 assert.throws(()=>beginIntake(full.bLine,0,lane))
}
assert.equal(manifest(full).held,48)
assert.equal(manifest(full).accepted,56)
const mem=new Map([[stockKey,old]]),storage=()=>({getItem:k=>mem.get(k)??null,setItem:(k,v)=>mem.set(k,v)})
const read=()=>{},a=journal(read,read,storage),c=journal(read,read,storage)
const updated=encode({...s,bLine:b})
assert.ok(a.write(updated,true));assert.ok(a.extended())
assert.equal(mem.get(stockKey),old);assert.equal(mem.get(intakeKey),updated)
assert.ok(!c.write(old));assert.ok(c.conflict())
let recovered
journal(raw=>recovered=decode(raw),read,storage)
assert.deepEqual(recovered.bLine,b)
const grid=prometheus(),air={s:{}},orders={state:{demo:false},syncIntake(){},training:{state:{}}}
const live={state:s,unchanged(){},write(){balance(this.state)},refresh(){}}
const q=hadesCargo(live,orders,grid,air)
const step=dt=>{grid.advance(dt,{hades:q.load()});q.advance(dt);balance(s)}
assert.ok(q.start(2,'I'));assert.ok(!q.start(2,'I'))
step(4);assert.equal(grid.s.feeds.hades.draw??grid.s.feeds.hades.mw??q.load(),.36)
const hold=(t,why)=>{step(2);assert.equal(q.job().t,t);assert.equal(q.job().hold,why);assert.ok(!q.resume())}
grid.isolate('hades');hold(4,'power');grid.isolate('hades');step(1);assert.ok(q.resume())
step(2);q.sealTest();hold(6,'seal');q.sealTest();assert.ok(q.resume())
step(8);air.s.id='HAD';hold(14,'access');air.s.id='';assert.ok(q.resume())
step(7);q.setTrial({single:true});hold(21,'load');q.setTrial({});assert.ok(q.resume())
step(6);s.bLine=decode(encode(s)).bLine;step(1)
assert.equal(q.job().hold,'restart');assert.ok(q.resume());step(27)
assert.equal(q.job(),undefined);assert.equal(manifest(s).held,4)
step(20);assert.equal(manifest(s).held,4)
q.authorize();assert.ok(!q.start(0,'Q'));q.authorize()
assert.ok(q.start(0,'Q'));step(10);q.brake();step(1);assert.equal(q.job().t,10);assert.ok(q.resume());step(44)
assert.equal(q.snapshot().quarantine,1);assert.equal(q.snapshot().industrial,1)
const before=encode(s)
assert.ok(q.inspect()&&!q.start(1,'I'))
step(4.2)
grid.isolate('hades');step(4)
assert.equal(q.inspection.hold,'power')
assert.equal(q.inspection.t,4.2)
grid.isolate('hades');step(3)
assert.equal(q.inspection.t,4.2)
assert.ok(q.resume());step(2)
assert.equal(q.snapshot().tool.dy,.84)
q.sealTest();assert.equal(q.inspection.hold,'seal')
q.sealTest();assert.ok(q.resume())
step(8)
assert.equal(q.snapshot().checks,1)
assert.equal(encode(s),before)
assert.ok(cantilever().safe);assert.ok(!cantilever({trim:10}).safe)
assert.ok(!cantilever({add:220}).safe);assert.ok(!cantilever({single:true}).safe)
assert.equal(cantilever().front,225);assert.equal(cantilever().bending,10507.5)
console.log('HAD-01 · four cold picks, gates, B1 overlap, 12 sockets, V1→V2, five interlocks and recovery passed')
