// Dimension and collision proof from commissioned solids. Walk signs, the
// two existing stair flights and the 4 kg box all use their original datums.
import assert from 'node:assert/strict'
import * as T from 'three'
import {dock} from '../dock.js'
import {passages} from '../passages.js'
import {crossRig} from '../crossRig.js'
import {buildPilot} from '../pilotRig.js'
import {person} from '../gaiaPerson.js'
import {anchor09,route09,y09,stair09,steps09} from '../fold09.js'
import {pose,span,slot,seal,end} from '../crossLine.js'
const stub=()=>new Proxy({},{get:(o,k)=>o[k]??stub})
globalThis.document={createElement:()=>({getContext:stub})}
const v=(...a)=>new T.Vector3(...a)
const g=new T.Group(),hall=dock(g),parcel=crossRig(g,true),pipe=buildPilot(g)
const map=passages(undefined,undefined,true,true)
const watch=new T.Group(),body=new T.Box3(),vertex=v()
let turn=0
for(let i=0;i<12;i++){
 const crew=person(watch,i,1,true)
 for(let j=0;j<60;j++){
  crew.pose('walk',j*Math.PI/30)
  body.union(new T.Box3().setFromObject(crew.root,true))
  crew.root.traverse(m=>{
   if(!m.isMesh)return
   const pos=m.geometry.attributes.position
   for(let k=0;k<pos.count;k++){
    vertex.fromBufferAttribute(pos,k).applyMatrix4(m.matrixWorld)
    turn=Math.max(turn,Math.hypot(vertex.x,vertex.z))
   }
  })
 }
}
console.log('09 crew',body.min.toArray(),body.max.toArray(),turn)
assert(turn<.61&&body.min.x>=-.37&&body.max.x<=.37&&body.max.y<1.88)
const records=[]
function solids(root,label,zone,present=false){
 root.updateWorldMatrix(true,true)
 const a=v(),b=v(),c=v(),tri=new T.Triangle(a,b,c),size=new T.Box3()
 let t=0
 root[present?'traverseVisible':'traverse'](o=>{
  if(!o.isMesh||o.geometry.type==='PlaneGeometry')return
  const {index,attributes:{position:u}}=o.geometry
  const m=new T.Matrix4()
  for(let h=0;h<(o.isInstancedMesh?o.count:1);h++){
   if(o.isInstancedMesh){o.getMatrixAt(h,m);m.premultiply(o.matrixWorld)}else m.copy(o.matrixWorld)
   function set(x,i){x.fromBufferAttribute(u,index?index.getX(i):i).applyMatrix4(m)}
   for(let i=0;i<(index?.count??u.count);i+=3){
    set(a,i);set(b,i+1);set(c,i+2)
    size.setFromPoints([a,b,c]);if(!zone.intersectsBox(size))continue
    records.push({label:label+'/'+(o.name||o.parent.name),tri:tri.clone(),size:size.clone()});t++
   }
  }
 })
 return t
}
const zone=new T.Box3(v(303,-10.45,8),v(317,1.6,27.2))
for(const [root,name]of [[hall.base,'LC'],[parcel.fixed,'B1'],[pipe.root,'P-01']]){
 console.log(name,solids(root,name,zone))
}
const hit=new Map(),grid=new Map()
for(const part of records){
 const {min:a,max:b}=part.size
 for(let x=Math.floor(Math.max(303,a.x));x<=Math.min(317,b.x);x++){
  if(!grid.has(x))grid.set(x,[])
  grid.get(x).push(part)
 }
}
// Treads are walking supports, including their flush guide strips.
// Prove each level separately, then exclude only those surfaces and
// the two entry floor lips within a single step of the feet.
const stairs=steps09.flatMap(s=>Array.from({length:s.n},(_,i)=>{
 const z=s.start+(s.end-s.start)*(i+.5)/s.n,y=-1.70-s.top-s.rise*(i+1)/s.n
 const tread=records.filter(f=>Math.abs(f.size.max.y-y)<1e-5&&Math.abs(f.size.min.y-y)<1e-5&&
  Math.abs((f.size.min.z+f.size.max.z)/2-z)<1e-4&&f.size.max.x-f.size.min.x>2.98)
 assert.equal(tread.length,2)
 return {z,y,d:s.n===22?.134:.102}
}))
function walkingFace({min:a,max:b}){
 return a.x>=302.999&&b.x<=306.001&&stairs.some(s=>
    a.z>=s.z-s.d&&b.z<=s.z+s.d&&a.y>s.y-.24&&b.y<s.y+.012)
}
for(const f of records)f.tread=walkingFace(f.size)
assert.equal(stairs.length,50)
let frames=0
function sweep(p){
 const y=y09(p)-1.70,{x,z}=p
 const along=p.plane==='stairs'&&z>18.17&&z<26.20||
  p.plane==='process'&&x<305.55&&z>9.57&&z<17.40
 const half=along?.425:.64
 const box=new T.Box3(v(x-half,y+.05,z-.64),v(x+half,y+2.0,z+.64))
 const start=Math.floor(box.min.x)
 for(let j=start;j<=box.max.x;j++)for(const {label,tri,size,tread}of grid.get(j)||[]){
  if(tread||j!==start&&size.min.x<j)continue
  if(!box.intersectsBox(size)||!box.intersectsTriangle(tri))continue
  // Floor lip at each departure (no removal of angled ribs).
  const {min:a,max:b}=size
  if(x<305.94&&b.y-a.y<.26&&(
   a.z>=16.299&&b.z<=19.601&&a.y>=-1.941&&b.y<=-1.699||
   a.z>=19.013&&b.z<=19.067&&a.y>=-1.700&&b.y<=-1.678||
   a.z>=16.249&&b.z<=18.851&&a.y>=-5.861&&b.y<=-5.609))continue
  const key=label+' '+[...size.min.toArray(),...size.max.toArray()].map(n=>n.toFixed(2)).join('/')
  if(!hit.has(key))hit.set(key,[x,y,z].map(n=>n.toFixed(2)).join('/'))
 }
 frames++
}
const at=k=>anchor09(map.nodes.get(k))
for(const names of [route09,[...route09].reverse(),['junction','C01','junction']]){
 for(let j=1;j<names.length;j++){
  const a=at(names[j-1]),b=at(names[j]),r=stair09(a,b)
  const n=Math.ceil((r?.cost??Math.hypot(b.x-a.x,b.z-a.z))/.025)
  for(let i=0;i<=n;i++)sweep(r?r.location(i/n):{...a,x:a.x+(b.x-a.x)*i/n,z:a.z+(b.z-a.z)*i/n})
 }
}
console.log('09 walking',frames,'conflicting fragments',hit.size)
for(const [label,q]of Array.from(hit).slice(0,11))console.log(label,'at',q)
assert.equal(hit.size,0)

