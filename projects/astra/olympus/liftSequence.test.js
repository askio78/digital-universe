import assert from 'node:assert/strict'
import test from 'node:test'
import {passages} from './passages.js'
import {pressure} from './pressure.js'
import {planCarry,convoy} from './medicalRoute.js'
import {commissioned,levels} from './hangars.js'
import {pose06} from './liftSequence.js'
const map=passages(undefined,undefined,true,true,true),dc=pressure(map.fit,true)
const v={dc,pair:true,signal:true,sight:true,brake:true,power:true,latches:true,clear:true,fold:true,people:3,request:()=>true}
const starts=[...commissioned.map(b=>b.id),...['HL','HR'].flatMap(tag=>levels.map(y=>tag+y+'shop'))]
test('06 · 80 组双向完整转运，40 组双断，禁止以到站代替交接',()=>{
 for(const start of starts)for(const rev of [false,true]){
  const pair=rev?['asBed',start]:[start,'asBed']
  assert.equal(planCarry(map,dc,...pair,'none'),null)
  for(const shaft of ['main','backup']){
   const r=convoy(planCarry(map,dc,...pair,shaft))
   assert.equal(r.transfer.rev,rev)
   let prior,seen=new Set()
   for(let j=0;j<4500&&!r.s.done;j++){
    const p=r.pose()
    if(p.spec06){
     seen.add(p.action)
     if(prior)assert(Math.hypot(prior.x-p.x,prior.z-p.z,prior.y-p.y)<.41)
     if(p.action==='drive')assert(p.locked&&p.gate===0&&p.team.length===2)
     if(p.action==='guide')assert.equal(p.gate,1)
    }
    prior=p;r.advance(.2,v)
   }
   assert.equal(seen.size,11);assert(r.s.done&&r.s.latches===2&&r.s.air>0)
  }
 }
})
test('06 · 同一姿态正反一致，交接全程无位移跳变',()=>{
 for(const shaft of ['main','backup'])for(const start of ['HL28.5shop','HR41.5shop']){
  const list=(a,b)=>{const r=convoy(planCarry(map,dc,a,b,shaft)),out=[]
   while(!r.s.done){if(r.step().spec06&&out.at(-1)!==r.step())out.push(r.step());r.advance(1,v)}
   return out}
  const a=list(start,'asBed'),b=list('asBed',start).reverse()
  const coords=q=>[q.x,q.y,q.z,...q.team.flat(),q.gate]
  for(const [i,e] of a.entries()){
   for(let j=0;j<=20;j++){
    const x=coords(pose06(e,j/20)),y=coords(pose06(b[i],1-j/20))
    assert(x.every((v,k)=>Math.abs(v-y[k])<1e-6))
   }
   if(i)assert(coords(pose06(e,0)).every((v,k)=>Math.abs(v-coords(pose06(a[i-1],1))[k])<1e-6),e.action)
  }
 }
})
