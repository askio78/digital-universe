import {sweeps,gap} from './hades.js'
import {clearance} from './fleet.js'
import {neck} from './harbour.js'
import {hullSize} from './hangars.js'
import {points,slot,limit} from './crossLine.js'
import {testLimits as L,travel01,jetOffset,outlet,seatOffset} from './berthSpec.js'

// Two successive simply supported spans, a quasi-static proof load normal
// to the receiving deck. No assumption about gravity or the mass of 01.
export function reactions(f,force=L.trial,trim=L.trim){
 if(!Number.isFinite(force)||force<=0||!Number.isFinite(trim))throw RangeError('试载参数无效')
 const x=f.at[0],d=seatOffset(f.length),at=x+trim
 const split=([a,b],rating)=>{
  const aft=force*(at-a)/(b-a),fore=force-aft
  const usable=Math.min(fore,aft)>=0
  return {fore,aft,span:b-a,rating,usable,ratio:Math.max(fore,aft)/rating}
 }
 const lock=split([x-d,x+d],L.seat),frame=split(neck.legs,L.frame)
 const peak=Math.max(lock.ratio,frame.ratio)
 const issue=!lock.usable||!frame.usable?'合力超出支承范围':lock.ratio>1?'锁座超载':frame.ratio>1?'短颈承力架超载':''
 return {force,trim,lock,frame,peak,issue}
}
const nozzleRadius=L.plumeLength*Math.tan(L.halfAngle*Math.PI/180)+outlet
export function exhaust(f,drop){
 return [-1,1].map(s=>({
  x:f.at[0]+f.length/2,y:f.at[1]-drop,z:f.at[2]+s*jetOffset(f.box[5]),
  length:L.plumeLength,r0:outlet,r1:nozzleRadius
 }))
}
// Distance to a finite, filled, truncated cone. Project the box into
// (axial x, distance to the jet axis), then minimise over the sloping edge
// and the two end faces. A ring uses its complete rotation envelope.
export function plumeGap(jet,box){
 const [x,y,z,l,h,w]=box,{length,r0,r1}=jet
 const r=Math.hypot(Math.max(0,Math.abs(jet.y-y)-h/2),Math.max(0,Math.abs(jet.z-z)-w/2))
 const a=x-l/2-jet.x,b=x+l/2-jet.x,slope=(r1-r0)/length
 const clamp=t=>Math.min(length,Math.max(0,t))
 const distance=t=>Math.hypot(Math.max(a-t,t-b,0),Math.max(0,r-r0-t*slope))
 if(b<=0)return distance(0)
 if(a>=length&&r<=r1)return distance(length)
 const proj=(b+slope*(r-r0))/(1+slope*slope)
 return Math.min(...[0,length,clamp(a),clamp(b),clamp(proj)].map(distance))
}
const volume=(pts,pad)=>{
 const a=[0,1,2].map(i=>Math.min(...pts.map(p=>p[i]))-pad)
 const b=a.map((_,i)=>Math.max(...pts.map(p=>p[i]))+pad)
 return [...a.map((x,i)=>(b[i]+x)/2),...a.map((x,i)=>b[i]-x)]
}
// Keep the whole return route reserved, including the empty car and all
// four hooks/boxes. Never poll its cargo as a condition for normal operation.
const b1=volume([...points,...Array.from({length:limit},(_,i)=>slot(i))],3)
export function barriers(fit,modules=[]){
 const [central,...other]=fit.fleet
 const [x,y,z]=central.at
 return [
  ...sweeps.map((box,i)=>({name:i?'R02 旋转区':'R01 旋转区',box})),
  ...other.map(f=>({name:'0'+(f.i+1)+' 全行程',box:f.lane})),
  ...[1,-1].map(s=>({name:s>0?'左舷机库':'右舷机库',box:[316,35,58*s,...hullSize]})),
  {name:'B1 货道',box:b1},
  // The lower rail and retracted collars fit inside this keep-out box.
  {name:'弧底导轨',box:[x,y+19,z,62,8,32]},
  ...modules
 ]
}
const nearest=(list,measure)=>list.reduce((best,b)=>{
 const distance=measure(b.box)
 if(!Number.isFinite(distance))throw RangeError('净空参数无效')
 return !best||distance<best.distance?{name:b.name,distance}:best
},null)
export function jetSurvey(fit,list,drop){
 const jets=exhaust(fit.fleet[0],drop)
 const hits=jets.map(j=>nearest(list,b=>plumeGap(j,b)))
 const closest=hits[0].distance<hits[1].distance?hits[0]:hits[1]
 return {...closest,jets,hits,clear:closest.distance>=clearance}
}
export function survey(fit,modules=[]){
 const objects=barriers(fit,modules)
 for(const o of objects){
  if(o.box.length!==6||!o.box.every(Number.isFinite)||o.box.slice(3).some(x=>x<=0))throw RangeError('障碍物包围盒无效')
 }
 const lane=fit.fleet[0].lane
 const travel=nearest(objects,b=>gap(b,lane))
 const parked=jetSurvey(fit,objects,0),final=jetSurvey(fit,objects,travel01)
 const issue=travel.distance<clearance?travel.name+' 侵入脱离通道':
  !final.clear?final.name+' 侵入终点喷流区':''
 return {objects,travel,parked,final,issue,minimum:clearance,b1:gap(b1,lane)}
}
