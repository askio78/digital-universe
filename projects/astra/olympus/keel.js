import * as T from 'three'
import {DOCK} from './sortie.js'
import {speed} from './rotation.js'
import {ease} from './terrain.js'

export const berth=75,unloaded=79
export const length=431-DOCK,origin=-5.84
// Three seconds of constant acceleration at each end of an 18 s run.
export function haul(t){
 const r=(a,b)=>ease((t-a)/(b-a))
 const u=Math.max(0,Math.min(18,t-57)),v=length/15
 const distance=u<3?v*u*u/6:u<15?v*(u-1.5):length-v*(18-u)**2/6
 const phase=t<56?'双座夹紧':t<57?'发车自检':t<60?'驶离 LC-01':t<72?'龙骨巡航':t<berth?'进站制动':t===berth?'停稳 · 等待签收':t<76?'对接解锁':t<78.3?'横移卸货':t<unloaded?'接收座锁定':'R02 已签收'
 return {distance,velocity:v*Math.min(1,u/3,(18-u)/3),phase,
  lock:r(55,56)-r(75,76),shift:1.76*r(76,78.3),pin:r(78.3,79)-r(79,79.65),
  view:r(55,57),dock:r(71.8,75)}
}

export function keel({root,node,box,label,ink,metal,grey,cyan,white,orange}){
 const V=(...xyz)=>new T.Vector3(...xyz)
 const rig=node(root,'K01 / 龙骨物流干线')
 const end=origin-length
 const mid=origin-length/2
 // Shared geometry for the sleepers and running lights.
 function repeat(c,x,y,z,w,h,d,n,gap,angle=0){
  const m=new T.InstancedMesh(new T.BoxGeometry(w,h,d),c===cyan?new T.MeshBasicMaterial({color:c}):new T.MeshStandardMaterial({color:c}),n)
  for(let i=0;i<n;i++)m.setMatrixAt(i,new T.Matrix4().makeRotationX(angle).setPosition(x,y,z-gap*i))
  rig.add(m)
 }
 box(rig,ink,0,-.36,mid-1,4.28,.19,length)
 repeat(grey,0,-.253,origin-2,4.23,.024,.965,114,1)
 for(const j of [-1,1]){
  // Central service truss leaves both outside faces open for inspection.
  const beam=j*1.46
  box(rig,ink,beam,.04,mid,.31,.56,111)
  box(rig,metal,beam,1.56,mid,.25,.19,111)
  box(rig,grey,beam,.46,mid,.205,.12,111)
  box(rig,orange,beam+j*.108,.46,mid,.018,.05,111)
  repeat(white,beam,.69,origin-2,.185,1.87,.187,38,3)
  repeat(ink,beam,1.49,origin-2,.29,.34,.445,38,3)
  repeat(cyan,beam+j*.139,1.58,origin-3.5,.018,.055,1.83,37,3)
  for(const s of [-1,1])repeat(grey,beam,.98,origin-3.5+s*.75,.124,.106,1.86,37,3,s*.598)
  repeat(metal,j*1.74,.025,origin-2,.57,.35,.37,38,3)
  box(rig,grey,j*2.97,-.154,mid-.49,2.01,.27,length+.97)
  repeat(ink,j*3.05,-.011,origin-1.1,1.62,.023,.109,114,1)
  for(const s of [-1,1]){
   const x=j*3.05+s*.474
   box(rig,ink,x,-.004,mid,.235,.021,length)
   box(rig,metal,x,.008,mid,.065,.006,length+.56)
   repeat(orange,x+s*.176,.008,origin-2,.065,.008,.19,111,1)
   repeat(cyan,x+s*.277,.014,origin-1.47,.027,.014,.48,57,2)
   box(rig,ink,x+s*.344,.036,mid-.53,.062,.128,length-.48)
  }
  for(let i=0;i<6;i++){
   const p=node(rig,'里程标',V(j*2.01,0,origin-6-i*20))
   box(p,metal,0,.295,0,.044,.68,.047)
   box(p,ink,0,.66,0,.609,.206,.043)
   label(p,(DOCK+6+i*20)+' M',0,.66,.024,.52,.141)
   box(p,orange,0,.775,0,.58,.023,.039)
  }
 }
 // Fixed buffer in front of the rotating aft bearing. No rigid connection to the rotor.
 box(rig,grey,0,-.235,end-.96,11.6,.37,3.3)
 box(rig,ink,0,-.021,end-1.43,11.52,.05,1.62)
 const rotor=node(rig,'R02 / 后环旋转轴承',V(0,.36,end-2.93))
 for(const r of [3.63,4.08]){
  const hoop=new T.Mesh(new T.TorusGeometry(r,.116,8,80),new T.MeshStandardMaterial({color:metal,metalness:.44}))
  rotor.add(hoop)
 }
 for(let i=0;i<32;i++){
  const spoke=node(rotor,'轴承节')
  spoke.rotation.z=i*Math.PI/16
  box(spoke,i%4?grey:white,0,3.846,0,.532,.51,.325)
  box(spoke,i%4?cyan:orange,0,3.84,.17,.38,.076,.018)
  if(!(i%8))box(spoke,grey,0,5.08,0,.396,2.18,.28)
 }
 const lanes=[-1,1].map(k=>{
  const base=node(rig,'R02 / 固定接收台',V(k*3.05,0,end))
  box(base,grey,k*1.64,.065,-.59,1.32,.19,.25)
  box(base,ink,k*1.51,.11,0,1.50,.30,.79)
  box(base,grey,k*1.68,.27,0,1.361,.11,.615)
  for(const z of [-.16,.16])box(base,metal,k*1.43,.334,z,1.84,.018,.063)
  box(base,ink,k*.79,.568,-.68,3.36,1.137,.174)
  box(base,grey,k*.79,1.108,-.68,3.51,.11,.26)
  label(base,'R02   /   431 M',k*.79,.893,-.586,1.96,.267)
  for(const sign of [-1,1])box(base,orange,k*.79+sign*1.51,.602,-.58,.055,.88,.035)
  const lamp=box(base,cyan,k*.79,.663,-.58,1.84,.038,.026)
  const pins=[-1,1].map(s=>box(base,orange,k*1.76+s*.589,.31,0,.049,.22,.35))
  const car=node(rig,'K01 / 双座磁轨车')
  box(car,ink,0,.077,0,1.24,.132,.59,.025)
  box(car,white,0,.157,0,1.276,.115,.63,.023)
  box(car,grey,0,.278,0,1.201,.13,.41)
  box(car,cyan,0,.165,.32,1.034,.018,.008)
  label(car,k<0?'K01  /  A':'K01  /  B',0,.278,.209,.516,.116)
  const locks=[-1,1].map(s=>{
   const m=node(car,'货盘侧锁')
   box(m,orange,0,.365,0,1.172,.081,.028)
   for(const j of [-1,1])box(m,ink,j*.445,.267,0,.102,.193,.036)
   return {m,s}
  })
  return q=>{
   car.position.set(k*3.05,0,origin-q.distance)
   lamp.visible=q.pin===1
   for(const {m,s} of locks)m.position.z=s*(.292-.068*q.lock)
   for(const pin of pins)pin.position.y=.231+.136*q.pin
  }
 })
 return {
  rotor,pose(k,q){lanes.forEach((run,i)=>run(k===2*i-1?q:haul(0)))},
  tick(dt){rotor.rotation.z-=dt*speed}
 }
}
