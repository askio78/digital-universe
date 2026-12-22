// Load paths flanking the commissioned B1 lane. All coordinates are in hull metres.
// Keep the service deck, lift enclosure, load frames and adapters independently removable.
import * as T from 'three'
import {batch} from './hadesModel.js'
import {neck} from './harbour.js'
const steel=0x697f8c,blue=0x314963,ink=0x152a3a,white=0xcfd6d5,silver=0x9bafbd,ice=0x7ee5ff,hot=0xff9c38,rust=0xcd4e19
function part(parent,name,make){
 const g=new T.Group()
 g.name=name;parent.add(g)
 const b=batch(g);make(b);b.finish()
 return g
}
function bolt(b,x,y,z,d,r=.43){
 for(const [c,a,h] of [[ink,r,.18],[silver,r*.64,.28],[hot,r*.26,.32]]){
  b.put(c,new T.CylinderGeometry(a,a,h,8).rotateX(Math.PI/2),x,y,z+d*h*.5)
 }
}
export function buildNeck(parent){
 const body=new T.Group()
 body.name='母港短颈';parent.add(body)
 const {top,legs,shaft,shopY}=neck
 // Shouldered saddle plates divide the load fore/aft of the transverse line.
 // Positive Z is the D01 end: the shoulder stops short of the receiving cell.
 for(const [i,x] of legs.entries()){
  const d=i?1:-1
  part(body,i?'后承力架':'前承力架',b=>{
   b.slab(blue,x,-6.85,0,6.3,3.15,8.25,1.1)
   b.slab(steel,x,-8.32,0,7,1.04,8.32,.91)
   b.slab(ink,x,-8.91,0,6.66,.43,7.64,.93)
   for(const s of [-1,1]){
    const z=s*3.25
    b.beam(steel,[x,-8.91,z],[x+1.22*d,top-.62,4.8*s],2.25,2.1)
    b.beam(blue,[x-1.82*d,-8.96,z],[x+.72*d,top-.52,4.8*s],1.45,1.55)
    b.slab(rust,x,-9.45,z,5.73,.61,2.26,.36)
    const foot=316+d*17
    b.beam(blue,[x,-19.44,s*4.2],[foot,-27.7,s*4.2],3.4,3.23)
    b.beam(steel,[x-4*d,-19.4,4.2*s],[foot,-26.3,4.2*s],2.02,2.22)
    b.beam(silver,[x,-20.1,5.84*s],[foot,-26.02,s*5.84],2.2,.42)
    b.slab(ink,foot,-24.78,4.2*s,6.1,1.26,4.69,.62)
    b.slab(rust,foot,-24.23,4.2*s,5.97,.49,4.51,.54)
    for(const j of [-1,1])bolt(b,foot+j*1.9,-24.84,s*6.55,s,.38)
   }
   for(const y of [-10.12,-11.23,-12.34]){
    const q=(-y-9)/4.35
    b.slab(blue,x+.94*q*d,y,0,4.22,.5,8+q*3.1,.35)
   }
  })
 }
 part(body,'短颈承力肋与快拆座',b=>{
  // Headers sit outboard of the sealed walkable volume, including both end stations.
  for(const d of [-1,1]){
   const z=6.1*d
   for(const y of [top-.46,-19.47]){
    b.slab(blue,316,y,z,31.4,.92,1.58,.59)
    b.box(silver,316,y,z+d*.81,29,.26,.11)
   }
   for(let i=0;i<8;i++){
    const x=302+4*i
    b.box(steel,x,-16.42,z,1,5.9,1.34)
    for(const y of [top-.55,-19.4]){
     b.box(ink,x,y,z,.98,1.17,1.99)
     bolt(b,x,y,z+d,d,.37)
    }
    if(i===7)continue
    b.beam(steel,[x,-18.94,z],[x+4,-13.96,z],.64,1.04)
    b.beam(blue,[x,-13.96,z],[x+4,-18.94,z],.64,1.04)
    b.box(rust,x+2,-16.45,z,1.09,1.12,1.48)
    bolt(b,x+2,-16.45,z+d*.74,d)
   }
  }
  for(const x of [302,306,310,314,322,326,330]){
   for(const y of [top-.44,-19.52])b.box(steel,x,y,0,.95,.75,12.26)
  }
 })
 part(body,'检修层外壳',b=>{
  for(const z of [-2.85,2.85]){
   // Keep the shaft opening clear on the starboard side.
   for(const [l,r] of z<0?[[301.88,315.65],[320.35,330.12]]:[[301.88,330.12]]){
    b.box(ink,(l+r)/2,shopY,z,r-l,4.02,.22)
    for(const y of [shopY-1.53,shopY+1.6])b.box(silver,(l+r)/2,y,z,r-l,.52,.66)
    for(let a=l+.5;a<=r-1;a+=1.98)b.box(ice,a+.44,shopY+.14,z*1.046,1.26,.56,.14)
   }
  }
  for(const y of [shopY-1.93,shopY+1.97])b.slab(blue,316,y,0,29,.32,5.96,.56)
  for(const d of [-1,1]){
   b.slab(blue,316+14.5*d,shopY,0,2.26,4.28,6.55,.41)
   b.box(white,316+15.66*d,shopY,0,.28,3.66,5.7)
   b.box(rust,316+15.83*d,shopY,0,.14,3.55,1.42)
   for(const z of [-2.13,2.13])b.box(ice,316+15.83*d,shopY+.3,z,.14,1.08,.24)
  }
 })
 part(body,'L03 斜行升降井',b=>{
  const [x,,z]=shaft
  b.slab(blue,x,(shopY-1.8)/2,z,4.25,-shopY+1.8,4.16,.63)
  for(const y of [-4.4,-7.9,-11.4,-14.9,-18.36])
   b.slab(y===-11.4?rust:steel,x,y,z,4.63,.42,4.61,.56)
  for(const s of [-1,1])b.box(ice,x+1.34*s,-10.7,z-2.1,.19,11,.09)
  const a=new T.Vector3(x,shopY,z),to=new T.Vector3(316,-28,0)
  b.beam(blue,a.toArray(),to.toArray(),5.1,5.36)
  const q=new T.Quaternion().setFromUnitVectors(new T.Vector3(0,1,0),to.clone().sub(a).normalize())
  for(let k=0;k<6;k++){
   const at=a.clone().lerp(to,.22+.12*k)
   b.put(k===2?rust:silver,new T.BoxGeometry(5.42,.35,5.72),...at.toArray(),q)
  }
  b.slab(steel,316,-24.22,0,8.5,1.16,8.3,1.14)
  b.slab(ink,316,-23.62,0,7.9,.48,7.7,1.28)
  for(let k=-2;k<=2;k++)b.box(ice,316+k,-24.15,4.18,.52,.22,.16)
 })
 return body
}

// This offset only affects the two long underslung housings. Mount IDs and
// local attachment frames stay compatible with astra-680/k1.
export function moduleShift(i,id){
 return i<2||!['TK-01','FR-02'].includes(id)?0:(i===2?-1:1)*7.5
}
export function fitModule(parent,i,mod){
 const copy=mod.model.clone(),dx=moduleShift(i,mod.id)
 parent.add(copy)
 if(dx){
  part(parent,'K1 偏置转接座',b=>{
   for(const z of [-8.8,8.8]){
    b.slab(steel,dx/2,.68,z,42+Math.abs(dx),1.36,4.8,1.14)
    b.box(rust,dx/2,.67,z+Math.sign(z)*2.45,40+Math.abs(dx),.44,.21)
   }
   for(const x of [-17,17])b.box(blue,x,.63,0,4.2,1.26,24)
  })
  copy.position.set(dx,1.36,0)
 }
}
