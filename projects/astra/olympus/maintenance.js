import * as AP from './armourPlates.js'
import {cell,frame,sideTool,wall} from './forgeSpec.js'
import * as T from 'three'

export const hatches=[[339.5,-20.5],[347,-27.5],[285,-20.5]]
export const inShop=p=>p.z< -20.5&&p.x>=337&&p.x<=357
export function clearShop(x,z,doors){
 for(const [i,[cx,cz]] of hatches.entries()){
  if(Math.abs(z-cz)<=.54)return Math.abs(x-cx)+.32<=doors[i]*1.38
 }
 if(z< -27.5)return x>=341.65&&x<=352.35&&z>=-32.74
 if(x<337.55||x>356.45)return false
 if(z> -22.48&&x>341.36&&x<353.62)return false
 if(x>340.4&&x<344.94&&z< -24.54)return false
 if(z< -25.62&&(x<345.46||x>348.54))return false
 return x<355.58||z> -22.4
}
const clamp=t=>Math.min(1,Math.max(0,t))
function ease(t){t=clamp(t);return t*t*(3-2*t)}
export const duration=31
export function surveyPose(t){
 const i=Math.min(2,Math.floor(t/8)),u=t-8*i
 const extend=ease((u-3)/1.35)-ease((u-6.25)/1.35)
 const scanning=u>=4.35&&u<6.25
 const x=t<24?342.2+i*3.2+3.2*ease(u/3):351.8-9.6*ease((t-24)/7)
 const count=[6.25,14.25,22.25].filter(a=>t>=a).length
 const phase=t===0?'待命':t>=duration?'巡检完成':t>=24?'返回停靠座':u<3?'沿轨定位':scanning?'扫描面板':u<4.35?'展开探头':'收回探头'
 return {x,extend,scanning,count,phase,progress:clamp(t/duration)}
}
export function inspectionRun(){
 let t=0,claimed=false,moving=false
 return {
  claim(time,on){claimed=true;t=time;moving=on},
  free(done){claimed=moving=false;t=done?duration:0},
  get claimed(){return claimed},
  start(){if(claimed||t>0&&t<duration)return false;t=.001;return true},
  get active(){return claimed?moving:t>0&&t<duration},
  get pose(){return surveyPose(t)},
  tick(dt){if(!claimed&&this.active)t=Math.min(duration,t+dt)}
 }
}

