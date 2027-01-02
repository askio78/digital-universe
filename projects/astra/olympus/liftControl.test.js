import test from 'node:test'
import assert from 'node:assert/strict'
import {passages} from './passages.js'
import {pressure} from './pressure.js'
import {convoy,planCarry} from './medicalRoute.js'
import {crewAccess} from './hangarCrew.js'
import {liftControl} from './liftControl.js'
import {runout06} from './liftLimits.js'
import {demands} from './powerSpec.js'
const map=passages(undefined,undefined,true,true,true)
const state=dc=>({dc,pair:true,signal:true,sight:true,brake:true,power:true,latches:true,clear:true,fold:true,people:3,request:()=>true})
test('06 · 双舷主备各自故障、复测及供电归账',()=>{
 for(const k of ['HL','HR']){
  const dc=pressure(map.fit,true),go=()=>planCarry(map,dc,k+'28.5shop')
  assert(dc.fail(k)&&go().legs.some(e=>e.kind==='hangar'&&e.a.x===303.4))
  assert(dc.fail(k+'B')&&!go()&&dc.fixLift(k+'B'))
  dc.advance(4.99,null,true);assert(!go());dc.advance(.02,null,true);assert(go())
 }
 assert(Math.abs(demands({lift06Watts:40000}).crew-demands().crew-.04)<1e-6)
})
test('06 · 共用厢、动力中断制停、低速复援、平层复核、断电不自行放门',()=>{
 for(const rev of [true,false])for(const shaft of ['main','backup']){
  const dc=pressure(map.fit,true),v=state(dc)
  const r=convoy(planCarry(map,dc,...(rev?['ax316','HR41.5shop']:['HR41.5shop','ax316']),shaft))
  const m=r.transfer.m,p={x:m.x,y:0,z:0},climb=crewAccess(p,{},dc)
  const crew={cars:new Map(),list:[]}
  const fleet={s:{parked:true,units:[{active:true,type:'B01',j:2,wh:120}]}}
  const c=dc.lift06=liftControl({crew,fleet,dc,climb,position:()=>p,grid:{powered:()=>true}})
  for(let i=0;i<1200&&!r.step()?.spec06;i++)r.advance(.1,v)
  assert(!c.ready(r,.1,true)&&!c.car)
  p.x=200
  for(let i=0;i<3000;i++){
   if(c.ready(r,.1,true))r.advance(.1,v)
   c.sync(r)
   if(c.s.armed&&r.s.t>r.step().time*.45)break
  }
  assert(c.s.armed&&c.car===climb.cars.find(a=>a.d===m.d&&a.i===m.i))
  const {y,speed}=r.pose()
  assert(!climb.ride(0))
  c.s.blackout=true
  const tick=()=>assert(c.protect(r,.05,()=>true))
  tick();assert(!c.confirm(r,'rescue06',true))
  for(let i=0;i<50;i++)tick()
  assert.equal(c.s.phase,'stopped')
  assert(Math.abs(Math.abs(c.car.y-y)-runout06(speed))<1e-6)
  const stop=c.car.y
  c.s.blackout=false;tick();assert(c.car.y===stop&&!c.car.gate)
  assert(!c.confirm(r,'level06',true)&&!c.confirm(r,'rescue06',false))
  assert(c.confirm(r,'rescue06',true))
  for(let i=0;i<4600&&c.s.phase==='rescuing';i++)tick()
  assert(c.s.phase==='level'&&c.car.y===(rev?m.y:0)&&!c.car.gate&&c.s.wh<600&&c.s.wh>120)
  c.s.alignment.level=.02;assert(!c.confirm(r,'level06',true));c.s.alignment.level=0
  assert(c.confirm(r,'level06',true)&&!r.s.stopped&&c.s.manual===2)
  c.release()
 }
})
