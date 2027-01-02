// Load paths flanking the commissioned B1 lane. All coordinates are in hull metres.
// Keep the service deck, lift enclosure, load frames and adapters independently removable.
import * as T from 'three'
import {housing10} from './shaftHousing.js'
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
 const {top,legs,shopY}=neck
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
   // Bolt-on outboard saddle around the shaft. Main supports and the
   // B1 load path stay in place. No transverse post crosses the car.
   const spans=d>0?[[300.3,331.7,6.1]]:[[300.3,314,-6.1],[314,322,-7.64],[322,331.7,-6.1]]
   for(const y of [top-.46,-19.47]){
    for(const [l,r,z]of spans){
     b.slab(blue,(l+r)/2,y,z,r-l,.92,1.58,.59)
     b.box(silver,(l+r)/2,y,z+d*.81,r-l-.25,.26,.11)
    }
    if(d<0)for(const x of [314,322])b.box(blue,x,y,-6.88,.91,.92,2.48)
   }
   for(let i=0;i<8;i++){
    const x=302+4*i,z=d<0&&x===318?-7.64:d*6.1
    b.box(steel,x,-16.42,z,1,5.9,1.34)
    for(const y of [top-.55,-19.4]){
     b.box(ink,x,y,z,.98,1.17,1.99)
     bolt(b,x,y,z+d,d,.37)
    }
    if(i===7)continue
    const rib=d<0&&(x===314||x===318)?-7.64:z
    b.beam(steel,[x,-18.94,rib],[x+4,-13.96,rib],.64,1.04)
    b.beam(blue,[x,-13.96,rib],[x+4,-18.94,rib],.64,1.04)
    b.box(rust,x+2,-16.45,rib,1.09,1.12,1.48)
    bolt(b,x+2,-16.45,rib+d*.74,d)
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
  for(const y of [shopY-1.93,shopY+1.97]){
   b.box(blue,316,y,.36,29,.32,5.24)
   for(const [l,r]of [[301.5,315.65],[320.35,330.5]])b.box(blue,(l+r)/2,y,-2.62,r-l,.32,.72)
  }
  for(const d of [-1,1]){
   b.slab(blue,316+14.5*d,shopY,0,2.26,4.28,6.55,.41)
   b.box(white,316+15.66*d,shopY,0,.28,3.66,5.7)
   b.box(rust,316+15.83*d,shopY,0,.14,3.55,1.42)
   for(const z of [-2.13,2.13])b.box(ice,316+15.83*d,shopY+.3,z,.14,1.08,.24)
  }
 })
 part(body,'L03 斜行升降井',housing10)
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
