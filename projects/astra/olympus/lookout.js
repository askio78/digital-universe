import * as AP from './armourPlates.js'
import * as T from 'three'
export const shaftX=309.5,roof=15
export const above=p=>p.y>0&&p.y<=roof&&Math.abs(p.x-313)<7
export const lobby=p=>p.y===0&&Math.abs(p.x-shaftX)<1.85&&p.z>=-1.2&&p.z<6
export const platform=p=>above(p)&&p.z>=52
export const aboard=p=>Math.abs(p.x-shaftX)<1.31&&p.z>=2.95&&p.z<=5.22
export function observation(){
 const s={height:0,gate:1,moving:false,clock:0,up:true,cover:0,closed:false,track:false}
 function ride(p){
  if(!aboard(p)||s.moving||s.height!==p.y||s.gate<1)return
  s.moving=true;s.clock=0;s.up=!s.height
 }
 function step(p,dt,dx,dz){
  if(s.moving){
   s.clock+=dt
   const t=T.MathUtils.clamp((s.clock-.85)/5,0,1)
   s.height=roof*(s.up?1-Math.cos(t*Math.PI):1+Math.cos(t*Math.PI))/2
   s.gate=T.MathUtils.clamp(Math.max(1-s.clock/.8,(s.clock-5.9)/.8),0,1)
   p.y=p.target=s.height
   if(s.clock>=6.7){s.moving=false;s.gate=1}
   return
  }
  const n=Math.max(1,Math.ceil(Math.hypot(dx,dz)/.04))
  function valid(x,z){
   const a=Math.abs(x-shaftX)
   if(p.y===0&&z<=1.2)return z>=-1.2
   if(p.y===roof&&z>6.48){
    if(z>52.46)return x>=307.68&&x<=318.32&&z<=57.34
    return a<=1.22
   }
   if(s.height!==p.y)return false
   if(z<2.95)return p.y===0&&a<.78
   if(z>5.22)return p.y===roof&&a<.78
   return a<=1.22
  }
  for(let i=0;i<n;i++){
   if(valid(p.x+dx/n,p.z))p.x+=dx/n
   if(valid(p.x,p.z+dz/n))p.z+=dz/n
  }
 }
 return {s,ride,step}
}

