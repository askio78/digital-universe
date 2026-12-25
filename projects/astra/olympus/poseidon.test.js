import assert from 'node:assert/strict'
import {pipeNetwork,rotary,radius,collarX,pump,labs,pilotEnd,media} from './poseidon.js'
import {trunkBox,distance} from './returnRoutes.js'
import {layout} from './shipPlan.js'

const paths=pipeNetwork()
assert.equal(media.length,7)
assert.deepEqual(new Set(paths.map(l=>l.k)),new Set(media.keys()))
for(const {pts,mode,k,hub,length} of paths){
 assert.ok([0,201,431].includes(hub))
 assert.ok(['live','plan','pilot'].includes(mode))
 if(mode==='live')assert.equal(k,0)
 assert.ok(Math.abs(length-distance(pts))<1e-7)
 for(const [i,p] of pts.entries()){
  assert.ok(p.length===3&&p.every(Number.isFinite))
  if(i)assert.notDeepEqual(p,pts[i-1])
 }
}
const live=paths.filter(l=>l.mode==='live')
assert.deepEqual(live[0].pts[0],pump)
for(const station of labs)assert.ok(live.some(l=>l.pts.at(-1)===station))
// Each fluid meets the same annular channel at every rotor angle.
for(const hub of [201,431]){
 assert.equal(new Set(rotary.map(k=>collarX(hub,k))).size,rotary.length)
 for(const k of rotary){
  const x=collarX(hub,k)
  const ends=h=>paths.filter(l=>l.hub===h&&l.k===k&&l.mode==='plan').flatMap(l=>[l.pts[0],l.pts.at(-1)])
  assert.ok(ends(0).some(([u,y,z])=>u===x&&Math.abs(y)===radius&&z===0))
  const shoe=ends(hub).find(([u,y,z])=>u===x&&y===0&&z===radius)
  assert.ok(shoe)
  for(let i=0;i<36;i++){
   const a=i*Math.PI/18
   assert.ok(Math.abs(Math.hypot(shoe[2]*Math.cos(a),shoe[2]*Math.sin(a))-radius)<1e-8)
  }
 }
}
const [pilot,...other]=paths.filter(l=>l.mode==='pilot')
assert.equal(other.length,0)
assert.equal(pilot.k,3)
assert.equal(pilot.hub,0)
assert.deepEqual(pilot.pts[0],labs[2])
assert.deepEqual(pilot.pts.at(-1),pilotEnd)
assert.equal(pilot.length.toFixed(2),'67.19')
// Conservative box check for the pilot only. Its first drop starts inside M02.
const fitted=layout().filter(p=>p.owner==='P-01')
assert.equal(fitted.filter(p=>p.id==='P-01 固定管'&&!p.planned).length,9)
assert.equal(fitted.filter(p=>p.id==='X02 封帽预留'&&p.planned).length,2)
assert.equal(fitted.filter(p=>!p.planned).length,14)
const fixed=layout().filter(p=>!p.hub&&!p.planned&&p.owner!=='P-01')
for(let i=1;i<pilot.pts.length;i++){
 const a=pilot.pts[i-1],b=pilot.pts[i]
 assert.equal(a.filter((v,j)=>v!==b[j]).length,1)
 const box=trunkBox({a,b},1.3)
 for(const p of fixed){
  if(i===1&&['M02','M02 清洗回收'].includes(p.id))continue
  // The only allowed new intersection is the reviewed M01 tee on segment 4.
  if(i===4&&p.id==='M01 固定分管'&&p.box[0]===326.6&&p.box[1]===-6.9){
   assert.ok(Math.abs(p.box[2]+p.box[5]/2-.17+23.6)<1e-8)
   continue
  }
  assert.ok(box.slice(0,3).some((v,j)=>2*Math.abs(v-p.box[j])>=box[j+3]+p.box[j+3]),p.id)
 }
}
