// Supplemental acceptance. Stop once per interlock in every stage of each
// transfer, including the interval before rising leaves reach an end stop.
import assert from 'node:assert/strict'
import {passages} from '../passages.js'
import {exercise} from '../medicalPlant.js'
const map=passages(undefined,undefined,true,true,true)
const faults=['signal','brake','sight','latches','clear']
const totals={journeys:0,stops:0,denied:0,doorMotion:0,closed:0,rounds:0,oxygenDrained:0,fields:faults}
for (const reverse of [false,true]) for (const off of [-.05,0,.05]){
 const src=reverse?'ax316':'cDown'
 const m=exercise(map,src),{s,dc,traffic,command}=m
 const gate=dc.escape.state
 const led=JSON.stringify(m.q)
 assert(command('offset07',off)&&command('dispatch07',reverse))
 assert(!command('offset07',.06)&&!command('cancel07'))
 const done=new Set(),expected=m.run.s.steps
 let check=0
 while(m.run&&check++<1800){
  const r=m.run,e=r.step()
  assert(!r.s.stopped,r.s.hold)
  assert(!gate.doors.every(Boolean),'simultaneous opening')
  if(!done.has(r.s.i)&&traffic.s.admitted&&r.s.t>=.125){
   done.add(r.s.i)
   for (const field of faults){
    const q=r.pose(),leaf=[...gate.doors],{i,t,cycles,air}=r.s
    if(leaf.some(k=>k>0&&k<1))totals.doorMotion++
    if(leaf.every(k=>k===0))totals.closed++
    s[field]=false;m.tick(.125)
    assert(r.s.stopped&&traffic.s.frozen,field+' '+e.label)
    assert(!command('resume'));totals.denied++
    s[field]=true;m.tick(.25)
    assert(r.s.stopped&&r.s.i===i&&r.s.t===t&&r.s.cycles===cycles&&air-r.s.air===.375)
    assert.deepEqual(r.pose(),q);assert.deepEqual(gate.doors,leaf)
    assert(command('resume'),s.note)
    totals.stops++
   }
  }
  m.tick(.125)
 }
 assert.equal(done.size,expected)
 assert(!m.run&&s.last07?.cycles===3)
 assert.deepEqual(gate.doors,[0,0])
 assert.deepEqual(s.last07.people,['G04','G06','G07'])
 assert.equal(s.last07.at,reverse?'cDown':'ax316')
 assert.equal(JSON.stringify(m.q),led)
 m.tick(6)
 assert(!traffic.s.active&&!traffic.s.returning&&!traffic.s.slots.length)
 console.log('PASS',src,off,done.size,s.last07.seconds)
 totals.journeys++;totals.rounds+=s.last07.cycles
}
for(const rev of [true,false]){
 const m=exercise(map,rev?'ax316':'cDown')
 assert(m.command('dispatch07',rev))
 for(let j=0;m.run?.step()?.j!==1&&j<1900;j++)m.tick(.125)
 assert.equal(m.run.step().j,1)
 const q=m.run.pose()
 m.s.signal=false;m.tick(.125)
 const air=m.run.s.air
 assert(m.command('refill')&&air<900&&m.run.s.air===900)
 m.tick(901);m.s.signal=true
 assert(!m.command('refill')&&!m.command('resume')&&m.run.s.air===0&&m.run.s.stopped)
 assert(!m.s.last07&&m.traffic.s.active&&m.traffic.s.frozen)
 assert.deepEqual(m.run.pose(),q)
 totals.oxygenDrained++
}
assert(totals.doorMotion>0&&totals.closed>0&&totals.denied===totals.stops)
assert.equal(totals.rounds,18)
console.log(JSON.stringify(totals))
