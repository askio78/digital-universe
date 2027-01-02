import test from 'node:test'
import assert from 'node:assert/strict'
import {passages} from './passages.js'
import {frontPractice} from './frontPractice.js'
import {clearance04,guide04} from './frontLimits.js'
import {exercise} from './medicalPlant.js'
import {profile} from './shaftLimits.js'
import {isolation} from './medicalIsolation.js'
const map=passages(undefined,undefined,true,true)
const near=(a,b)=>assert(Math.abs(a-b)<1e-6,a+' vs '+b)
test('04 · 物理锁位与步行点并存，原干涉和超差拒发',()=>{
 const c=clearance04()
 near(c.bed,.24);near(c.bunk,.085);near(c.jamb,.18);near(c.budget.bunk,.055)
 near(map.nodes.get('asBed').z-map.nodes.get('asBed').berth04.z,.71)
 near(map.nodes.get('room7').berth04.x-map.nodes.get('room7').x,.16)
 assert(!clearance04({...profile,width:2.2}).ok)
 for(const values of [{speed:.5},{brake:0},{brake:.02},{dockError:NaN},{leafError:.5},{lag:1.5}])
  assert(!clearance04(profile,{...guide04,...values}).ok)
 for(const patch of [{error04:.021},{error04:NaN},{people:2},{fold:false},{brake:false}]){
  const m=exercise(map)
  Object.assign(m.s,patch)
  assert(!m.command('reserve',true)&&!m.q.bed&&m.q.kits===4)
 }
})
test('04 · 锁证丢失时保持人员和门槛，禁止挤压或越另一闸',()=>{
 const m=frontPractice(map,'pin'),{w,command,tick}=m
 const q=m.run.pose()
 assert(w.occupied04==='A'&&w.A===1&&!w.B&&m.run.s.stopped)
 for(let i=0;i<24;i++){
  tick(.25);assert(w.A===1&&!w.B&&!w.outer&&!w.inner)
  assert(!command('ack')&&!command('rescue')&&!command('resume'))
 }
 w.proof=true;tick(1);assert(!command('ack'))
 tick(1);assert(command('ack'));tick(3)
 assert.deepEqual(m.run.pose(),q)
 m.s.error04=.021;assert(!command('resume'))
 m.s.error04=0;assert(command('resume'))
 tick(125)
 const proof=m.front04.s.last
 assert(proof.proof&&proof.doors==='AB'&&m.w.occupied)
 near(proof.z,95.64);near(m.crew.location(m.crew.list[5]).z,proof.z)
 assert(!command('match','G05')&&command('match','G06'))
 assert(command('send')&&command('accept')&&!command('accept')&&m.q.used===1)
 tick(60);near(m.crew.location(m.crew.list[5]).z,95.64)
})
test('04 · 同步中断不丢车，原辐条复行，空车归还',()=>{
 const m=frontPractice(map,'loss'),c=m.front04.cabin.s,{tick}=m
 const p=m.run.pose()
 assert(p.ring04&&c.busy&&!c.leaf&&p.z>36&&p.z<94.5)
 tick(7);assert.deepEqual(p,m.run.pose())
 m.s.signal=true;tick(7);assert(m.run.s.stopped)
 assert(m.command('resume'))
 tick(1);assert(m.run.pose().z>p.z&&m.run.pose().spoke===p.spoke)
 tick(60);assert(!c.busy&&!c.offset&&!c.leaf)
})
test('04 · 单人和 MYR-12 退入侧带，原车电池、充电、派工和恢复',()=>{
 const m=frontPractice(map,'yield'),{tick,fleet,front04:f}=m,u=f.helper()
 const last=u.wh
 for(let n=0;n<200&&!f.s.core;n++)tick(.125)
 assert(f.s.core===u.core&&u.yield04&&m.crew.list.some(a=>a.yield04))
 assert(!fleet.assign('work',0,true))
 fleet.advance(.125);assert(!u.charge)
 tick(10);assert(f.clear()&&u.wh<last&&f.s.offset===2.26)
 tick(200)
 assert(!u.yield04&&!f.s.core&&f.s.offset===0&&u.wh<last-.4&&f.s.yielded>=1)
 assert(m.crew.list.every(a=>!a.yield04))
 assert(m.q.phase==='bed')
})
test('04 · 逆向护送、双人退位和住舱本人回执，禁止重复签收',()=>{
 const m=frontPractice(map,'back'),{tick,command}=m
 assert.equal(m.mode,'collect')
 assert(!command('confirm'))
 let n=0
 for(;n<1000&&m.run;n++){
  tick(.25);assert(!(m.w.A&&m.w.B))
  if(m.run?.pose().foot)near(m.crew.location(m.crew.list[5]).z,95.64)
 }
 assert(n<1000&&m.q.phase==='home')
 assert.equal(m.front04.s.last.doors,'BA')
 near(m.crew.location(m.crew.list[5]).x,181.66)
 assert(command('confirm')&&!command('confirm')&&command('clean')&&!command('clean'))
 assert(m.q.kits===3&&m.q.used===1&&m.w.waste===1&&!m.fleet.s.medical)
})
test('04 · 救援口仅撤人，禁止外闸逆开或提前开门',()=>{
 const m=isolation(),s=m.state
 s.fan=false;m.advance(2);assert(m.rescue())
 const wait=t=>{for(let n=0;n<t*20;n++){m.advance(.05);assert([s.A,s.B,s.inner,s.outer].filter(Boolean).length<=1)}}
 m.person(58.5,-2.19);wait(4);assert(!s.outer)
 m.person(58.5,-3.7);wait(3);assert(s.inner===1)
 m.person(58.5,-2.42);wait(5);assert(!s.inner&&!s.outer)
 wait(2.9);assert(s.outer<1)
 wait(.6);assert(s.outer===1)
 m.person(58.5,-1.1);wait(2);assert(!s.outer&&!s.manual&&s.rescue===1)
})
