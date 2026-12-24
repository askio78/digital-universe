import assert from 'node:assert/strict'
import {fittings,portTransit} from './portTransit.js'
import {centralBerth,outbound,inbound} from './berthControl.js'
import {testLimits as L,travel01} from './berthSpec.js'
import {riseOptions} from './harbour.js'

const vessel=height=>centralBerth(fittings(height))
const pose=c=>['hatch','pressure','sleeve','fore','aft','share','rail'].map(k=>c.s[k])
const set=(c,f='none')=>assert.ok(c.configure(L.trial,L.trim,f))
function check(c){
 const {hatch,pressure,sleeve,fore,aft,share,rail,sealed}=c.s
 const data=c.read()
 assert.equal(pressure+data.buffer,L.reference)
 assert.ok(pose(c).every((v,i)=>Number.isFinite(v)&&v>=0&&v<=(i===1?L.reference:1)))
 assert.ok(Math.abs((c.proof.lock.fore+c.proof.lock.aft)*share+data.guide-c.proof.force)<1e-8)
 if(hatch>0)assert.ok(fore===1&&aft===1&&share===1&&sleeve===1&&rail===0&&sealed&&data.delta<=L.match)
 if(sleeve<1)assert.ok(hatch===0&&pressure<=L.vacuum)
 if(fore<1||aft<1)assert.ok(!hatch&&!sleeve&&!share&&pressure<=L.vacuum)
 if(rail)assert.ok(!fore&&!aft)
 if(c.active())assert.ok(!data.canBoard&&!data.plumeOK)
}
function complete(c,delta=[.05]){
 let i=0
 const seen=new Set()
 while(c.active()&&i<2100){
  seen.add(c.s.phase)
  c.advance(delta[i++%delta.length])
  assert.equal(c.s.held,false,c.s.alarm)
  check(c)
 }
 assert.ok(!c.active())
 return [...seen]
}
for(const rise of riseOptions){
 const c=vessel(rise)
 for(const args of [[NaN,0],[Infinity,0],[0,0],[3000,0],[600,13],[1600,0,'unknown']])assert.equal(c.configure(...args),false)
 for(const [force,trim,fault,why] of [[2200,0,'none','超载'],[1600,7,'none','超载'],[1600,0,'path','通道'],[1600,0,'jet','喷流']]){
  assert.ok(c.configure(force,trim,fault))
  assert.equal(c.start(),false)
  assert.ok(c.reason().includes(why)&&c.docked())
 }
 set(c)
 for(const dt of [[.05],[.016,.032,.001,.117,.084],[90]]){
  assert.ok(c.read().canBoard&&!c.read().plumeOK&&c.start())
  assert.equal(c.configure(1600,0,'aft'),false)
  const seq=complete(c,dt)
  if(dt.length===1&&dt[0]===.05)assert.deepEqual(seq,outbound)
  assert.ok(c.away()&&c.read().plumeOK&&c.drop()===travel01)
  assert.equal(c.s.record.clearance,c.envelope.final.distance)
  assert.ok(c.start())
  const back=complete(c,dt)
  if(dt.length===1&&dt[0]===.05)assert.deepEqual(back,inbound)
  assert.ok(c.docked()&&!c.read().plumeOK)
 }
 assert.equal(c.s.passes,3);assert.equal(c.s.returns,3)
}
// Interrupt each actuator in both directions. No repair or pause moves hardware.
for(const [fault,failure,step] of [['aft','后锁','release'],['sleeve','行程','retract'],['leak','漂移','low'],['offset','偏差','back']]){
 for(const returning of [false,true]){
  if(!returning&&fault==='offset')continue
  const c=vessel(24)
  if(returning){c.start();c.advance(30)}
  set(c,fault);assert.ok(c.start());c.advance(100)
  assert.ok(c.s.alarm.includes(failure)&&c.s.held&&!c.docked())
  if(!returning)assert.equal(c.s.phase,step)
  if(fault==='offset')assert.ok(c.drop()>2&&!c.s.fore&&!c.s.aft)
  check(c)
  const frozen=pose(c)
  c.advance(90)
  assert.ok(!c.resume()&&!c.clear('有人')&&!c.abort()&&!c.start())
  assert.ok(c.clear()&&!c.resume('有人'))
  c.advance(200);assert.deepEqual(pose(c),frozen)
  assert.ok(c.resume());complete(c)
  assert.ok(returning?c.docked():c.away())
  assert.equal(c.s.stops,1)
 }
}
// Stop at many positions, including every boundary, and reverse from the
// actual encoders. There must be no instant reset, negative time or step.
const phases=new Set()
for(let i=0;i<486;i+=2){
 const c=vessel(24);c.start();c.advance(i*.05);check(c)
 phases.add(c.s.phase)
 assert.ok(c.pause()&&!c.pause())
 const before=pose(c)
 assert.ok(!c.abort('联锁')&&c.abort()&&!c.abort())
 assert.deepEqual(pose(c),before)
 while(c.active()){
  const rail=c.drop()
  c.advance(.1);check(c)
  assert.ok(!c.s.alarm&&rail>=c.drop()&&rail-c.drop()<.6,c.s.alarm)
 }
 assert.ok(c.docked()&&!c.s.returns&&!c.s.passes)
}
assert.deepEqual([...phases],outbound)
for(const [time,field,value] of [[6.2,'pressure',.51],[10,'sleeve',.3],[13,'fore',.5],[12,'share',NaN]]){
 const c=vessel(24)
 c.start();c.advance(time)
 const old=c.s[field]
 c.s[field]=value
 c.advance(1)
 assert.ok(c.s.held&&!c.clear()&&!c.resume())
 c.s[field]=old;assert.ok(c.clear()&&c.resume());complete(c)
}
// No secondary command path may override occupancy, refit or a live alarm.
const p={x:100,y:0,z:0},ops=portTransit(p,24)
let block='出舱'
ops.setGuard(()=>block)
assert.ok(!ops.dispatch([0])&&!ops.dispatch([0,1,2]))
block='';assert.ok(ops.dispatch([0,1,2]))
ops.advance(15)
block='外部调度';ops.advance(10)
assert.equal(ops.central.s.alarm,block)
assert.ok(!ops.command('clear')&&!ops.command('resume')&&!ops.command('abort'))
assert.ok(!ops.dispatch([1])&&!ops.refit(30)&&!ops.configure(800,0,'none')&&!ops.modules([]))
block=''
assert.ok(ops.command('clear')&&ops.command('abort'))
ops.advance(30)
assert.deepEqual(ops.sim.pos,[0,0,0])
assert.ok(ops.refit(30)&&ops.dispatch([0,1,2]))
for(let i=0;i<3;i++)ops.advance(50)
assert.deepEqual(ops.sim.pos,[1,1,1])
assert.ok(ops.configure(1600,0,'offset')&&ops.dispatch([0,1,2]))
ops.advance(15);ops.advance(15);ops.advance(25)
assert.ok(ops.central.s.held&&ops.berthed(1)&&ops.berthed(2)&&!ops.berthed(0))
assert.ok(ops.command('clear')&&ops.command('resume'))
ops.advance(30)
assert.ok(ops.berthed(0)&&!ops.active())
console.log('01 · 3 弧高、多帧率、7 项异常、双向检漏、243 次中止及联动恢复通过')
