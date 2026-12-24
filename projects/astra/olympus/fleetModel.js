import {jetOffset,outlet} from './berthSpec.js'
import * as T from 'three'
import {batch} from './hadesModel.js'
import {airframe} from './airframe.js'
import {belly} from './fleet.js'
const ink=0x112030,steel=0x4f6271,white=0xc9ceca,silver=0x899aa3,amber=0xe86b29,ice=0x7ee5ff,hot=0xff9c38
export const group=p=>{const g=new T.Group();p.add(g);return g}
// Bake the existing EX-01 exterior in its locked pose once. No cabin rigs,
// cabin lighting or flight controllers are duplicated per parking space.
export function messenger(craft){
 const temp=new T.Group(),out=new T.Group(),b=batch(out)
 const add=(parent,c,geo,x,y,z)=>{
  const mesh=new T.Mesh(geo,new T.MeshBasicMaterial({color:c}))
  mesh.position.set(x,y,z);parent.add(mesh)
 }
 const box=(p,c,x,y,z,w,h,d)=>add(p,c,new T.BoxGeometry(w,h,d),x,y,z)
 const rig=airframe(temp,box,add,()=>{})
 rig.docked({r:46,release:0,lift:0,side:0,reverse:0})
 temp.updateMatrixWorld(true)
 temp.traverseVisible(m=>{
  if(m.isMesh&&!m.material.transparent)b.put(m.material.color.getHex(),m.geometry.clone().applyMatrix4(m.matrixWorld),0,0,0)
 })
 for(const m of craft.children){
  if(!m.isMesh||m.material.map||!m.material.isMeshStandardMaterial)continue
  m.updateMatrix()
  b.put(m.material.color.getHex(),m.geometry.clone().applyMatrix4(m.matrix),0,0,0)
 }
 b.box(steel,0,.15,-6.02,2.25,3.28,.19)
 for(const s of [-1,1])b.put(ice,new T.CylinderGeometry(.64,.64,.22,16).rotateX(Math.PI/2),s*3.32,-.4,-7.03)
 b.finish()
 return out
}
export function bayModel(p,h,ex){
 const [x,y,z,w,height]=h.box
 const side=group(p);side.position.set(x,y,z);if(h.s<0)side.rotation.y=Math.PI
 const body=group(side),roof=group(side),gates=Array.from({length:h.levels},(_,i)=>{
  const panel=group(side);panel.position.y=(i-(h.levels-1)/2)*11+5.25
  return {panel,mesh:batch(panel)}
 })
 const b=batch(body),r=batch(roof),L=w/2,H=height/2
 b.slab(steel,0,-H+1.2,0,w,1.6,32,3)
 b.slab(ink,0,-H+2,0,w-2,.4,30,2)
 b.box(steel,0,0,-14,w-6,height-2,3)
 for(const s of [-1,1]){
  b.slab(white,s*(L-1.7),0,0,3.3,height-.4,30,1.7)
  b.box(amber,s*(L-1.7),0,5,3.4,height-.28,2.3)
  b.box(steel,s*(L-1.7),0,15,2.8,height-3,1)
  b.box(ice,s*(L-1.7),0,15.54,.5,height-4,.08)
 }
 for(let i=0;i<h.cols;i++){
  const a=(i-(h.cols-1)/2)*15
  b.slab(i===0||i===h.cols-1?steel:silver,a,-H+.23,0,14.8,.46,30,1.35)
  b.box(amber,a,-H+.01,10,14.8,.1,1.55)
  b.box(ink,a,-H+.01,-5,9,.12,7)
  for(let j=-2;j<=2;j++)b.box(steel,a+j*1.65,-H,-5,.65,.18,6.5)
  b.box(ice,a,-H+1,16,5,.2,.1)
  r.slab(i===0||i===h.cols-1?silver:white,a,H-1,0,14.85,2,31,1.5)
  r.box(steel,a,H+.04,-6,11,.12,9)
  for(let j=-3;j<=3;j++)r.box(ink,a+j*1.4,H+.12,-6,.84,.16,7)
  r.box(amber,a,H+.06,10,14.8,.12,1.4)
  r.box(ink,a,H-1,15.58,12,1.2,.26)
  r.box(ice,a,H-1,15.73,6,.19,.1)
  if(i>0)b.box(steel,a-7.5,0,14,1.05,height-3,3.4)
 }
 if(h.levels===2)b.box(steel,0,0,.3,w-5,1,30)
 for(const [a,v] of h.seats){
  b.box(ink,a,v-3.98,0,13.9,.96,25)
  for(const s of [-1,1]){
   b.box(hot,a+6.6*s,v-3.45,1,.15,.1,22)
   b.box(steel,a+3.34*s,v-3.53,0,1.6,.17,15)
  }
  const g=gates[Math.round(v/11+(h.levels-1)/2)].mesh
  g.box(silver,a,-5.25,15,14,10.5,.8)
  g.box(ink,a,-5.25,15.48,13.9,1.2,.18)
  g.box(hot,a,-5.25,15.61,2.6,.28,.15)
 }
 b.finish();r.finish();gates.forEach(g=>g.mesh.finish())
 const row=group(side)
 for(const mesh of ex.children){
  const m=new T.InstancedMesh(mesh.geometry,mesh.material,h.seats.length)
  h.seats.forEach(([u,v],i)=>m.setMatrixAt(i,new T.Matrix4().makeTranslation(u,v,0)))
  row.add(m)
 }
 return {side,roof,gates,row}
}
// Seven variations share a tapered keel, split shoulder fairings and twin drives.
export function childHull(length){
 const g=new T.Group(),{box,slab,put,finish}=batch(g)
 const W=length>80?15:11,L=length/2
 function loft(color,sections){
  const vertices=[]
  let last
  for(const [x,w,h,y=0] of sections){
   const next=[[-1,-.5],[-.62,-1],[.62,-1],[1,-.5],[1,.5],[.62,1],[-.62,1],[-1,.5]].map(([s,t])=>[x,y+h*t,w*s])
   for(let i=0;i<8;i++){
    const j=(i+1)%8
    if(last)vertices.push(...last[i],...next[i],...next[j],...last[i],...next[j],...last[j])
    if(!last) vertices.push(x,y,0,...next[i],...next[j])
    if(x===sections.at(-1)[0])vertices.push(x,y,0,...next[j],...next[i])
   }
   last=next
  }
  const geo=new T.BufferGeometry();geo.setAttribute('position',new T.Float32BufferAttribute(vertices,3));geo.computeVertexNormals()
  put(color,geo,0,0,0)
 }
 loft(ink,[[-L,2.8,1.45],[-L*.7,W*.51,4.5],[0,W*.67,6.6],[L-4,W*.56,5.4]])
 loft(white,[[-L+.4,3,1.4,-.6],[-L*.73,W*.55,3.25,-1.1],[-L*.4,W*.66,5,-.6],[-L*.12,W*.65,6.65],[L*.45,W*.63,6.3]])
 loft(steel,[[-L*.86,3,1,.85],[-L*.58,W*.45,2.7,2.65],[-L*.35,W*.4,1.7,3.65]])
 loft(ink,[[-L*.84,3.25,1.1,1.16],[-L*.66,W*.47,2.3,2.38],[-L*.6,W*.45,2.4,2.6]])
 slab(steel,0,6.45,0,L*.88,1.2,9,1)
 slab(silver,1,7.2,0,L*.72,.6,6,1)
 slab(steel,1,-6.36,0,L*1.05,1.2,W*.88,1.4)
 slab(ink,2,-7,0,L*.68,.4,5.3,.85)
 for(const s of [-1,1]){
  const z=jetOffset(2*W)*s
  // Paired keel stripes distinguish the visiting hull from the truss in plan view.
  box(amber,L*.11,-7,s*3.55,L*.77,.26,1.2)
  box(ice,-L*.38,-6.99,s*3.55,L*.12,.22,.48)
  box(hot,L*.61,-4.64,z,L*.12,.22,1.05)
  slab(steel,L*.26,0,z,L*1.26,8.2,5.85,2.5)
  slab(white,L*.21,0,z,L*.97,9.2,6,2.4)
  slab(amber,L*.49,0,z,2.7,9.45,6.08,.5)
  for(const f of [-1,1]){
   box(ink,L*.07,f*4.65,z,L*.42,.26,3)
   for(let i=0;i<5;i++)box(silver,L*(-.09+i*.08),f*4.82,z,.52,.18,2.55)
   box(amber,-L*.34,f*4.22,s*W*.46,L*.28,.26,1.24)
   box(ice,-L*.48,f*2.35,s*W*.58,L*.15,.23,.35)
  }
  box(ink,L*.25,.45,s*(W-.1),L*.64,1.5,.18)
  box(ice,L*.2,.46,s*(W-.05),L*.27,.35,.1)
  box(hot,-L+.28,-.3,s*1.9,.29,.56,.8)
  for(const [c,x,r,d] of [[ink,-3.7,3,5.5],[silver,-2,2.82,1],[steel,-1.2,2.62,1.25],[ink,-.56,2.3,.4],[ice,-.32,outlet,.18],[ink,-.19,1,.16]]){
   put(c,new T.CylinderGeometry(r,r,d,24).rotateZ(Math.PI/2),L+x,0,z)
  }
  for(const x of [-L*.25,L*.25])box(amber,x,7.5,s*2,2,.8,1.7)
 }
 finish();return g
}
export function lowerDock(p,boxes,library){
 const fixed=group(p),b=batch(fixed)
 const min=Math.min(0,...boxes.map(o=>o[0]-316)),max=Math.max(0,...boxes.map(o=>o[0]-316))
 const mid=316+(min+max)/2,len=max-min+29
 b.slab(steel,mid,-25,0,len,7.2,15,3)
 b.box(amber,mid,-27.4,0,len-3,.78,15.2)
 b.box(ink,mid,-24.5,0,len-2,2.1,15.15)
 for(const s of [-1,1])b.box(ice,mid,-24.5,s*7.61,len-8,.33,.12)
 for(const x of new Set([316,...boxes.map(o=>o[0])])){
  b.box(ink,x,-17,0,8.5,12,9)
  b.box(silver,x,-18.5,0,9,2.4,9.5)
  for(const s of [-1,1])b.beam(steel,[x,-11,s*12],[x,-24,s*5],2.6)
  const row=boxes.filter(o=>o[0]===x)
  for(const [,y,z] of row)if(z){
   b.box(steel,x,-26,z/2,6.5,5,Math.abs(z))
   b.box(ice,x-3.3,-26,z/2,.18,.34,Math.abs(z))
  }
 }
 const units=boxes.map(([x,y,z,l])=>{
  const body=library.get(l).clone();body.position.set(x,y,z);p.add(body)
  b.slab(ink,x,-29,z,16,4,9,1.75)
  b.box(silver,x,-31.3,z,12,1.5,7)
  const sleeve=group(p),a=batch(sleeve)
  sleeve.position.set(x,-32,z)
  a.box(steel,0,-7.8,0,4,15.6,4.5)
  for(let j=1;j<=6;j++)a.box(j===6?amber:silver,0,-j*2.5,0,4.4,.56,4.9)
  a.finish()
  const pair=group(p),q=batch(pair)
  pair.position.set(x,-30,z)
  for(const s of [-1,1]){
   q.beam(steel,[s*5,0,0],[s*l/8,-13,0],2.6,4.5)
   q.box(amber,s*l/8,-14.7,0,3.8,5.6,6)
   q.box(ink,s*l/8,-17.3,0,4,1.3,6.7)
   q.box(ice,s*l/8,-15,.1,4,.35,6.2)
  }
  q.finish()
  return {body,sleeve,pair}
 })
 b.finish()
 return units
}
