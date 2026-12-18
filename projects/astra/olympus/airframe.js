import * as T from 'three'
import {stations,ease} from './terrain.js'
const up=new T.Vector3(0,1,0)
export function link(parent,color,radius){
 const m=new T.Mesh(new T.CylinderGeometry(radius,radius,1,12),new T.MeshStandardMaterial({color,metalness:.54,roughness:.38}))
 parent.add(m)
 return (a,b)=>{
  const d=b.clone().sub(a)
  m.position.copy(a).lerp(b,.5);m.scale.y=d.length()
  if(m.scale.y)m.quaternion.setFromUnitVectors(up,d.normalize())
 }
}
export function airframe(craft,box,add,sign){
 const white=0xd5d8ce,dark=0x142231,steel=0x495c68,amber=0xef7028,ice=0x89ebff
 const V=(...v)=>new T.Vector3(...v)
 function group(p,name,x,y,z){
  const g=new T.Group();g.name=name;g.position.set(x,y,z);p.add(g);return g
 }
 function loft(g,c,sections){
  const verts=[]
  const rings=sections.map(([z,x,y,w,h])=>[[-.68,1],[.68,1],[1,.58],[1,-.58],[.68,-1],[-.68,-1],[-1,-.58],[-1,.58]].map(([a,b])=>[x+a*w,y+b*h,z]))
  for(let i=0;i<rings.length-1;i++)for(let n=0;n<8;n++){
   const a=rings[i],b=rings[i+1],j=(n+1)%8
   verts.push(...a[n],...b[n],...a[j],...b[n],...b[j],...a[j])
  }
  for(const r of [rings[0],rings.at(-1)])for(let i=1;i<7;i++)verts.push(...r[0],...r[i],...r[i+1])
  const geo=new T.BufferGeometry()
  geo.setAttribute('position',new T.Float32BufferAttribute(verts,3));geo.computeVertexNormals()
  add(g,c,geo,0,0,0)
 }
 const hull=group(craft,'EX-01 / 整流外壳',0,0,0)
 loft(hull,white,[[3.57,0,-1.53,2.57,.58],[5.8,0,-1.49,2.52,.47],[7.46,0,-1.4,1.72,.32],[7.86,0,-1.35,1.41,.17]])
 loft(hull,dark,[[5.9,0,-1.73,2.4,.32],[7.52,0,-1.64,1.73,.18],[7.9,0,-1.47,1.41,.11]])
 loft(hull,steel,[[-6.28,0,1.76,2.46,.22],[-4.7,0,1.79,2.62,.49],[1.85,0,1.78,2.6,.43],[3.73,0,1.7,2.48,.14]])
 loft(hull,white,[[-5.48,0,2.14,1.28,.09],[-4.84,0,2.18,1.46,.21],[.84,0,2.13,1.29,.19],[2.14,0,2.04,.91,.07]])
 for(let j=0;j<7;j++)box(hull,dark,0,2.393,-4.6+.24*j,1.69,.046,.13)
 const wings=[],legs=[],jets=[]
 for(const k of [-1,1]){
  const pod=group(hull,'矢量推进短舱',3.34*k,0,0)
  loft(pod,steel,[[-5.89,0,-.34,1.18,1.29],[-4.1,0,-.3,1.19,1.44],[2.91,0,-.38,1.08,1.3],[5.25,-.34*k,-.92,.62,.59],[5.86,-.54*k,-1.07,.36,.35]])
  loft(pod,white,[[-5.45,0,.31,1.21,.85],[-3.65,0,.44,1.25,1.05],[1.36,0,.28,1.17,.99],[3.12,0,.02,1.06,.82],[5.38,-.39*k,-.83,.58,.43]])
  loft(pod,amber,[[1.46,0,.08,1.2,1.21],[2.05,0,.02,1.18,1.17]])
  box(pod,dark,k*1.18,.03,-1.8,.15,.73,3.77)
  sign(pod,'EX – 01',k*1.26,.01,-1.55,2.27,k*Math.PI/2)
  box(pod,dark,0,1.47,-2.98,1.1,.09,1.71)
  for(let j=0;j<5;j++)box(pod,steel,0,1.54,-3.56+.28*j,.95,.065,.105)
  box(pod,ice,-k*.33,-.68,5.51,.64,.11,.17)
  box(hull,ice,k*1.05,-1.33,7.875,.52,.065,.04)
  box(hull,amber,k*1.83,2.173,-1.58,.15,.047,5.81)
  const wing=group(hull,'折叠短翼',k*4.49,.42,0)
  wings.push(wing)
  add(wing,steel,new T.CylinderGeometry(.23,.23,5.6,16).rotateX(Math.PI/2),0,0,-1.74)
  const skin=(c,a,b,y,t)=>{
   const s=new T.Shape(),edge=u=>1.35-1.14*u
   s.moveTo(k*a,edge(a));s.lineTo(k*b,edge(b));s.lineTo(k*b,-4.85-.055*b);s.lineTo(k*a,-4.85-.055*a)
   add(wing,c,new T.ExtrudeGeometry(s,{depth:t,bevelEnabled:false}).rotateX(Math.PI/2),0,y,0)
  }
  skin(dark,0,3.82,.095,.27);skin(white,.18,2.47,.16,.35);skin(amber,2.5,2.95,.164,.36);skin(steel,2.98,3.73,.14,.32)
  box(wing,dark,k*3.76,0,-4.24,.22,.43,2.18)
  box(wing,ice,k*3.76,0,-3.13,.18,.19,.05)
  for(const j of [-1,1]){
   const z=j*1.27
   for(const [r,y,c] of [[.57,-1.67,dark],[.5,-1.85,steel],[.42,-1.95,ice]])
    add(pod,c,new T.CylinderGeometry(r*.94,r,.19,16),0,y,z)
   const jet=new T.Mesh(new T.ConeGeometry(.39,1,24).translate(0,.5,0).rotateX(Math.PI),
    new T.MeshBasicMaterial({transparent:true,opacity:.52,depthWrite:false,color:0x7adcff,blending:T.AdditiveBlending}))
   jet.name='垂直推力';jet.position.set(0,-2,z);pod.add(jet);jets.push(jet)
  }
 }
 for(const [k,j] of stations){
  const foot=group(hull,'万向脚垫',0,0,0)
  for(const [r,y,c,h] of [[.55,.065,dark,.13],[.49,.17,amber,.08],[.35,.225,steel,.09]])
   add(foot,c,new T.CylinderGeometry(r*.9,r,h,12),0,y,0)
  add(foot,steel,new T.SphereGeometry(.18,12,8),0,.26,0)
  const strut=link(hull,steel,.145),piston=link(hull,white,.094),brace=link(hull,amber,.074)
  const root=V(k*3.34,-1.45,j*3.03)
  box(hull,dark,root.x,-1.53,root.z,.95,.46,.79)
  legs.push((stroke,splay,dist,n)=>{
   foot.position.set(k*(3.34+splay*1.26),-2.35-(dist-2.35)*stroke,j*(3.03+splay*.57))
   foot.quaternion.setFromUnitVectors(up,n)
   const tip=foot.position.clone().addScaledVector(n,.26),mid=root.clone().lerp(tip,.58)
   strut(root,mid);piston(mid,tip)
   brace(root.clone().add(V(0,.09,-.81*j)),root.clone().lerp(tip,.73))
  })
 }
 function pose(fold,stroke,splay,distances,normals,thrust){
  wings.forEach((w,i)=>w.rotation.z=(i?1:-1)*fold*1.11)
  legs.forEach((leg,i)=>leg(stroke,splay,distances[i],normals?.[i]||up))
  jets.forEach(j=>{j.visible=thrust>.02;j.scale.y=thrust*3.5})
 }
 function docked(s){
  const extension=1-s.release
  pose(1-ease((s.r-67)/42),extension,0,[3.44,3.44,3.44,3.44],null,s.release*(1-ease((s.r-46)/22))*.28)
 }
 return {pose,docked,wings}
}
