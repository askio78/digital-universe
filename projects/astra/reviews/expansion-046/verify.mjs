// The review never starts the ship's inventory, UI, or user's saved session.
import * as T from 'three'
import assert from 'node:assert/strict'
import {readFileSync,writeFileSync} from 'node:fs'
import {buildPilot} from '../../olympus/pilotRig.js'
import {buildFlow} from '../../olympus/flowRig.js'
import {buildHades} from '../../olympus/hadesRig.js'
import {hadesTransit} from '../../olympus/hadesTransit.js'
import {swept} from '../../olympus/pilotSpec.js'
import {seal,end,limit,span} from '../../olympus/crossLine.js'
import {cells,railPose} from '../../olympus/hangars.js'
import {ratings} from '../../olympus/powerSpec.js'
import {routePoints} from '../poseidon-044/plan.js'
import {cases,simulate,moment} from './budget.js'
import * as p from './plan.js'
const ctx=new Proxy({}, {get:(o,k)=>o[k]??(()=>({addColorStop(){}}))})
globalThis.document={createElement:()=>({getContext:()=>ctx})}
const {baseline}=await import('../hades-043/baseline.js')
const b=baseline(true)
for(const e of b.controls.entries)if(!e.parent.parent)b.dc.add(e.parent)
const x=buildHades(null,b.transport,hadesTransit({x:100,y:0,z:0},b.lock),b.lock,b.controls)
x.active.visible=false;x.boxes.forEach(m=>m.visible=false);x.gallery.sync()
if(!x.root.parent)b.root.add(x.root)
buildPilot(b.root,null)
const rig=buildFlow(b.root)
const round=v=>Number.isFinite(v)?Number(v.toFixed(5)):null
const eq=(x,y)=>assert(Math.abs(x-y)<1e-6,[x,y].join())
assert.deepEqual([limit,seal,end],[4,40,64])
assert.equal(round(span).toFixed(3),'72.892')
const {adjacent:N,industrial:I,nearest:dist}=p
const parts=[...Object.entries(N).map(([k,b])=>['LC-'+k,b]),...Object.entries(I)]
const adjacent=Object.values(N),industrial=Object.values(I),all=[...adjacent,...industrial]
const overlap=(a,b)=>a.slice(0,3).every((v,i)=>Math.abs(v-b[i])<(a[i+3]+b[i+3])/2-1e-7)
const box=a=>new T.Box3().setFromCenterAndSize(new T.Vector3(...a),new T.Vector3(...a.slice(3)))
const bounds=o=>{
 const t=new T.Box3().setFromObject(o,true)
 return [...t.getCenter(new T.Vector3()).toArray(),...t.getSize(new T.Vector3()).toArray()]
}
// Positive control. Recover both installed animated indicators and the exact piecewise sweeps.
const W05=[]
for(const [j,k] of ['can','residue'].entries()){
 const track=p.trays[j],poses=[]
 const path=new T.CurvePath()
 for(let i=1;i<track.length;i++)path.add(new T.LineCurve3(...[track[i-1],track[i]].map(q=>new T.Vector3(...q))))
 for(let n=0;n<=300;n++){
  rig.update({k,t:58+n/100,a:0,m:{}})
  const tray=rig.root.children.find(o=>o.children.some(v=>v.userData.indicator&&v.geometry.type==='BoxGeometry'))
  assert(tray?.visible)
  const where=path.getPoint(n/300)
  assert(tray.position.distanceTo(where)<1e-7)
  const geom=bounds(tray)
  if(n===260){
   assert(overlap(geom,p.original.frame))
   p.traySize.forEach((w,i)=>eq(w,geom[3+i]))
   poses.push(geom.slice(0,3).map(round))
  }
 }
 assert(p.travel[j].some(a=>overlap(a,p.original.frame)))
 const gap=dist(adjacent,p.travel[j])
 assert(gap>.4)
 W05.push({k,at60_6:poses[0],original:'intersects',adjacent:round(gap),frame:round(dist([N.frame],p.travel[j]))})
}
rig.update({a:0})
// Mating faces, route independence, service pockets, radial gaps.
eq(N.port[1]+N.port[4]/2,p.returnPort[1]-p.returnPort[4]/2)
eq(N.port[1]-N.port[4]/2,N.frame[1]+N.frame[4]/2)
eq(N.port[0],N.frame[0]-.79)
eq(N.frame[2]+N.frame[5]/2,N.service[2]-N.service[5]/2)
for(const a of adjacent)for(const c of adjacent)if(a!==c)assert(!overlap(a,c))
const groups=Object.entries(p.groups).map(([k,ids])=>[k,ids.map(id=>I[id])])
for(const [i,[k,Q]] of groups.entries()){
 for(const [l,R] of groups.slice(i+1))for(const a of Q)for(const b of R)assert(!overlap(a,b),k+' x '+l)
 if(i)eq(dist([I.plant],Q),0)
}
assert(dist(adjacent,industrial)>0)
const routes=Object.fromEntries(Object.entries(p.nodes).map(([key,id])=>{
 const out=p.paths[key],back=routePoints(id,'ax316')
 assert(out.cost>0&&back.cost>0)
 return [id,{out:out.cost,back:back.cost,at:out.pts.at(-1).map(round)}]
}))
const rest=p.chart(),specials=['feed','drain','receiver'].map(swept)
const clear=parts.map(([id,a])=>{
 const near=rest.filter(q=>!(id==='LC-port'&&q.id==='LC-01 回送')).map(q=>[q.id,round(p.gap(a,q.box))]).sort((a,b)=>a[1]-b[1])[0]
 assert(near[1]>0,id+' '+near)
 return {id,box:a,near,B1:round(dist([a],rest.filter(q=>q.id==='B1 回运线').map(x=>x.box))),
  pilot:round(dist([a],rest.filter(q=>q.id==='P-01 固定管').map(x=>x.box)))}
})
assert(dist(all,specials)>0)
const sweptShell=parts.map(([k,a])=>[k,box(a)]),triangle=new T.Triangle()
function scan(){
 const hits=new Map()
 b.root.updateWorldMatrix(true,true)
 b.root.traverseVisible(o=>{
  if(!o.isMesh||o.userData.indicator)return
  const g=o.geometry,v=g.attributes.position,idx=g.index,m=new T.Matrix4()
  if(!g.boundingBox)g.computeBoundingBox()
  for(let i=0;i<(o.isInstancedMesh?o.count:1);i++){
   if(o.isInstancedMesh){o.getMatrixAt(i,m);m.premultiply(o.matrixWorld)}else m.copy(o.matrixWorld)
   const bound=g.boundingBox.clone().applyMatrix4(m)
   const c=sweptShell.filter(([,t])=>t.intersectsBox(bound))
   if(!c.length)continue
   for(let j=0;j<(idx?.count??v.count);j+=3){
    for(let n=0;n<3;n++)[triangle.a,triangle.b,triangle.c][n].fromBufferAttribute(v,idx?idx.getX(j+n):j+n).applyMatrix4(m)
    for(const [id,t] of c)if(t.intersectsTriangle(triangle)){
     const key=id+' / '+(o.name||o.parent?.name||'mesh')
     hits.set(key,(hits.get(key)||0)+1)
    }
   }
  }
 })
 return Object.fromEntries(hits)
}
const arch={}
for(const rise of p.riseOptions){
 b.arch(rise)
 const lanes=p.fleetAt(rise),rows=p.chart(rise),structure=rows.filter(q=>q.k===7).map(q=>q.box)
 const result={lanes:round(dist(industrial,lanes)),harbour:round(dist(industrial,structure)),local:round(dist(adjacent,structure)),hits:scan()}
 console.log('Rise',rise,result)
 assert(result.harbour>0&&result.local>0&&result.lanes>0&&dist(adjacent,lanes)>0)
 assert(Object.keys(result.hits).length===0)
 arch[rise]=result
}
const k1={}
for(const i of [2,3]){
 for(const m of b.library){
  b.refit(i,m.id);b.root.updateMatrixWorld(true)
  const box=bounds(b.mounts[i])
  const margin=dist(all,[box]);assert(margin>0)
  k1[m.id+'_'+i]=round(margin)
 }
 b.refit(i,null)
}
assert.equal(Object.keys(k1).length,8)
const air=p.planes,flight=[]
// In addition to the heritage straight corridors, sample centre positions along actual transition turns.
for(const cell of cells)for(let j=0;j<=244;j++){
 const a=railPose(cell,j/244)
 flight.push([a.x,a.r*Math.sin(a.a),a.r*Math.cos(a.a),0,0,0])
}
const excluded={rings:dist(industrial,p.sweeps),air:dist(industrial,air),flightCenters:dist(industrial,flight),hangars:dist(industrial,p.dockHulls),spool:dist(all,specials)}
for(const k in excluded){assert(excluded[k]>0,k);excluded[k]=round(excluded[k])}
const power=cases.map((_,i)=>{
 const {records,loss,...a}=simulate(i)
 assert(loss<.0001)
 return {...a,peak:round(a.peak),max:round(a.max),end:round(records.at(-1)[1])}
})
assert.equal(ratings.spareMW,3)
assert(!power[0].off&&power[1].warning&&!power[1].protection&&power[2].protection&&power[3].off&&power[5].off)
const mass=moment()
assert.equal(mass.fore,mass.aft);assert.equal(mass.oneBase,2*mass.moment)
const survey={basis:'v0.45.0 · review 1.87',units:'m / MW / K / s / t / kN / kN·m',fixed:rest.length,flightSamples:flight.length,
 W05,clear,arch,excluded,k1,power,mass,routes}
const path=new URL('survey.json',import.meta.url),s=JSON.stringify(survey,null,2)+'\n'
if(process.argv.includes('--write'))writeFileSync(path,s)
else assert.equal(readFileSync(path,'utf8'),s)
console.log('PASS · 2 transfer modes, 3 arches, 8 K1 options, 16 flight paths, 6 bidirectional routes, 6 power cases')
