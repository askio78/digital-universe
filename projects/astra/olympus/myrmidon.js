import {biped,service} from './biped.js'
import {legDrive,walk} from './legDrive.js'
import {jetDrive,flight} from './jetDrive.js'
import * as T from 'three'
import {RoundedBoxGeometry} from 'three/addons/geometries/RoundedBoxGeometry.js'
import {mergeGeometries} from 'three/addons/utils/BufferGeometryUtils.js'
import {ballDrive,roll,disturb} from './ballDrive.js'
import {ease} from './terrain.js'

// D01 metres. The trolley stops at 18, the receiving cradle is at 16.5.
// The grippers and sample share the same reference throughout the lift.
export const cycle=13
export function handling(t){
 const r=(a,b)=>ease((t-a)/(b-a))
 const reach=r(2.8,4)-r(8.35,9.55)
 const grip=r(4,4.45)-r(7.9,8.35)
 const lift=r(4.45,5.15)-r(7.2,7.9)
 const travel=r(5.25,7.15)
 const z=15+3*r(.35,2.7)-1.5*travel-1.5*r(9.65,11.7)
 const stage=[[.35,'解除充电锁'],[2.8,'前往接货位'],[4,'展开双臂'],[4.45,'夹紧样品筒'],[5.25,'提离托盘'],[7.2,'磁轨转运'],[7.9,'放入接收座'],[8.35,'释放夹爪'],[9.55,'收拢双臂'],[11.7,'返回充电位'],[12.65,'对接充电座']].find(([end])=>t<end)?.[1]||'待命'
 return {stage,reach,grip,lift,z,travel,carrying:t>=4.45&&t<7.9,
  sample:new T.Vector3(.14*lift,-5.04+.095*lift,18-1.5*travel),
  scan:r(0,.9)-r(11.7,12.65),dock:1-r(0,.35)+r(11.7,12.35)}
}

