import * as T from 'three'
import {link} from './airframe.js'
import {ease} from './terrain.js'
const V=(...a)=>new T.Vector3(...a)
const orange=0xff8022,steel=0x35495a,chrome=0xe2ebee
export function sampler(drone,box,part){
 const chip=new T.Mesh(new T.OctahedronGeometry(.48),new T.MeshStandardMaterial({color:0xa7faff,emissive:0x258db4}))
 drone.add(chip)
 const arms=[-1,1].map(k=>{
  const arm=part('I–01 / 伸缩采冰臂',drone)
  const base=V(k*.92,.44,1.19)
  const upper=link(arm,orange,.136),shaft=link(arm,chrome,.085)
  const lower=link(arm,steel,.117),rod=link(arm,chrome,.075)
  const pins=[0,1,2].map(()=>{
   const pin=part('旋转关节',arm)
   box(pin,steel,0,0,0,.33,.31,.31)
   box(pin,orange,.18*k,0,0,.045,.22,.22)
   return pin
  })
  const claw=part('取样钳',arm)
  box(claw,orange,k*.15,0,0,.34,.16,.15)
  for(const j of [-1,1])box(claw,chrome,0,0,j*.105,.085,.12,.17)
  return (tip,u,open)=>{
   const jaw=tip.clone();jaw.x=k*(.434+open*.23)
   const wrist=jaw.clone();wrist.x+=k*.31
   const elbow=base.clone().lerp(wrist,.46).add(V(k*(.57-.34*u),.39,.04))
   const a=base.clone().lerp(elbow,.67),b=elbow.clone().lerp(wrist,.5)
   upper(base,a);shaft(a,elbow);lower(elbow,b);rod(b,wrist)
   pins.forEach((p,i)=>p.position.copy([base,elbow,wrist][i]))
   claw.position.copy(jaw)
  }
 })
 return t=>{
  const ramp=(a,b)=>ease((t-a)/(b-a))
  const u=ramp(8,9)-ramp(9.46,10.48),grip=ramp(9,9.4)-ramp(10.48,10.85)
  const tip=V(0,.98*(1-u)+.42*Math.sin(Math.PI*u),2.123+(1.662/.36-2.123)*u)
  arms.forEach(run=>run(tip,u,1-grip))
  chip.visible=t>=9.46&&t<11
  chip.position.copy(tip);chip.position.y-=.98*ramp(10.48,11)
  chip.scale.setScalar(1-.26*ramp(10.48,11))
 }
}
export function handoff(bay,box,part){
 const arm=part('S01 / 接货臂',bay)
 const head=part('样品托盘',arm)
 box(head,orange,0,-.025,0,.32,.05,.32)
 const links=[-1,1].map(k=>{
  const first=link(arm,steel,.036),second=link(arm,orange,.03)
  const joint=part('肘轴',arm)
  box(joint,chrome,0,0,0,.08,.08,.12)
  return h=>{
   const elbow=V(k*.105,h/2,k*Math.sqrt(Math.max(0,.31**2-(h/2)**2)))
   joint.position.copy(elbow)
   first(V(k*.105,0,0),elbow);second(elbow,V(k*.105,h,0))
  }
 })
 const ram=link(arm,chrome,.062),barrel=link(arm,steel,.084)
 return (t,b,pos)=>{
  arm.position.copy(pos);arm.position.y=-3.96
  const h=.55*(ease((t-18.55)/.45)-b.drop)
  links.forEach(run=>run(h))
  const y=.071+h+1.02*(b.raise-ease((t-22.65)/.35))
  head.position.y=y
  const mid=V(0,y*.51,0)
  barrel(V(0,0,0),mid);ram(mid,V(0,y,0))
 }
}
