import {ease,shaftBends} from './harbour.js'

// One level cabin per drive. Ramp the speed to zero at each change of
// guide. Measure distance on the same track used by the itinerary.
const shutter=.68,panic=4
const limit=(x,l,h)=>Math.min(h,Math.max(l,x))
function legs(path){
 const total=path.getLength(),cuts=[0]
 if(path.curves?.length>1){
  const ends=path.getCurveLengths(),changes=shaftBends()
  path.curves.forEach((c,i)=>{
   if(changes.some(([x,y,z])=>c.v2.x===x&&c.v2.y===y&&c.v2.z===z))cuts.push(ends[i])
  })
 }
 return [...cuts,total]
}
function schedule(t,from,to){
 const rev=to<from,route=[],pts=t.limits.filter(v=>v>Math.min(from,to)&&v<Math.max(from,to))
 if(rev)pts.reverse()
 let at=from,clock=0
 for(const end of [...pts,to]){
  const l=Math.abs(end-at)
  if(!l)continue
  // The 19 m boarding stroke is capped at 3 m/s. The rescue stroke
  // starts from rest at the actual brake point and runs at most 2 m/s.
  const duration=t.retreat?Math.max(l*.75,Math.sqrt(3*l),.5):
   t.ship!=null?9.5:t.limits.length>2?l>10?4:l>5?2.4:1.8:
   Math.max(2.4,Math.sqrt(1.8*l),l/4.5)
  route.push({at,end,duration,time:clock});clock+=duration;at=end
 }
 t.segments=route;t.duration=clock+2*shutter;t.elapsed=0
}
export function shuttle10(start,end,car,path,at,p,goal){
 const offset=[p.x-at[0],p.z-at[2]]
 const receiver=[start,end].find(k=>k.startsWith('ship'))
 const ship=receiver==null?null:Number(receiver.at(-1))
 const leaving=start.startsWith('ship')
 const aim=leaving?null:ship??goal
 const t={start,end,car,path,at,ship,aim,claim:aim,leaving,open:1,offset,door:start,distance:0,
  align:0,grip:Math.hypot(...offset)/.86,limits:legs(path),speed:0,brake:null,alarm:'',retreat:false,done:false}
 t.length=t.limits.at(-1)
 schedule(t,0,t.length)
 return t
}
export function brake10(t,why){
 if(t.alarm)return false
 t.alarm=why
 // A mechanical brake never travels beyond the next indexed handover,
 // even if the safety circuit has already lost voltage.
 if(t.speed){
  const sign=Math.sign(t.speed),v=Math.abs(t.speed)
  const stop=sign>0?t.limits.find(a=>a>t.distance):t.limits.findLast(a=>a<t.distance)
  const a=Math.max(panic,v*v/(2*Math.abs(stop-t.distance)))
  if(Number.isFinite(a))t.brake={v,a,sign,at:t.distance,time:0,stop}
  else t.speed=0
 }
 return true
}
export const still10=t=>!t.brake&&(!t.open||!t.distance&&t.door===t.start)
export function return10(t){
 if(!t.alarm||!still10(t))return false
 // A passenger leaving a receiver never re-enters the affected vessel.
 // If already home retain the same open jamb, including a partial entry.
 t.retreat=true;t.alarm='';t.aim=null
 t.home=t.leaving||t.end==='axis'||t.end==='hall'&&t.start!=='axis'&&t.start!=='service'?t.end:t.start
 const elapsed=t.elapsed
 schedule(t,t.distance,t.home===t.end?t.length:0)
 if(!t.distance&&t.open&&t.home===t.start){
  t.elapsed=t.duration-t.open*shutter
  t.sameDoor=true;t.reopen=t.open;t.reopenTime=t.elapsed
 }else if(!t.distance&&t.open){
  t.elapsed=elapsed
 }else{
  t.align=t.grip
  t.elapsed=shutter
 }
 return true
}
function stop(t,dt){
 const b=t.brake
 if(b){
  b.time=Math.min(b.time+dt,b.v/b.a)
  const dx=Math.min(Math.abs(b.at-b.stop),b.time*(b.v-.5*b.a*b.time))
  t.distance=b.at+b.sign*dx
  t.speed=b.sign*(b.v-b.time*b.a)
  if(b.time>=b.v/b.a){t.speed=0;t.brake=null}
 }
 if(t.distance&&t.open)t.open=Math.max(0,t.open-dt/shutter)
}
function run(t,dt){
 if(!t.sameDoor&&t.align<t.grip){
  const step=Math.min(dt,t.grip-t.align)
  t.align+=step;dt-=step
  if(dt<=0)return
 }
 t.elapsed=Math.min(t.duration,t.elapsed+dt)
 const u=t.elapsed-shutter,last=t.duration-2*shutter
 if(t.sameDoor)t.open=t.reopen+(1-t.reopen)*ease((t.elapsed-t.reopenTime)/(t.duration-t.reopenTime))
 else if(u<0)t.open=1-ease(t.elapsed/shutter)
 else if(u<last&&t.segments.length){
  const r=t.segments.find(l=>u<l.time+l.duration)||t.segments.at(-1)
  const k=limit((u-r.time)/r.duration,0,1)
  t.open=0;t.distance=r.at+(r.end-r.at)*ease(k)
  t.speed=6*k*(1-k)*(r.end-r.at)/r.duration
 }else{
  t.speed=0;t.door=t.home||t.end
  t.distance=t.door===t.start?0:t.length
  t.open=ease((u-last)/shutter)
 }
 if(t.elapsed>=t.duration){t.done=true;t.open=1}
}
export function advance10(t,p,dt){
 if(t.alarm)stop(t,dt)
 else run(t,dt)
 const u=limit(t.distance/t.length,0,1)
 t.at=(t.path.isCurvePath||t.path.curves?t.path.getPoint(u):t.path.getPointAt(u)).toArray()
 const grip=t.grip?1-ease(t.align/t.grip):0
 p.x=t.at[0]+t.offset[0]*grip;p.y=p.target=t.at[1];p.z=t.at[2]+t.offset[1]*grip
}
