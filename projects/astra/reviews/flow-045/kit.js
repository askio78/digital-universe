// Shared review primitives. Colours follow the water, B1 and pressure diagrams.
import * as T from 'three'
export {T}
export {volume,route,mark} from '../hades-043/illustration.js'
export const C={
 dark:0x0a1520,ink:0x142332,navy:0x21364b,steel:0x47617b,edge:0x839aae,
 white:0xd0dae1,light:0xf1f6fa,orange:0xf47026,brass:0xca8e51,
 clean:0x24bfff,drain:0xff7651,lab:0xffb74e,pilot:0xff9029,track:0xfe759e,
 mint:0x5ce5bd,pass:0x67f2c1,violet:0xc5a5ff,muted:0x819eb8,warning:0xff3f39
}
export const css=c=>'#'+c.toString(16).padStart(6,'0')
export const V=(...v)=>new T.Vector3(...v)
export const X=V(1,0,0),Y=V(0,1,0),Z=V(0,0,1),P=Math.PI,U=P*2
export function group(parent,x=0,y=0,z=0){
 const g=new T.Group();g.position.set(x,y,z);parent.add(g);return g
}
const materials=new Map(),geos=new Map()
const mk=(id,make)=>{if(!geos.has(id))geos.set(id,make());return geos.get(id)}
export function mat(c,lit=false){
 if(c?.isMaterial)return c
 const k=c+'-'+lit
 if(!materials.has(k))materials.set(k,lit?new T.MeshBasicMaterial({color:c}):
  new T.MeshStandardMaterial({color:c,metalness:.23,roughness:.47}))
 return materials.get(k)
}
export const pane=(color,opacity)=>new T.MeshBasicMaterial({color,transparent:true,opacity,side:T.DoubleSide,depthWrite:false})
export function mesh(p,g,col,pos,lit=false){
 const m=new T.Mesh(g,mat(col,lit));m.position.set(...pos);p.add(m);return m
}
export function box(p,c,x,y,z,a,b,d,lit=false){
 const m=mesh(p,mk('box',()=>new T.BoxGeometry()),c,[x,y,z],lit)
 m.scale.set(a,b,d);return m
}
export function tube(p,c,a,b,r,lit=false,n=18){
 const d=V(...b).sub(V(...a)),l=d.length()
 if(l<1e-8)return null
 const m=mesh(p,mk(n,()=>new T.CylinderGeometry(1,1,1,n)),c,V(...a).addScaledVector(d,.5).toArray(),lit)
 m.quaternion.setFromUnitVectors(Y,d.normalize());m.scale.set(r,l,r);return m
}
export function disc(p,c,x,y,z,r,w,lit=false,n=24){
 return tube(p,c,[x-w/2,y,z],[x+w/2,y,z],r,lit,n)
}
export function ball(p,c,pos,r,lit=false){
 const m=mesh(p,mk('ball',()=>new T.SphereGeometry(1,16,10)),c,pos,lit);m.scale.setScalar(r);return m
}
export function line(p,pts,c,r=.1,lit=false){
 for(let i=1;i<pts.length;i++)tube(p,c,pts[i-1],pts[i],r,lit)
 for(const z of pts.slice(1,-1))ball(p,c,z,r*1.002,lit)
}
const basis=new T.Matrix4().makeBasis(Y,Z,X)
export function ann(p,c,x,ri,ro,w,start=0,span=U,lit=false){
 const k=['ann',ri,ro,w,span].join(':')
 const geo=mk(k,()=>{
  const shape=new T.Shape()
  shape.absarc(0,0,ro,0,span,false);shape.absarc(0,0,ri,span,0,true);shape.closePath()
  const b=Math.min(.022,w*.16,(ro-ri)*.18)
  return new T.ExtrudeGeometry(shape,{depth:w-2*b,steps:1,curveSegments:Math.max(3,Math.ceil(span*11)),
   bevelSegments:1,bevelSize:b,bevelThickness:b,bevelEnabled:true})
   .translate(0,0,-w/2+b).applyMatrix4(basis)
 })
 const m=mesh(p,geo,c,[x,0,0],lit);m.rotation.x=start;return m
}
export function hoop(p,c,x,r,wire=.04,lit=false,start=0,span=U){
 const geo=mk('t'+[r,wire,span].join(),()=>new T.TorusGeometry(r,wire,8,Math.max(12,Math.ceil(span*16)),span).applyMatrix4(basis))
 const m=mesh(p,geo,c,[x,0,0],lit);m.rotation.x=start;return m
}
export function shaft(p,c,pos,v,len,r,lit=false,n=16){
 const a=V(...pos),dir=V(...v).normalize()
 return tube(p,c,a.clone().addScaledVector(dir,-len/2).toArray(),a.addScaledVector(dir,len/2).toArray(),r,lit,n)
}
export function flange(p,where,dir,r,color){
 const a=V(...where),v=V(...dir).normalize()
 for(const [off,size,R,c] of [[0,.34,1.42,C.dark],[-.2,.19,1.67,C.edge],[.2,.19,1.67,C.edge],[0,.12,1.51,color]]){
  shaft(p,c,a.clone().addScaledVector(v,off*r).toArray(),v.toArray(),r*size,r*R,false,24)
 }
}
export function led(p,c,a,b,r=.025){return tube(p,c,a,b,r,true)}
export function wheel(p,c,center,r){
 const [x,y,z]=center
 const a=group(p,x,y,z)
 hoop(a,c,0,r,r*.105)
 for(let j=0;j<3;j++){
  const t=j*P/3
  tube(a,c,[0,-r*Math.cos(t),-r*Math.sin(t)],[0,r*Math.cos(t),r*Math.sin(t)],r*.054)
 }
 disc(a,C.edge,0,0,0,r*.22,r*.24)
}
// Fold repeated fittings into instances. Moving groups and transparent overlays stay separate.
export function pack(p){
 const sets=new Map()
 p.updateWorldMatrix(true,true)
 const inv=p.matrixWorld.clone().invert()
 p.traverse(o=>{
  if(!o.isMesh||o.material.transparent||o.isInstancedMesh||o.name||o.material.map)return
  const k=o.geometry.uuid+o.material.uuid
  if(!sets.has(k))sets.set(k,[])
  sets.get(k).push(o)
 })
 for(const list of sets.values()){
  if(list.length<2)continue
  const m=new T.InstancedMesh(list[0].geometry,list[0].material,list.length)
  for(const [i,o] of list.entries()){
   m.setMatrixAt(i,new T.Matrix4().multiplyMatrices(inv,o.matrixWorld))
   o.removeFromParent()
  }
  p.add(m)
 }
 return p
}
export function title(p,str,pos,w,h,bg='#0b1822',fg='#def1ff',rotation=[0,0,0]){
 const c=document.createElement('canvas');c.width=768;c.height=Math.max(48,Math.round(c.width*h/w))
 const g=c.getContext('2d')
 g.fillStyle=bg;g.fillRect(0,0,c.width,c.height)
 g.fillStyle=fg;g.font='bold '+Math.floor(.63*c.height)+'px system-ui,sans-serif'
 g.textAlign='center';g.textBaseline='middle';g.fillText(str,384,c.height*.5,720)
 const tex=new T.CanvasTexture(c);tex.colorSpace=T.SRGBColorSpace;tex.anisotropy=4
 const t=new T.Mesh(new T.PlaneGeometry(w,h),new T.MeshBasicMaterial({map:tex}))
 t.position.set(...pos);t.rotation.set(...rotation);p.add(t)
 return t
}
export const cam=(target,eye,width,height,tags=[])=>({target,eye,width,height,tags})
export const pin=(title,pos,x,y,c=C.white,key=false)=>[title,pos,x,y,css(c),key]