const full=new T.Box3().setFromObject(parcel.parcel(),true)
const dim=full.getSize(v())
console.log('B1 box',dim.toArray(),'stroke',span)
assert(dim.distanceTo(v(.416,.3425,.3365))<1e-7)
records.length=0
grid.clear()
const railZone=new T.Box3(v(308.5,-10,-27.5),v(342,0,12))
for(const [root,name]of [[hall.base,'LC'],[parcel.fixed,'B1'],[pipe.root,'P-01']]){
 console.log(name,solids(root,name,railZone))
}
const key=(x,y,z)=>(x-300)*4096+(y+12)*64+z
function visit(box,run){
 const {min:a,max:b}=box
 for(let x=Math.floor(Math.max(308,a.x));x<=Math.min(b.x,342);x++)
 for(let y=Math.floor(Math.max(-11,a.y));y<=Math.min(0,b.y);y++)
 for(let z=Math.floor(Math.max(-28,a.z));z<=Math.min(12,b.z);z++)run(key(x,y,z))
}
for(const f of records)visit(f.size,i=>{
 if(!grid.has(i))grid.set(i,[])
 grid.get(i).push(f)
})
const sweepBox=new T.Box3(),leaf=new T.Box3()
let speed=0,brakes=0,gates=0
const seats=new Set()
for(let i=0;i<4;i++){
 let previous
 for(let j=0;j<=end*200;j++){
  const t=j/200,p=pose(t,i),xyz=v(...p.box)
  const next=pose(Math.min(end,t+.005),i)
  const endPoint=v(...next.box)
  sweepBox.copy(full).translate(xyz).union(full.clone().translate(endPoint)).expandByScalar(.018)
  if(j<seal*200||j===seal*200){
   if(previous)speed=Math.max(speed,xyz.distanceTo(previous)*200)
   previous=xyz
   if((j+1)%200===0)brakes++
   if(p.box[2]-.2<=6.72&&p.box[2]+.2>=6.58&&p.box[0]<313){
    assert.equal(p.door,1)
    gates++
   }
   const low=-9-.68+Math.min(p.door,next.door)*1.38
   leaf.set(v(311.475,low,6.6075),v(312.525,low+1.42,6.713))
   assert(!sweepBox.intersectsBox(leaf))
   for(let h=0;h<i;h++)assert(!sweepBox.intersectsBox(full.clone().translate(v(...slot(h)))))
  }else{assert.deepEqual(p.box,slot(i));continue}
  if(i>0&&j<30*200)continue
  visit(sweepBox,k=>{
   for(const {size,tri,label}of grid.get(k)||[]){
    if(!sweepBox.intersectsBox(size)||!sweepBox.intersectsTriangle(tri))continue
    // Saddle faces support the crate from below. No penetration even at
    // bottom dead centre. Keep the 18 mm guard at the four lateral edges.
    if(t>=36&&label==='B1/'&&size.max.y<=-9.3419&&size.min.x>=309.57&&size.max.x<=310.43&&
      size.min.z>=slot(i)[2]-.46&&size.max.z<=slot(i)[2]+.46){
     assert(sweepBox.min.y+.018-size.max.y>.00049)
     if(t===39&&size.max.y>=-9.3421)seats.add(i)
     continue
    }
    const key=label+' '+[...size.min.toArray(),...size.max.toArray()].map(n=>n.toFixed(3)).join('/')
    if(!hit.has(key))hit.set(key,[t,i,...p.box].map(n=>n.toFixed(3)).join('/'))
   }
  })
 }
}
console.log('09 load · 4 berths',speed,brakes,gates,'conflicts',hit.size)
for(const [label,q]of Array.from(hit).slice(0,10))console.log(label,'at',q)
assert.equal(hit.size,0)
assert.equal(seats.size,4)
assert(speed<5&&brakes===160&&gates>0)