export function lookout(root,b,sign,glass){
 const dark=0x122233,steel=0x526a7e,white=0xc8d2d1,gold=0xf18138,ice=0x78edff,x=shaftX
 const cube=new T.BoxGeometry(),mats=new Map()
 function block(g,c,u,y,z,w,h,d){
  if(!mats.has(c))mats.set(c,c===ice?new T.MeshBasicMaterial({color:c}):new T.MeshStandardMaterial({color:c}))
  const m=new T.Mesh(cube,mats.get(c));m.position.set(u,y,z);m.scale.set(w,h,d);g.add(m);return m
 }
 const car=new T.Group();root.add(car);car.name='L02 / 坞顶升降舱'
 const doors=[]
 for(const k of [-1,1]){
  b(dark,x+1.76*k,7.5,4.1,.16,18.8,3.8)
  b(steel,x+1.51*k,7.5,4.1,.12,18.8,.28)
  for(let i=0;i<=15;i++)b(i%5?steel:ice,x+1.42*k,i,4.1,.06,.064,.42)
  block(car,steel,x,k*1.8,4.1,3.25,.2,3.7)
  block(car,ice,x+.89*k,1.65,4.1,.18,.08,3.55)
  block(car,gold,x+.86*k,-1.67,4.1,.062,.02,3.62)
  for(const z of [2.76,5.44])block(car,white,x+k*1.5,0,z,.18,3.43,.81)
  block(car,dark,x+k*1.42,-.71,4.1,.13,.11,2.74)
  for(const top of [0,1]){
   const y=top*15,z=top?6:2.2
   b(steel,x+k*1.49,y,z,.6,3.65,.24)
   b(ice,x+k*1.17,y-.32,z,.054,2.65,.31)
   const g=new T.Group();root.add(g)
   block(g,steel,0,0,0,1.21,2.76,.12)
   block(g,white,0,.03,0,1.03,2.4,.14)
   block(g,dark,0,.43,0,1.1,.36,.17)
   block(g,gold,-k*.534,0,0,.068,2.72,.19)
   g.position.set(x+k*.605,y-.34,z);doors.push({g,top,k})
  }
 }
 for(const z of [2.32,5.88]){
  for(let j=0;j<9;j++){
   const y=2.6+j*1.17
   b(steel,x,y,z,3.22,.15,.085)
   for(const k of [-1,1]){
    b(ice,x+k*1.23,y,z+(z>4?-.055:.055),.26,.05,.04)
    b(steel,x+k*1.39,y+.58,z,.09,1.16,.08)
   }
   if(j%2===0)sign('L02    /    '+Math.round(y)+' m',x,y+.54,z+(z>4?-.06:.06),1.75,z>4?Math.PI:0)
  }
 }
 b(dark,x,9.4,2.2,3.6,15,.14)
 b(dark,x,5.6,6,3.6,15,.14)
 b(dark,x,16.98,4.1,3.6,.14,3.8)
 for(const y of [0,15]){
  const z=y?6:2.2
  b(dark,x,y+1.4,z,3.6,.78,.36)
  sign(y?'L02    /    返回主轴':'O1    /    起降观察台',x,y+1.36,z+(y?.2:-.2),2.95,y?0:Math.PI)
  sign(y?'O1   /   直行 46 m':'L02   /   主轴',x,y+1.36,z+(y?-.2:.2),2.8,y?Math.PI:0)
 }
 sign('L02   /   坞顶上行',x,.35,5.89,2.86,Math.PI)
 sign('L02   /   主轴下行',x,15.35,2.31,2.86)
 for(let i=0;i<12;i++){
  const z=6+(i+.5)*46/12
  b(steel,x,13.21,z,3.6,.2,46/12-.01)
  b(dark,x,16.8,z,3.6,.2,46/12)
  for(const k of [-1,1]){
   b(gold,x+.94*k,13.322,z,.056,.02,3.83)
   b(ice,x+1.2*k,16.63,z,.14,.06,3.18)
   b(steel,x+1.7*k,15,z-1.85,.2,3.67,.16)
   if(i<3)b(white,x+1.73*k,15,z,.15,3.55,46/12)
   else{
    b(dark,x+1.74*k,13.73,z,.18,.92,46/12)
    b(white,x+1.74*k,16.46,z,.18,.51,46/12)
    b(glass,x+1.74*k,15.2,z,.05,2.18,46/12)
   }
   b(steel,x+1.51*k,14.28,z,.085,.099,46/12)
   b(ice,x+1.51*k,14.22,z,.087,.033,46/12)
   if(i>3&&i%3===0)b(steel,x+1.35*k,11.52,z,.42,3.25,.86)
  }
 }
 // A sealed, load-bearing viewing floor and an exterior sliding shield.
 b(glass,313,16.91,55,12,.14,6)
 for(const u of [310,316])b(steel,u,16.89,55,.17,.2,6.1)
 b(steel,314.97,15,52,8.06,3.7,.2)
 b(steel,307.53,15,52,1.06,3.7,.2)
 b(dark,x,16.47,52,3.1,.59,.28)
 sign('O1   /   坞顶观察台',x,16.47,51.84,2.86,Math.PI)
 sign('L02   /   升降机',x,16.47,52.16,2.75)
 sign('O1    /    机库监视站',315,15.48,52.12,4.12)
 b(glass,313,13.21,55,11.93,.16,6)
 b(glass,313,15,57.97,12,3.66,.07)
 for(const k of [-1,1]){
  b(glass,313+k*5.94,15,55,.09,3.6,6)
  b(steel,313+k*5.87,15,57.88,.24,3.82,.28)
  b(steel,313+k*5.75,13.18,55,.51,.27,6)
  b(ice,313+k*5.51,13.33,55,.054,.032,5.91)
  b(white,313+k*5.65,16.68,55,.65,.25,5.99)
  b(ice,313+k*5.34,16.53,55,.13,.07,5.76)
  b(steel,313+k*5.64,11.15,52.15,.48,4,.52)
 }
 b(steel,313,16.62,57.89,12,.46,.3)
 b(ice,313,16.37,57.8,11.56,.048,.05)
 for(const k of [-1,1])b(dark,313+5.42*k,13.23,57.91,1.16,.17,.19)
 for(const u of [309.5,317.4]){
  b(gold,u,13.27,55,.047,.026,5.94)
  for(let i=0;i<12;i++)b(ice,u-.08,13.29,52.2+i*.48,.16,.02,.043)
 }
 for(const z of [52.16,57.85])for(const k of [-1,1])b(gold,313+5*k,15,z,.06,3.55,.13)
 const floor=new T.Group(),front=new T.Group();root.add(floor,front)
 for(let i=0;i<12;i++){
  AP.rect(floor,"O1","O1-B"+(i+1),"观景台底护板","O1B",1,-1,307.5+i,13,55,.995,.15,6)
  block(floor,i%3?steel:dark,307.5+i,13,55,.995,.15,6)
  AP.rect(front,"O1","O1-F"+(i+1),"观景台前护板","O1F",2,1,307.5+i,15,58.15,.995,3.78,.16)
  block(front,i%3?steel:dark,307.5+i,15,58.15,.995,3.78,.16)
 }
 return s=>{
  car.position.y=s.height
  for(const {g,k,top} of doors)g.position.x=x+k*(.605+1.212*(s.height===15*top?s.gate:0))
  floor.visible=front.visible=s.cover>0
  floor.scale.z=s.cover;floor.position.z=52*(1-s.cover)
  front.scale.y=s.cover;front.position.y=16.89*(1-s.cover)
 }
}
