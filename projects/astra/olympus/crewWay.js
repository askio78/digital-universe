import {pilot,borePanel,serviceGap} from './pilotSpec.js'
import {station} from './waterStation.js'
import {destinations} from './delivery.js'
import {lookout} from './lookout.js'
import {maintenance,hatches,clearShop} from './maintenance.js'
import * as T from 'three'
import {analysisRoom,clearLab} from './analysisRoom.js'
export const entry=313,span=[238,394],gates=[-4.6,-14.2],links=[313,245,387],seams=[290,342]
export const nearest=x=>links.reduce((a,b)=>Math.abs(x-a)<=Math.abs(x-b)?a:b)
export const inWay=p=>p.y===0&&p.z< -1.2&&p.x>=span[0]&&p.x<=span[1]&&(p.z<=-16.5||Math.abs(p.x-nearest(p.x))<1.8)
export function walkway(xport,escape){
 const open=Array(6).fill(0),doors=[0,0,0],bulk=[0,0]
 function tick(p,dt){
  const here=inWay(p)
  const slide=(arr,i,on)=>arr[i]+=T.MathUtils.clamp(Number(on)-arr[i],-dt*1.5,dt*1.5)
  for(const [i,[x,z]] of hatches.entries())slide(doors,i,api.bypass?.on()?api.bypass.hatch(i,here?p:null):here&&Math.abs(p.x-x)<2.5&&Math.abs(p.z-z)<3.3)
  if(api.bypass?.doors(p,dt))return
  for(const [j,x] of links.entries())for(const [i,z] of gates.entries()){
   const n=j*2+i
   slide(open,n,here&&Math.abs(p.x-x)<1.8&&Math.abs(p.z-z)<3&&open[j*2+1-i]===0)
  }
  seams.forEach((x,i)=>slide(bulk,i,here&&Math.abs(p.x-x)<4&&p.z<=-16.5&&p.z>=-20.5))
 }
 function valid(x,z){
  if(escape?.clear(x,z))return true
  if(escape?.upper())return false
  if(z>=-1.2)return z<=1.2
  if(z< -19.98)return xport?.upperClear(x,z)|| (x>=337?clearShop(x,z,doors):clearLab(x,z,doors[2]))
  if(z<=-16.98){
   if(x<span[0]+.58||x>span[1]-.58)return false
   return seams.every((a,i)=>Math.abs(x-a)>.49||bulk[i]>.9&&Math.abs(z+18.5)<1.28)
  }
  const link=nearest(x),j=links.indexOf(link)
  if(Math.abs(x-link)>1.25)return false
  return gates.every((a,i)=>Math.abs(z-a)>.5||Math.abs(x-link)+.32<=open[j*2+i]*1.08)
 }
 function move(p,dx,dz){
  if(escape?.state.trip)return
  const n=Math.max(1,Math.ceil(Math.hypot(dx,dz)/.04))
  for(let k=0;k<n;k++){
   if(valid(p.x+dx/n,p.z))p.x+=dx/n
   if(valid(p.x,p.z+dz/n))p.z+=dz/n
  }
  xport?.call()
 }
 const api={open,doors,bulk,tick,move}
 return api
}
export function buildWay(withX02=false,forge=false,section=false){
 const root=new T.Group(),cube=new T.BoxGeometry(),batch=new Map()
 root.name='G01 / 右舷船员外廊'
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
  b(dark,316,1.8*s,-18.5,156,.2,4)
  b(steel,316+77.89*s,0,-18.5,.22,3.55,4)
  b(white,316+77.72*s,0,-18.5,.12,3.36,2.84)
  for(const z of [-19.63,-17.37])b(orange,316+77.62*s,0,z,.11,3.35,.13)
  sign(s<0?'舰首   /   238 m':'舰尾   /   394 m',316+77.6*s,-.06,-18.5,2.13,-s*Math.PI/2)
 }
 const windows=withX02?[[295,303.12],[305.88,315.74],[318.50,337]]:[[295,337]]
 for(const [l,r] of [[238,275],...windows,[357,394]]){
  const x=(l+r)/2,w=r-l
  for(const s of [-1,1]){
   b(steel,x,s*1.39,-20.4,w,.65,.2)
   b(cyan,x,s*1.08,-20.26,w-.1,.047,.09)
  }
  b(glass,x,0,-20.41,w,2.21,.055)
  b(steel,x,-.9,-20.13,w-.1,.086,.13)
  for(let a=l+.12;a<r;a+=4){
   b(steel,a,0,-20.32,.19,3.64,.36)
   b(orange,a,.7,-20.11,.18,.44,.05)
  }
 }
 for(const [l,r] of [[238,243.2],[246.8,311.2],[314.8,385.2],[388.8,394]])b(steel,(l+r)/2,0,-16.57,r-l,3.6,.14)
 for(let i=0;i<39;i++){
  const x=240+i*4,a=nearest(x)
  b(steel,x,-1.69,-18.5,3.94,.038,3.18)
  b(white,x,1.61,-18.5,3.93,.16,2.47)
  b(dark,x,1.51,-18.5,3.42,.08,.53)
  b(cyan,x,1.45,-18.5,3.08,.05,.19)
  b(cyan,x,-1.66,-19.79,3.75,.012,.038)
  b(orange,x,-1.66,-17.24,3.96,.012,.053)
  if(Math.abs(x-a)<4)continue
  b(white,x,.09,-16.72,3.84,2.93,.15)
  b(dark,x,-.63,-16.83,3.91,.21,.11)
  b(orange,x,-.63,-16.91,3.55,.047,.05)
  b(cyan,x,-1.45,-16.79,3.65,.062,.14)
  if(x===284||x===340)sign(x===284?'M01   /   分析':'M02   /   维修',x,.25,-16.82,2.8,Math.PI)
  else if(i%3===0)sign((x<a?'←   ':'→   ')+'主轴    '+Math.abs(x-a)+' m',x,.25,-16.82,2.02,Math.PI)
 }
 const shutters=seams.map((x,i)=>{
  for(const s of [-1,1]){
   b(steel,x,0,-18.5+s*1.81,.28,3.6,.38)
   b(cyan,x,0,-18.5+s*1.6,.31,3.22,.045)
   const name=i?(s>0?'后段   /   387':'中段   /   313'):(s>0?'中段   /   313':'前段   /   245')
   sign(name,x-s*.23,1.26,-18.5,2.37,-s*Math.PI/2)
  }
  b(dark,x,1.39,-18.5,.44,.87,3.65)
  const door=new T.Group();root.add(door)
  for(let k=0;k<10;k++){
   const m=new T.Mesh(cube,new T.MeshStandardMaterial({color:k===0?orange:k%2?steel:dark}))
   m.scale.set(.16,.269,3.24);m.position.y=-.135-.27*k;door.add(m)
  }
  door.position.set(x,.99,-18.5)
  return door
 })
 const leaves=[]
 for(const a of links){
  for(const s of [-1,1]){
   b(steel,a,1.8*s,-9.25,3.6,.2,14.5)
   b(steel,a+s*1.73,0,-9.25,.14,3.6,14.5)
   b(cyan,a+s*1.38,1.55,-9.25,.095,.06,14.5)
   b(orange,a+s*.96,-1.687,-9.25,.052,.018,14.5)
   for(let i=0;i<7;i++){
    const z=-3.1-2*i
    b(white,a+1.61*s,.11,z,.12,2.98,1.86)
    b(dark,a+1.51*s,-.72,z,.14,.16,1.99)
    b(cyan,a+1.47*s,-1.46,z,.08,.052,1.7)
   }
  }
  b(cyan,a,-1.653,-17.24,2.24,.015,.085)
  b(dark,a,1.32,-16.68,3.65,.69,.37)
  sign('主轴   /   '+a+' m',a,1.32,-16.89,2.87,Math.PI)
  sign('G01   /   '+a+' m',a,1.25,-2.05,3.06)
  b(dark,a,1.3,-2.2,3.58,.8,.23)
  for(const x of [a-2.5,a+2.5])b(steel,x,0,-2.23,1.4,3.6,.15)
  leaves.push(...gates.map((z,i)=>{
   b(dark,a,1.36,z,3.47,.75,.36)
   sign('G01   /   0'+(i+1),a,1.31,z+.2,2.23)
   sign('返回主轴',a,1.31,z-.2,2.22,Math.PI)
   return [-1,1].map(s=>{
    b(steel,a+s*1.4,-.35,z,.67,2.7,.52)
    b(cyan,a+s*1.14,-.28,z+.28,.06,2.38,.04)
    const g=new T.Group();root.add(g)
    for(const [c,x,y,w,h,d] of [[steel,0,0,1.08,2.72,.14],[white,0,.09,.88,2.1,.16],[dark,0,.4,.87,.31,.18],[orange,-s*.48,0,.063,2.7,.2]]){
     const m=new T.Mesh(cube,new T.MeshStandardMaterial({color:c}))
     m.position.set(x,y,0);m.scale.set(w,h,d);g.add(m)
    }
    g.position.set(a+s*.54,-.35,z);return g
   })
  }))
 }
 if(section)return finish()
 // Fixed service run above the pressure ceiling. The swivel is on R02.
 b(steel,431,2.24,-13.27,.114,.114,26.54)
 b(steel,359.83,2.24,-26.54,142.34,.114,.114)
 const blanks=new T.Group()
 blanks.name='M02 / 试验段穿舱封板'
 root.add(blanks)
 function blank(c,x,y,z,w,h,d){
  const m=new T.Mesh(cube,new T.MeshStandardMaterial({color:c,metalness:.24,roughness:.55}))
  m.position.set(x,y,z);m.scale.set(w,h,d);blanks.add(m)
 }
 const [cx,,cz]=pilot[0]
 function shopPlate(c,x,y,z,w,h,d){
  if(y<-.6&&Math.abs(x-cx)+serviceGap<w/2&&Math.abs(z-cz)+serviceGap<d/2){
   borePanel(b,blank,c,x,y,z,w,h,d,cx,cz,serviceGap)
  }else b(c,x,y,z,w,h,d)
 }
 const receivers=[1,2].map(i=>{
  const {x,z}=destinations[i]
  b(steel,x,1.86,z,.071,.85,.071)
  return station(root,i,i===2?blank:null)
 })
 const syncRoof=lookout(root,b,sign,glass)
 const syncLab=analysisRoom(root,b,sign)
 const syncShop=maintenance(root,shopPlate,sign,glass,forge)
 return finish()
 function finish(){
 for(const [c,ms] of batch){
  const mat=c===glass?c:c===cyan?new T.MeshBasicMaterial({color:c}):new T.MeshStandardMaterial({color:c,metalness:.24,roughness:.55})
  const mesh=new T.InstancedMesh(cube,mat,ms.length)
  ms.forEach((m,i)=>mesh.setMatrixAt(i,m));root.add(mesh)
 }
 root.traverse(o=>o.layers.enable(1))
 const rooms=section?{}:{openPilot(){blanks.removeFromParent();return blanks.children.length},water:s=>receivers.forEach(fn=>fn(s)),syncRoof,syncShop,syncLab}
 return {root,...rooms,sync(open,bulk){
  shutters.forEach((g,i)=>g.scale.y=Math.max(.01,1-bulk[i]))
  leaves.forEach((pair,i)=>pair.forEach((m,k)=>m.position.x=links[i>>1]+(2*k-1)*(.54+1.09*open[i])))
 }}
}
}
