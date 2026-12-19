import {maintenance,hatches,clearShop,inShop} from './maintenance.js'
import * as T from 'three'
export const entry=313,span=[290,342],gates=[-4.6,-14.2]
export const inWay=p=>p.y===0&&p.z< -1.2&&(p.x>=290&&p.x<=342||inShop(p))
export function walkway(){
 const open=[0,0],doors=[0,0]
 function tick(p,dt){
  for(const [i,[x,z]] of hatches.entries()){
   const target=Number(inWay(p)&&Math.abs(p.x-x)<2.5&&Math.abs(p.z-z)<3.3)
   doors[i]+=T.MathUtils.clamp(target-doors[i],-dt*1.5,dt*1.5)
  }
  for(const [i,z] of gates.entries()){
   const target=Number(inWay(p)&&Math.abs(p.x-entry)<1.8&&Math.abs(p.z-z)<3)
   open[i]+=T.MathUtils.clamp(target-open[i],-dt*1.45,dt*1.45)
  }
 }
 function valid(x,z){
  if(z>=-1.2)return z<=1.2
  if(z< -19.98&&x>=337)return clearShop(x,z,doors)
  if(z<=-16.98)return z>=-19.98&&x>=290.58&&x<=341.42
  if(Math.abs(x-entry)>1.25)return false
  return gates.every((a,i)=>Math.abs(z-a)>.5||Math.abs(x-entry)+.32<=open[i]*1.08)
 }
 function move(p,dx,dz){
  const n=Math.max(1,Math.ceil(Math.hypot(dx,dz)/.04))
  for(let i=0;i<n;i++){
   if(valid(p.x+dx/n,p.z))p.x+=dx/n
   if(valid(p.x,p.z+dz/n))p.z+=dz/n
  }
 }
 return {open,doors,tick,move}
}
export function buildWay(){
 const root=new T.Group(),cube=new T.BoxGeometry(),batch=new Map()
 root.name='G01 / 右舷船员外廊 · 中段'
 const dark=0x122233,steel=0x415569,white=0xb4c4ca,cyan=0x78edff,orange=0xf18138
 const glass=new T.MeshStandardMaterial({color:0x91c0de,opacity:.075,transparent:true,depthWrite:false})
 function b(c,x,y,z,w,h,d){
  if(!batch.has(c))batch.set(c,[])
  batch.get(c).push(new T.Matrix4().makeScale(w,h,d).setPosition(x,y,z))
 }
 function sign(t,x,y,z,w,a=0){
  const cv=document.createElement('canvas');cv.width=768;cv.height=128
  const g=cv.getContext('2d');g.fillStyle='#0b2032';g.fillRect(0,0,768,128)
  g.fillStyle='#8ceaff';g.fillRect(0,0,12,128);g.fillStyle='#ecf8ff';g.font='bold 78px sans-serif';g.textAlign='center';g.fillText(t,384,93,710)
  const tex=new T.CanvasTexture(cv);tex.colorSpace=T.SRGBColorSpace
  const m=new T.Mesh(new T.PlaneGeometry(w,w/6),new T.MeshBasicMaterial({map:tex}))
  m.position.set(x,y,z);m.rotation.y=a;root.add(m)
 }
 for(const s of [-1,1]){
  b(dark,316,1.8*s,-18.5,52,.2,4)
  b(steel,313,1.8*s,-9.25,3.6,.2,14.5)
  b(steel,313+s*1.73,0,-9.25,.14,3.6,14.5)
  b(cyan,313+s*1.38,1.55,-9.25,.095,.06,14.5)
  b(orange,313+s*.96,-1.687,-9.25,.052,.018,14.5)
  b(steel,313.5,s*1.39,-20.4,47,.65,.2)
  b(cyan,313.5,s*1.08,-20.26,46.8,.047,.09)
  b(steel,316+25.89*s,0,-18.5,.22,3.55,4)
  b(white,316+25.72*s,0,-18.5,.12,3.36,2.84)
  for(const z of [-19.63,-17.37])b(orange,316+25.62*s,0,z,.11,3.35,.13)
  sign(s<0?'前段   /   封闭':'后段   /   封闭',316+25.6*s,-.06,-18.5,2.13,-s*Math.PI/2)
  for(let i=0;i<7;i++){
   const z=-3.1-2*i
   b(white,313+1.61*s,.11,z,.12,2.98,1.86)
   b(dark,313+1.51*s,-.72,z,.14,.16,1.99)
   b(cyan,313+1.47*s,-1.46,z,.08,.052,1.7)
  }
 }
 b(glass,313.5,0,-20.41,47,2.21,.055)
 b(steel,313.5,-.9,-20.13,46.8,.086,.13)
 b(steel,300.6,0,-16.57,21.2,3.6,.14)
 b(steel,328.4,0,-16.57,27.2,3.6,.14)
 for(let i=0;i<13;i++){
  const x=292+i*4
  b(steel,x,-1.69,-18.5,3.94,.038,3.18)
  b(white,x,1.61,-18.5,3.93,.16,2.47)
  b(dark,x,1.51,-18.5,3.42,.08,.53)
  b(cyan,x,1.45,-18.5,3.08,.05,.19)
  if(x<340)b(steel,x-2,0,-20.32,.19,3.64,.36)
  if(x<340)b(orange,x-2,.7,-20.11,.18,.44,.05)
  if(x<340)b(cyan,x,-1.66,-19.79,3.75,.012,.038)
  if(x!==312)b(orange,x,-1.66,-17.24,3.96,.012,.053)
  else b(cyan,313,-1.653,-17.24,2.24,.015,.085)
  if(Math.abs(x-313)<4)continue
  b(white,x,.09,-16.72,3.84,2.93,.15)
  b(dark,x,-.63,-16.83,3.91,.21,.11)
  b(orange,x,-.63,-16.91,3.55,.047,.05)
  b(cyan,x,-1.45,-16.79,3.65,.062,.14)
  if(i%2===0)sign((x<313?'→   ':'←   ')+'G01    '+Math.abs(x-313)+' m',x,.25,-16.82,2.02,Math.PI)
 }
 b(dark,313,1.32,-16.68,3.65,.69,.37)
 sign('主轴   /   D01',313,1.32,-16.89,2.87,Math.PI)
 sign('G01   /   船员外廊',313,1.25,-2.05,3.06)
 b(dark,313,1.3,-2.2,3.58,.8,.23)
 for(const x of [310.5,315.5])b(steel,x,0,-2.23,1.4,3.6,.15)
 const leaves=gates.map((z,i)=>{
  b(dark,313,1.36,z,3.47,.75,.36)
  sign('G01   /   0'+(i+1),313,1.31,z+.2,2.23)
  sign('返回主轴',313,1.31,z-.2,2.22,Math.PI)
  return [-1,1].map(s=>{
   b(steel,313+s*1.4,-.35,z,.67,2.7,.52)
   b(cyan,313+s*1.14,-.28,z+.28,.06,2.38,.04)
   const g=new T.Group();root.add(g)
   for(const [c,x,y,w,h,d] of [[steel,0,0,1.08,2.72,.14],[white,0,.09,.88,2.1,.16],[dark,0,.4,.87,.31,.18],[orange,-s*.48,0,.063,2.7,.2]]){
    const m=new T.Mesh(cube,new T.MeshStandardMaterial({color:c}))
    m.position.set(x,y,0);m.scale.set(w,h,d);g.add(m)
   }
   g.position.set(313+s*.54,-.35,z);return g
  })
 })
 const syncShop=maintenance(root,b,sign,glass)
 b(steel,333.8,0,-20.32,.16,3.3,.2)
 sign(root,'M02    →    O2',338.24,.25,-16.85,2.95,Math.PI)
 for(const [c,ms] of batch){
  const mat=c===glass?c:c===cyan?new T.MeshBasicMaterial({color:c}):new T.MeshStandardMaterial({color:c,metalness:.24,roughness:.55})
  const mesh=new T.InstancedMesh(cube,mat,ms.length)
  ms.forEach((m,i)=>mesh.setMatrixAt(i,m));root.add(mesh)
 }
 root.traverse(o=>o.layers.enable(1))
 return {root,syncShop,sync(open){leaves.forEach((pair,i)=>pair.forEach((m,k)=>m.position.x=313+(2*k-1)*(.54+1.09*open[i]))) }}
}
