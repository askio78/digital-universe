import {prometheus} from './prometheus.js'
import {samplePlant} from './powerLink.js'
import {patrol} from './stockWalk.js'
import {advanceRings} from './rotation.js'
import {advanceDoors} from './locker.js'
import {jobs,prefix} from './hangars.js'

// The two routes belong to the ship. A local or remote view can only read
// their positions. Record the last requested inspection even after patrol resumes.
export function warehouseWatch(rail){
 const routes=[patrol(0),patrol(1)]
 const reports=[null,null]
 let scans=0
 rail.patrols=routes.map(q=>q.step(0))
 function step(dt){
  const request=rail.scanBay
  rail.scanBay=0
  for(const [i,route] of routes.entries()){
   const prev=rail.patrols[i]
   if(request&&request>=i*4+1&&request<=i*4+4){
    route.call(request)
    reports[i]={id:request,done:false}
   }
   const q=rail.patrols[i]=route.step(dt)
   if(q.done&&!prev.done){
    scans++
    if(q.manual&&reports[i]?.id===q.id)reports[i].done=true
   }
  }
 }
 return {step,reports,get scans(){return scans}}
}

export function shipTime(s){
 return [Math.floor(s/3600),Math.floor(s/60)%60,Math.floor(s)%60].map(v=>String(v).padStart(2,'0')).join(':')
}
export function serviceReport(w){
 return prefix(w.d)+' · '+(w.task<0?(w.feed|| (w.dirty?'待清洁':w.power?'待命':'断电')):jobs[w.task]+
  (w.feed?' · '+w.feed+' 暂停':w.paused||!w.power?' 暂停':'')+' '+Math.floor(w.progress*100)+'%')+' · '+w.cycles+' 次'
}

// Once per active simulation frame, before choosing any camera. Deliberately
// has no renderer, visibility, room, UI panel or scene-graph dependencies.
// Passenger movement remains in the normal collision controllers.
export function shipWatch(devices){
 const {rail,rings,drive,lock,lift,tram,boat,climb,portOps,lookout,way,repair,motor,waterRoute,mission,pressure,backup,intake,xport,position,grid=prometheus()}=devices
 const has=grid.powered
 const person=lift.s,warehouse=warehouseWatch(rail)
 let seconds=0
 function advance(dt){
  if(!(dt>0&&Number.isFinite(dt)))return
  seconds+=dt
  grid.advance(dt,samplePlant(devices))
  const transit=has('crew')
  pressure?.refit(portOps.s.fit)
  pressure?.advance(dt,position?.(),has('life'))
  devices.windows?.advance(dt,has('life'))
  devices.flag?.advance(dt,position?.(),devices.crew,has('life'))
  const fault=pressure?.s.id
  if(has('pump'))advanceRings(rings,dt,drive[0],drive[1])
  if((!has('drive')||fault==='PM')&&motor.s.phase!=='待机')motor.toggle(true)
  motor.tick(dt)
  if(has('scan')&&fault!=='R02')warehouse.step(dt)
  if(has('shop')&&fault!=='M02'&&repair.active)repair.tick(dt)
  for(const w of boat.desk.s.workshops)w.feed=grid.held('shop')||(pressure?.zone()?.d===w.d?'人员廊隔离':'')
  boat.desk.tick(dt)
  if(portOps.active())portOps.advance(dt,transit,grid.held('port'))
  mission?.utility?.(has('water')?dt:0)
  waterRoute.tick(dt,grid,fault)
  intake?.advance(dt)
  devices.pipe?.advance(dt)
  devices.ore?.advance(dt)
  devices.forge?.advance(dt)
  devices.crew?.advance(dt,devices.gaia?devices.gaia.s.seconds+dt:seconds)
  devices.cores?.advance(dt,position?.(),devices.crew)
  devices.ants?.advance(dt)
  devices.gaia?.advance(dt)
  devices.fold?.advance(dt)
  devices.stock?.advance(dt)
  devices.service?.advance(dt)
  devices.medical?.advance(dt,has('life'))
  devices.bypass?.advance(dt)
  devices.zeus?.advance(dt)
  xport?.feed?.(transit)
  if(xport?.moving()&&(transit||xport.feed))xport.tick(dt)
  devices.refuge?.advance(dt)
  if(!transit){lock.dark?.(dt);devices.escape?.advance(dt,way,false);return}
  lock.cycle(dt)
  if(backup?.moving())backup.tick(dt)
  if(climb.motion())climb.tick(dt)
  if(boat.car.moving)boat.car.step(dt)
  if(lookout.s.moving)lookout.step(person,dt,0,0)
  const cover=lookout.s
  cover.cover+=Math.max(-dt*.65,Math.min(dt*.65,Number(cover.closed)-cover.cover))
  if(lift.reserved?.()||lift.calling?.()||person.open!==person.want||lift.near()&&!lock.outside()&&(person.open!==person.want||!backup?.moving()&&person.y!==person.target))lift.step(dt,0,0)
  if(rail.moving||!lock.outside()&&tram.near())tram.step(dt,0,0,true,rings[rail.hub===431?1:0].rotation.x)
  else if(rail.open)rail.open=Math.max(0,rail.open-dt*1.6)
  rail.animating=advanceDoors(rail,dt)
  way.tick(person,dt)
  if(pressure?.state('G01'))for(const [i,c] of pressure.state('G01').gates.entries()){
   if(fault==='G01'){way.open[i*2]=c.a;way.open[i*2+1]=c.b}
   else{c.a=way.open[i*2];c.b=way.open[i*2+1]}
  }
  if(pressure)for(const [id,i] of [['M01',2],['M02',0]]){
   const c=pressure.state(id).gates[0]
   if(fault===id)way.doors[i]=c.a
   else c.a=way.doors[i]
  }
  devices.escape?.advance(dt,way,has('life'))
 }
 return {grid,advance,warehouse,get seconds(){return seconds}}
}
