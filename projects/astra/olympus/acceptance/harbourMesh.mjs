// Actual installed passenger geometry; ignore paint and nonphysical labels.
// Independently bound the hands, sliding pockets, car and headroom. The
// exterior shaft has a real opening; test each triangle, not its solid hull.
import assert from 'node:assert/strict'
import * as T from 'three'
import {portTransit,transfers} from '../portTransit.js'
import {portCabins} from '../portCabins.js'
import {buildNeck} from '../portStructure.js'
import {arcProfile,riseOptions,shoulder} from '../harbour.js'
import {pressure} from '../pressure.js'
import {pressureRig} from '../pressureRig.js'
import {rescueRail} from '../rescueRail.js'
import {rescueLift} from '../rescueLift.js'
const stub=()=>new Proxy({},{get:(o,k)=>o[k]??stub})
globalThis.document={createElement:()=>({getContext:stub})}
const v=(...q)=>new T.Vector3(...q),xyz=['x','y','z']
const B=(...p)=>new T.Box3(v(...p.slice(0,3)),v(...p.slice(3)))
function data(root,hide=()=>false){
 const list=[],m=new T.Matrix4()
 root.updateWorldMatrix(true,true)
 function seek(o){
  if(hide(o))return
  const g=o.geometry
  if(o.isMesh&&g.type!=='PlaneGeometry'){
   if(o.isInstancedMesh||g.type==='BoxGeometry'){
    if(!g.boundingBox)g.computeBoundingBox()
    for(let i=0;i<(o.isInstancedMesh?o.count:1);i++){
     if(o.isInstancedMesh){o.getMatrixAt(i,m);m.premultiply(o.matrixWorld)}
     else m.copy(o.matrixWorld)
     list.push({b:g.boundingBox.clone().applyMatrix4(m),o})
    }
   }else{
    const raw=g.attributes.position
    const point=k=>v().fromBufferAttribute(raw,g.index?g.index.getX(k):k).applyMatrix4(o.matrixWorld)
    for(let j=0;j<(g.index?.count??raw.count);j+=3){
     const tri=new T.Triangle(point(j),point(j+1),point(j+2))
     list.push({tri,b:new T.Box3().setFromPoints([tri.a,tri.b,tri.c]),o})
    }
   }
  }
  for(const c of o.children)seek(c)
 }
 seek(root)
 return list
}
const name=o=>[o.parent?.parent?.name,o.parent?.name,o.name].filter(Boolean).join(' / ')
const describe=b=>[...b.min.toArray(),...b.max.toArray()].map(x=>+x.toFixed(4))
const min={},where={}
const dist=(a,b)=>Math.hypot(...xyz.map(k=>Math.max(0,a.min[k]-b.max[k],b.min[k]-a.max[k])))
function test(tag,desc,a,items,epsilon=0){
 let best=min[tag]??.35
 const fail=a.clone().expandByScalar(epsilon)
 const range=a.clone().expandByScalar(best)
 for(const {b,o,tri}of items){
  if(!range.intersectsBox(b))continue
  if(fail.intersectsBox(b)&&(!tri||fail.intersectsTriangle(tri)))
   throw Error([tag,desc,name(o),JSON.stringify(describe(a)),JSON.stringify(describe(b))].join(' / '))
  const d=dist(a,b)
  if(d<best){
   if(tri&&!range.intersectsTriangle(tri))continue
   if(!tri||d>=epsilon)best=d
   else{
    let l=epsilon,r=best
    for(let j=0;j<12;j++){
     const middle=(l+r)/2
     if(a.clone().expandByScalar(middle).intersectsTriangle(tri))r=middle
     else l=middle
    }
    best=l
   }
   where[tag]=[desc,name(o)]
   range.copy(a).expandByScalar(best)
  }
 }
 min[tag]=best
}
const radii=.61
const body=(a,b,c,d)=>B(a-radii,-1.60,b-radii,c+radii,.21,d+radii)
const shaft=data(buildNeck(new T.Group()))
const names=['L03 环轨接驳舱','登舰梯 02','登舰梯 03']
let paths=0,intervals=0,walking=0,doorways=0
const dc=pressure(portTransit({},24).s.fit)
const locks=pressureRig(dc,rescueRail(rescueLift({x:100,y:0,z:-4.55})))
for(const rise of riseOptions){
 const person={x:318,y:0,z:-4.4},m=portTransit(person,rise),{fit}=m.s
 const kit=portCabins(new T.Group(),m),deck=kit.root
 const cars=names.map(n=>deck.getObjectByName(n))
 dc.refit(fit);locks.sync()
 const hatches=locks.entries.filter(g=>/^C[0-3]$/.test(g.id)).flatMap(g=>data(g.parent,o=>!o.visible))
 assert.ok(hatches.length>80)
 const fixed=data(deck,o=>cars.includes(o))
 const shell=[...fixed,...hatches,...shaft]
 const car=B(-1.79,-1.898,-1.79,1.79,1.665,1.79)
 for(const c of cars){
  const center=c.position.clone().negate()
  for(const {b}of data(c))assert.ok(car.containsBox(b.translate(center)),name(c))
 }
 for(const [from,to]of [['axis','service'],['axis','hall'],['service','hall'],['hall','lower'],['hall','port'],
   ['hall','starboard'],['port','lower'],['starboard','lower'],['lower','ship0'],['dock1','ship1'],['dock2','ship2']]){
  const path=fit.track(from,to),knots=from==='hall'&&to==='lower'?arcProfile(rise).length-1:shoulder
  const n=knots*88
  const points=path.curves?path.getPoints(1):path.getPoints(n)
  assert.deepEqual(points[0].toArray(),fit.sites[from])
  assert.ok(points.at(-1).distanceTo(v(...fit.sites[to]))<1e-7)
  const bounds=new T.Box3().setFromPoints(points).expandByScalar(2.34)
  const relevant=shell.filter(({b})=>bounds.intersectsBox(b))
  let j=0
  function sweep(p,q,limit,hull=[]){
   // The inclined shaft is linear. For each subarc inside a Catmull-Rom
   // knot use the convex hull of its exact cubic Bezier controls.
   if(limit&&p.distanceTo(q)>.08){
    const mid=p.clone().lerp(q,.5)
    sweep(p,mid,true);sweep(mid,q,true);return
   }
   const box=car.clone().translate(p).union(car.clone().translate(q))
   for(const h of hull)box.union(car.clone().translate(h))
   box.expandByScalar(1e-8)
   test('car',rise+' '+from+' '+to+' '+j,box,relevant,.015)
   j++
  }
  for(let k=1;k<points.length;k++){
   const a=points[k-1],d=points[k]
   if(path.curves)sweep(a,d,true)
   else{
    const b=path.getPoint((k-2/3)/n).multiplyScalar(27).addScaledVector(a,-8).sub(d)
    const c=path.getPoint((k-1/3)/n).multiplyScalar(27).addScaledVector(d,-8).sub(a)
    const b1=b.clone().multiplyScalar(2).sub(c).divideScalar(18)
    const b2=c.clone().multiplyScalar(2).sub(b).divideScalar(18)
    const mid=a.clone().add(d).addScaledVector(b1,3).addScaledVector(b2,3).multiplyScalar(.125)
    assert.ok(mid.distanceTo(path.getPoint((k-.5)/n))<1e-8)
    sweep(a,d,false,[b1,b2])
   }
  }
  paths++;intervals+=j
 }
 const mobile=o=>cars.includes(o)||o.name==='站台联锁门'
 const stone=data(deck,mobile)
 for(const [stop,raw]of Object.entries(fit.sites)){
  const center=v(...raw),deckY=raw[1],ref=stop.startsWith('dock')?transfers[+stop.at(-1)]:stop
  m.s.stop=ref;kit.sync()
  const carrier=stop.match(/^(?:ship|dock)([12])$/)?.[1]??0
  const c=cars[carrier]
  const use=[...stone,...hatches,...shaft,...data(c)].filter(({b})=>b.max.y>deckY-1.60&&b.min.y<deckY+.21)
  function go(b){
   const stand=b.translate(center)
   test('person',stop,stand,use,.005);walking++
  }
  go(body(-.74,-.74,.74,.74))
  const p=.284
  if(stop==='axis'||stop==='service')go(body(-p,0,p,3.21))
  if(stop==='service')go(body(-13.60,3.19,9.60,5.95))
  else if(stop==='port'||stop==='starboard'){
   const side=stop==='port'?1:-1
   go(body(-p,side>0?0:-25,p,side>0?25:0))
   go(body(-1.21,side>0?3.32:-21.68,1.21,side>0?21.68:-3.32))
  }else if(stop==='hall'||stop==='lower'||stop.startsWith('ship')){
   const small=stop.startsWith('ship')
   go(body(0,-p,3.30,p))
   if(small)go(body(3.30,-2.085,13.18,2.085))
   else{
    const pivot=stop==='hall'?9.15:6.16,h=stop==='hall'?1.72:2.30
    go(body(3.30,-2.60,pivot,2.60))
    go(body(pivot,-h,17.49,h))
   }
  }
  // Capture both ends of each horizontal sliding panel. The whole swept
  // union must clear its pocket, adjacent leaves and the standing body.
  Object.assign(person,{x:raw[0],y:raw[1],z:raw[2]})
  const doors=[]
  deck.traverse(o=>{
   if(o.userData.platform===stop)doors.push(...o.children.filter(q=>q.userData.side))
  })
  c.traverse(o=>{if(o.name==='联锁移门')doors.push(o)})
  assert.equal(doors.length,20)
  const boxes=doors.map(o=>data(o))
  const shutters=o=>doors.includes(o)
  const fixed=[...data(c,shutters),...stone,...hatches,...shaft,
   {b:body(0,0,0,0).translate(center),o:deck}]
  assert.equal(m.aboard(),stop)
  assert.ok(m.ride(m.choices()[0].dest))
  m.advance(.68);kit.sync()
  assert.equal(m.s.trip.open,0)
  const sweep=doors.map((o,i)=>{
   const list=data(o)
   assert.equal(list.length,boxes[i].length)
   return list.map(({b,o},j)=>({b:b.union(boxes[i][j].b),o}))
  })
  for(const [i,group]of sweep.entries()){
   const check=[...fixed,...sweep.filter((_,j)=>i!==j).flat()]
   for(const {b}of group)test(i<4?'stationPanel':'carPanel',stop+' '+i,b,check,.0005)
  }
  m.advance(120)
  doorways++
 }
}
assert.deepEqual([paths,walking,doorways],[33,90,33])
// Keep the values shown on the installed monitor conservative (float32
// transforms can differ from nominal panel widths by a few nanometres).
assert(min.car>=.0249&&min.person>=.05-1e-7&&min.carPanel>=.003-1e-7&&min.stationPanel>=.004-1e-7)
console.log(JSON.stringify({paths,intervals,walking,doorways,min,where,shaft:shaft.length}))
