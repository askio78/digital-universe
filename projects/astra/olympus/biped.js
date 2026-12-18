import * as T from 'three'
import {ease} from './terrain.js'

const V=(...v)=>new T.Vector3(...v)
const stations=[[0,0],[.115,0],[.115,.23],[.345,.23],[.345,.345]]
const side=i=>i===0?-1:1
const support=i=>V(side(1-i%2)*.065,0,stations[i][1-i%2])
const stop=V(0,0,.345)
export function service(t){
 const time=Math.min(t,13-t)
 const n=Math.min(3,Math.floor(time)),f=Math.min(1,time-n)
 const offset=(n?support(n-1):V(0,0,0)).lerp(support(n),ease(f/.4))
 const swing=ease((f-.4)/.6)
 const feet=[0,1].map(i=>V(side(i)*.086,i===n%2?.048*Math.sin(Math.PI*swing):0,
  T.MathUtils.lerp(stations[n][i],stations[n+1][i],swing)))
 if(time>=4)offset.lerp(stop,ease((time-4)/.5))
 const extend=ease((time-4.6)/.95)
 const press=[5.65,6.65].map(a=>ease((t-a)/.25)-ease((t-a-.45)/.25))
 const phase=t<4?'交替迈步':t<4.6?'双足站稳':t<5.55?'对准按钮':t<6.5?'左侧解锁':t<7.45?'右侧复位':t<8.4?'收臂':t<9?'转移重心':t<13?'后退归位':'已归位'
 return {offset,feet,extend,press,phase,unlocked:t>=5.9,reset:t>=6.9}
}

export function biped({group,box,mesh,white,orange,metal,dark,black,ice}){
 const root=new T.Group();root.name='L02 / 双足底盘'
 box(root,white,0,.276,0,.247,.079,.154,.024)
 box(root,dark,0,.26,.075,.154,.032,.018,.006)
 box(root,ice,0,.26,.085,.071,.006,.004,.001)
 for(const [r,h,c] of [[.114,.313,orange],[.104,.327,metal]])
  mesh(root,'biped'+r,()=>new T.CylinderGeometry(r,r,.014,40),c,0,h,0)
 const legs=[-1,1].map(x=>{
  const hip=group(root,'髋关节',x*.086,.254,0)
  const knee=group(root,'膝关节',0,0,0)
  const foot=group(root,'防滑靴',0,0,0)
  const ankle=group(foot,'踝关节',0,.051,0)
  box(foot,black,0,.011,.009,.134,.022,.191,.009)
  box(foot,white,0,.034,.009,.13,.037,.18,.012)
  box(foot,orange,0,.039,.097,.08,.018,.009,.003)
  for(const pivot of [hip,knee,ankle]){
   for(const [r,w,c] of [[.039,.082,dark],[.031,.091,orange],[.018,.095,metal]]){
    mesh(pivot,'bipedAxis'+r,()=>new T.CylinderGeometry(r,r,w,28).rotateZ(Math.PI/2),c,0,0,0)
   }
  }
  const links=[0,1].map(i=>{
   const link=group(root,i?'胫骨':'股骨',0,0,0)
   box(link,metal,0,0,0,.062,.148,.058,.009)
   box(link,i?white:dark,0,0,.009,.083,.09,.079,.012)
   box(link,i?dark:orange,0,0,.049,.049,.046,.006,.002)
   return (a,b)=>{
    link.position.copy(a).lerp(b,.5)
    link.quaternion.setFromUnitVectors(V(0,1,0),a.clone().sub(b).normalize())
   }
  })
  return p=>{
   foot.position.copy(p)
   const a=p.clone().add(ankle.position),d=a.clone().sub(hip.position)
   const forward=V(0,0,1).projectOnPlane(d.clone().normalize()).normalize()
   knee.position.copy(hip.position).lerp(a,.5).addScaledVector(forward,Math.sqrt(.148**2-d.lengthSq()/4))
   links[0](hip.position,knee.position);links[1](knee.position,a)
  }
 })
 function pose(q){legs.forEach((set,i)=>set(q.feet[i].clone().sub(q.offset)))}
 pose(service(0))
 return {root,pose}
}

export function consoleRig(){
 const rig=new T.Group()
 rig.rotation.y=-Math.PI/2
 function block(x,y,z,w,h,d,c){
  const m=new T.Mesh(new T.BoxGeometry(w,h,d),new T.MeshStandardMaterial({color:c,metalness:.35}))
  m.position.set(x,y,z);rig.add(m);return m
 }
 block(0,-.036,.38,.85,.072,1.39,0x28394c)
 for(const x of [-.39,.39])block(x,.001,.38,.012,.002,1.36,0xf39339)
 for(let i=0;i<10;i++)block(0,.001,i*.13-.22,.745,.002,.004,0x84909c)
 block(0,.215,.965,.247,.43,.116,0x435465)
 block(0,.46,.922,.637,.221,.084,0x1c2a3a)
 block(0,.46,.883,.363,.18,.026,0xd5d8cf)
 block(0,.456,.867,.29,.105,.012,0x111e2b)
 for(let i=-4;i<=4;i++)block(i*.029,.456,.859,.013,.066,.008,0x627485)
 block(0,.219,.906,.162,.325,.012,0x1c2834)
 for(const y of [.066,.346])block(0,y,.898,.162,.012,.006,0xf08029)
 block(0,.032,.952,.33,.064,.174,0x202f41)
 const buttons=[-1,1].map(x=>{
  block(x*.258,.493,.857,.114,.117,.074,0x101924)
  const key=block(x*.258,.493,.76,.084,.079,.084,x<0?0xfa8423:0x79c1cd)
  key.name=x<0?'解锁键':'复位键'
  const light=block(x*.102,.542,.865,.117,.018,.018,0x152333)
  return {key,light}
 })
 rig.traverse(o=>o.layers.set(7))
 return {rig,update(q){
  buttons.forEach(({key,light},i)=>{
   key.position.z=.345+.212+.408*(.3+.04*q.press[i])+.0665+.042
   light.material.emissive.setHex((i?q.reset:q.unlocked)?0x2fe1aa:0x852d08)
  })
 }}
}
