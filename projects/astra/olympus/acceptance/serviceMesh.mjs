// Survey installed PM and P3, including blades, retained B01 and tool.
// Rigid carriage and transfer are straight translations, so endpoint
// unions bound every intermediate position on both legs.
import {corridor} from '../interior.js'
import {exercise12} from '../servicePractice.js'
import {powerScreen} from '../powerScreen.js'
import {engineering,turnout12,duty12} from '../engineering.js'
import {rail12 as r} from '../service12.js'
import * as T from 'three'
import {person} from '../gaiaPerson.js'
import assert from 'node:assert/strict'
const stub=()=>new Proxy({},{get:(o,k)=>o[k]??stub})
globalThis.document={createElement:()=>({getContext:stub})}
const deck=corridor(),g=deck.scene,screen=powerScreen(),{d,api:m}=exercise12('in')
g.add(screen.root)
const eng=engineering(d.grid),catalog=new Map()
function update(){
 deck.syncEngineering(eng.s,catalog,false,d.grid,m)
 g.updateMatrixWorld(true)
}
update()
const named=k=>g.getObjectByName(k),bounds=o=>new T.Box3().setFromObject(o,true)
const hw=named('PM-01 / P3 · 入口与工具回收座'),q=m.s.order
const seat=named('PM-01 / P3 · 固定座'),rail=named('PM-01 / P3 · 约束导轨'),gate=named('PM-01 / P3 · 卷门')
const cart=named('12 · MYR-13 约束滑车'),tool=named('PM-T01 · 唯一检修箱')
const plates=gate.children.filter(o=>o.name.startsWith('检修门片'))
const v=(...a)=>new T.Vector3(...a)
const B=(...a)=>new T.Box3(v(...a.slice(0,3)),v(...a.slice(3)))
const solids=[],zone=B(521,-1.707,6.1,614,1.3,10.9),matrix=new T.Matrix4()
hw.visible=false
g.traverseVisible(o=>{
 if(!o.isMesh||o.geometry.type==='PlaneGeometry')return
 if(!o.geometry.boundingBox)o.geometry.computeBoundingBox()
 for(let j=0;j<(o.isInstancedMesh?o.count:1);j++){
  if(o.isInstancedMesh){o.getMatrixAt(j,matrix);matrix.premultiply(o.matrixWorld)}
  else matrix.copy(o.matrixWorld)
  const b=o.geometry.boundingBox.clone().applyMatrix4(matrix)
  if(b.intersectsBox(zone))solids.push(b)
 }
})
hw.visible=true
const cartSweep=bounds(cart).expandByPoint(v(r.end+.258,-1.5,r.z))
const toolSweep=bounds(tool).expandByPoint(v(r.end+r.reach+.172,-1.15,r.z))
const radius=.61,walk=B(523.3-radius,-1.669,r.laneMin-radius,r.stop+radius,.205,r.laneMax+radius)
const step=B(523.04-radius,-1.669,7.52-radius,r.limit+radius,.205,8.48+radius)
const portal=B(526.64,-1.628,6.6,529.26,.987,9.4)
const dmin=(a,b)=>Math.hypot(...['x','y','z'].map(k=>Math.max(0,a.min[k]-b.max[k],b.min[k]-a.max[k])))
const gap=(a,list)=>Math.min(...list.map(b=>dmin(a,b)))
const shapes=o=>o.children.filter(x=>x.isMesh).map(bounds)

