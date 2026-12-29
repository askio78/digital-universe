// Test the actual production triangles, including rotated instances, after
// batching. Texture pixels are irrelevant to the solid geometry. Skip lights,
// transparent shadows and overlays. All positions are local metres.
// Vertical support uses the upper face nearest the specified tread. A separate
// check requires continuous backing underneath the stairs and inter-panel seams.
// Body test covers 0.365–1.87 m above the sole, leaving the walking legs free.
import * as T from 'three'
import assert from 'node:assert/strict'
import {bridge} from '../bridge.js'
import {clearFloor,surfaceLevel,radius} from '../flagFloor.js'
const ctx=new Proxy({},{get:()=>()=>ctx})
globalThis.document={createElement:()=>({getContext:()=>ctx})}
const scene=new T.Scene()
const {room,m}=bridge(scene)
scene.updateMatrixWorld(true)
const inv=m.scene.matrixWorld.clone().invert()
const K=25,U=180,V=380,W=2*U+1,tot=W*V
const floor=new Float64Array(tot).fill(NaN),free=[],xs=new Float64Array(tot),zs=new Float64Array(tot)
const misses=new Float64Array(tot).fill(Infinity),shield=new Uint8Array(tot)
for(let j=0;j<V;j++)for(let i=-U;i<=U;i++){
 const u=i/K,v=j/K,id=j*W+U+i
 xs[id]=u;zs[id]=v
 if(clearFloor(u,v)){free.push(id);floor[id]=surfaceLevel(u,v)}
}
function edge(a,b,u,v){
 const x=b.x-a.x,z=b.z-a.z,dx=u-a.x,dz=v-a.z
 const t=Math.max(0,Math.min(1,(x*dx+z*dz)/(x*x+z*z||1)))
 return (dx-t*x)**2+(dz-t*z)**2
}
// Clip the triangle to the actual body height before testing the swept
// section. Simply projecting a 10 m ramp would block its entire lower half.
function clip(poly,y,sign){
 const out=[]
 for(let i=0;i<poly.length;i++){
  const a=poly[i],b=poly[(i+1)%poly.length],p=sign*(a.y-y)>=0,q=sign*(b.y-y)>=0
  if(p)out.push(a)
  if(p!==q)out.push(a.clone().lerp(b,(y-a.y)/(b.y-a.y)))
 }
 return out
}
function close(a,b,c,u,v,y){
 const poly=clip(clip([a,b,c],y+.365,1),y+1.87,-1)
 if(!poly.length)return false
 let inside=false
 for(let i=0;i<poly.length;i++){
  const p=poly[i],q=poly[(i+1)%poly.length]
  if(edge(p,q,u,v)<pad*pad)return true
  if((p.z>v)!==(q.z>v)&&u<p.x+(q.x-p.x)*(v-p.z)/(q.z-p.z))inside=!inside
 }
 return inside
}
const body=new Map(),pad=radius-.0001
let tris=0,instances=0
function scan(o,M){
 instances++
 const g=o.geometry,pos=g.attributes.position,idx=g.index?.array
 const get=i=>new T.Vector3().fromBufferAttribute(pos,i).applyMatrix4(M)
 const points=Array.from({length:pos.count},(_,i)=>get(i))
 const n=idx?.length??points.length
 const mat=o.material.color.getHexString()
 const liner=o.name==='D++ / 内底衬板'
 for(let k=0;k<n;k+=3){
  const a=points[idx?idx[k]:k],b=points[idx?idx[k+1]:k+1],c=points[idx?idx[k+2]:k+2]
  const hi=Math.max(a.y,b.y,c.y),lo=Math.min(a.y,b.y,c.y)
  if(hi< -1.85||lo>1.88)continue
  const u0=Math.max(-U,Math.ceil(K*(Math.min(a.x,b.x,c.x)-pad)))
  const u1=Math.min(U,Math.floor(K*(Math.max(a.x,b.x,c.x)+pad)))
  const z0=Math.max(0,Math.ceil(K*(Math.min(a.z,b.z,c.z)-pad)))
  const z1=Math.min(V-1,Math.floor(K*(Math.max(a.z,b.z,c.z)+pad)))
  if(u1<u0||z1<z0)continue
  tris++
  const dx=b.x-a.x,dz=b.z-a.z,ex=c.x-a.x,ez=c.z-a.z,D=dx*ez-ex*dz
  for(let j=z0;j<=z1;j++)for(let i=u0;i<=u1;i++){
   const id=j*W+U+i,y=floor[id],u=xs[id],v=zs[id]
   if(!liner&&(!Number.isFinite(y)||lo>y+1.87||hi<y-.035))continue
   const r=((u-a.x)*ez-(v-a.z)*ex)/D,t=((v-a.z)*dx-(u-a.x)*dz)/D
   const inside=Math.abs(D)>1e-11&&r>=-1e-7&&t>=-1e-7&&r+t<=1.0000001
   if(inside&&D<0){
    const Y=a.y+r*(b.y-a.y)+t*(c.y-a.y)
    if(liner&&Y< -1.7)shield[id]=1
    if(Number.isFinite(y))misses[id]=Math.min(misses[id],Math.abs(y-Y))
   }
   if(!Number.isFinite(y)||hi<y+.365||lo>y+1.87||body.has(id))continue
   const dst=inside?0:Math.min(edge(a,b,u,v),edge(a,c,u,v),edge(b,c,u,v))
   if(dst>=pad*pad||!close(a,b,c,u,v,y))continue
   body.set(id,[u,v,mat,...[a.x,a.y,a.z,Math.sqrt(dst)].map(x=>+x.toFixed(3))])
  }
 }
}
room.traverseVisible(o=>{
 if(!o.isMesh||!o.layers.isEnabled(1)||o.material.transparent)return
 const world=new T.Matrix4().multiplyMatrices(inv,o.matrixWorld)
 if(o.isInstancedMesh){
  const x=new T.Matrix4()
  for(let i=0;i<o.count;i++){o.getMatrixAt(i,x);scan(o,x.premultiply(world))}
 }else scan(o,world)
})
const unsupported=free.filter(i=>misses[i]>.035)
let covered=0
for(let i=0;i<tot;i++)if(zs[i]>=.45&&Math.abs(xs[i])<=7.2){
 assert.ok(shield[i],'Missing underlay at '+[xs[i],zs[i]])
 covered++
}
assert.ok(instances>1000&&free.length>60000)
assert.equal(unsupported.length,0,JSON.stringify(unsupported.slice(0,10).map(i=>[xs[i],zs[i],floor[i],misses[i]])))
assert.equal(body.size,0,JSON.stringify([...body.values()].slice(0,10)))
console.log(JSON.stringify({trianglesTested:tris,instances,spacing:.04,covered,walk:free.length,body:body.size,unsupported:unsupported.length}))
