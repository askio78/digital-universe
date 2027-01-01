import {pathsTo,itinerary} from './pathfinder.js'
import {apron,floor,lifts} from './hadesSpec.js'
import {deckClear} from './hadesTransit.js'
import {edgeOpen} from './pressureBoundary.js'

export const posts08=['hadShift','had2','hadService','had1']
export const interval08=20
const yOf=p=>p.y??(p.plane==='hades'?apron:0)
export const span08=(p,q)=>Math.hypot(p.x-q.x,p.z-q.z,yOf(p)-yOf(q))
export const at08=n=>({x:n.x,y:n.plane==='hades'?apron:0,z:n.z,id:n.id,plane:n.plane})
export const place08=i=>{
 const [x,z]=floor.refuge
 return {x:x+(i%2?1:-1)*1.36,y:apron,z:z+(i<2?.61:-.61),plane:'hades',id:'shelter',seat:true}
}
export function path08(map,dc,from,to,slot){
 const src=map.nodes.get(from),nav=pathsTo(map,to,dc)
 if(!nav?.costs.has(src))return null
 const nodes=[at08(src),...itinerary(nav,src).map(e=>({...at08(e.to),lift:e.kind==='hades'}))]
 if(from==='shelter'||to==='shelter'){
  const seat=place08(slot),centre={...at08(map.nodes.get('shelter')),z:seat.z}
  if(from==='shelter')nodes.splice(0,1,seat,centre)
  else nodes.splice(-1,1,centre,seat)
 }
 return nodes
}
export function follow08(record,route){
 const a=record.actor
 a.transport='08 · 人员接驳'
 a.route08??={...route[0],moving:false,angle:0,s:0,sit:0}
 record.path=route;record.leg=1;record.wait='';record.riding=false
}
const stairs=(point,i)=>Math.abs(point.x-lifts[i])<1.14&&point.z> -24.21&&point.z< -19.79
// Advance only to the next waypoint. Boarding, the vertical stroke, and
// leaving the landing are separate states of the installed car.
export function step08(r,dt,{dc,xport,obstacle}){
 const a=r.actor,p=a.route08,next=r.path[r.leg],prev=r.path[r.leg-1]
 const stop=t=>{r.wait=t;return false}
 p.moving=false;r.wait=''
 const i=lifts.findIndex(x=>Math.abs(p.x-x)<.02),c=xport.cars[i]
 if(next.lift){
  if(!r.riding){
   if(!xport.request(i,next.y,a.r.id))return stop('等待原井梯')
   r.riding=true
  }
  p.s+=Math.abs(c.y-p.y);p.y=c.y;p.plane=c.trip?'shaft':next.plane
  if(c.trip)return stop(c.trip.manual?'手动盘车':c.trip.held?'井中制动':'乘梯')
  if(c.y!==next.y||c.gate<1)return stop('等待平层')
  a.rides++;r.riding=false
 }else{
  if(!edgeOpen(dc,prev,next))return stop('门禁保护')
  const transfer=prev.seat||next.seat
  const length=span08(p,next),advance=Math.min(length,dt*(transfer?1.36/1.8:1.15))
  const f=length?advance/length:1
  const q={...p,x:p.x+(next.x-p.x)*f,z:p.z+(next.z-p.z)*f}
  const boarding=next.id.endsWith('-top')||next.id.endsWith('-base')
  if(boarding&&i>=0&&Math.abs(q.z+22)<2.44){
   if(!xport.request(i,p.y,a.r.id)||c.trip||c.y!==p.y||c.gate<.999)return stop('等候空厢平层')
  }
  if(c&&stairs(q,i)&&(c.trip||c.owner!==a.r.id||c.y!==p.y||c.gate<.999))return stop('井门保护')
  if(!transfer&&q.plane==='hades'&&!deckClear(q.x,q.z,j=>xport.cars[j].owner===a.r.id&&xport.cars[j].y===apron))return stop('下层净空不足')
  if(obstacle(p,q,a))return stop('单列避让')
  p.angle=transfer?(r.slot%2?-1:1)*Math.PI/2:Math.atan2(next.x-p.x,next.z-p.z)
  p.s+=advance;p.x=q.x;p.z=q.z;p.moving=!transfer
  if(transfer)p.sit=Math.min(1,Math.max(0,(Math.abs(p.x-floor.refuge[0])/1.36-.45)/.55))
  if(c?.owner===a.r.id&&!boarding&&!stairs(p,i))c.owner=''
  if(f<1)return false
 }
 p.id=next.id;a.id=p.id;r.leg++
 if(r.leg<r.path.length)return false
 p.moving=false
 return true
}