// Actual R02 shell, door, installed W03/04, W05, E02 and all 48 sockets.
// Use the same rigid carriage, coasting and grip path in both directions.
import {socket} from '../receiving.js'
import {pressureRig} from '../pressureRig.js'
import {pressure} from '../pressure.js'
import {checkpoint11,escape11} from '../stockCrew.js'
import {radial} from '../radial.js'
import {patrol} from '../stockWalk.js'
import {stockTools} from '../stockTools.js'
import {stroke11} from '../stockStroke.js'
{
const scene=new T.Group(),sync=radial(scene,()=>scene.add(new T.Object3D()),true)
const q={hub:431,inDepot:true,delivery:{levels:[0,0,0]},patrols:[patrol(0).step(0),patrol(1).step(0)],offset:90,open:0,gate:1,liveStock:{rows:()=>[]}}
sync(q,0)
scene.position.x=-431
scene.updateWorldMatrix(true,true)
const hall=scene.getObjectByName('R02 / 总仓巡检廊')
const dc=pressure(map.fit,true),rig=pressureRig(dc)
const portal=rig.entries.find(v=>v.id==='R02').parent
scene.add(portal)
assert(dc.isolate('R02','fire',{...checkpoint11,plane:'R02'}))
for(let i=0;i<16;i++)dc.advance(.1,{...checkpoint11,plane:'R02'},true)
rig.sync()
assert.equal(dc.state().gates[0].a+dc.state().gates[0].b,0)

const trolley=stockTools(new T.Group()),bbox=new T.Box3()
const fork=scene.getObjectByName('W05 / 取罐工蚁')
const workArea=new T.Box3(v(-15.42,-1.72,97.5),v(15.42,1.10,110.47))
const rect=(x,y,z,w,h,d)=>new T.Box3(v(x,y,z),v(w,h,d))
const body=rect(-.523,-1.694,-.33,.366,-.97,.32)
let shots=0,peak=0
const neighbours=[]
for(let sector=1;sector<=8;sector++)for(const [kind,n] of [[0,6],[1,6],[2,12]]){
 for(let i=0;i<n;i++){
  const t=socket(sector,kind,i),item=kind===0?rect(-.17,-.1875,-.17,.17,.1875,.17):rect(-.205,-.187,-.22,.205,.187,.22)
  t.y+=kind===0?.001:-.01
  neighbours.push({sector,kind,i,box:item.translate(t)})
 }
}
const gateSides=hall.children.filter(o=>o.isGroup&&Math.abs(o.position.x)===1.96)
assert.equal(gateSides.length,2)
function grid11(box,run){
 for(let x=Math.floor(2*box.min.x);x<=Math.floor(2*box.max.x);x++)
  for(let z=Math.floor(2*box.min.z);z<=Math.floor(2*box.max.z);z++)run(64*x+z)
}
for(const d of [1,-1]){
 records.length=0;grid.clear()
 fork.position.x=-1.875*d
 console.log('R02',d,solids(scene,'R02',workArea,true))
 for(const f of records){
  if(f.size.min.y>1.04||f.size.max.y<=-1.6985)continue
  grid11(f.size,k=>{
   if(!grid.has(k))grid.set(k,[])
   grid.get(k).push(f)
  })
 }
 for(let sector=d>0?1:5;sector<=(d>0?4:8);sector++)for(let bin=0;bin<6;bin++){
  const r=stroke11({sector,bin})
  const adjacent=neighbours.filter(v=>v.sector===sector&&(v.kind!==0||v.i!==bin))
  const f=r.pose(r.cross)
  trolley.sync(f)
  bbox.setFromObject(trolley.root,true)
  assert.equal(f.loaded,true)
  assert(bbox.getSize(v()).x<.88&&bbox.getSize(v()).x>.87)
  assert(bbox.getSize(v()).z<.66)
  assert(bbox.min.x>=-.518&&bbox.max.x<=.36)
  assert(f.gate>.9999)
  let before,previous
  const moments=Array.from({length:Math.floor(r.away*25)+1},(_,i)=>i/25)
  moments.push(...Object.values(r).filter(t=>Number.isFinite(t)&&t<=r.away),r.seat-.5)
  for(const t of moments.sort((x,y)=>x-y)){
   const p=r.pose(t),{x,z,cap:[u,h,l],tank:[a,b,c]}=p
   const other=r.pose(r.end-t)
   assert(Math.hypot(x-other.x,z-other.z,p.gate-other.gate)<1e-9)
   assert(v(...p.tank).distanceTo(v(...other.tank))<1e-8)
   if(before&&t-before.t>1e-8)peak=Math.max(peak,Math.hypot(x-before.x,z-before.z)/(t-before.t))
   if(z>102.4&&z<103.6)assert(p.gate>.99999)
   if(p.gate<1)assert(Math.abs(z-103)>1.31)
   const bounds=[
    body.clone().translate(v(x,0,z+p.pivot)),
    rect(u-.039,-1.56,z-.33+p.pivot,u+.039,h+.24,z-.255+p.pivot),
    rect(u-.057,h+.194,z-.33+p.pivot,u+.057,h+.24,l+.10),
    rect(u-.093,h+.1875,l-.09,u+.093,h+.208,l+.09),
    rect(a-.171,b-.18751,c-.171,a+.171,b+.18751,c+.171)
   ]
   for(let j=0;j<bounds.length;j++){
    const swept=bounds[j].clone()
    if(previous)swept.union(previous[j])
    if(swept.max.z>109.7)for(const q of adjacent)assert(!swept.intersectsBox(q.box))
    assert(swept.min.z-escape11>.64)
    grid11(swept,k=>{
     for(const {tri,size,label} of grid.get(k)||[]){
      if(!swept.intersectsBox(size)||!swept.intersectsTriangle(tri))continue
      const key=label+' '+[...size.min.toArray(),...size.max.toArray()].map(n=>n.toFixed(3)).join('/')
      if(!hit.has(key))hit.set(key,[sector,bin,j,t.toFixed(2)].join('/'))
     }
    })
   }
   before=p;previous=bounds;shots++
  }
 }
}
// The real sealed R02 frame remains in place during a blackout.
const approach=[checkpoint11,{x:checkpoint11.x,z:escape11},{x:431,z:escape11}]
let evac=0
for(let k=1;k<approach.length;k++){
 const a=approach[k-1],b=approach[k]
 for(let j=0;j<=150;j++){
  const x=a.x-431+(b.x-a.x)*j/150,z=a.z+(b.z-a.z)*j/150
  const reach=k===1||x< -2.36||x>-.73?.635:.401
  const body=rect(x-.635,-1.64,z-reach,x+.635,.31,z+reach)
  grid11(body,i=>{
   for(const {tri,size,label}of grid.get(i)||[])if(body.intersectsBox(size)&&body.intersectsTriangle(tri)){
    const name=label+' '+[...size.min.toArray(),...size.max.toArray()].map(h=>h.toFixed(3)).join('/')
    if(!hit.has(name))hit.set(name,[x,z].join('/'))
   }
  })
  evac++
 }
}
console.log('R02 deployed doorway · walking',evac)
console.log('11 loaded · 48 berths',shots,'peak',peak,'conflicts',hit.size)
for(const [label,q]of Array.from(hit).slice(0,22))console.log(label,'at',q)
assert.equal(hit.size,0)
assert(peak<1.01)
}
