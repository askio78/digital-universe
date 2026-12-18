import * as T from 'three'
import {sampler,handoff} from './manipulator.js'
import {bayState} from './transferBay.js'

export function belly(craft,box,sign){
 const hull=0xb2c1ca,steel=0x455768,ink=0x132330,orange=0xee7029,ice=0x89ebff
 function part(name,parent=craft){
  const g=new T.Group();g.name=name;parent.add(g);return g
 }
 const bay=part('D-01 / 非增压机库'),cover=part('D-01 / 检视侧板',bay)
 const deck=part('EX-01 / 承压甲板',bay)
 // One 0.5 m square penetration, bounded by the transfer tube under S01.
 for(const [lo,hi] of [[-6.21,-5.21],[-4.71,6.21]])
  box(deck,ink,0,-1.91,(lo+hi)/2,5,.42,hi-lo)
 box(deck,ink,-.415,-1.91,-4.96,4.17,.42,.5)
 box(deck,ink,2.335,-1.91,-4.96,.33,.42,.5)
 const doors=[],jaws=[],posts=[],arms=[]
 const lift=part('D-01 / 升降托架',bay)
 const fuselage=part('I–01 / 取样无人机',bay)
 const tube=part('S01 / 样品气闸',bay)
 const outer=part('真空侧闸板',tube),inner=part('载人侧闸板',tube)
 const capsule=part('S01 / 密封样品筒',bay)
 const runner=part('纵向伸缩导轨',bay)
 const trolley=part('S01 / 转运滑车',bay)
 for(const k of [-1,1]){
  const wall=k>0?cover:bay
  box(wall,hull,k*2.32,-3.17,-1.95,.16,2.16,7.56)
  box(wall,steel,k*2.43,-3.19,-1.95,.07,1.43,6.9)
  for(const z of [-5.42,-3.4,-.6,1.55]){
   box(wall,ink,k*2.46,-3.19,z,.12,2.14,.18)
   box(wall,orange,k*2.53,-3.19,z,.035,.56,.16)
  }
  sign(wall,'D–01   /   VAC',k*2.48,-3.12,-2,2.35,k*Math.PI/2)
  for(const z of [-5.3,-3.58,-2.28,-.03,1.41]){
   box(wall,steel,k*2.197,-3.14,z,.08,1.98,.085)
   box(wall,orange,k*2.15,-3.12,z,.034,.33,.11)
  }
  box(wall,ink,k*2.19,-2.35,-1.84,.095,.19,6.56)
  box(wall,ice,k*2.135,-2.35,-1.84,.018,.045,6.52)
  box(bay,steel,0,-3.17,-1.95+k*3.71,4.5,2.14,.15)
  box(bay,ink,k*1.89,-4.22,-1.5,.96,.15,4.42)
  box(bay,ice,k*1.69,-4.31,-1.5,.065,.04,4.16)
  const door=part('腹部滑门',bay);doors.push(door)
  box(door,hull,0,-4.39,-1.5,1.44,.16,4.54)
  box(door,steel,0,-4.477,-1.5,1.17,.034,3.83)
  box(door,orange,-k*.57,-4.5,-1.5,.08,.025,3.86)
  const jaw=part('托架锁爪',lift);jaws.push(jaw)
  for(const z of [-1.89,-.48]){
   const post=part('伸缩支柱',bay);posts.push(post)
   box(post,steel,k*1.307,-.5,z,.09,1,.105)
   box(lift,hull,k*1.3,-3.81,z,.14,.17,.29)
   box(jaw,orange,k*1.18,-3.22,z,.1,.37,.22)
   box(jaw,orange,k*1.10,-3.43,z,.26,.065,.22)
  }
  box(lift,ink,k*.88,-3.86,-1.15,.97,.105,2.39)
  box(lift,ice,k*1.28,-3.923,-1.15,.05,.025,2.31)
  box(lift,steel,0,-3.91,-1.15+k*.91,2.68,.12,.14)
  // Split sleeve around the sealed carrier. Gate leaves slide along Z.
  box(tube,steel,1.92,-2.79,-4.96+k*.29,.65,1.34,.08)
  box(k>0?cover:tube,hull,1.92+k*.29,-2.79,-4.96,.08,1.34,.5)
  box(bay,steel,k*.41,-4.09,-4.27,.09,.09,1.44)
  box(runner,steel,k*.16,-4.09,0,.09,.07,1)
  box(trolley,steel,0,-4.01,k*.156,.45,.09,.33)
  box(bay,orange,1,-4.09,-4.96+k*.294,2.2,.07,.05)
 }
 box(bay,hull,0,-4.22,-4.71,4.77,.15,2.02)
 box(bay,hull,0,-4.22,1.27,4.77,.15,1.12)
 for(const [gate,y] of [[inner,-1.93],[outer,-3.39]]){
  box(gate,orange,1.92,y,0,.55,.08,.56)
  box(gate,ink,1.92,y-.05,0,.48,.02,.46)
 }
 box(trolley,steel,0,-4.01,0,.5,.09,.5)
 const transfer=handoff(bay,box,part)
 for(const k of [-1,1]){
  for(const [y,h] of [[-2.6,1.34],[-1.68,.38]])
   box(k>0?cover:tube,steel,1.92+k*.217,y,-4.96,.046,h,.11)
 }
 const can=new T.Mesh(new T.CylinderGeometry(.183,.183,.39,20),new T.MeshStandardMaterial({color:hull,metalness:.45}))
 capsule.add(can)
 for(const y of [-.17,.17])box(capsule,orange,0,y,0,.385,.057,.385)
 sign(capsule,'ICE  20',-.19,0,0,.32,-Math.PI/2)
 const body=(x,y,z,w,h,d,c)=>box(fuselage,c,x,y,z,w,h,d)
 body(0,.73,-.52,1.37,.12,1.21,steel)
 body(0,.8,-.52,1.16,.08,.94,hull)
 body(0,.25,1.31,1.08,.49,.13,ink)
 body(0,.25,1.39,.72,.17,.035,ice)
 sign(fuselage,'DR  /  01',1.65,.04,-.45,.75,Math.PI/2)
 sign(fuselage,'DR  /  01',-1.65,.04,-.45,.75,-Math.PI/2)
 body(0,0,0,1.7,1.4,2.6,hull);body(0,0,.72,1.8,1.52,.52,orange)
 for(const k of [-1,1]){
  body(k*1.21,0,0,.76,.93,2.9,ink)
  body(k*1.21,0,-1.5,.52,.55,.1,ice)
  const arm=part('折叠采集爪',fuselage);arms.push(arm)
  arm.position.set(k*.72,0,1.16)
  box(arm,orange,0,0,.48,.18,.24,1.03)
  box(arm,steel,-k*.20,0,.963,.46,.23,.22)
  body(k*1.595,.04,.25,.04,.61,1.67,steel)
  for(let j=0;j<5;j++)body(k*1.62,0,.05+j*.17,.025,.32,.086,ink)
  body(k*1.22,.52,-.04,.46,.05,.98,hull)
  body(k*1.22,.55,-.04,.3,.03,.69,ink)
  body(k*1.22,.57,-.04,.07,.015,.62,ice)
  body(k*1.64,0,-.8,.12,.26,.39,ice)
 }
 fuselage.rotation.y=Math.PI;fuselage.scale.setScalar(.65)
 const sample=sampler(fuselage,box,part)
 const exhaust=[]
 for(const k of [-1,1])for(const j of [-1,1]){
  const jet=new T.Mesh(new T.ConeGeometry(.19,1,12).translate(0,.5,0).rotateX(j*Math.PI/2),
   new T.MeshBasicMaterial({color:ice,transparent:true,opacity:.64,depthWrite:false,blending:T.AdditiveBlending}))
  jet.position.set(k*1.21,-.13,j*1.49)
  fuselage.add(jet);exhaust.push({jet,j})
 }
 function update(time,loaded){
  const b=bayState(time)
  for(let i=0;i<2;i++){
   doors[i].position.x=(i?1:-1)*(.72+1.5*b.door)
   jaws[i].position.x=(i?1:-1)*.11*b.latch
  }
  lift.position.y=-2.7*b.lift
  for(const p of posts){p.position.y=-2.12;p.scale.y=1.69+2.7*b.lift}
  // Clear the underside horizontally before climbing towards the ice face.
  const u=b.fly,v=Math.max(0,(u-.25)/.75)
  sample(time)
  for(const {jet,j} of exhaust){
   const thrust=Math.sin(Math.PI*u)**.5
   jet.visible=thrust>.015&&j===(time<8?-1:1)
   jet.scale.y=jet.visible?thrust*1.36:.001
  }
  arms.forEach((arm,i)=>arm.position.x=(i?1:-1)*(.72+.28*(b.drop**.3)))
  fuselage.position.set(0,-3.14+lift.position.y+8.44*v*v*(3-2*v),-1.15-28.85*u)
  outer.position.z=-4.96+.62*b.outer;inner.position.z=-4.96+.62*b.inner
  trolley.position.set(1.92*b.cross,0,-2.53-2.43*b.slide-1.64*b.park)
  const reach=5.07+trolley.position.z
  runner.scale.z=reach;runner.position.z=-5.07+reach/2
  transfer(time,b,trolley.position)
  capsule.visible=true
  if(loaded) capsule.position.set(1.92,-1.43,-4.96)
  else if(time<19) capsule.position.copy(fuselage.position).add(new T.Vector3(0,0,-1.38))
  else capsule.position.set(trolley.position.x,-3.14-.55*b.drop+1.02*b.raise+1.24*b.deliver,trolley.position.z)
  return b
 }
 update(0,false)
 return {update,cover,fuselage,doors,posts,outer,inner,trolley,capsule}
}
