import {carrier,rideTime} from './rotation.js'
// One car. The avatar keeps its own reference plane on the ring or hub
// while the clinical convoy has custody. Return the empty car to that
// landing before handing motion and the two leaves back to transfer().
export function frontCarrier({rail,phase,grid,position,crew}){
 const s={busy:false,offset:0,leaf:0,returning:false,angle:0,empty:null}
 const dock=()=>rail?.hub===201?rail.offset:0
 const ok=()=>grid.powered('pump')&&!rail?.fault04&&(!phase||Number.isFinite(phase()))
 function free(){
  const h=position?.()
  if(h?.plane==='axis'&&Math.abs(h.x-201)<2.65&&h.z>1.15)return false
  if(h?.plane==='R01'&&Math.abs(h.x-201)<2.65&&h.z<96.7)return false
  return !rail?.moving&&![...(crew.cars?.values()||[])].some(a=>a.leg?.kind==='ring')
 }
 function release(){
  s.busy=false;s.returning=false;s.empty=null
  if(rail){rail.car04=null;rail.medical04=false;if(rail.hub===201)rail.open=0}
 }
 function closeTo(goal,dt){
  if(s.leaf){s.leaf=Math.max(0,s.leaf-1.6*dt);return false}
  if(goal===s.offset&&!s.empty)return true
  const a=s.empty??={spoke:null,elapsed:0,returning:goal===0}
  a.elapsed=Math.min(rideTime,a.elapsed+dt)
  s.offset=90*carrier(a,phase?.()??0);s.angle=a.angle
  if(a.elapsed===rideTime){s.offset=goal;s.empty=null}
  return false
 }
 function tick(dt,run,power){
  const e=run?.step(),want=!!(e?.junction||e?.index===3||e?.front&&(e.a.id==='R01-car'||e.b.id==='R01-car'))
  if(!want&&!s.busy||!power||!ok())return
  if(!s.busy){
   if(!free())return
   s.offset=dock();s.leaf=rail?.hub===201?rail.open:0
   s.busy=true
   if(rail){rail.medical04=true;rail.car04=s}
  }
  s.returning=!want
  if(!want){
   if(closeTo(dock(),dt))release()
   return
  }
  if(run.s.stopped)return
  const goal=e.junction?0:e.index===3?null:90
  if(goal!=null){
   if(!s.empty&&s.offset===goal)s.leaf=Math.min(1,s.leaf+dt*1.6)
   else closeTo(goal,dt)
  }else if(e.kind==='exit')s.leaf=Math.min(1,s.leaf+dt*1.6)
  else s.leaf=Math.max(0,s.leaf-dt*1.6)
 }
 function can(e){
  if(!ok()||!s.busy||s.empty)return false
  if(e.junction)return s.offset===0&&s.leaf===1
  if(e.index===3)return e.kind!=='ride'||s.leaf===0
  return s.offset===90&&s.leaf===1
 }
 function sync(run){
  if(!s.busy||s.returning||s.empty)return
  const e=run?.step()
  if(e?.kind==='ride'&&e.index===3){
   const q=run.pose()
   s.offset=q.z-4.5;s.angle=q.phase
  }else if(e?.index===3&&e.kind==='exit')s.offset=e.a.z-4.5
 }
 return {s,ok,can,tick,sync}
}
