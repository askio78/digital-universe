import {reaction} from './reaction.js'
import * as T from 'three'
import {ease} from './terrain.js'

// Wrist-local +Z follows the fingers. The two phalanges of each digit curl
// around Y. Mirrored thumb and paired fingers close on opposite sides.
export function buildArm({carrier,k,group,disc,box,mesh,V,white,orange,metal,dark,black,chrome,ice}){
 const arm=group(carrier,k>0?'右伸缩臂':'左伸缩臂',0,0,0)
 const shoulder=V(k*.17,.318,.004)
 const joint=group(arm,'肘轴',0,0,0)
 const socket=group(arm,'球形肩座',...shoulder.toArray())
 const wrist=group(arm,'腕部快换接口',0,0,0)
 const claw=group(arm,'夹爪',0,0,0)
 const palm=group(wrist,'H01 / 三指手',0,0,0)
 const ball=(g,r,c)=>mesh(g,'servo'+r,()=>new T.SphereGeometry(r,20,14),c,0,0,0)
 ball(socket,.055,dark);ball(joint,.04,metal);ball(wrist,.032,dark)
 for(const [g,r,x] of [[socket,.054,.032],[joint,.037,.023]]){
  for(const [c,d,h] of [[white,1,0],[orange,.8,.011],[dark,.59,.017],[chrome,.31,.02]])
   disc(g,c,k*(x+h),0,0,r*d,h===0?.022:.009).rotation.y=Math.PI/2
 }
 const upper=group(arm,'肩关节',0,0,0)
 const lower=group(arm,'前臂套筒',0,0,0)
 const slide=group(arm,'伸缩芯轴',0,0,0)
 box(upper,metal,0,0,.061,.044,.045,.124)
 box(upper,white,0,0,.062,.072,.071,.078,.013)
 box(upper,orange,0,0,.086,.073,.072,.012)
 box(lower,dark,0,0,.059,.062,.061,.108,.01)
 box(lower,white,0,0,.062,.071,.068,.073,.012)
 box(lower,orange,0,0,.102,.064,.063,.014)
 box(lower,ice,k*.036,0,.062,.003,.009,.036,.001)
 box(slide,metal,0,0,.05,.041,.04,.1)
 for(const s of [-1,1])disc(slide,chrome,s*.022,0,.05,.007,.10)
 for(const [c,z,r,h] of [[metal,.009,.036,.017],[orange,.021,.035,.008],[dark,.027,.031,.006]])
  disc(wrist,c,0,0,z,r,h)
 box(palm,white,0,0,.052,.049,.077,.058,.009)
 box(palm,dark,0,0,.076,.045,.072,.02)
 box(palm,metal,k*.024,0,.053,.005,.05,.03)
 const digits=[-1,1,0].map((s,i)=>{
  const thumb=!s
  const base=group(palm,['食指','中指','拇指'][i],thumb?-k*.022:0,s*.025,thumb ? .045:.081)
  const tip=group(base,'末节',0,0,thumb ? .035:.036)
  for(const [g,l,c] of [[base,.036,orange],[tip,.031,white]]){
   disc(g,dark,0,0,0,.012,thumb ? .018:.024).rotation.x=Math.PI/2
   box(g,c,0,0,l/2,.022,thumb ? .018:.026,l,.005)
   box(g,black,(thumb?k:-k)*.011,0,l*.6,.005,thumb ? .016:.023,l*.66,.002)
  }
  return curl=>{
   base.rotation.y=k*(thumb?-.93+.85*curl:-1.02*curl)
   tip.rotation.y=k*(thumb ? .64+.9*curl:-1.12*curl)
  }
 })
 // H02 contact faces are 45 mm inboard at full closure.
 const plate=group(claw,'H02 / 重载夹具',0,0,0)
 box(plate,metal,0,0,0,.046,.126,.134,.009)
 box(plate,white,k*.023,0,0,.025,.117,.11,.008)
 box(plate,dark,k*.036,0,0,.006,.081,.064,.003)
 box(plate,ice,k*.04,0,0,.004,.013,.04,.001)
 const pads=[-1,1].map(j=>{
  const shoe=group(plate,'浮动压块',0,j*.038,0)
  box(shoe,orange,-k*.022,0,0,.033,.024,.123)
  box(shoe,black,-k*.039,0,0,.012,.029,.055)
  return shoe
 })
 const stages=[.33,.66].map((fraction,i)=>{
  const stage=group(arm,'伸缩护套',0,0,0)
  const r=i ? .031:.035
  disc(stage,metal,0,0,0,r,.092)
  disc(stage,i?chrome:orange,0,0,.04,r+.002,.012)
  return b=>{
   stage.scale.z=Math.min(1,b/.19)
   stage.position.copy(joint.position).lerp(wrist.position,fraction)
   stage.quaternion.copy(lower.quaternion)
  }
 })
 const axis=V(0,0,1)
 function solve(target,load){
  const line=target.clone().sub(shoulder),d=line.length()
  line.normalize()
  const a=.125,b=Math.max(.119,d-.118+.053*load)
  const along=(d*d+a*a-b*b)/(2*d)
  const pole=V(k*.65,-1,-.72).projectOnPlane(line).normalize()
  const elbow=joint.position.copy(shoulder).addScaledVector(line,along)
   .addScaledVector(pole,Math.sqrt(Math.max(0,a*a-along*along)))
  upper.position.copy(shoulder)
  upper.quaternion.setFromUnitVectors(axis,elbow.clone().sub(shoulder).normalize())
  lower.position.copy(elbow)
  lower.quaternion.setFromUnitVectors(axis,target.clone().sub(elbow).normalize())
  slide.position.copy(elbow);slide.quaternion.copy(lower.quaternion)
  slide.scale.z=b/.1
  stages.forEach(set=>set(b))
 }
 return function update(q){
  const {reach=0,lift=0,grip=0,t=0,heavy=false,wave=0,waveTime=0,spread=0,follow=0,scratch=0,rub:stroke=0,extend=0,swing=0,show=0}=q
  palm.visible=!heavy;claw.visible=heavy
  if(heavy){
   const align=ease(reach/.89)
   claw.position.set(k*(.247+.048*reach-.067*grip),.234+.336*reach+.095*lift,.205+.415*reach-q.inset)
   claw.rotation.set(.36*(1-align),k*.13*(1-align),k*.48*(1-align))
   pads.forEach(p=>p.position.x=k*.011*(1-grip))
   wrist.rotation.copy(claw.rotation)
   wrist.position.set(0,0,-.093).applyQuaternion(claw.quaternion).add(claw.position)
  }else{
   const right=k>0,hello=right?0:wave,rub=right?scratch:0
   const sway=Math.sin(t*1.9+k*.45)
   const p=wrist.position.set(k*(.258+.006*sway),.161+.007*sway,.075+.013*sway-.42*swing)
   const rot=new T.Euler(.82+1.8*swing,.05*k,-k*.14,'XYZ')
   const aim=(x,y,z,rx,ry,rz,s)=>{
    p.lerp(V(k*x,y,z),s)
    rot.x+=(rx-rot.x)*s;rot.y+=(ry-rot.y)*s;rot.z+=(rz-rot.z)*s
   }
   if(q.tuck)aim(.234,.31,.131,.14,0,0,q.tuck)
   aim(.242+.053*reach,.27+.3*reach,.212+.408*reach+.0665-.148,0,0,0,extend)
   const open=right ? .72*spread+.28*follow:spread
   aim(.395,.31+.027*k,.11,.27,k*.91,-k*.3,open)
   p.z+=.056*Math.sin(Math.PI*open)
   rot.x+=.32*(open-follow)
   aim(.29,.355,.168,-1.4,0,k*1.57,right?show:0)
   aim(.334+.042*Math.sin(8*waveTime),.433,.103,-1.47,-.44*Math.sin(8*waveTime-.36),-1.57,hello)
   aim(.309,.565+.009*stroke,-.014,-.12+.08*stroke,-1.28,.48,rub)
   // Sweep around the shoulder instead of cutting straight through it.
   const arc=Math.sin(Math.PI*rub)
   p.x+=k*.085*arc;p.z+=.08*arc
   rot.y+=k*.29*arc
   wrist.rotation.copy(rot)
   digits.forEach((set,i)=>{
    const curl=.18+.07*Math.sin(2*t+i*.7)-.12*swing
    set((right?q.fingers?.[i]:null)??(curl*(1-extend)*(1-hello)*(1-follow)*(1-rub)))
   })
  }
  solve(wrist.position,heavy?q.inset/.24:0)
 }
}
export function gesture(t,push){
 return {wave:ease(t/.58)-ease((t-2.54)/.64),...reaction(push)}
}
