import {backhaul,gantry} from './backhaul.js'
import {freightLift} from './ringFreight.js'
import {origin,length,unloaded} from './keel.js'
import {dispatchDeck} from './dispatch.js'
import {refineries} from './refining.js'
import {isolation} from './isolation.js'
import {quarantine,check,samples} from "./quarantine.js"
import * as T from 'three'
import {RoundedBoxGeometry} from 'three/addons/geometries/RoundedBoxGeometry.js'
import {myrmidon,handling} from './myrmidon.js'
import {ease} from './terrain.js'

export const gate=8,finish=15.6
const V=(...v)=>new T.Vector3(...v)
const shoulder=V(-.62,.685,-.62),upper=.57,lower=.55
// Metres, kilograms, radians. Pivot origins coincide with joint axes.
export const standard={size:[.34,.32,.366],massKg:20,tareKg:4,center:[0,0,0],
 collider:{shape:'box',halfExtents:[.17,.16,.183]},liftPoint:[0,.16,0],gripSpan:.366}
export function transfer(t){
 const r=(a,b)=>ease((t-a)/(b-a))
 const robot=handling(2.8+Math.max(0,Math.min(6.75,t-gate)))
 const x=-1.24*(1-r(2.45,4.95))
 const lift=.27*(r(1.5,2.45)-r(4.95,5.9))
 const y=.57+lift
 const lock=r(1,1.5)-r(5.9,6.4)
 const wrist=V(x,y+.302+.19*(1-r(0,1)+r(6.4,7.35)),0)
 const d=wrist.clone().sub(shoulder),h=Math.hypot(d.x,d.z)
 const yaw=-Math.atan2(d.z,d.x)
 const elbow=-Math.acos((d.lengthSq()-upper**2-lower**2)/(2*upper*lower))
 const pitch=Math.atan2(d.y,h)-Math.atan2(lower*Math.sin(elbow),upper+lower*Math.cos(elbow))
 const crate=V(x+robot.inset,y+.095*robot.lift,-1.5*robot.travel)
 const phase=[[1,'下降对位'],[1.5,'闭合吊锁'],[2.45,'垂直起吊'],[4.95,'横移过舱'],[5.9,'落到交接座'],[6.4,'解除吊锁'],[7.35,'收回吊具'],[gate,'核验交接位'],[9.2,'工蚁伸臂'],[9.65,'夹紧货箱'],[10.56,'提箱收臂'],[12.27,'磁轨转运'],[13.1,'放入接收座'],[13.55,'解除侧夹'],[14.75,'工蚁收臂'],[finish,'接收自检']].find(([end])=>t<end)?.[1]||'接收完成'
 return {wrist,yaw,pitch,elbow,crate,robot,lock,phase,
  owner:t<1.5?'来料托盘':t<5.9?'A01 卸货臂':t<9.65?'交接座':t<13.1?'W01 工蚁':'待检位'}
}