export function myrmidon(){
 const root=new T.Group();root.name='MYR-01 / 工蚁'
 const white=0xd5d8cf,dark=0x16232d,black=0x090f16,orange=0xf46c21,metal=0x536774,chrome=0xa2bac6,ice=0x64ecff
 const idle=0x5ffac0,busy=0xffa34c
 const mats=new Map(),geos=new Map(),V=(...xyz)=>new T.Vector3(...xyz)
 function group(parent,name,x,y,z){
  const g=new T.Group();g.name=name;parent.add(g);g.position.set(x,y,z);return g
 }
 function mesh(g,key,geo,c,x,y,z){
  if(!geos.has(key))geos.set(key,geo())
  if(!mats.has(c))mats.set(c,c===ice?new T.MeshBasicMaterial({color:ice}):new T.MeshStandardMaterial({color:c,metalness:c===chrome ? .74:.28,roughness:c===black ? .3:.51}))
  const m=new T.Mesh(geos.get(key),mats.get(c));m.position.set(x,y,z);g.add(m);return m
 }
 const box=(g,c,x,y,z,w,h,d,r=.004)=>mesh(g,[w,h,d,r].join(),()=>r?new RoundedBoxGeometry(w,h,d,r>.008?2:1,r):new T.BoxGeometry(w,h,d),c,x,y,z)
 function disc(g,c,x,y,z,r,d){
  return mesh(g,'d'+r+','+d,()=>new T.CylinderGeometry(r,r,d,24).rotateX(Math.PI/2),c,x,y,z)
 }
 const core=group(root,'CORE-01 / 通用上身',0,.201,0)
 const carrier=group(core,'核心框架',0,-.201,0)
 const collar=group(core,'腰部快锁',0,0,0)
 disc(collar,metal,0,.007,0,.104,.014).rotation.x=Math.PI/2
 for(const k of [-1,1])box(collar,orange,k*.092,.014,.052,.026,.025,.033)
 const base=group(root,'W01 / 磁吸底盘',0,0,0),wheels=[]
 box(base,dark,0,.109,0,.356,.095,.235,.026)
 box(base,orange,0,.156,0,.33,.021,.209,.009)
 box(base,white,0,.181,0,.319,.041,.206,.013)
 for(const k of [-1,1])for(const j of [-1,1]){
  const wheel=group(base,'磁吸轮',k*.135,.067,j*.124);wheels.push(wheel)
  disc(wheel,black,0,0,0,.065,.056)
  for(const [r,d,c] of [[.052,.03,metal],[.043,.035,dark],[.028,.04,orange],[.017,.045,chrome]])disc(wheel,c,0,0,j*d,r,.011)
  for(let n=0;n<12;n++){
   const a=n*Math.PI/6
   box(wheel,dark,.065*Math.cos(a),.065*Math.sin(a),0,.004,.017,.052,.001).rotation.z=a
   if(n%3===0)disc(wheel,chrome,.035*Math.cos(a),.035*Math.sin(a),j*.043,.004,.006)
  }
 }
 const body=group(carrier,'主机 / 快换电池',0,.291,0)
 box(body,metal,0,-.066,0,.178,.047,.114)
 box(body,white,0,0,0,.273,.175,.19,.026)
 box(body,orange,0,.068,.003,.269,.034,.191,.01)
 box(body,dark,0,0,-.111,.21,.144,.067,.014)
 for(let n=0;n<7;n++)box(body,metal,0,.046-n*.015,-.147,.149,.007,.008)
 box(body,dark,0,-.007,.099,.213,.092,.019,.008)
 for(let n=0;n<5;n++)box(body,ice,-.07+n*.016,-.026,.11,.01,.009,.005)
 const badge=group(body,'MYR-01',.025,.008,.111)
 // Small stencilled fleet number, also visible in the exported GLB.
 for(const [i,pattern] of ['101111101101101','101101010010010','110101110101101','111101101101111','010110010010111'].entries())
  for(let n=0;n<15;n++)if(pattern[n]==='1')box(badge,white,(i-2)*.026+n%3*.005,-Math.floor(n/3)*.005,0,.005,.005,.002,0)
 box(body,chrome,0,.1,0,.112,.076,.095)
 const head=group(carrier,'双目传感器',0,.493,.009)
 box(head,white,0,0,0,.325,.177,.219,.043)
 box(head,dark,0,.004,.06,.318,.139,.129,.037)
 box(head,black,0,.005,.106,.28,.117,.062,.028)
 box(head,orange,0,.091,-.018,.123,.009,.124)
 const lamps=[],arms=[],eyes=[]
 for(const k of [-1,1]){
  const x=k*.074
  disc(head,metal,x,.009,.136,.043,.012)
  disc(head,dark,x,.009,.144,.037,.01)
  const lens=group(head,'光圈',x,.009,.151);eyes.push(lens)
  disc(lens,ice,0,0,0,.029,.006)
  disc(lens,black,0,0,.004,.021,.006)
  disc(lens,ice,-.006,.007,.008,.006,.004)
  for(const [c,r,a] of [[metal,.059,.161],[orange,.048,.17],[dark,.03,.179]])disc(head,c,k*a,0,-.017,r,.018).rotation.y=Math.PI/2
  box(head,dark,k*.119,.091,-.048,.023,.032,.035)
  const lamp=box(head,ice,k*.119,.11,-.048,.017,.01,.018)
  lamp.material=lamp.material.clone();lamps.push(lamp)
  const arm=group(carrier,k>0?'右伸缩臂':'左伸缩臂',0,0,0)
  const joint=group(arm,'肘轴',0,0,0),hand=group(arm,'夹爪',0,0,0)
  const shoulder=V(k*.169,.318,.004)
  for(const [c,r,w] of [[dark,.058,.082],[orange,.045,.091],[chrome,.029,.098]]){
   disc(arm,c,shoulder.x,shoulder.y,shoulder.z,r,w).rotation.y=Math.PI/2
   disc(joint,c,0,0,0,r*.73,w*.75).rotation.y=Math.PI/2
  }
  function link(c,w){
   const part=box(arm,c,0,0,0,w,.1,w,.008);part.name='连杆'
   return (a,b)=>{
    const v=b.clone().sub(a)
    part.position.copy(a).lerp(b,.5);part.scale.y=v.length()/.1
    part.quaternion.setFromUnitVectors(V(0,1,0),v.normalize())
   }
  }
  const upper=link(white,.064),piston=link(metal,.043),sleeve=link(orange,.063),rod=link(chrome,.039)
  box(hand,dark,0,0,0,.049,.1,.133,.009)
  for(const j of [-1,1]){
   box(hand,orange,-k*.02,j*.038,0,.038,.021,.124)
   box(hand,black,-k*.039,j*.035,0,.012,.029,.044)
  }
  arms.push(q=>{
   const elbow=joint.position.set(k*(.203+.06*q.reach),.244+.21*q.reach,.115+.14*q.reach)
   const wrist=hand.position.set(k*(.242+.053*q.reach-.067*q.grip),.27+.3*q.reach+.095*q.lift,.212+.408*q.reach-.14*q.lift)
   const a=shoulder.clone().lerp(elbow,.69),b=elbow.clone().lerp(wrist,.53)
   upper(shoulder,a);piston(a,elbow);sleeve(elbow,b);rod(b,wrist)
  })
 }
 // Batch only rigid parts sharing the same parent. Keep joints independent.
 const groups=[]
 root.traverse(o=>{if(o.isGroup)groups.push(o)})
 for(const g of groups){
  const batches=new Map()
  for(const m of g.children){
   if(!m.isMesh||m.name||lamps.includes(m))continue
   if(!batches.has(m.material))batches.set(m.material,[])
   batches.get(m.material).push(m)
  }
  for(const [mat,items] of batches){
   if(items.length<2)continue
   const geo=mergeGeometries(items.map(m=>{
    m.updateMatrix()
    return (m.geometry.index?m.geometry.toNonIndexed():m.geometry.clone()).applyMatrix4(m.matrix)
   }))
   g.remove(...items);g.add(new T.Mesh(geo,mat))
  }
 }
 let ball=null,jet=null,legs=null,pair=null,active=base
 function configure(id){
  const useBall=id==='B01',useJet=id==='T01',useLegs=id==='L04',two=id==='L02'
  const parts={group,box,mesh,white,orange,metal,dark,black,chrome,ice}
  if(two&&!pair)pair=biped(parts)
  if(useLegs&&!legs)legs=legDrive(parts)
  if(useJet&&!jet)jet=jetDrive(parts)
  if(useBall&&!ball)ball=ballDrive(parts)
  root.remove(active)
  active=two?pair.root:useLegs?legs.root:useJet?jet.root:useBall?ball.root:base
  if(active!==base)active.traverse(o=>o.layers.enable(7))
  root.add(active)
  core.position.set(0,two ? .334:useLegs ? .296:useJet ? .255:useBall ? .308:.201,0)
  core.rotation.y=active.rotation.y=0
  core.rotation.set(0,0,0)
  pose(handling(cycle))
 }
 function exhibit(t,moving,split,pushTime=0){
  const useBall=active===ball?.root
  if(active===pair?.root){
   const q=service(moving?t:0)
   pair.pose(q)
   core.position.set(0,.334+.158*split,0)
   head.rotation.set(.08+.18*q.extend,q.extend*(ease((t-6.2)/.5)-.5)*.62+.05*Math.sin(t*2),0)
   arms.forEach((update,i)=>{
    const swing=q.feet[i].z-q.feet[1-i].z
    update({reach:.3*q.extend+.04*q.press[i],lift:.4*(1-q.extend)+swing,grip:0})
   })
   return q
  }
  if(active===legs?.root){
   const q=walk(moving?t:0)
   legs.pose(q)
   core.position.set(0,.296+.158*split,0)
   head.rotation.set(moving ? .18:.04,.15*Math.sin(t*1.6),0)
   arms.forEach(update=>update({reach:0,lift:.56,grip:0}))
   return q
  }
  if(active===jet?.root){
   const q=flight(moving?t:0)
   jet.pose(q)
   core.position.set(0,.255+.158*split,0)
   core.rotation.y=active.rotation.y=q.yaw
   head.rotation.set(.03*Math.sin(t*2),.105*Math.sin(t*1.9),0)
   arms.forEach(update=>update({reach:q.reach,lift:0,grip:0}))
   lamps.forEach(l=>l.material.color.setHex(q.reach===.25?idle:ice))
   return q
  }
  const q=roll(moving?t:0)
  core.position.y=(useBall ? .308:.201)+.158*split
  core.rotation.set(useBall?q.lean.z:0,0,useBall?-q.lean.x:0)
  if(useBall){
   if(!moving)disturb(q,pushTime)
   ball.pose(q)
   core.rotation.set(q.lean.z,0,-q.lean.x)
   core.position.set(0,.188,0).applyQuaternion(core.quaternion)
   core.position.y+=.12+.158*split
  }
  const scan=Math.sin(1.53*t)
  head.rotation.set(.05*Math.sin(2*t),moving ? .45*Math.sin(t*1.25):.24*scan,.09*scan)
  eyes.forEach(eye=>eye.scale.y=1-.91*Math.exp(-Math.pow(((t%3.75)-2.85)/.075,2)))
  lamps.forEach(l=>l.material.color.setHex(moving||q.lean.length()>.005?ice:idle))
  return q
 }
 function pose(q){
  head.rotation.z=0;eyes.forEach(eye=>eye.scale.y=1)
  lamps.forEach(l=>l.material.color.setHex(q.carrying?busy:q.dock===1?idle:ice))
  head.rotation.y=q.scan*(.36*(1-q.reach)-.1*q.travel)
  head.rotation.x=.09*q.scan-.19*q.reach
  wheels.forEach(w=>w.rotation.z=-(q.z-15)/.067)
  arms.forEach(update=>update(q))
 }
 pose(handling(cycle))
 return {root,pose,configure,exhibit}
}
