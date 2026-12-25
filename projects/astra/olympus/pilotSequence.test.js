// Deterministic replay through first-kg interleavings. Keep an independent
// chronological log of issues. Never derive the expected balance from the UI.
import assert from 'node:assert/strict'
import {launch,advance,restoreLine,manifest} from './crossLine.js'
import {latch,beginIntake,forward,posted,loadAt,dockBusy} from './hadesLedger.js'
import {startPilot,progress,book,restorePilot,duration,spec} from './pilotLedger.js'
let seed=4401,checks=0,parallel=0,triple=0,stops=0,exhausted=0
const roll=n=>(seed=seed*16807%2147483647)%n
for(let run=0;run<144;run++){
 const stock=1+run,s={recovered:[0,0,0,0,stock,0]}
 let available=stock,stored=0,delivered=0
 const parcels=[],tickets=[]
 const issue=n=>{const k=stock-available+1;available-=n;assert(available>=0);return k}
 function replay(){
  const c=JSON.parse(JSON.stringify(s))
  if(c.bLine)s.bLine=restoreLine(c,c.bLine)
  if(c.pilot)s.pilot=restorePilot({...c,bLine:s.bLine},c.pilot)
  assert.deepEqual(s,c)
  const a=manifest(s),b=book(s.pilot),j=s.pilot?.job
  assert.equal(a.free,available)
  assert.equal(b.issued*1000,b.source+b.line+b.pending+b.tail+b.sample+b.received+b.tails+b.stored+b.samples)
  assert.equal(b.rinseLeft+b.rinseReturn,spec.supply)
  assert.equal(b.stored,stored);assert.equal(b.received,delivered-stored)
  assert(b.free>=0&&b.line>=0&&b.line<=spec.fill&&b.rinseLeft>=0)
  assert.equal(a.received+a.transit+a.held+a.moving+b.issued+available,stock)
  const boxes=[...a.store,...posted(s.bLine).map(x=>({id:x.id,kg:loadAt(s.bLine,x.seat)}))]
  if(a.moving)boxes.push(a.job)
  assert.deepEqual(boxes.sort((u,v)=>u.id-v.id).map(({id,kg})=>[id,kg]),parcels.slice(0,parcels.length-Number(!!a.transit)))
  const pipe=[...(s.pilot?.history||[])]
  if(j?.kind==='send'){
   pipe.push(j)
   if(a.trip){parallel++;if(a.job)triple++}
  }
  assert.deepEqual(pipe.map(({first,kg,sample})=>[first,kg,sample]),tickets)
  checks++
 }
 for(let turn=0;turn<450;turn++){
  const m=manifest(s),b=book(s.pilot)
  if(!s.pilot?.job){
   if(!s.pilot)s.pilot=startPilot(s,'proof')
   else if(available&&b.rinseLeft>=spec.rinse&&roll(3)){
    const kg=1+roll(Math.min(4,available)),sample=!!roll(2)
    if(b.free<kg*1000-spec.tail-(sample?spec.sample:0)){
     assert.throws(()=>startPilot(s,'send',{kg,sample}))
     s.pilot=startPilot(s,'store')
    }else{
     s.pilot=startPilot(s,'send',{kg,sample})
     tickets.push([issue(kg),kg,sample?spec.sample:0])
    }
   }
  }
  if(!m.trip&&!dockBusy(s.bLine)&&available&&m.loads.length<4&&roll(2)){
   s.bLine=launch(s)
   const kg=Math.min(4,available)
   issue(kg);parcels.push([parcels.length+1,kg])
  }
  const a=manifest(s)
  if(!a.job&&!a.trip&&a.loads.length&&a.store.length<12&&roll(3)){
   const lane=a.industrial===6?'Q':a.quarantine===6?'I':roll(2)?'Q':'I'
   s.bLine=beginIntake(s.bLine,posted(s.bLine)[roll(a.loads.length)].seat,lane)
  }
  replay()
  const j=s.pilot.job,t=s.bLine?.trip,h=s.bLine?.had?.job
  const dt=[.125,4,8,12,15,26,40,80][roll(8)]
  if(j){
   if(roll(9)===0){
    const held={...s.pilot,job:{...j,hold:'power'}}
    assert.equal(progress(held,held.job,duration(j)),held)
    stops++
   }else{
    s.pilot=progress(s.pilot,j,j.t+dt)
    assert.equal(progress(s.pilot,j,999),s.pilot)
    if(!s.pilot.job){
     if(j.kind==='store')stored=delivered
     if(j.kind==='send')delivered+=j.kg*1000-spec.tail-j.sample
    }
   }
  }
  if(h){
   if(roll(9)===0){
    s.bLine=latch(s.bLine,'power')
    assert.equal(forward(s.bLine,54),s.bLine)
    s.bLine=latch(s.bLine,'')
    stops++
   }else s.bLine=forward(s.bLine,h.t+dt)
  }
  if(t)s.bLine=advance(s.bLine,t.t+dt)
  replay()
  const r=manifest(s)
  if(!s.pilot.job&&!r.trip&&!r.job&&(!r.loads.length||r.store.length===12)&&(!available||r.loads.length===4&&tickets.length===16))break
  assert(turn<449)
 }
 if(available){
  assert.equal(tickets.length,16)
  assert.throws(()=>launch(s));assert.throws(()=>startPilot(s,'send',{kg:1}))
  exhausted++
 }
}
assert(triple>0&&stops>100&&exhausted>0)
console.log('P-01 + B1 + HAD-01 replay',JSON.stringify({checks,parallel,triple,stops,exhausted}))
