import {crewWatch} from './gaiaCrew.js'
import {walkway} from './crewWay.js'
import {pressure} from './pressure.js'
import {rescueWay} from './escape.js'
import {hadesTransit} from './hadesTransit.js'
import {refugePlant} from './refugePlant.js'
import {bypassPlant} from './bypassPlant.js'
import {at08} from './refugeRoute.js'

// Only the classroom sets a starting snapshot. All subsequent motion, holds,
// pressure, loss of drive and handoff run the very same plant as the ship.
export function drill08(map,mode){
 const p={plane:'axis',x:100,y:0,z:0},position=()=>p,grid={on:true,powered:()=>grid.on}
 const chart=()=>map,dc=pressure(map.fit,true),xport=hadesTransit(p,dc)
 dc.escape=rescueWay(p,dc)
 const way=walkway(xport,dc.escape),crew=crewWatch(chart,dc)
 crew.add(13,true)
 const args={position,grid,dc,xport,way,crew,chart,drill:true}
 const bypass=bypassPlant(args),lab=refugePlant({...args,bypass})
 const {s}=lab
 let tripped=false
 function tick(seconds){
  if(!(seconds>0&&Number.isFinite(seconds)))return
  while(seconds>1e-8){
   const dt=Math.min(.05,seconds);seconds-=dt
   if(mode==='blackout'&&!tripped&&xport.cars[0].trip?.t>=3-1e-7){
    tripped=true;xport.isolate(true)
   }
   dc.advance(dt,p,grid.on);crew.advance(dt,s.clock+dt)
   bypass.advance(dt);xport.feed(grid.on);xport.tick(dt);lab.advance(dt)
   if(grid.on)way.tick(p,dt)
   dc.escape.advance(dt,way,grid.on)
  }
 }
 if(['normal','single','blackout'].includes(mode)){
  if(mode==='single')dc.fail('HAD')
  lab.dispatch(1)
  lab.actors()[0].actor.id=lab.actors()[0].actor.order08.dest='HX-A'
 }else{
  lab.dispatch(4)
  for(const r of lab.actors()){
   const a=r.actor
   a.id=r.post;a.transport='08 · 人员接驳'
   a.route08={...at08(map.nodes.get(a.id)),angle:0,sit:0,s:0}
   r.state='post'
  }
  s.phase='watch'
  if(mode==='link')bypass.command('lock',true)
  else{
   dc.isolate('G01','leak',p)
   if(mode==='rescue'||mode==='full')tick(61)
   if(mode==='rescue')dc.repair(p)
   if(mode==='full')lab.dispatch(1)
  }
 }
 return {...lab,tick,position}
}
