// Active components adopted from reviews/hades-043/structure.js (e34c121).
import * as T from 'three'
import {batch,armour} from '../../hadesModel.js'
import {sites,legs,segments} from './intakeLayout.js'
export const ink=0x0e1a2a, navy=0x24354b, steel=0x596e85, white=0xd2dbe2, ice=0x7ee5ff, gold=0xff9c38, rust=0xd85426, jade=0x52debc, silver=0x91a4b9
export function group(p,n){
 const g=new T.Group()
 g.name=n
 p?.add(g)
 return g
}
export function part(p,n,fn){
 const g=group(p,n),b=batch(g)
 fn(b);b.finish()
 return g
}
export function housing(p,key,live=false){
 const g=group(p,'X02 · '+key)
 g.position.set(...sites[key].at)
 armour(g,live)
 return g
}
// Two independent station frames. The shoe and both pressure connectors
// are proposed interfaces. They are not parts of the in-service vessel.
export function truss(p){
 const g=group(p,'前后双桁架')
 for(const [i,[x,y]] of legs.entries()){
  const d=i?1:-1
  part(g,i?'后支座':'前支座',b=>{
   b.box(navy,x,y,-13.58,3.16,2.64,.56)
   b.box(silver,x,y,-14.06,2.68,2.38,.42)
   b.box(rust,x,y,-14.43,2.4,2.07,.34)
   b.box(navy,x,y,-15.4,2.2,2.1,1.64)
   const top=[[x,y,-15],[x,-13.6,-21],[x,-13.35,-28],[x,-13.3,-35],[x,-13.3,-45]]
   const bot=[[x,y,-15],[x,-17.15,-21],[x,-18.4,-28],[x,-19.1,-35],[x,-19.9,-45]]
   for(let k=1;k<5;k++){
    b.beam(steel,top[k-1],top[k],1.63,1.04)
    b.beam(navy,bot[k-1],bot[k],1.5,1.35)
    b.beam(steel,top[k],bot[k],1.48,.95)
    if(k>1)b.beam(silver,top[k-1],bot[k],.93,.83)
    for(const [j,h] of [top,bot].entries()){
     const off=([u,v,w])=>[u+d*.74,v,w]
     b.beam(j?steel:silver,off(h[k-1]),off(h[k]),.12,.55)
     b.box(k===4?rust:navy,...h[k],2.04,1.45,1.16)
     b.put(j?rust:silver,new T.CylinderGeometry(.39,.39,.33,10).rotateZ(Math.PI/2),x+d*1.09,h[k][1],h[k][2])
     b.box(ice,x+d*1.04,h[k][1]+.41,h[k][2],.12,.1,.57)
    }
   }
   for(const dy of [-19.9,-13.3]){
    b.box(rust,x,dy,-44.5,2.45,2.34,2.72)
    b.box(silver,x,dy,-45.28,2.5,2.47,.46)
   }
  })
 }
 part(g,'横向联结',b=>{
  for(const z of [-28,-35]){
   b.box(steel,316,z===-28?-18.4:-19.1,z,31.5,.74,1.04)
   for(const x of [303.5,310,322,328.5])b.box(rust,x,z===-28?-18.4:-19.1,z,1.15,.91,1.32)
  }
  b.beam(navy,[300.25,-18.4,-28],[331.75,-19.1,-35],.64)
  b.beam(navy,[331.75,-18.4,-28],[300.25,-19.1,-35],.64)
 })
 return g
}
export function sealed(p,path,size,hue,n){
 return part(p,n,b=>{
  for(const [x,y,z,w,h,d] of segments(path,size)){
   b.box(steel,x,y,z,w,h,d)
   if(d>2){
    b.box(navy,x,y+h*.42,z,w,.15*h,d)
    b.box(hue,x,y+h*.49,z,.38*w,.02*h,d)
    for(let i=1.35;i<d;i+=2.7)b.box(ink,x,y,z-d/2+i,w,h,.15)
   }
  }
 })
}