export function maintenance(root,b,sign,glass,forge=false){
 const ink=0x122233,slate=0x304356,steel=0x526a7e,pearl=0xc8d2d1,amber=0xfb833a,ice=0x78edff
 const blocks=new T.BoxGeometry(),round=new T.CylinderGeometry(1,1,1,24)
 const mats=new Map()
 function part(g,c,x,y,z,w,h,d,geo=blocks){
  if(!mats.has(c))mats.set(c,c===ice?new T.MeshBasicMaterial({color:c}):new T.MeshStandardMaterial({color:c,roughness:.48,metalness:.28}))
  const m=new T.Mesh(geo,mats.get(c));m.scale.set(w,h,d);m.position.set(x,y,z);g.add(m);return m
 }
 // Keep the central aisle clear between the two landing thresholds.
 for(const k of [-1,1]){
  b(slate,347,k*1.8,-24,20,.2,7)
  if(forge&&k<0)for(const [a,r] of [[-27.5,-25.1],[-22.80,-20.5]])b(steel,337.1,0,(a+r)/2,.2,3.6,r-a)
  else b(steel,347+k*9.9,0,-24,.2,3.6,7)
  b(ink,347,k*1.8,-30.5,12,.2,6)
  b(ink,347,k*1.42,-33.37,12,.56,.26)
  b(ice,347,k*1.16,-33.18,11.9,.04,.07)
  if(forge&&k<0){
   for(const d of [-1,1])b(steel,341.11,0,-30.5+d*2.075,.22,3.55,1.85)
  }else{
  b(steel,347+k*5.89,k*1.42,-30.5,.22,.56,6)
  b(glass,347+k*5.89,0,-30.5,.065,2.3,5.8)
  }
  b(steel,347+k*5.89,0,-33.32,.26,3.55,.32)
  b(steel,347+k*5.89,0,-27.84,.26,3.55,.32)
  b(amber,347+k*5.89,.68,-33.12,.27,.39,.075)
  if(!forge||k>0)b(ice,347+k*5.75,-1.15,-30.5,.05,.04,5.78)
  if(!forge||k>0)b(steel,347+k*5.65,-.87,-30.5,.08,.09,5.64)
  if(forge&&k===1)wall(b,slate,352.72,0,-27.5,8.56,3.6,.2)
  else b(slate,347+k*5.72,0,-27.5,8.56,3.6,.2)
  b(amber,347+k*.97,-1.668,-28.2,.053,.018,7.9)
  b(amber,347+k*.97,-1.663,-22.14,.053,.018,.43)
  for(let j=0;j<10;j++){
   const x=338+2*j
   b(steel,x,-1.696,-24+1.72*k,1.964,.04,3.41)
   b(ink,x,1.61,-24+1.59*k,1.96,.19,.55)
   b(ice,x,1.5,-24+1.59*k,1.64,.055,.18)
  }
  if(k>0)for(let j=0;j<6;j++){
   const x=342+2*j
   b(slate,x,-1.695,-30.5,1.97,.038,5.94)
   for(const edge of [-1,1])b(ice,x,1.65,-30.5+1.78*edge,1.73,.068,.105)
  }
 }
 b(steel,337.53,0,-20.5,1.06,3.6,.19)
 b(steel,348.47,0,-20.5,15.06,3.6,.19)
 b(glass,347,0,-33.4,11.65,2.34,.064)
 b(steel,347,-.87,-33.09,11.55,.08,.09)
 for(const x of [343.4,350.6]){
  b(steel,x,0,-33.35,.115,2.41,.2)
  b(amber,x,.87,-33.22,.125,.28,.06)
 }
 b(amber,343.25,-1.661,-24,7.57,.018,.064)
 b(amber,339.5,-1.661,-22.26,.064,.018,3.5)
 b(amber,347,-1.661,-25.75,.064,.018,3.5)
 b(ink,347,-1.65,-32.38,10.6,.04,.46)
 for(let i=-15;i<=15;i++)b(i%5?steel:ice,347+i*.33,-1.62,-32.39,.035,.02,i%5?.11:.32)
 sign('O2   /   装甲巡检',347,1.41,-33.19,3.09)
 sign(forge?'C1  /  紧急撤离':'M02    /    工程维修',337.24,forge?1.29:.14,-24,forge?1.8:3.7,Math.PI/2)
 if(forge)sign('C2   /   紧急撤离',341.27,1.29,-30.5,1.8,Math.PI/2)
 sign(forge?'应急预留    /    非出口':'G01    /    后段 387 m',355.3,.17,-20.68,2.59,Math.PI)
 b(ink,355.3,-.28,-20.6,2.83,2.81,.12)
 // Test bay at the aft end, clear of the circulation lane.
 b(ink,356.8,-.08,-24,.21,3.2,3.02)
 b(slate,356.59,-1.12,-24,.54,1.13,2.83)
 b(pearl,356.49,-.54,-24,.79,.095,2.85)
 sign('M02   /   校准台',356.65,.98,-24,2.27,-Math.PI/2)
 for(const k of [-1,1]){
  b(ice,356.64,.036,-24+k*1.36,.08,2.72,.054)
  b(amber,356.24,-1.03,-24+k*1.08,.08,.64,.11)
 }
 for(let i=-2;i<=2;i++){
  const z=-24+i*.47
  for(const [c,y,r,h] of [[ink,-.44,.19,.09],[steel,-.18,.14,.46],[i===0?ice:amber,.07,.145,.056],[ink,.16,.111,.141]])
   part(root,c,356.42,y,z,r,h,r,round)
 }
 for(const x of [338,340,342,344,346,348,350,352,354,356]){
  b(slate,x,1.68,-24,1.975,.05,1.46)
  b(steel,x,1.64,-24,.046,.065,5.84)
 }
 // Sensor-operated doors slide into the surrounding bulkheads.
 const leaves=hatches.map(([x,z],i)=>{
  b(ink,x,1.3,z,3.36,.86,.34)
  sign(i===2?'M01    /    分析室':i?'O2    /    观景平台':'M02    /    维修间',x,1.29,z+.19,2.86)
  sign(i===1?'M02    /    维修间':'G01    /    外廊',x,1.29,z-.19,2.78,Math.PI)
  return [-1,1].map(k=>{
   b(steel,x+1.5*k,-.42,z,.25,2.58,.35)
   b(ice,x+1.41*k,-.35,z+.19,.048,2.26,.043)
   const g=new T.Group();root.add(g);g.position.set(x+k*.69,-.41,z)
   part(g,slate,0,0,0,1.38,2.58,.11)
   part(g,pearl,0,.14,0,1.18,1.98,.13)
   part(g,ink,0,.51,0,1.2,.34,.155)
   part(g,amber,-k*.62,0,0,.07,2.46,.18)
   return g
  })
 })
 // Recessed bench with bins, sockets, tools and one disassembled drive.
 for(const x of [341.8,352.4]){
  b(slate,x,-1.22,-26.83,6.53,.95,1.08)
  b(pearl,x,-.7,-26.79,6.68,.11,1.2)
  if(forge&&x>350){
   // Remove the final tool bay. Relocate its sockets to the sidewall.
   b(ink,351.84,.06,-27.31,5.44,1.4,.14)
   b(amber,...sideTool);b(ink,356.69,.22,-26.67,.08,.052,.44);b(pearl,356.69,-.12,-26.67,.08,.07,.48)
   for(const f of frame)b(steel,...f)
   for(const k of [-1,1])for(const y of [-.545,-.339,.406,.62])b(amber,cell[0]+k*.455,y,-27.5,.058,.058,.292)
   sign('HF   /   02    制件与回收',355.05,.83,-26.54,1.29)
   sign('←   G01    原门 339.5 m',351.4,1.29,-20.72,3.13,Math.PI)
   b(ice,351,-1.66,-23.95,7.95,.012,.044)
   b(amber,354.98,-1.66,-24.64,.05,.012,1.38)
  }else b(ink,x,.06,-27.31,6.56,1.4,.14)
  b(steel,x,.83,-27,6.68,.17,.85)
  b(ice,x,.716,-26.75,6.32,.045,.095)
  for(let j=-3;j<=3;j++){
   const a=x+j*.91
   b(j%2?steel:slate,a,-1.18,-26.27,.83,.76,.06)
   b(amber,a,-.95,-26.225,.46,.05,.04)
   if(forge&&x>350&&j===3)continue
   b(j%3?steel:amber,a,.04,-27.16,.71,.72,.14)
   b(ink,a,.22,-27.06,.44,.052,.08)
   b(pearl,a,-.12,-27.05,.48,.07,.08)
  }
  for(let j=0;j<3;j++)b(j===1?amber:steel,x-2+j*.56,-.51,-26.7,.49,.28,.56)
  for(const [r,h,c] of [[.51,-.57,ink],[.46,-.46,steel],[.37,-.34,amber],[.27,-.22,ink],[.17,-.14,ice]])
   part(root,c,x+1.52,h,-26.7,r,.12,r,round)
 }
 for(let i=0;i<3;i++){
  const x=342.9+3.5*i
  b(ink,x,-1.23,-21.16,3.34,.95,1.21)
  b(steel,x,-.74,-21.16,3.44,.13,1.32)
  b(ice,x,-.87,-21.8,2.99,.035,.036)
  b(ink,x,.085,-20.78,3.3,1.44,.33)
  b(slate,x,-.64,-21.49,1.44,.09,.46)
  for(let j=0;j<4;j++)b(j===0?amber:pearl,x-.46+.31*j,-.577,-21.55,.235,.025,.085)
 }
 // Common telemetry for both the operator display and the inspection head.
 const cv=document.createElement('canvas');cv.width=1024;cv.height=400
 const tex=new T.CanvasTexture(cv);tex.colorSpace=T.SRGBColorSpace
 const screen=new T.Mesh(new T.PlaneGeometry(3.13,1.25),new T.MeshBasicMaterial({map:tex}))
 screen.position.set(346.4,.08,-20.96);screen.rotation.y=Math.PI;root.add(screen)
 sign('03    /    工具管理',342.9,.34,-20.96,2.64,Math.PI)
 sign('01    /    工程值班',349.9,.34,-20.96,2.64,Math.PI)
 for(const x of [342.9,349.9])for(let i=0;i<10;i++)
  b(i===7?amber:ice,x-1.13+i*.25,-.39+.013*i,-20.965,.16,.18+.026*i,.028)
 // External inspection deck and an articulated probe on a captive rail.
 b(slate,347,-2.17,-36.55,12.2,.44,6.5)
 b(steel,347,-1.97,-39.68,12,.35,.22)
 for(const x of [342,352])b(amber,x,-1.76,-39.68,1.4,.08,.25)
 for(const z of [-35.1,-35.72]){
  b(ink,347,-1.77,z,11.76,.34,.32)
  b(steel,347,-1.56,z,11.56,.11,.18)
 }
 const lamps=[]
 for(const x of [345.4,348.6,351.8]){
  b(ink,x,-1.91,-37.78,2.94,.16,2.85)
  AP.rect(root,"O2","O2-0"+([345.4,348.6,351.8].indexOf(x)+1),"巡检甲板","O2",1,1,x,-1.77,-37.78,2.76,.16,2.64)
  b(steel,x,-1.77,-37.78,2.76,.16,2.64)
  for(const k of [-1,1]){
   b(amber,x+k*1.21,-1.67,-37.8,.07,.05,2.25)
   b(slate,x,-1.67,-37.78+k*.88,1.9,.06,.19)
  }
  const light=part(root,ice,x,-1.66,-38.99,1.29,.06,.1)
  light.material=light.material.clone();lamps.push(light)
 }
 const sled=new T.Group();root.add(sled)
 sled.position.set(342.2,-1.45,-35.42)
 const m=(...args)=>part(sled,...args)
 m(ink,0,.04,0,1.23,.22,1.03)
 m(amber,0,.23,0,1.04,.19,.83)
 m(steel,0,.43,0,.39,.3,.39,round)
 m(ink,0,.62,0,.26,.2,.26,round)
 const joint=()=>m(pearl,0,0,0,.21,.5,.21,round)
 const pivot=joint(),elbow=joint(),tip=joint()
 for(const p of [pivot,elbow,tip])p.rotation.z=Math.PI/2
 const a=m(amber,0,0,0,.28,1,.32),b2=m(steel,0,0,0,.23,1,.25)
 const head=m(ink,0,0,0,.23,.28,.23,round),lens=m(ice,0,0,0,.19,.06,.19,round)
 const spot=m(ice,0,0,0,1.9,.017,.04)
 const lamp=new T.PointLight(0x65ecff,0,2)
 sled.add(lamp)
 function bar(mesh,u,v){
  mesh.position.lerpVectors(u,v,.5)
  mesh.scale.y=u.distanceTo(v)
  mesh.rotation.x=Math.atan2(v.z-u.z,v.y-u.y)
 }
 let last=''
 return function sync(doors,q){
  leaves.forEach((pair,i)=>pair.forEach((g,j)=>g.position.x=hatches[i][0]+(2*j-1)*(.69+1.39*doors[i])))
  sled.position.x=q.x
  pivot.position.set(0,.72,0)
  tip.position.set(0,1.01-.56*q.extend,-.69-1.67*q.extend)
  // Inverse kinematics in the YZ plane. Each rigid link is 1.32 m.
  const d=tip.position.clone().sub(pivot.position),r=Math.sqrt(1.32**2-d.lengthSq()/4)/d.length()
  elbow.position.lerpVectors(pivot.position,tip.position,.5).addScaledVector(new T.Vector3(0,-d.z,d.y),r)
  bar(a,pivot.position,elbow.position);bar(b2,elbow.position,tip.position)
  head.position.copy(tip.position);head.position.y-=.21
  lens.position.copy(head.position);lens.position.y-=.16
  lamp.position.copy(lens.position);lamp.intensity=q.scanning?.82:0
  spot.visible=q.scanning;spot.position.set(0,-.223,-2.36+.67*Math.sin(q.progress*66))
  lamps.forEach((m,i)=>m.material.color.setHex(i<q.count?0x65ffa8:0xff9435))
  const key=q.phase+Math.floor(q.progress*100)
  if(last===key)return
  last=key
  const c=cv.getContext('2d');c.fillStyle='#081728';c.fillRect(0,0,1024,400)
  c.fillStyle='#72dbfa';c.font='bold 43px monospace';c.fillText('M02    /    外甲板巡检    02',50,76)
  c.fillStyle='white';c.font='bold 75px sans-serif';c.fillText(q.phase,48,202)
  c.fillStyle='#ff973f';c.fillText(q.count+' / 3',744,202)
  c.fillStyle='#28506c';c.fillRect(52,260,910,20);c.fillStyle='#81edff';c.fillRect(52,260,910*q.progress,20)
  c.font='38px monospace';c.fillText('O2     ·     轨道巡检臂     /     E 派工',52,358);tex.needsUpdate=true
 }
}
