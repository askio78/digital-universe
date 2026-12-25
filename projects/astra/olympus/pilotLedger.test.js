import assert from 'node:assert/strict'
import {initial,deposit,decode,encode} from './water.js'
import {journal,intakeKey,stockKey,pilotKey} from './inventoryJournal.js'
import {beginIntake,forward} from './hadesLedger.js'
import {advance,launch,manifest} from './crossLine.js'
import {spec,bore,fixed,pressureFor,book,bins,progress,startPilot,timing,duration} from './pilotLedger.js'
function state(kg=20){
 const s={...initial(),total:40,ice:40}
 for(let i=0;i<2;i++)deposit(s,{id:'pump'+i,sector:i+2,lane:-1,product:150})
 for(const row of s.r02)row.sent=[0,0,15]
 s.loops=[0,0,20];s.recovered=[0,0,0,0,kg,3]
 return s
}
function prove(s){
 s.pilot=startPilot(s,'proof')
 s.pilot=progress(s.pilot,s.pilot.job,spec.proofSeconds)
}
function check(s){
 const m=manifest(s),p=book(s.pilot)
 assert.equal(m.free+m.transit+m.accepted+p.issued,s.recovered[4])
 assert.equal(p.source+p.line+p.pending+p.tail+p.sample+p.received+p.stored+p.samples+p.tails,1000*p.issued)
 assert.equal(p.rinseLeft+p.rinseReturn,spec.supply)
 assert.ok(Object.values(p).every(n=>Number.isSafeInteger(n)&&n>=0))
 assert.equal(encode(decode(encode(s))),encode(s))
}
assert.ok(Math.abs(fixed.length-67.19)<1e-6&&bore>.005&&bore<.0051)
assert.ok(pressureFor(spec.rate)<spec.limit&&pressureFor(60)>spec.limit&&spec.proof>spec.limit)
assert.throws(()=>startPilot(state(),'send'))
const run=state()
prove(run)
for(const medium of ['filter','solid','unknown','sample',null])assert.throws(()=>startPilot(run,'send',{medium}))
for(const kg of [-1,0,1.5,5,NaN])assert.throws(()=>startPilot(run,'send',{kg}))
for(let quantity=1;quantity<=4;quantity++)for(const sample of [false,true]){
 const s=state(quantity)
 prove(s)
 s.pilot=startPilot(s,'send',{kg:quantity,sample})
 assert.throws(()=>startPilot(s,'store'))
 assert.throws(()=>launch(s))
 const j=s.pilot.job
 const last=duration(j)
 for(let t=0;t<=last+1;t+=.125){
  s.pilot=progress(s.pilot,s.pilot.job,t)
  check(s)
  if(t===44&&!sample&&quantity===4)assert.deepEqual(bins(s.pilot.job),{source:2000,line:1500,pending:500,tail:0,sample:0})
  if(t===timing(j).wash)assert.equal(book(s.pilot).tail,500)
 }
 assert.equal(s.pilot.history.length,1)
 assert.equal(book(s.pilot).received,quantity*1000-500-(sample?50:0))
 assert.equal(progress(s.pilot,j,1e6),s.pilot)
 assert.throws(()=>startPilot(s,'service'))
 s.pilot=startPilot(s,'store')
 assert.equal(progress(s.pilot,j,1e6),s.pilot)
 s.pilot=progress(s.pilot,s.pilot.job,8)
 assert.equal(book(s.pilot).received,0);check(s)
 s.pilot=startPilot(s,'service')
 s.pilot=progress(s.pilot,s.pilot.job,18)
 assert.equal(s.pilot.checks,1);check(s)
}
// B1 dispatch, P-01 reservation, side transfer, second B1 and a second
// independent pipe ticket. Reopen after every transition, including t=40.
const s=state(),v1=encode(s)
s.bLine=launch(s)
prove(s)
s.pilot=startPilot(s,'send')
assert.equal(s.pilot.job.first,5)
s.bLine=advance(s.bLine,40);check(s)
s.bLine=advance(s.bLine,64);s.bLine=beginIntake(s.bLine,0,'I');check(s)
s.bLine=forward(s.bLine,12);s.bLine=launch(s);check(s)
s.pilot=progress(s.pilot,s.pilot.job,125);s.pilot=startPilot(s,'send',{sample:true})
assert.equal(s.pilot.job.first,13)
s.bLine=advance(s.bLine,40);check(s)
s.bLine=forward(s.bLine,54);s.bLine=advance(s.bLine,64);check(s)
s.bLine=launch(s)
assert.equal(manifest(s).free,0)
s.pilot=progress(s.pilot,s.pilot.job,130)
assert.equal(book(s.pilot).received,6950)
check(s)
function reject(mutator){
 const q=JSON.parse(encode(s));mutator(q)
 assert.throws(()=>decode(JSON.stringify(q)))
}
reject(q=>q.pilot.history[0].first=2)
reject(q=>q.pilot.history[1].first=5)
reject(q=>q.pilot.history[1].sample=500)
reject(q=>q.pilot.history[1].kg=5)
reject(q=>q.pilot.history.push({...q.pilot.history[1]}))
reject(q=>q.pilot.boxed=3)
reject(q=>q.pilot.proofs=0)
reject(q=>q.pilot.job={kind:'send',t:0,hold:'',first:21,kg:1,sample:0})
reject(q=>q.pilot.job={kind:'service',t:0,hold:''})
reject(q=>q.pilot.job={kind:'proof',t:12,hold:''})
reject(q=>q.pilot.job={kind:'proof',t:0,hold:'foo'})
reject(q=>q.schema='olympus/water/2')
reject(q=>q.recovered[4]--)
const cap=state()
prove(cap)
for(let i=0;i<16;i++){
 if(i===2){
  assert.throws(()=>startPilot(cap,'send',{kg:4}),/余量/)
  cap.pilot=startPilot(cap,'store')
  cap.pilot=progress(cap.pilot,cap.pilot.job,8)
 }
 const n=i<2?3:1
 cap.pilot=startPilot(cap,'send',{kg:n})
 cap.pilot=progress(cap.pilot,cap.pilot.job,125)
 check(cap)
}
assert.equal(book(cap.pilot).rinseLeft,0)
cap.recovered[4]=21;cap.loops[2]=22
assert.throws(()=>startPilot(cap,'send',{kg:1}),/冲洗/)
// A V3 fork never overwrites either older generation, even when it
// supersedes a queued V2 save during a Web Locks wait.
const {pilot,...old}=s,v2=encode(old),v3=encode(s)
const mem=new Map([[stockKey,v1],[intakeKey,v2]]),storage=()=>({getItem:k=>mem.get(k)??null,setItem:(k,v)=>mem.set(k,v)})
const tasks=[],locks={request:(key,opts,fn)=>new Promise(resolve=>tasks.push(()=>{fn();resolve()}))}
const open=()=>journal(raw=>decode(raw),()=>{},storage,locks),a=open(),b=open()
a.write(v2,true);b.write(v2,true);a.write(v3,true,true)
tasks.shift()();tasks.shift()()
assert.ok(b.conflict());assert.equal(open().generation(),3)
assert.deepEqual([...mem.values()],[v1,v2,v3])
console.log('P-01 · eight mass profiles, split allocations, sealed flush, readback, B1 / HAD-01 overlap and V3 fork passed')
