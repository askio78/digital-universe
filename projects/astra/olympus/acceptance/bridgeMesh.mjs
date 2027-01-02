// Installed lock, covers, struts, seat boxes and guide geometry. Sweep the
// complete prismatic pod on every straight leg and both sides of each elbow.
import * as T from 'three'
import assert from 'node:assert/strict'
import {liveLock} from '../flagRig.js'
import {carrierPath} from '../flagRescue.js'
import {grade02,rating02} from '../foreCustody.js'
const stub=()=>new Proxy({},{get:(a,k)=>a[k]??stub})
globalThis.document={createElement:()=>({getContext:stub})}
const box=o=>{
 const mat=new T.Matrix4(),a=[]
 o.updateWorldMatrix(true,true)
 o.traverseVisible(x=>{
  if(!x.isMesh)return
  if(!x.geometry.boundingBox)x.geometry.computeBoundingBox()
  for(let i=0;i<(x.isInstancedMesh?x.count:1);i++){
   if(x.isInstancedMesh){x.getMatrixAt(i,mat);mat.premultiply(x.matrixWorld)}
   else mat.copy(x.matrixWorld)
   a.push(x.geometry.boundingBox.clone().applyMatrix4(mat))
  }
 })
 return a
}
const sep=(a,b)=>Math.max(...['x','y','z'].flatMap(k=>[a.min[k]-b.max[k],b.min[k]-a.max[k]]))
const fmt=x=>x.toArray().map(v=>v.toFixed(3)).join('/')
for(const d of [1,-1]){
 const path=carrierPath(d)
 const l={d,stop:path.at(-1)[0],at:path[0],path,ticket:{state:'out'},entry:0,exit:0,side:0,receiver:{signal:true}}
 const root=new T.Group(),update=liveLock(root,l,Number(d<0))
 update()
 const shell=box(update.pod).reduce((a,b)=>a.union(b))
 const size=shell.getSize(new T.Vector3())
 assert(Math.abs(size.x-1.31)<1e-5&&Math.abs(size.y-2.32)<1e-5&&Math.abs(size.z-1.28)<1e-5,fmt(size))
 assert(Math.abs(shell.min.y+.14-28.30)<1e-5)
 const rails=box(update.tracks)
 update.pod.visible=update.tracks.visible=false
 const fixed=box(root)
 const survey=(fixtures,label)=>{
  let gap=Infinity,count=0,hit
  for(let j=1;j<path.length;j++){
   const at=i=>shell.clone().translate(new T.Vector3(...path[i]).sub(new T.Vector3(...path[0])))
   const stroke=at(j-1).union(at(j))
   for(const b of fixtures){
    const s=sep(stroke,b)
    if(s<gap){gap=s;hit={j,min:fmt(b.min),max:fmt(b.max)}}
    count++
   }
  }
  console.log('X',l.stop,label,count,'swept pairs, minimum',gap,hit)
  assert(gap>=.02499)
 }
 survey(rails,'rails + posts');survey(fixed,'chamber + seats + retracted cover')
 const v=rating02(l)
 assert(v.margin>=.02899&&v.stop<1.53&&v.double<-.379)
 for(const a of path){
  l.at=a;update()
  const here=box(update.pod).reduce((p,q)=>p.union(q)).getCenter(new T.Vector3())
  assert(Math.hypot(here.x-a[0],here.y-a[1]-grade02.eye+.52,here.z-a[2])<1e-5)
 }
}
// The full 660 mm standing envelope passes on each side. Exclude flush
// sill markings below the soles. Do not exclude the opposite closed leaf.
for(const d of [1,-1])for(const door of ['entry','exit','side']){
 const path=carrierPath(d)
 const l={d,stop:path.at(-1)[0],at:path[0],path,ticket:null,entry:0,exit:0,side:0,receiver:{signal:true},[door]:1}
 const root=new T.Group(),update=liveLock(root,l,0)
 update()
 const fixtures=box(root).filter(q=>q.max.y>=28.36&&q.min.y<=30.30)
 const points=door==='side'?[[96.03,.62],[96.03,4.19]]:door==='entry'?[[94.16,.62],[96.03,.62]]:[[96.03,.62],[98.25,.62]]
 const [[x,z],[u,w]]=points
 const sweep=new T.Box3(new T.Vector3(x-.33,28.36,Math.min(d*z,d*w)-.33),new T.Vector3(u+.33,30.30,Math.max(d*z,d*w)+.33))
 const gap=Math.min(...fixtures.map(b=>sep(sweep,b)))
 console.log(d,door,fixtures.length,'full shoulder gap',gap)
 assert(gap>=.02499)
}
