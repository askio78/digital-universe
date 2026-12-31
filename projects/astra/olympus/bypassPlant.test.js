import assert from 'node:assert/strict'
import {passages} from './passages.js'
import {drill05} from './bypassPlant.js'
import {distance,van} from './bypassLimits.js'
const map=passages(undefined,undefined,true,true,true)
const modes={normal:216,fault:259,front:395,dual:18.53}
for(const [kind,len] of Object.entries(modes))for(const staged of [true,false]){
 const p=drill05(map,kind,staged),{s,control}=p
 assert.equal(s.route.length,len)
 assert(!p.command('dispatch'))
 let last,seen=[],min=Infinity,prev=''
 for(let n=0;n<10000&&p.active()&&s.phase!=='hold';n++){
  p.tick(.1)
  assert(!s.stop,s.stop)
  const people=p.actors().map(a=>p.crew.location(a))
  if(last)assert(distance(last,s.cart)<=van.speed*.1+.0001)
  last=s.cart
  if(s.released)assert(s.metres>=s.route.exit+4.99)
  if(p.actors().every(a=>a.route05)){
   for(const a of people){
    if(kind!=='normal')assert(a.x<341||a.x>359||a.z< -16)
    min=Math.min(min,distance(a,s.cart));assert(distance(a,s.cart)>1.68)
   }
   if(people.length===2)assert(distance(...people)>1.1)
  }
  const key=p.way.open.map((v,i)=>v>0?i:'').join('')
  if(key&&prev!==key)seen.push(key);prev=key
  for(let i=0;i<6;i+=2)assert(!p.way.open[i]||!p.way.open[i+1])
 }
 if(kind==='dual'){
  assert(s.phase==='hold'&&!s.arrived&&!s.released&&control.locked)
  assert(!p.command('receive'));p.tick(60)
  assert.equal(s.phase,'hold')
  assert(p.command('lock',false));assert(p.command('receive'))
  p.tick(25);assert.equal(s.phase,'idle');assert(!s.arrived)
 }else{
  assert.equal(s.phase,'done')
  assert(s.arrived&&!p.active())
  assert.equal(s.delivery,kind!=='normal')
  assert.equal(s.cart.x,van.home)
  assert(p.crew.list.every(a=>!a.order05&&!a.route05&&!a.transport))
  if(kind!=='normal')assert(seen.length>=(staged?10:12),seen.join())
 }
 console.log(kind,staged?'preassembled':'muster',s.phase,s.clock.toFixed(2),min.toFixed(3),seen.join(','))
}
for(const fault of ['signal','sight','latch','brake','power','stop']){
 const p=drill05(map)
 p.tick(6.5)
 assert(p.way.open[0]>.99)
 if(fault==='power')p.grid.on=false
 else p.command(fault,false)
 p.tick(.1)
 const snap=()=>JSON.stringify([p.s.metres,p.way.open,p.actors().map(a=>a.route05),p.s.cart],(k,v)=>k==='to'?v?.id:v)
 const before=snap()
 assert(p.s.stop)
 p.tick(10);assert.equal(snap(),before)
 if(fault!=='stop')assert(!p.command('resume'))
 if(fault==='power')p.grid.on=true
 else if(fault!=='stop')p.command(fault,true)
 p.tick(1);assert.equal(snap(),before)
 assert(p.command('resume'));p.tick(2)
 assert(p.s.metres>7.5)
}
console.log('05: interlock, no automatic reset, manual recovery passed')
