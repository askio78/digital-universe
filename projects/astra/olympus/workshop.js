import * as T from 'three'
import {RoundedBoxGeometry} from 'three/addons/geometries/RoundedBoxGeometry.js'
import {myrmidon} from './myrmidon.js'
import {ease} from './terrain.js'

export const slots=['W01','B01','T01','L04','L02']
const pitch=2*Math.PI/slots.length
export const height={W01:.201,B01:.308,T01:.255,L04:.296,L02:.334}
export function exchange(from,to,t){
 const a=slots.indexOf(from),b=slots.indexOf(to)
 const ramp=(l,r)=>ease((t-l)/(r-l))
 const turn=ramp(4.1,8.1)
 const phase=[[1,'伸出托臂'],[1.8,'夹紧上身'],[2.5,'解除腰锁'],[4.1,'提升上身'],[8.1,'转盘换位'],[9.8,'降下对接'],[10.6,'锁紧接口'],[11.2,'通电自检'],[12,'松开夹具'],[13,'收回托臂']].find(([end])=>t<end)?.[1]||'换装完成'
 return {phase,angle:-(a+((b-a+7)%5-2)*turn)*pitch,
  extend:ramp(0,1)-ramp(12,13),grip:ramp(1,1.8)-ramp(11.2,12),
  unlock:ramp(1.8,2.5)-ramp(9.8,10.6),
  y:height[from]+(.54-height[from])*ramp(2.5,4.1)-(.54-height[to])*ramp(8.1,9.8)}
}
export function workshop(){
 const root=new T.Group();root.name='赫菲斯托斯 / 工蚁换装台'
 const steel=0x475969,ink=0x182432,orange=0xf77b25,white=0xc3ced0,ice=0x58eaff
 const materials=new Map()
 function part(parent,geo,c,x,y,z){
  if(!materials.has(c))materials.set(c,c===ice?new T.MeshBasicMaterial({color:c}):new T.MeshStandardMaterial({color:c,metalness:.4,roughness:.45}))
  const m=new T.Mesh(geo,materials.get(c))
  m.position.set(x,y,z);parent.add(m);return m
 }
 const box=(p,c,x,y,z,w,h,d)=>part(p,new RoundedBoxGeometry(w,h,d,1,.009),c,x,y,z)
 const disc=(p,c,y,r,h)=>part(p,new T.CylinderGeometry(r,r,h,72),c,0,y,0)
 function group(p,name,x=0,y=0,z=0){
  const g=new T.Group();g.name=name;g.position.set(x,y,z);p.add(g);return g
 }
 disc(root,ink,-.153,1.235,.145)
 disc(root,orange,-.088,1.232,.019)
 const rotor=group(root,'五位储备转盘')
 disc(rotor,steel,-.072,1.22,.037)
 disc(rotor,ink,-.049,1.197,.018)
 for(let i=0;i<60;i++){
  const tick=group(rotor,'刻度')
  tick.rotation.y=i*Math.PI/30
  box(tick,i%3?steel:orange,0,-.038,1.167,.012,.005,i%3?.032:.064)
 }
 const bot=myrmidon(),core=bot.root.getObjectByName('CORE-01 / 通用上身')
 const modules=slots.map(id=>{
  bot.configure(id);bot.exhibit(0,false,0,4,{tuck:1})
  return bot.root.children.find(m=>m!==core)
 })
 const trays=modules.map((m,i)=>{
  const slot=group(rotor,slots[i]+' 托盘')
  slot.rotation.y=i*pitch
  const tray=group(slot,'底盘座',0,0,.81)
  disc(tray,steel,-.024,.383,.033)
  const ring=part(tray,new T.TorusGeometry(.37,.006,6,64),steel,0,-.004,0)
  ring.rotation.x=Math.PI/2
  disc(tray,ink,-.009,.365,.018)
  tray.add(m)
  if(i===1){
   const seat=part(tray,new T.TorusGeometry(.098,.011,10,48),orange,0,.032,0)
   seat.rotation.x=Math.PI/2
   const rim=part(tray,new T.CylinderGeometry(.097,.097,.024,40,1,true),steel,0,.012,0)
   rim.material=rim.material.clone();rim.material.side=T.DoubleSide
  }
  for(const k of [-1,1])box(tray,steel,k*.338,.013,0,.024,.026,.145)
  return ring
 })
 // Fixed central column and sliding wrist. Jaws close on the battery housing.
 disc(root,steel,.014,.242,.108)
 disc(root,orange,.076,.206,.022)
 box(root,ink,0,.448,0,.24,.76,.215)
 box(root,white,0,.849,0,.262,.064,.24)
 for(const k of [-1,1]){
  box(root,steel,k*.089,.45,.119,.041,.727,.042)
  box(root,ice,k*.121,.46,.03,.007,.604,.021)
 }
 const carriage=group(root,'升降滑座')
 box(carriage,orange,0,0,.158,.245,.146,.089)
 box(carriage,steel,0,0,.264,.132,.105,.192)
 const piston=box(carriage,white,0,0,.4,.081,.072,.3)
 const wrist=group(carriage,'夹持腕')
 box(wrist,ink,0,0,0,.42,.063,.06)
 const jaws=[-1,1].map(k=>{
  const jaw=group(wrist,'托臂')
  box(jaw,orange,0,0,.044,.042,.078,.13)
  box(jaw,steel,-k*.022,0,.086,.012,.064,.038)
  return jaw
 })
 const lamp=box(wrist,ice,0,.035,0,.138,.012,.022)
 const dock=group(root,'换装工位',0,0,.81)
 dock.add(core)
 const lock=core.getObjectByName('腰部快锁')
 root.traverse(o=>o.layers.set(7))
 function pose(from,to,t){
  const q=exchange(from,to,t)
  rotor.rotation.y=q.angle
  core.position.y=q.y
  lock.rotation.y=q.unlock*.68
  carriage.position.y=q.y+.09
  wrist.position.z=.354+.259*q.extend
  piston.scale.z=(wrist.position.z-.31)/.3
  piston.position.z=(wrist.position.z+.31)/2
  jaws.forEach((g,i)=>g.position.x=(2*i-1)*(.188-.055*q.grip))
  trays.forEach((ring,i)=>ring.material=materials.get(slots[i]===to?orange:slots[i]===from?white:steel))
  lamp.visible=q.grip===1&&q.unlock===0
  bot.head.rotation.set(.14*q.unlock,.17*Math.sin(t*1.65),0)
  bot.face({mood:t>=11.2?2:q.unlock?5:q.grip?3:1})
  return q
 }
 return {root,pose,core,rotor,modules}
}
