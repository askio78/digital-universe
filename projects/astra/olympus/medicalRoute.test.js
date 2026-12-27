import test from 'node:test'
import assert from 'node:assert/strict'
import {passages} from './passages.js'
import {commissioned,levels} from './hangars.js'
import {pressure} from './pressure.js'
import {rescueWay} from './escape.js'
import {convoy,planCarry,clearance,footprint as g} from './medicalRoute.js'
const map=passages(undefined,undefined,true,true)
function setup(jam=false,span=true){
 const dc=pressure(map.fit,true)
 dc.escape=rescueWay({x:201,y:0,z:0},dc);dc.escape.configure(jam,span)
 return {dc,pair:true,signal:true,sight:true,brake:true,power:true,latches:true,clear:true,fold:true,people:3,request:()=>true}
}
const starts=[...commissioned.map(b=>b.id),...['HL','HR'].flatMap(t=>levels.map(y=>t+y+'shop'))]
test('两舷二十起点，各限一梯双向到床。双断停送',()=>{
 const v=setup()
 for(const id of starts){
  assert(!planCarry(map,v.dc,id,'asBed','none'))
  for(const shaft of ['main','backup']){
   const p=planCarry(map,v.dc,id,'asBed',shaft),rev=planCarry(map,v.dc,'asBed',id,shaft)
   assert(Math.abs(p.metres-rev.metres)<1e-6)
   const r=convoy(p)
   for(let j=0;j<4500&&!r.s.done;j++)r.advance(.2,v)
   assert(r.s.done&&r.s.latches>=2&&r.s.air>0,id)
  }
 }
 assert(Math.abs(planCarry(map,v.dc,'HL28.5shop','asBed','main').metres-394.05)<.001)
 assert(Math.abs(planCarry(map,v.dc,'asBed','room7').metres-43.65)<.001)
})
test('短井六岗、三轮独立过闸、断桥待援及信号丢失制动',()=>{
 const v=setup(true),off=setup(true,false)
 for(const id of ['O2','M02','forgeDuty','forgeWatch','forgeMill','shopWater']){
  const r=convoy(planCarry(map,v.dc,id))
  assert(!planCarry(map,off.dc,id))
  for(let j=0;j<4500&&!r.s.done;j++){
   r.advance(.2,v)
   const q=r.pose()
   if(q.parts){
    assert(q.parts[0]-q.z>1.39&&q.z-q.parts[2]>1.39)
    const k=r.s.t
    r.advance(.01,{...v,signal:false});assert(r.s.stopped&&r.s.t===k)
    assert(r.resume())
   }
  }
  assert(r.s.done&&r.s.cycles===3&&r.s.latches===3)
 }
 for(const opt of [{people:7},{fold:false},{sight:false},{brake:false},{latches:false},{clear:false},{power:false},{pair:false},{gear:{...g,width:1.4}}]){
  const r=convoy(planCarry(map,v.dc,'O2'))
  r.advance(1,{...v,...opt});assert(r.s.stopped&&!r.s.t)
  r.advance(899,v);assert(!r.resume())
 }
 for(const i of [0,1,2])assert(clearance(i).end<0&&clearance(i).can)
 assert(Math.abs(clearance(0).margin-.14)<.00001&&g.guard>g.throat&&g.swing<g.turn)
})
