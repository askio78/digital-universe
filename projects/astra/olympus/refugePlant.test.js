import assert from 'node:assert/strict'
import {passages} from './passages.js'
import {refugePlant} from './refugePlant.js'
import {pressure} from './pressure.js'
import {crewWatch} from './gaiaCrew.js'
import {walkway} from './crewWay.js'
import {bypassPlant} from './bypassPlant.js'
import {hadesTransit} from './hadesTransit.js'
import {span08} from './refugeRoute.js'
import {rescueWay} from './escape.js'
const map=passages(undefined,undefined,true,true,true)
for(const n of [4,1,3,2]){
 const dc=pressure(map.fit,true),p={x:100,y:0,z:0,plane:'axis'},chart=()=>map
 const xport=hadesTransit(p,dc),way=walkway(xport),crew=crewWatch(chart,dc)
 dc.escape=rescueWay(p,dc)
 const grid={on:true,powered:()=>grid.on},position=()=>p
 crew.add(13,true)
 const env={chart,crew,position,dc,way,xport,grid}
 const bypass=bypassPlant(env),plant=refugePlant({...env,bypass}),s=plant.s
 if(n%2)assert(dc.fail('HAD'))
 const dt=.1
 let gap=Infinity
 function one(){
  const a=plant.actors().filter(r=>!r.received)
  const old=a.map(r=>({...plant.place(r)}))
  dc.advance(dt,p,grid.on);crew.advance(dt,s.clock+dt);bypass.advance(dt)
  xport.feed(grid.on);xport.tick(dt);plant.advance(dt)
  if(grid.on)way.tick(p,dt)
  for(const [i,r]of a.entries()){
   const pos=plant.place(r)
   if(old[i].s!=null)assert(span08(pos,old[i])<.31,'jump '+span08(pos,old[i]))
   if(!r.actor.route08)continue
   for(const k of a.slice(i+1))if(k.actor.route08)gap=Math.min(gap,span08(pos,plant.place(k)))
  }
 }
 function until(test,max=800){
  for(let i=0;i<max/dt&&!test();i++)one()
  if(!test())console.error(s,plant.actors().map(r=>[r.state,r.wait,r.leg,r.actor.r.id,r.actor.id,r.actor.status,r.actor.dest,r.actor.route08]),xport.cars)
  assert(test())
 }
 assert(plant.dispatch(n))
 assert(!plant.dispatch()&&!bypass.command('lock',true))
 until(()=>!!xport.moving())
 assert(!dc.isolate('G01','leak',p))
 grid.on=false;one()
 const y=xport.cars.map(q=>q.y)
 for(let i=0;i<10;i++)one()
 assert.deepEqual(xport.cars.map(q=>q.y),y)
 assert(xport.recover(true));until(()=>!xport.moving(),130)
 grid.on=true
 until(()=>s.phase==='watch')
 assert.equal(plant.count(),n)
 console.log('on watch',n,s.clock)
 assert(bypass.command('lock',true)&&!dc.s.shelter.active&&!plant.recall())
 assert(bypass.command('lock',false))
 if(n!==2){
  assert(dc.isolate('G01','leak',p))
  assert(!dc.repair(p))
  until(()=>s.phase==='hold')
  assert.equal(plant.seats(),n)
  assert(dc.s.shelter.beacon)
  assert.equal(dc.s.rescued,0)
  assert(dc.repair(p));until(()=>dc.state().phase==='ready')
  assert(dc.unseal(p));until(()=>!dc.s.id)
  assert.equal(dc.s.rescued,0)
 }
 assert(plant.recall())
 until(()=>s.phase==='done')
 assert.equal(s.returned,n)
 assert.equal(plant.count(),0)
 assert.equal(dc.s.rescued,n===2?0:n)
 assert(!crew.list.some(a=>a.route08||a.order08||a.transport))
 assert(s.events.every((t,i)=>!i||t-s.events[i-1]>19.99999))
 assert(gap>1.09,'gap '+gap)
 console.log('PASS',n,'HX',s.clock,gap,s.events)
}
