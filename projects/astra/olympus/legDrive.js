import * as T from 'three'
import {ease} from './terrain.js'

const V=(...args)=>new T.Vector3(...args)
const sides=[[-1,-1],[-1,1],[1,-1],[1,1]]
const stride=.18
const levels=[0,0,0,.05,.09,.05,0,0,0]
export const heightAt=z=>levels[Math.round(z/stride)+1]||0
const rest=(i,n)=>{
 const [x,z]=sides[i]
 const f=(z+Math.floor((n+3-i)/4))*stride
 return V(x*.226,heightAt(f),f)
}
// Shift inside the next support triangle before lifting a foot.
function stance(n){
 if(n===20)return V(0,0,5*stride)
 const p=V(0,0,0)
 for(let i=0;i<4;i++){
  const foot=rest(i,n)
  p.y+=foot.y/4
  if(i===n%4)continue
  const w=i===3-n%4 ? .15:.425
  p.x+=foot.x*w;p.z+=foot.z*w
 }
 return p
}
export function walk(t){
 const step=T.MathUtils.clamp((t-.35)/.6,0,20)
 const n=Math.floor(step),u=step-n
 const offset=(n?stance(n-1):V(0,0,0)).lerp(stance(n),ease(u/.37))
 if(n===20)offset.copy(stance(19)).lerp(stance(20),ease((t-12.35)/.45))
 const feet=sides.map((_,i)=>{
  const a=rest(i,n),b=rest(i,n+1)
  if(n===20||i!==n%4)return a
  const f=(u-.37)/.63,peak=Math.max(a.y,b.y)+.04
  const h=a.y+(peak-a.y)*ease(f/.32)-(peak-b.y)*ease((f-.68)/.32)
  a.lerp(b,ease((f-.18)/.64));a.y=h
  return a
 })
 return {offset,feet,phase:n===20?'四足驻停':u<.37?'转移重心':['左后足','左前足','右后足','右前足'][n%4]+'迈步'}
}
export function legDrive({group,box,mesh,white,orange,metal,dark,black,ice}){
 const root=new T.Group();root.name='L04 / 四足底盘'
 box(root,dark,0,.223,0,.244,.094,.252,.024)
 box(root,white,0,.237,0,.251,.064,.26,.02)
 box(root,black,0,.229,.13,.117,.033,.009)
 box(root,ice,0,.229,.136,.076,.007,.004,.001)
 for(const [r,y,c] of [[.116,.275,orange],[.104,.289,metal]])
  mesh(root,'leg'+r,()=>new T.CylinderGeometry(r,r,.014,44),c,0,y,0)
 const legs=sides.map(([x,z])=>{
  const hip=V(x*.114,.215,z*.098)
  const knee=group(root,'膝轴',0,0,0)
  const pad=group(root,'足垫',0,0,0)
  box(pad,black,0,.009,0,.083,.018,.09,.006)
  box(pad,white,0,.023,0,.078,.024,.08,.008)
  box(pad,orange,0,.028,z*.04,.045,.01,.005,.002)
  const joint=group(root,'髋轴',...hip.toArray())
  for(const g of [joint,knee]){
   for(const [r,d,c] of [[.039,.058,dark],[.031,.064,orange],[.019,.068,metal]])
    mesh(g,'pivot'+r,()=>new T.CylinderGeometry(r,r,d,24).rotateX(Math.PI/2),c,0,0,0)
  }
  const links=[0,1].map(j=>{
   const part=group(root,j?'小腿':'大腿',0,0,0)
   box(part,metal,0,0,0,.038,.19,.038,.007)
   box(part,j?dark:white,0,.009,0,.063,.116,.056,.012)
   box(part,j?orange:dark,0,-.039,0,.065,.018,.058)
   return (a,b)=>{
    part.position.copy(a).lerp(b,.5)
    part.quaternion.setFromUnitVectors(V(0,1,0),a.clone().sub(b).normalize())
   }
  })
  return p=>{
   pad.position.copy(p)
   const ankle=p.clone().add(V(0,.032,0))
   const d=ankle.clone().sub(hip)
   // Equal-length links, with knees pointing outwards.
   const pole=V(x,0,z*.35).projectOnPlane(d.clone().normalize()).normalize()
   knee.position.copy(hip).lerp(ankle,.5).addScaledVector(pole,Math.sqrt(.19**2-d.lengthSq()/4))
   links[0](hip,knee.position);links[1](knee.position,ankle)
  }
 })
 function pose(q){legs.forEach((set,i)=>set(q.feet[i].clone().sub(q.offset)))}
 pose(walk(0))
 return {root,pose}
}
export function course(){
 const g=new T.Group()
 function block(x,y,z,w,h,d,c){
  const m=new T.Mesh(new T.BoxGeometry(w,h,d),new T.MeshStandardMaterial({color:c}))
  m.position.set(x,y,z);g.add(m)
 }
 for(let i=-2;i<=7;i++){
  const h=heightAt(i*stride)
  block(-i*stride,h/2-.049,0,.18,.074+h,.82,0x233346)
  block(-i*stride,h-.006,0,.178,.012,.796,i%2?0x485b6b:0x394e61)
  for(const s of [-1,1])block(-i*stride,h+.001,s*.365,.138,.002,.015,h?0xff862d:0x90afbb)
 }
 g.traverse(o=>o.layers.set(7))
 return g
}
