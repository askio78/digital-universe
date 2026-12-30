import * as AP from './armourPlates.js'
import * as T from 'three'
import {mergeGeometries} from 'three/addons/utils/BufferGeometryUtils.js'
import {zones,variants,links} from './hades.js'
const dark=0x233341,iron=0x576978,plate=0x91a0a8,red=0xa33728,hot=0xff9c38,ice=0x7ee5ff,black=0x111e29
const paints=new Map()
const V=p=>new T.Vector3(...p)
export function batch(parent){
 const groups=new Map()
 function put(c,geo,x,y,z,q){
  const g=geo.index?geo.toNonIndexed():geo
  g.deleteAttribute('uv')
  if(q)g.applyQuaternion(q)
  g.translate(x,y,z)
  if(!groups.has(c))groups.set(c,[])
  groups.get(c).push(g);return g
 }
 const box=(c,x,y,z,w,h,d)=>put(c,new T.BoxGeometry(w,h,d),x,y,z)
 // Bevelled plan and shoulders, Y vertical.
 function slab(c,x,y,z,w,h,d,r){
  const a=w/2,b=d/2,s=Math.min(.32,h*.17)
  const shape=new T.Shape()
  for(const [i,[u,v]] of [[a-r,b],[-a+r,b],[-a,b-r],[-a,r-b],[r-a,-b],[a-r,-b],[a,r-b],[a,b-r]].entries()){
   if(i)shape.lineTo(u-Math.sign(u)*s,v-Math.sign(v)*s)
   else shape.moveTo(u-s,v-s)
  }
  shape.closePath()
  return put(c,new T.ExtrudeGeometry(shape,{depth:h-2*s,bevelThickness:s,bevelSize:s,bevelSegments:1}).rotateX(-Math.PI/2),x,y-h/2+s,z)
 }
 function beam(c,a,b,w,d=w){
  const dir=V(b).sub(V(a)),q=new T.Quaternion().setFromUnitVectors(new T.Vector3(0,1,0),dir.clone().normalize())
  put(c,new T.BoxGeometry(w,dir.length(),d),...V(a).lerp(V(b),.5).toArray(),q)
 }
 function finish(){
  for(const [color,all] of groups){
   if(!paints.has(color))paints.set(color,new T.MeshStandardMaterial({color,metalness:.34,roughness:.58,emissive:[hot,ice].includes(color)?color:0}))
   parent.add(new T.Mesh(mergeGeometries(all),paints.get(color)))
  }
 }
 return {slab,box,beam,put,finish,parent}
}
function placard(parent){
 const cv=document.createElement('canvas');cv.width=1024;cv.height=192
 const ctx=cv.getContext('2d')
 ctx.fillStyle='#182630';ctx.fillRect(0,0,1024,192)
 ctx.fillStyle='#ff8838';ctx.fillRect(0,0,34,192)
 ctx.font='bold 123px sans-serif';ctx.fillStyle='#e2e7e5';ctx.fillText('X02   /   HADES',73,140,906)
 const map=new T.CanvasTexture(cv);map.colorSpace=T.SRGBColorSpace;map.anisotropy=4
 const m=new T.MeshBasicMaterial({map}),geo=new T.PlaneGeometry(16,3)
 for(const s of [-1,1]){
  const side=new T.Mesh(geo,m)
  side.position.set(0,4,17.85*s);side.rotation.y=s===1?0:Math.PI;parent.add(side)
  const face=new T.Mesh(geo,m)
  face.position.set(0,11.04*s,1);face.rotation.x=-s*Math.PI/2;if(s<0)face.rotateZ(Math.PI);parent.add(face)
 }
}
export function armour(parent,live=false){
 const {slab,box,put,finish}=batch(parent)
 if(live)slab(dark,0,-3.34,0,38,13.32,34,5)
 else slab(dark,0,0,0,38,20,34,5)
 for(const s of [-1,1]){
  if(!live||s<0){
   slab(iron,0,s*5.4,0,39.3,7.2,35.4,5.3)
   slab(red,0,s*8.2,0,39.5,1,35.6,5.3)
  }else{
   // Hollow upper storey. The inboard face receives the two personnel
   // galleries, the new box rail and an independently blanked sleeve.
   for(const c of [-1,1]){
    box(iron,c*19.5,6.19,0,.38,5.71,24.4)
    box(red,c*19.68,8.2,0,.13,1,24.3)
    for(const d of [-1,1])for(const [t,y,h,r] of [[iron,6.19,5.71,0],[red,8.2,1,.14]]){
     const a=new T.Vector3(c*19.5,y,d*12.06),b=new T.Vector3(c*14.05,y,d*17.54)
     const v=b.clone().sub(a)
     const q=new T.Quaternion().setFromAxisAngle(new T.Vector3(0,1,0),-Math.atan2(v.z,v.x))
     put(t,new T.BoxGeometry(v.length()+.25,h,.33),(a.x+b.x)/2+r*c,y,(a.z+b.z)/2+r*d,q)
    }
   }
   box(iron,0,6.19,-17.55,28.4,5.71,.33)
   box(red,0,8.2,-17.72,28.4,1,.15)
   for(const [a,b] of [[-14.18,-13.12],[-9.88,-7.60],[-6.76,-.5],[2.74,6.16],[6.84,14.18]]){
    box(iron,(a+b)/2,6.19,17.55,b-a,5.71,.33)
    box(red,(a+b)/2,8.2,17.72,b-a,1,.15)
   }
   for(const x of [-11.5,1.12]){
    box(dark,x,4.26,17.55,3.24,1.84,.34)
    box(red,x,8.95,17.55,3.24,.27,.36)
   }
   box(iron,-7.18,7.75,17.55,.84,2.84,.33)
   box(iron,-7.18,4.39,17.55,.84,2.1,.33)
   box(iron,6.5,7.36,17.55,.68,3.58,.33)
   box(iron,6.5,4.03,17.55,.68,1.37,.33)
  }
  AP.cap(parent,"HX",s>0?"HX-T":"HX-B",s>0?"上盖":"下盖","HX"+s,slab(plate,0,s*9.77,0,36,1.5,33,5),s)
  slab(dark,0,s*10.58,0,20,.76,25,2)
  for(const k of [-1,1]){
   slab(iron,k*12.6,s*10.59,0,4.6,.8,23,1.2)
   box(dark,12.6*k,s*10.96,0,3.7,.07,15)
   for(let j=-6;j<=6;j++)box(plate,12.6*k,s*11,j,3.5,.06,.32)
   for(const z of [-10,10])box(hot,k*12.6,s*11,z,2,.09,.28)
   box(iron,0,s*10.97,k*8,15,.08,4)
   box(red,0,s*10.99,k*10.4,15,.05,.52)
   box(black,k*19.7,0,s*6,.56,15,5)
   for(let j=-5;j<=5;j++)box(iron,k*19.98,j*1.22,s*6,.09,.5,4.5)
   for(const h of [-1,1]){
    if(live&&s>0&&h>0&&k<0)continue
    AP.rect(parent,"HX","HX-"+AP.side(s)+(k>0?"A":"F")+(h>0?"U":"D"),"接收舱侧板","HX-side"+s,2,s,11.5*k,h*4.9,s*17.8,3,5,.36)
    box(plate,11.5*k,h*4.9,s*17.8,3,5,.36)
    box(red,11.5*k,h*4.9,s*18,1.2,5,.06)
    box(hot,k*8,h*1.46,s*17.77,2,.19,.18)
   }
   box(iron,k*19.3,0,s*10,1.25,16,2)
   box(hot,k*19.96,0,s*10,.08,5,.3)
  }
  box(black,0,-4.8,s*17.74,15,3,.22)
  for(let j=-6;j<=6;j++)box(iron,j*1.1,-4.8,s*17.87,.58,2.7,.1)
  box(ice,0,.4,s*17.14,13,.19,.16)
 }
 finish();placard(parent)
}
export function cradle(g,id){
 const [cx,y,z]=variants[id].at
 const {box,beam,finish}=batch(g)
 for(const [name,points] of Object.entries(links(id))){
  const w={crew:2.6,cargo:1.35,pipe:.69}[name]
  for(let i=1;i<points.length;i++){
   beam(name==='crew'?iron:dark,points[i-1],points[i],w)
   box(iron,...points[i],w+.4,w+.4,w+.4)
  }
 }
 for(const s of [-1,1]){
  const x=cx+s*15
  const pivot=id==='B'?-12:12,end=id==='B'?z+15:z-12
  const foot=[x,y+8,end],top=[x,-11,pivot]
  box(iron,...top,5,5,6)
  beam(dark,top,foot,3.4,4)
  beam(plate,[x+1.6*s,-11,pivot],[x+1.6*s,y+8,end],.64,3.25)
  beam(iron,[x,-6,pivot],[x,y-3,end],2.2)
  box(red,...foot,4.2,4.3,5.5)
  box(hot,x,y+10.2,end,3,.16,4)
  if(id==='B')beam(iron,[x,-12,-13],[x,y-4,end],1.4)
  else beam(iron,[x,-12,pivot],[x,y+7,z+9],2)
 }
 finish()
}
export function deck(g,i){
 const {slab,box,beam,finish}=batch(g)
 const extra=i===3
 slab(dark,0,-2.75,0,extra?26:39,1,extra?26:35,4)
 const c=j=>zones[j][2]
 if(i===0){
  slab(c(0),-7,-2.14,0,19,.24,26,2)
  for(let j=0;j<3;j++){
   const x=-13+5.6*j
   box(iron,x,0,3,4,4.3,14)
   for(const z of [-3,9])box(dark,x,0,z,3.6,3.7,1.4)
   box(ice,x,2.2,3,2.6,.17,8)
  }
  slab(plate,9,0,-6,13,4.5,11,2)
  box(dark,9,1,-11.5,9,1.6,.22)
  box(ice,9,1,-11.62,8,.9,.07)
  for(const x of [4,9,14]){
   box(iron,x,-1,7,3.5,2.4,10)
   box(c(0),x,.27,7,2,.24,8)
  }
 }else if(i===1){
  for(let j=1;j<=3;j++){
   const x=(j-2)*12
   slab(c(j),x,-2,0,10,.48,25,1.8)
   if(j===1){
    for(const z of [-7,0,7]){
     slab(iron,x,.16,z,6.5,4.2,6.5,2)
     slab(c(1),x,2.35,z,5,.6,5,1.5)
    }
   }else if(j===2){
    box(iron,0,-.9,0,6,1.7,22)
    for(const z of [-7,0,7]){
     box(dark,0,.3,z,4,1.4,3)
     for(const s of [-1,1])beam(c(2),[s*4,-2,z],[s*2,2.4,z],1.25)
    }
   }else{
    slab(iron,x,.25,0,8,4.4,19,1.5)
    for(const z of [-6,0,6])box(c(3),x,2.5,z,6,.32,2)
   }
  }
 }else{
  const u=extra?.78:1
  if(extra)for(const s of [-1,1]){
   box(dark,s*12,1,0,1.6,6.7,19)
   for(const k of [-1,1]){
    box(red,s*12,2,k*7,2,3.6,3)
    box(hot,s*13.02,2,k*7,.1,.29,2.5)
   }
  }
  box(iron,0,-1.9,0,31*u,.6,5)
  for(const s of [-1,1]){
   box(hot,0,-1.54,2*s,29*u,.17,.28)
   for(let j=0;j<6;j++){
    const x=(j-2.5)*5*u,z=s*8*u
    slab(iron,x,-.08,z,4.6*u,4.3,9*u,.72)
    box(extra?hot:c(4),x,2.12,z,3.1*u,.2,7*u)
    box(black,x,2.29,z,2.8*u,.18,1.5)
   }
  }
 }
 finish()
}
