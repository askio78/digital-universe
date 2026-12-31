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
 const posts=()=>[1,3].map(i=>p.crew.location(p.crew.list[i]))
 let positions=posts()
 for(let n=0;n<10000&&p.active()&&s.phase!=='hold';n++){
  p.tick(.1)
  assert(!s.stop,s.stop)
  const next=posts()
  for(const [i,q] of next.entries())assert(distance(q,positions[i])<=.13001,kind+' crew stride')
  positions=next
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
// A live order must also have a physical approach from each actual post.
// If the gallery alone is stopped, the 07 bridge is a valid fallback for G02.
for(const at of [0,9]){
 const p=drill05(map,'normal',false)
 if(!at)assert(p.command('cancel'))
 else p.tick(at)
 assert(p.command('lock',true))
 if(!at)assert(p.command('dispatch'))
 let via=false
 for(let n=0;n<3300&&p.active();n++){
  p.tick(.1)
  const q=p.crew.location(p.crew.list[1])
  via||=q.plane==='skyway'
  assert(!p.control.inside(q))
  assert(!p.dc.escape.state.doors.every(Boolean))
 }
 assert(via&&p.s.phase==='done')
}
for(const isolated of [true,false]){
 const p=drill05(map,'normal',false)
 assert(p.command('cancel'))
 if(isolated)assert(p.dc.isolate('G01','isolate',{plane:'axis',x:100,z:0}))
 else{assert(p.dc.escape.configure(true,false));assert(p.command('lock',true))}
 assert(!p.command('dispatch')&&p.s.note.includes('G02'))
 assert(!p.active()&&p.crew.list.every(a=>!a.order05))
}
const p=drill05(map,'fault',false)
p.tick(3)
assert(p.s.cart.v>.44)
assert(p.command('stop')&&p.s.cart.v===0)
const pose={...p.s.cart}
p.tick(5)
assert.deepEqual(p.s.cart,pose)
assert(p.command('resume'))
p.tick(.1)
assert(p.s.cart.v>0&&p.s.cart.v<=.111)
console.log('05: 07 detour, departure denial, staging stop and restart passed')
