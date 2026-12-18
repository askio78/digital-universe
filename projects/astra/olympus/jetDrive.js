import * as T from 'three'
import {ease} from './terrain.js'

// Three equal impulses at departure and reversed impulses on approach.
// Integrate each rectangular pulse twice so seeking also preserves coasting.
function move(t,start,duration){
 if(t<start)return [0,0]
 if(t>=start+duration-1e-10)return [1,0]
 let distance=0,fire=0
 const u=(t-start)/duration,w=.087
 for(const a of [0,.14,.28]){
  for(const sign of [1,-1]){
   const x=u-(sign>0?a:1-a-w)
   if(x>=0&&x<w)fire+=sign
   distance+=sign*(x<=0?0:x<w?x*x/2:w*(x-w/2))
  }
 }
 return [T.MathUtils.clamp(distance/(3*w*(1-.28-w)),0,1),fire]
}
export function flight(t){
 const [up,lift]=move(t,.3,2.7),[down,drop]=move(t,10,2.7)
 const [out,forward]=move(t,3,2.25),[back,reverse]=move(t,7.75,2.25)
 const [turn,left]=move(t,.5,1.2),[align,right]=move(t,1.7,1.2)
 const reach=.25*(ease((t-5.25)/.75)-ease((t-7)/.75))
 return {offset:new T.Vector3(0,.245*(up-down),.20*(out-back)),yaw:.22*(turn-align),
  vertical:lift-drop,axial:forward-reverse,torque:left-right,reach,
  phase:t<.3?'解锁准备':t<3?'离座调姿':t<5.25?'接近检修板':t<6?'伸臂':t<7?'接触检测':t<7.75?'收臂':t<10?'反推撤离':t<12.7?'对准回座':'已归位'}
}
export function jetDrive({group,box,mesh,white,orange,metal,dark,black,ice}){
 const root=new T.Group();root.name='T01 / 舰外推进底盘'
 const jets=[]
 box(root,dark,0,.119,0,.238,.183,.22,.035)
 box(root,white,0,.14,0,.248,.123,.236,.028)
 box(root,metal,0,.028,0,.17,.056,.16,.016)
 box(root,black,0,.138,.118,.155,.066,.014,.008)
 for(let i=-2;i<=2;i++)box(root,i===2?orange:ice,i*.023,.138,.127,.012,.026,.005,.002)
 for(const [r,y,h,c] of [[.104,.228,.034,metal],[.115,.212,.014,orange],[.098,.25,.01,dark]])
  mesh(root,'jetRing'+r,()=>new T.CylinderGeometry(r,r,h,40),c,0,y,0)
 const glow=new T.MeshBasicMaterial({color:ice,transparent:true,opacity:.42,depthWrite:false,blending:T.AdditiveBlending})
 function nozzle(pod,x,dy,dz){
  const g=group(pod,'脉冲喷口',0,dy*.045,dz*.045)
  g.rotation.x=Math.atan2(dz,dy)
  for(const [r,s,y,h,c] of [[.03,.024,.011,.022,metal],[.032,.031,.023,.006,orange],[.027,.027,.027,.003,black]])
   mesh(g,'jet'+r,()=>new T.CylinderGeometry(r,s,h,24),c,0,y,0)
  const flame=group(g,'冷气脉冲',0,.029,0)
  for(const k of [1,.55]){
   const m=mesh(flame,'plume'+k,()=>new T.ConeGeometry(.021*k,.09*k,20),ice,0,.045*k,0)
   if(k===1)m.material=glow
  }
  jets.push(q=>{
   const power=dy?-dy*q.vertical:-dz*(q.axial-x*q.torque*.48)
   flame.visible=power>0
   flame.scale.y=Math.max(.01,power)
  })
 }
 for(const x of [-1,1]){
  box(root,metal,x*.16,.113,0,.075,.072,.229,.013)
  box(root,orange,x*.196,.113,0,.016,.044,.135,.006)
  for(const z of [-1,1]){
   const pod=group(root,'姿控组件',x*.177,.115,z*.102)
   box(pod,white,0,0,0,.111,.105,.106,.022)
   box(pod,dark,x*.052,0,0,.012,.06,.065,.005)
   box(pod,orange,x*.059,0,0,.004,.039,.042,.002)
   nozzle(pod,x,1,0);nozzle(pod,x,-1,0);nozzle(pod,x,0,z)
  }
 }
 function pose(q){jets.forEach(set=>set(q))}
 pose(flight(0))
 return {root,pose}
}

export function inspection(){
 const panel=new T.Group()
 panel.rotation.y=-Math.PI/2
 function block(x,y,z,w,h,d,color){
  const m=new T.Mesh(new T.BoxGeometry(w,h,d),new T.MeshStandardMaterial({color}))
  m.position.set(x,y,z);panel.add(m);return m
 }
 // At full reach the two grippers touch the spring contacts at z=.5805.
 block(0,.644,.633,.637,.216,.052,0x354358)
 block(0,.016,.532,.148,.032,.29,0x223446)
 block(0,.289,.65,.085,.56,.065,0x465970)
 block(0,.285,.613,.043,.47,.016,0x1b2536)
 for(const y of [.061,.502])block(0,y,.65,.11,.028,.08,0xea792c)
 const lamps=[]
 for(const s of [-1,1]){
  block(s*.255,.644,.602,.106,.144,.02,0xd89636)
  block(s*.255,.644,.58625,.062,.094,.0115,0x202732).name="检修触点"
  lamps.push(block(s*.085,.644,.60,.128,.017,.017,0x748493))
 }
 panel.traverse(o=>o.layers.set(7))
 return {panel,update(q){for(const l of lamps)l.material.emissive.setHex(q.reach===.25?0x23bf8b:0x713306)}}
}