assert(!!hw&&solids.length>200&&plates.length===25)
const personGroup=new T.Group(),u=v()
let turn=0,top=0
for(let j=0;j<12;j++){
 const body=person(personGroup,j,1,true)
 for(let k=0;k<60;k++){
  body.pose('walk',k*Math.PI/30)
  body.root.updateWorldMatrix(true,true)
  body.root.traverse(o=>{
   if(!o.isMesh)return
   const pos=o.geometry.attributes.position
   for(let a=0;a<pos.count;a++){
    u.fromBufferAttribute(pos,a).applyMatrix4(o.matrixWorld)
    turn=Math.max(turn,Math.hypot(u.x,u.z));top=Math.max(top,u.y)
   }
  })
 }
}
assert(turn<radius&&top<1.88)
assert.equal(r.stop>612,true)
assert.equal(r.post+88,612)
assert.equal(named('MYR-13 / 检修工蚁').parent,cart)
for(const group of [cart,gate,rail,tool])group.traverse(o=>{
 if(o.isMesh)assert(o.layers.test(deck.cam.layers)&&!o.layers.isEnabled(0))
})
const fixed=solids.filter(b=>b.max.y>-1.65)
const floor=solids.filter(b=>b.max.y<=-1.65)
// Only the floor grilles and step strips can meet the boot soles.
const deckPlates=floor.filter(b=>b.min.x>=526.5)
assert(gap(walk,deckPlates)>.0129&&gap(step,floor)>.0029&&gap(walk,floor)>.0029)
// Both terminal positions, the side step from centre and the G09 post
// must be usable together, regardless of the attendant's facing direction.
const stand=p=>B(p.x-radius,-1.65,p.z-radius,p.x+radius,.23,p.z+radius)
const waiter=stand(turnout12),duty=stand(duty12)
const terminal=stand({x:524,z:8}).union(stand({x:524,z:11}))
const sideways=waiter.clone().union(stand({x:524,z:8}))
const clearance={
 turnout:gap(sideways,fixed),watch:gap(duty,fixed),side:dmin(terminal,waiter),
 seated:dmin(terminal,duty),parallel:dmin(sideways,duty),
 walls:gap(walk,fixed),panel:gap(step,fixed),deckSide:dmin(step,cartSweep),
 person:dmin(walk,cartSweep),case:dmin(walk,toolSweep),foot:gap(walk,shapes(rail)),
 carrier:gap(cartSweep,solids),atSeat:gap(cartSweep,shapes(seat)),
 toClamp:gap(toolSweep,shapes(seat)),guide:gap(portal,shapes(rail)),
 wallsGate:gap(portal,solids)
}
clearance.parked=Math.min(...cart.children.map(o=>{
 const b=bounds(o)
 b.max.x+=r.end-r.home
 return gap(b,shapes(rail))
}))
const c=clearance
console.log('12 · terminal (m)',c.turnout,c.watch,c.side,c.seated,c.parallel)
assert(c.turnout>.1&&c.watch>.1&&c.side>.09&&c.seated>.05&&c.parallel>.09)
assert(c.walls>=.0899&&c.panel>.60&&c.deckSide>.14&&c.person>.042&&c.case>.16&&c.foot>.06)
assert(c.carrier>.0149&&c.atSeat>.06&&c.toClamp>.00149&&c.parked>.00049)
assert(c.wallsGate>.0149&&c.guide>.0099&&gap(toolSweep,shapes(cart))>.0049)
assert(dmin(toolSweep,bounds(cart.children[0]))>.047)
console.log('12 · in situ solids, crew radius / height (m), sweep (m)',solids.length,turn,top,c)

// Separating axes in the plane of curvature, with installed plate
// thickness. Include every pair, both end witnesses and the cassette.
function witness(o){
 const p=+o.rotation.z,f=Math.cos(p),h=Math.sin(p)
 return {x:o.position.x,y:o.position.y,axes:[[f,h,o.scale.x/2],[-h,f,o.scale.y/2]]}
}
function separation(a,b){
 let best=-Infinity
 for(const [x,y] of [...a.axes,...b.axes]){
  let delta=Math.abs((a.x-b.x)*x+(a.y-b.y)*y)
  for(const [i,j,sz] of [...a.axes,...b.axes])delta-=Math.abs(x*i+y*j)*sz
  best=Math.max(best,delta)
 }
 return best
}
let min=Infinity,blade=Infinity,head=Infinity,highest=-Infinity,lowest=Infinity
const lid=witness(named('卷门护罩')),ref=gate.position.x
const retreat=B(r.home-.1,-1.67,7.1,r.gate-.79+radius,.205,8.67)
assert(ref===r.gate)
for(let n=0;n<=1600;n++){
 m.s.gate=n/1600
 update()
 const list=plates.map(witness)
 for(const [i,a] of list.entries()){
  for(let j=0;j<i;j++)min=Math.min(min,separation(a,list[j]))
  head=Math.min(head,separation(a,lid))
  const b=bounds(plates[i])
  assert(portal.containsBox(b))
  blade=Math.min(blade,dmin(b,retreat))
  lowest=Math.min(lowest,b.min.y);highest=Math.max(highest,b.max.y)
  if(n===1600)assert(b.min.y>.93&&!b.intersectsBox(walk)&&!b.intersectsBox(cartSweep))
 }
}
console.log('12 · 1601 shutter positions (m)',{min,head,blade,lowest,highest})
assert(min>.003&&head>.034&&blade>.16&&lowest>-1.628&&highest<.987)
assert(m.act('withdraw'));m.advance(3)
assert(m.accounted())
for(const k of ['person','robot','tool','clear'])assert(m.act(k))
update()
assert(!cart.visible&&!tool.visible&&!m.s.gate)
console.log('PASS 12 · 88 m / 3D · shutter stowage + seated tool + 12 full body sweeps + native layers')
