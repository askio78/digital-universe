import test from 'node:test'
import assert from 'node:assert/strict'
import {isolation} from './medicalIsolation.js'
import {demands} from './powerSpec.js'
import {transfer} from './transfer.js'
test('双门反馈、压差、专排和供电失效，复电不得自行重开',()=>{
 for(const k of ['fan','proof','sensor','trip']){
  const m=isolation(),s=m.state;s.occupied=true
  assert(!m.request('A'));m.advance(1);assert(m.request('A'))
  assert(!m.request('B'))
  s[k]=k==='trip';m.advance(1)
  assert(m.sealed()&&!m.ready()&&!m.ack()&&s.monitor===2)
  s[k]=k!=='trip';m.advance(6);assert(!m.ready()&&m.ack())
  for(let i=0;i<100;i++){
   m.request(i%14<7?'A':'B');m.advance(.2)
   assert(!s.A||!s.B)
  }
 }
 const m=isolation(),s=m.state;s.occupied=true
 m.advance(1800,false);assert(s.wh===0&&s.monitor===1800)
 m.advance(1,false);assert(!s.powered&&s.monitor===1800&&!m.rinse())
 m.advance(10);assert(m.ack()&&m.rinse()&&s.waste===1&&s.water===15)
 assert(Math.abs(demands({asWatts:m.load()}).life-1.0509)<1e-9)
})
test('实体隔离出口 · 人工逐闸脱卸，公共廊禁止逆行',()=>{
 const p={x:175,y:0,z:96.35},r=transfer(p),m=r.s.clinic=isolation()
 Object.assign(r.s,{shift:-32.5,offset:90});m.state.fan=false;m.advance(1)
 assert(m.rescue())
 for(let i=0;i<300;i++){
  m.advance(.1);r.step(.1,0,.08)
  assert(!m.state.inner||!m.state.outer)
  if(p.z>=100)break
 }
 assert(p.z>=100&&m.state.rescue===1)
 for(let i=0;i<100;i++){m.advance(.1);r.step(.1,0,-.08)}
 assert(p.z>=98.5&&m.sealed())
})