export function cargoCell(){
 const root=new T.Group();root.name='LC-01 / 标准货箱交接单元'
 const white=0xdce0d8,ink=0x101e2b,grey=0x485a6b,metal=0x889aa5,orange=0xfb7626,cyan=0x67e9ff
 const mats=new Map(),geo=new Map()
 function part(g,c,p,key,make){
  if(!geo.has(key))geo.set(key,make())
  if(!mats.has(c))mats.set(c,c===cyan?new T.MeshBasicMaterial({color:c}):new T.MeshStandardMaterial({color:c,metalness:.32,roughness:.46}))
  const m=new T.Mesh(geo.get(key),mats.get(c));m.position.copy(p);g.add(m);return m
 }
 function box(g,c,x,y,z,w,h,d,r=.005){
  return part(g,c,V(x,y,z),[w,h,d,r].join(),()=>new RoundedBoxGeometry(w,h,d,1,r))
 }
 function disc(g,c,x,y,z,r,h){
  return part(g,c,V(x,y,z),'c'+r+','+h,()=>new T.CylinderGeometry(r,r,h,36))
 }
 function node(parent,name,p=V()){
  const g=new T.Group();g.name=name;parent.add(g);g.position.copy(p);return g
 }
 function label(g,txt,x,y,z,w,h){
  if(!globalThis.document)return
  const a=document.createElement('canvas');a.width=512;a.height=128
  const ctx=a.getContext('2d');ctx.fillStyle='#102031';ctx.fillRect(0,0,512,128)
  ctx.fillStyle='#e4f4fa';ctx.font='bold 78px monospace';ctx.textAlign='center'
  ctx.fillText(txt,256,92,482)
  const map=new T.CanvasTexture(a);map.colorSpace=T.SRGBColorSpace
  const m=new T.Mesh(new T.PlaneGeometry(w,h),new T.MeshBasicMaterial({map}))
  m.position.set(x,y,z);g.add(m)
 }
 const crate=node(root,'C01 / 标准货箱')
 crate.userData.physics=standard
 box(crate,white,0,0,0,.322,.284,.33,.018)
 for(const k of [-1,1]){
  box(crate,ink,0,k*.125,0,.34,.03,.36)
  box(crate,metal,0,k*.154,0,.232,.012,.24)
  box(crate,grey,0,0,k*.172,.214,.131,.022)
  for(const j of [-1,1]){
   box(crate,orange,k*.138,0,j*.153,.039,.304,.048)
   box(crate,ink,k*.164,0,j*.088,.012,.184,.022)
  }
  // Locking shoes enter the side slots of the top flange.
  box(crate,orange,k*.113,.155,0,.034,.01,.125,.002)
 }
 const tag=node(crate,'箱重')
 label(tag,'C01  20kg',0,.012,.1832,.189,.051)
 box(crate,cyan,0,-.036,.182,.104,.008,.002)
 const deck=node(root,'交接区甲板')
 box(deck,ink,-.31,-.092,-.65,2.68,.17,2.38,.045)
 for(let i=0;i<6;i++)box(deck,i%2?0x36495c:0x304155,-.31,-.012,.327-i*.388,2.62,.024,.384)
 for(const k of [-1,1]){
  box(deck,metal,.62+k*.132,-.005,-.75,.055,.01,2.02)
  box(deck,cyan,.62+k*.204,.001,-.75,.009,.002,2.02)
 }
 const lamps=[]
 let carrier
 for(const [i,[x,z]] of [[-1.24,0],[0,0],[0,-1.5]].entries()){
  const base=node(deck,['A / 来料','B / 交接','C / 待检'][i],V(x,0,z))
  if(i===2)carrier=base
  box(base,grey,0,.045,0,.47,.09,.47,.014)
  box(base,ink,0,.219,0,.311,.3,.32,.018)
  box(base,orange,0,.36,0,.456,.064,.456,.012)
  box(base,metal,0,.401,0,.438,.018,.438)
  label(base,['01  IN','02  LINK','03  QC'][i],0,.22,.161,.255,.065)
  const lamp=box(base,cyan,0,.147,.162,.212,.012,.005)
  lamps.push(lamp)
 }
 const base=node(root,'A01 / 固定卸货臂',V(shoulder.x,0,shoulder.z))
 base.userData.physics={type:'fixed',collider:{shape:'cylinder',radius:.204,height:.56},center:[0,.28,0]}
 disc(base,grey,0,.052,0,.255,.104);disc(base,orange,0,.119,0,.21,.034)
 disc(base,ink,0,.313,0,.172,.368);disc(base,white,0,.38,0,.18,.158)
 label(base,'A-01',0,.38,.181,.185,.048)
 function hinge(parent,name,p,axis,limits,massKg,size,center){
  const g=node(parent,name,p)
  g.userData.physics={massKg,center,collider:{shape:'box',halfExtents:size.map(x=>x/2)},joint:{type:'revolute',pivot:p.toArray(),axis,limits}}
  return g
 }
 const Y=[0,1,0],Z=[0,0,1]
 const turn=hinge(base,'回转座',V(0,.685,0),Y,[-Math.PI,0],14,[.29,.28,.29],[0,-.075,0])
 disc(turn,metal,0,-.168,0,.154,.066)
 box(turn,orange,0,-.087,0,.165,.19,.164)
 function link(p,x,l,name,c,limits,mass){
  const g=hinge(p,name,V(x,0,0),Z,limits,mass,[l,.118,.122],[l/2,0,0])
  box(g,c,l/2,0,0,l-.061,.127,.123,.024)
  box(g,ink,l/2,0,0,l*.57,.065,.137)
  for(const k of [-1,1]){
   box(g,cyan,l/2,0,k*.069,l*.36,.009,.003)
   for(const [r,b,mat] of [[.104,.078,grey],[.083,.095,orange],[.058,.104,ink],[.029,.111,metal]])
    disc(g,mat,0,0,k*b,r,.024).rotation.x=Math.PI/2
  }
  return g
 }
 const first=link(turn,0,upper,'肩轴',white,[0,2],9)
 const second=link(first,upper,lower,'肘轴',orange,[-2.4,0],7)
 const level=hinge(second,'腕部调平',V(lower,0,0),Z,[-1.6,1.6],2,[.13,.1,.13],[0,0,0])
 disc(level,grey,0,0,0,.074,.084)
 const tool=hinge(level,'防转吊头',V(),Y,[0,Math.PI],3,[.29,.1,.16],[0,-.08,0])
 disc(tool,orange,0,-.052,0,.063,.047)
 box(tool,ink,0,-.095,0,.308,.062,.168)
 box(tool,metal,0,-.134,0,.182,.016,.157)
 const hooks=[-1,1].map(k=>{
  const hook=node(tool,'吊锁滑块')
  hook.userData.physics={joint:{type:'prismatic',axis:[k,0,0],limits:[.143,.19],pivot:[0,0,0]},massKg:.35,center:[0,-.12,0],collider:{shape:'box',halfExtents:[.013,.04,.056]}}
  box(hook,metal,-k*.023,-.098,0,.058,.031,.078)
  box(hook,orange,0,-.116,0,.026,.084,.112)
  box(hook,cyan,0,-.097,.057,.018,.016,.004).name='吊锁指示灯'
  box(hook,metal,-k*.016,-.156,0,.014,.008,.086,.001).name="锁舌"
  return hook
 })
 const bot=myrmidon();root.add(bot.root);bot.root.rotation.y=-Math.PI/2
 const scan=quarantine({root,box,node,label,metal,grey,ink,white,orange,cyan})
 const crane=gantry({root,node,box,label,ink,metal,white,orange,cyan})
 const deliver=dispatchDeck({root,node,box,disc,label,ink,metal,grey,white,cyan,orange})
 const lift=freightLift({root,rotor:deliver.rotor,node,box,disc,label,grey,white,metal,ink,orange,cyan,end:origin-length})
 const refine=refineries({root,node,box,disc,label,metal,ink,white,grey,cyan,orange})
 const route=isolation({root,box,node,label,metal,grey,ink,white,orange,cyan,carrier,crate})
 const empty=node(crate,'空箱')
 label(empty,'TARE  4kg',0,.012,.1832,.189,.051)
 const tare={...standard,massKg:standard.tareKg}
 function payload(fraction){
  empty.visible=fraction===0
  tag.visible=fraction===1
  crate.userData.physics=empty.visible?tare:tag.visible?standard:{...tare,massKg:4+16*fraction}
 }
 function pose(t,elapsed=0,sample=samples[0],decision="",queue=[],mode='',cycle=0,last='',rows=[],joined=false){
  const q=transfer(t)
  turn.rotation.y=q.yaw;first.rotation.z=q.pitch;second.rotation.z=q.elbow
  level.rotation.z=-q.pitch-q.elbow;tool.rotation.y=-q.yaw
  hooks.forEach((g,i)=>g.position.x=(2*i-1)*(.19-.047*q.lock))
  for(const hook of hooks)hook.getObjectByName('吊锁指示灯').material=mats.get(q.lock===1?cyan:ink)
  const state=check(t>=finish?elapsed:0,sample,decision,queue.length)
  route(state,queue,mode,cycle,last)
  payload(1-state.mill.fill)
  const loads=[]
  refine(state.mill,loads)
  scan(state);if(t>=finish)q.qc=state
  const d=state.mill.delivery,job=d.jobs[2]
  const back=backhaul(state.mill.time,state.mill.lane)
  crane(back)
  if(state.mill.time>=unloaded)state.back=back
  deliver.pose(state.mill.lane,d,loads,state.back)
  state.lift=lift(state.mill.time,state.mill.lane,loads,rows,joined)
  if(joined)state.lift.loads=loads
  carrier.position.set(state.x,0,state.z-1.22*d.tray)
  crate.rotation.y=carrier.rotation.y=Math.PI/2*d.turn
  if(t>=finish)q.crate.set(d.turn===1?job.x:state.x,job.y,carrier.position.z-job.arm.inset)
  if(state.back){
   q.crate.set(back.boxX,back.boxY,back.boxZ)
   crate.rotation.y=back.angle
  }
  crate.position.copy(q.crate)
  bot.root.position.set(.62,0,-1.5*q.robot.travel);bot.pose(q.robot)
  lamps.forEach((l,i)=>l.material=mats.get(t<[1.5,5.9,finish][i]?grey:cyan))
  return q
 }
 pose(0)
 root.traverse(o=>o.layers.set(8))
 return {root,pose,payload,tick:deliver.tick,tool,crate,bot,hooks}
}
