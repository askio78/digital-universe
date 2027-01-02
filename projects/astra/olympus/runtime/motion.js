// Apply steering through the actual doors, lift cars, transports and pressure boundaries.
import {pace09} from '../fold09.js'
import {above} from '../lookout.js'
import {nearest} from '../crewWay.js'
import {length as circumference} from '../loop.js'
import {sites,PORT} from '../eva.js'
import {clipMotion} from '../pressureBoundary.js'
import {clamp} from './session.js'

export function createMovement(session,assembly,transit,freight,stations){
 const {travelState,controls,cameraState,keys}=session
 const {lift,person,backup,portOps,pressure,flag,eng,cores}=assembly
 const {boat,climb,xport,escape,way,aboardWay,lookout,skyLift,atO1,dockNear,tram,rail,ringAngle,localX,onDeck,
  atRing,lock,air,hot}=transit
 const {monitor,mission}=freight
 const {position,guide}=stations

 function advance(dt){
  if(portOps.s.heading!==null){cameraState.yaw=portOps.s.heading;cameraState.pitch=-.04;portOps.s.heading=null}
  const {cam}=travelState.deck
  const f=controls.held+Number(keys.has('KeyW'))-Number(keys.has('KeyS')),r=Number(keys.has('KeyD'))-Number(keys.has('KeyA'))
  const dist=travelState.seated?0:dt*(keys.has('ShiftLeft')||keys.has('ShiftRight')?4.5:1.4)/Math.max(1,Math.hypot(f,r))
  if(f||r){rail.delivery.follow=false;rail.delivery.lineView=''}
  const forward=f*Math.cos(cameraState.yaw)-r*Math.sin(cameraState.yaw),lateral=f*Math.sin(cameraState.yaw)+r*Math.cos(cameraState.yaw)
  let dx=dist*forward,dz=dist*lateral
  if(f||r||travelState.circuit||mission.paused()||travelState.seated||boat.pilot()||controls.drag){
   guide.stop();travelState.arrivalLook=null
  }
  const steer=guide.drive(dt)
  if(steer){
   const delta=Math.atan2(Math.sin(steer.angle-cameraState.yaw),Math.cos(steer.angle-cameraState.yaw))
   if(Math.abs(delta)<1.03){dx=steer.dx;dz=steer.dz}
   cameraState.yaw+=clamp(delta,-dt*4,dt*4)
   cameraState.pitch+=clamp(-cameraState.pitch,-dt,dt)
  }
  if(travelState.arrivalLook&&!steer){
   const [a,b]=travelState.arrivalLook,delta=Math.atan2(Math.sin(a-cameraState.yaw),Math.cos(a-cameraState.yaw))
   cameraState.yaw+=clamp(delta,-dt*3.8,dt*3.8)
   cameraState.pitch+=clamp(b-cameraState.pitch,-dt*1.6,dt*1.6)
   if(Math.abs(delta)<.01&&Math.abs(b-cameraState.pitch)<.01)travelState.arrivalLook=null
  }
  if(travelState.circuit&&(f||r||!onDeck()))travelState.circuit=null
  if(travelState.circuit){
   const c=travelState.circuit
   const target=c.phase==='finish'?-Math.PI/2:0
   cameraState.yaw+=clamp(Math.atan2(Math.sin(target-cameraState.yaw),Math.cos(target-cameraState.yaw)),-dt*2.6,dt*2.6)
   cameraState.pitch+=clamp(-cameraState.pitch,-dt,dt)
   if(c.phase==='center'){
    dx=clamp(-localX(),-dt*1.5,dt*1.5)
    dz=clamp(100-person.z,-dt*1.5,dt*1.5)
    if(Math.abs(localX())<.001&&Math.abs(person.z-100)<.001&&Math.cos(cameraState.yaw)>.999)c.phase='tour'
   }else if(c.phase==='tour'){
    const remaining=circumference-c.distance
    c.velocity=Math.min(12,c.velocity+dt*4,Math.sqrt(8*remaining))
    dx=Math.min(remaining,c.velocity*dt);c.distance+=dx
    if(remaining<=dx)c.phase='finish'
   }else if(Math.sin(cameraState.yaw)<-.999){cameraState.yaw=-Math.PI/2;travelState.circuit=null}
  }
  if(!flag.riding())flag.request(position(),dx,dz)
  cores.request(position(),dz)
  if(pressure.s.id)({dx,dz}=clipMotion(pressure,position(),dx,dz))
  if(pressure.bypass&&(pressure.bypass.on()||person.z< -16&&person.x>389))({dx,dz}=pressure.bypass.clip(position(),dx,dz))
  if(pressure.lift06?.s.site){
   const p=position()
   if(!pressure.lift06.authorized(p,{...p,x:p.x+dx,z:p.z+dz}))dx=dz=0
  }
  if(escape.traffic.s.active)({dx,dz}=escape.traffic.clip(position(),dx,dz))
  if(flag.riding()){dx=dz=0}
  else if(lock.outside()||air.auto){
   const guiding=air.auto,focus=air.tour?Math.min(680,sites[air.site][1]):PORT
   lock.fly(dt,[forward,controls.vertical+Number(keys.has('Space'))-Number(keys.has('KeyQ')),lateral],keys.has('ShiftLeft')||keys.has('ShiftRight'))
   if(guiding){
    const bearing=Math.atan2(-person.z,focus-person.x)
    const gap=bearing-cameraState.yaw
    cameraState.yaw+=Math.atan2(Math.sin(gap),Math.cos(gap))*Math.min(1,dt*4)
    cameraState.pitch+=(-Math.atan2(air.height,Math.hypot(focus-person.x,person.z))-cameraState.pitch)*Math.min(1,dt*4)
   }
  }else if(escape.handles())way.move(person,dx,dz)
  else if(xport.here())xport.step(dx,dz)
  else if(lock.near())lock.walk(dx,dz)
  else if(portOps.inside()||portOps.near()&&dz<0)portOps.walk(dx,dz)
  else if(atO1()&&(above(person)||person.z>1.2||skyLift.moving||dz>0))lookout.step(person,0,dx,dz)
  else if(aboardWay()||!person.y&&Math.abs(person.x-nearest(person.x))<2&&person.z<=0&&dz<0)way.move(person,dx,dz)
  else if(dockNear()||climb.handles(dz)){
   if(climb.handles(dz))climb.step(dx,dz,monitor.inFlight())
   else boat.walk(dx,boat.inWing()?pace09(person,dz,dt):dz,monitor.inFlight())
  }
  else if(atRing())tram.step(0,dx,dz,true,ringAngle())
  else if(eng.near(person)>=0)eng.step(person,dx,dz,hot(),pressure.service12)
  else if(backup.handles(dz))backup.step(dx,dz)
  else lift.step(0,dx,dz)
  return {cam,dx,dz}
 }

 return {advance}
}
