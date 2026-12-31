import test from 'node:test'
import assert from 'node:assert/strict'
import {passages} from './passages.js'
import {exercise} from './medicalPlant.js'
const map=passages(undefined,undefined,true,true,true)
function until(m,ok,t=150){
 for(let i=0;!ok()&&i<t*8;i++)m.tick(.125)
 assert(ok(),[m.s.note,m.run?.s.hold,m.run?.step()?.label,m.traffic.s.hold].join(' / '))
}
for(const rev of [false,true])test('07 · '+(rev?'axis to landing':'landing to axis')+' · stopped with occupied threshold, recovery and custody',()=>{
 const m=exercise(map,rev?'ax316':'cDown'),{s,dc,traffic,command}=m
 const old=JSON.stringify(m.q)
 assert(command('offset07',.060)&&!command('dispatch07',rev))
 assert(command('offset07',.05)&&command('dispatch07',rev))
 assert(!command('dispatch07',!rev)&&!command('reserve',true)&&m.hold())
 const first=m.run.pose()
 m.tick(3)
 assert(!traffic.s.admitted&&traffic.s.ant>1.24&&m.crew.list[8].yield07)
 assert.deepEqual(first,m.run.pose())
 until(m,()=>m.run?.step()?.j===1&&m.run.step().z0!==m.run.step().z1&&m.run.s.t>3)
 const q=m.run.pose(),d=[...dc.escape.state.doors],air=m.run.s.air
 assert(d[+rev]===1&&m.run.s.cycles===1)
 s.signal=false;m.tick(2)
 assert(m.run.s.stopped&&!command('resume')&&traffic.s.frozen)
 s.signal=true;m.tick(6)
 assert(m.run.s.air<air&&m.run.s.stopped&&traffic.s.active)
 assert.deepEqual(m.run.pose(),q);assert.deepEqual(dc.escape.state.doors,d)
 assert(command('resume'));until(m,()=>m.run?.step()?.j===1&&m.run.step().check&&m.run.s.t>1)
 assert.deepEqual(dc.escape.state.doors,[0,0])
 m.w.trip=true;m.tick(1);assert(!command('resume'))
 m.w.trip=false;m.tick(5);assert(command('ack')&&command('resume'))
 assert(dc.escape.configure(true,false));m.tick(1)
 assert(m.run.s.stopped&&!command('resume')&&dc.escape.state.call)
 assert(dc.escape.configure(true,true));assert(command('resume'))
 until(m,()=>!!s.last07);assert.equal(s.last07.cycles,3)
 assert.deepEqual(s.last07.people,['G04','G06','G07'])
 assert([3,5,6].every(i=>m.crew.list[i].id===s.last07.at))
 assert.equal(JSON.stringify(m.q),old)
 m.tick(5);assert(!traffic.s.returning&&traffic.s.ant===1.24&&!traffic.s.active&&!m.crew.list[8].yield07&&!m.hold())
})
test('07 · crew reach station from separate posts before the bed can move',()=>{
 const m=exercise(map)
 assert(m.command('dispatch07',false)&&!m.run)
 m.tick(5);assert(!m.run)
 m.tick(700);assert.equal(m.s.last07?.at,'ax316')
 const off=exercise(map,'O2')
 assert(off.dc.escape.configure(true,false))
 assert(!off.command('dispatch07',true)&&!off.run&&!off.q.bed)
})
