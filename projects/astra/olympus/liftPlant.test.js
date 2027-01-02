import test from 'node:test'
import assert from 'node:assert/strict'
import {passages} from './passages.js'
import {exercise} from './medicalPlant.js'
import {drill05,bypassPlant} from './bypassPlant.js'
const map=passages(undefined,undefined,true,true,true)
const make=()=>exercise(map)
const order=(m,reverse=false,shaft='main',site='HL28.5shop')=>m.command('dispatch06',{site,shaft,reverse})
const seek=(a,p,n=4400)=>{for(let i=0;i<n&&!p();i++)a.tick(.25);assert(p(),JSON.stringify([a.s.note,a.run?.step()?.label,a.run?.s.hold,a.lift06.s.hold]))}
test('06 · 两舷、双层、双向、双梯，实际集合后离岗交接，无虚拟床单',()=>{
 for(const tag of ['HL','HR'])for(const y of [28.5,41.5])for(const shaft of ['main','backup'])for(const rev of [true,false]){
  const site=tag+y+'shop',m=make(),ids=[3,5,6].map(i=>m.crew.list[i])
  assert(order(m,rev,shaft,site));assert(!m.run&&!m.command('reserve',true)&&!m.command('dispatch07',false))
  seek(m,()=>!!m.lift06.s.armed)
  assert(m.lift06.car.medical06&&ids.every(a=>a.transport&&m.crew.location(a).y===m.lift06.car.y))
  const target=rev?site:'ax316'
  seek(m,()=>!!m.s.last06)
  assert.equal(m.s.last06.at,target)
  assert(!m.hold()&&!m.lift06.car&&!m.q.bed&&m.q.kits===4&&m.q.owner==='—')
  assert(ids.every(a=>a.id===target&&!a.transport&&!a.route06))
 }
})
test('06 · 主梯中断在原节点改道，双梯停运拒发，修复与人员复核后派遣',()=>{
 const m=make();assert(order(m));seek(m,()=>!!m.run)
 assert(m.dc.fail('HL'));seek(m,()=>!!m.s.last06)
 assert.equal(m.s.last06.site.x,303.4)
 const b=make();b.dc.fail('HL');b.dc.fail('HLB')
 assert(!order(b)&&b.s.waiting&&!b.run&&!b.q.bed)
 assert(b.dc.fixLift('HLB'));b.dc.advance(5);assert(!b.run)
 assert(b.command('cancelWait')&&order(b))
 seek(b,()=>!!b.s.last06)
 assert.equal(b.s.last06.site.x,303.4)
})
test('06 · 05 重派双向拒绝，AX、R01、专排、双门、单床与腕带签收',()=>{
 const run=drill05(map,'fault'),m=make();run.tick(1)
 m.dc.bypass=run.control;m.crew.list[3].order05=run.actors().find(r=>r.i===3).order05
 assert(!order(m)&&!m.command('reserve',true))
 const b=make();assert(order(b))
 const x=bypassPlant({chart:()=>map,crew:b.crew,dc:b.dc,way:{},grid:{powered:()=>true},medical:b})
 assert(x.ready().includes('医疗')&&!x.command('dispatch'))
 const w=make();w.w.fan=false
 assert(!w.command('reserve',true))
 const a=make();assert(a.dc.isolate('AX','isolate',{x:201,y:0,z:0,plane:'axis'}));assert(!order(a))
 const r=make(),ok=r.dc.escape.allowed
 r.dc.escape.allowed=(u,v)=>u.plane!==v.plane&&(u.plane==='R01'||v.plane==='R01')?false:ok(u,v)
 assert(!r.command('reserve',true))
 const c=make();assert(c.command('reserve',true)&&!c.command('reserve',true))
 c.clinic.person(0,0)
 for(let i=0;i<2200;i++){c.w.A=1;c.tick(.25)}
 assert(!c.run&&c.q.phase==='reserved')
 c.tick(2);seek(c,()=>c.lift06.s.armed)
 assert(!c.command('accept')&&!c.command('match','G06'))
 seek(c,()=>c.q.phase==='bed')
 assert(!c.clinic.sealed()&&!c.command('match','G06'));c.tick(2);assert(c.clinic.sealed())
 assert(c.w.occupied&&!c.command('match','G04')&&c.command('match','G06')&&c.command('send')&&c.command('accept'))
})
test('06 · 失电硬停，跨帧留厢，通信故障、低电、平层越差和旧档',()=>{
 const m=make();assert(order(m))
 seek(m,()=>m.lift06.s.armed&&m.run.s.t>8)
 const a=m.lift06.s;a.blackout=true;m.tick(2)
 const y=m.lift06.car.y
 assert(y>0&&y<28.5&&a.phase==='stopped')
 a.blackout=false;m.tick(3);assert.equal(m.lift06.car.y,y)
 assert(!m.command('resume')&&!m.command('level06'))
 m.s.signal=false;assert(!m.command('rescue06'));m.s.signal=true
 const old=a.wh;a.wh=1;assert(!m.command('rescue06'));a.wh=old
 assert(m.command('rescue06'));seek(m,()=>a.phase==='level')
 assert.equal(m.lift06.car.gate,0);m.tick(2)
 assert(!m.command('resume'));a.alignment.level=.01;assert(!m.command('level06'))
 a.alignment.level=0;assert(m.command('level06'));seek(m,()=>!!m.s.last06)
 assert(m.s.last06.manual===2&&m.s.last06.rescueWh>0)
 const f=m.checkpoint(),b=make();assert(b.validate(f,2)&&f.rescue06<600)
 b.restore(f);assert(b.lift06.s.wh===f.rescue06)
 assert(!b.validate({...f,rescue06:601},2));delete f.rescue06;assert(b.validate(f,2))
})
