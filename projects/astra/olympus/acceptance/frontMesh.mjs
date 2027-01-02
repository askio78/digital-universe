// Replay each installed R01 stroke against the as-built fixtures; no web
// renderer, camera cut or preview hull in these measurements. Metres.
import * as T from 'three'
import assert from 'node:assert/strict'
import {radial} from '../radial.js'
import {planCarry,evolve} from '../medicalRoute.js'
import {passages} from '../passages.js'
import {profile,spec07,stopDistance} from '../shaftLimits.js'
import {clearance04,guide04} from '../frontLimits.js'
import {parked04,pose04} from '../frontSequence.js'
import {ward} from '../medicalSpec.js'
import {medicalParty} from '../medicalScenes.js'
import {place04} from '../frontPose.js'
const stub=()=>new Proxy({},{get:(a,k)=>a[k]??stub})
globalThis.document={createElement:()=>({getContext:stub})}
const map=passages(undefined,undefined,true,true)
const root=new T.Group(),people=medicalParty(new T.Group())
const update=radial(root,()=>root.add(new T.Group()))
const layouts=new Map(),v=new T.Vector3()
for(const k of ['','A','B','hub','locked','landing']){
 const state={mobile:true,A:Number(k==='A'),B:Number(k==='B')}
 const car04={offset:k==='hub'||k==='locked'?0:90,leaf:Number(['hub','landing'].includes(k))}
 update({hub:201,travel:Array(16).fill(0),night:false,car04,offset:0,clinic:{state}},.1)
 root.updateMatrixWorld()
 const walls=[]
 root.traverseVisible(o=>{
  if(!o.isMesh||!o.geometry.isBoxGeometry&&o.geometry.type!=='BoxGeometry')return
  const a=new T.Matrix4(),b=new T.Box3()
  o.geometry.computeBoundingBox()
  for(let j=0;j<(o.isInstancedMesh?o.count:1);j++){
   if(o.isInstancedMesh)o.getMatrixAt(j,a)
   else a.identity()
   b.copy(o.geometry.boundingBox).applyMatrix4(a.premultiply(o.matrixWorld))
   if(b.max.y<-1.65||b.min.y>.32||b.min.x>204||b.max.x<140)continue
   const c=b.getCenter(v)
   walls.push([201-c.x,100-c.z,(b.max.x-b.min.x)/2,(b.max.z-b.min.z)/2,o.material.color.getHexString()])
  }
 })
 layouts.set(k,walls)
}
let palm=0,speed=0,brake=1
function hands(q,t){
 place04(people,q,t,true)
 people.root.updateMatrixWorld()
 for(const [i,h] of people.team.entries())for(const limb of h.joints){
  const p=limb.elbow.children.at(-1).getWorldPosition(v)
  people.cart.worldToLocal(p)
  const error=Math.hypot(Math.abs(p.z)-spec07.span,p.x-(i?-1:1)*spec07.handle,p.y-spec07.height)
  palm=Math.max(palm,error)
 }
}
// Separation of a yawed rectangle and each solid box. Positive is a lower
// bound on Euclidean clearance. Negative means intersecting projections.
function gap(x,z,a,[s,v,w,d]){
 const c=Math.cos(a),r=Math.sin(a),h=profile.fold/2,b=profile.width/2
 const dx=s-x,dz=v-z,j=Math.abs(c),k=Math.abs(r)
 return Math.max(Math.abs(dx)-w-h*j-b*k,Math.abs(dz)-d-h*k-b*j,
  Math.abs(dx*c+dz*r)-h-w*j-d*k,Math.abs(dz*c-dx*r)-b-w*k-d*j)
}
const point=(x,z,[s,v,w,d])=>Math.hypot(Math.max(0,Math.abs(s-x)-w),Math.max(0,Math.abs(v-z)-d))
const minima={},hits=new Map()
let frames=0,maxStep=0,maxGrip=0
function record(group,g,e,detail,min=0){
 if(!(g>=min)){
  const k=group+e.label
  if(!hits.has(k)||hits.get(k).g>g)hits.set(k,{k,g,detail})
 }
 assert(Number.isFinite(g))
 if(!(minima[group]<g))minima[group]=g
}
for(const [from,to]of [['M02','asBed'],['asBed','asRx'],['asRx','asBed'],['asBed','room7']]){
 const plan=planCarry(map,null,from,to)
 const {script}=evolve(plan)
 let last
 for(const e of script.filter(v=>v.front)){
  const n=Math.ceil(e.time*50)
  for(let j=0;j<=n;j++){
   const p=pose04(e,j/n),{s04:x,z04:z,turn:a}=p
   const team=p.team.map(([i,k])=>[201-i,100-k])
   if(last&&last.plane===p.plane){
    const dx=Math.hypot(last.x-p.x,last.z-p.z)
    if(!p.foot)maxStep=Math.max(maxStep,dx)
    for(let h=0;h<2;h++)maxStep=Math.max(maxStep,Math.hypot(last.team[h][0]-p.team[h][0],last.team[h][1]-p.team[h][1]))
   }
   last=p;frames++
   if(p.grip&&!(j%10))hands(p,j/50)
   if(!p.foot&&j){
    const prev=pose04(e,(j-1)/n),u=Math.hypot(p.x-prev.x,p.z-prev.z)*n/e.time
    speed=Math.max(speed,u)
    if(e.junction)brake=Math.min(brake,4.5-p.z+.10-.03-stopDistance(u))
   }
   const key=e.junction?'hub':e.a.id==='R01-car'||e.b.id==='R01-car'?'landing':e.door||''
   const walls=layouts.get(key)
   for(const b of walls){
    if(Math.abs(x-b[0])>b[2]+4||Math.abs(z-b[1])>b[3]+3)continue
    if(!p.foot)record('cart',gap(x,z,a,b),e,[x,z,a,b],.03)
    for(const [s,v]of team)record('crew',point(s,v,b)-.3,e,[s,v,b],.03)
   }
   const [u,v]=team
   record('pair',Math.hypot(u[0]-v[0],u[1]-v[1])-.6,e,team,.03)
   const body=p.foot?parked04():p
   const ca=Math.cos(body.angle),sa=Math.sin(body.angle)
   for(const [i,[s,r]]of team.entries()){
    const dx=s-body.s04,dz=r-body.z04
    const f=dx*ca+dz*sa,h=dz*ca-dx*sa
    record('chassis',point(f,h,[0,0,1,.325])-.30,e,[x,z,s,r],.03)
    if(p.grip)maxGrip=Math.max(maxGrip,Math.abs(f+(i?-1:1)*1.42),Math.abs(h))
   }
  }
 }
}
for(const b of layouts.get('locked')){
 record('latched',Math.abs(b[0])<.405+b[2]?Math.abs(b[1]-95.5)-b[3]-1.8:Math.abs(b[0])-.405-b[2],{label:'锁车'},b,.03)
}
const all=layouts.get('')
const nearest=(s,z,a)=>Math.min(...all.map(b=>gap(s,z,a,b)))
const asBuilt=nearest(ward.bed,ward.dock,Math.PI)
const room=nearest(19.34,-3.1,-Math.PI/2),legacy=nearest(19.50,-3.1,-Math.PI/2)
const c=clearance04()
console.log(JSON.stringify({palm,speed,brake,frames,fixtures:all.length,minima,asBuilt,room,legacy,maxStep,maxGrip,budget:c.budget}))
for(const h of hits.values())console.log(JSON.stringify(h))
assert.equal(hits.size,0)
assert(palm<1e-5&&speed<=guide04.speed+1e-8&&brake>.039)
assert(c.ok&&c.stop<.158&&c.crawl<.031&&c.budget.buffer>.12)
assert(asBuilt>.23&&room>.084&&legacy<-.074)
assert(frames>17000&&maxStep<.04&&maxGrip<1e-6)
assert(!clearance04(undefined,guide04,0).ok)
