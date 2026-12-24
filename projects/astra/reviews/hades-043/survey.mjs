// Serialize actual installed triangles in hull coordinates to a temporary directory.
import * as T from 'three'
import assert from 'node:assert/strict'
import { writeFileSync } from 'node:fs'
import { join } from 'node:path'
const folder=process.argv[2]
assert(folder)
const ctx=new Proxy({}, {get:(o,k)=>o[k]??(()=>({addColorStop(){}}))})
globalThis.document={createElement:()=>({getContext:()=>ctx})}
const {baseline}=await import('./baseline.js')
const {housing,extension,former,truss,bridges,transfer}=await import('./structure.js')
const {points,rail,walk,internal,takeoff,pilot,length,lifts,auxiliary,legs,sites,spool,floor}=await import('./plan.js')
const {fittings}=await import('../../olympus/portTransit.js')
const {cells,levels,hoists}=await import('../../olympus/hangars.js')
const {riseOptions}=await import('../../olympus/harbour.js')
const {layout}=await import('../../olympus/shipPlan.js')
const {limit,seal}=await import('../../olympus/crossLine.js')
const active=process.argv.includes('--live')
const {root,stages,homePort,berth,mounts,library,crewHall,line,dc,refit,arch,transport,controls,lock}=baseline(active)
function mesh(name,...groups){
 const data=[],v=new T.Vector3(),mt=new T.Matrix4()
 for(const group of groups){
  group.updateWorldMatrix(true,true)
  group.traverseVisible(o=>{
   if(!o.isMesh)return
   const g=o.geometry,a=g.attributes.position,w=o.matrixWorld.clone()
   for(let k=0;k<(o.isInstancedMesh?o.count:1);k++){
    if(o.isInstancedMesh){o.getMatrixAt(k,mt);w.copy(o.matrixWorld).multiply(mt)}
    for(let j=0;j<(g.index?.count??a.count);j++){
     v.fromBufferAttribute(a,g.index?g.index.getX(j):j).applyMatrix4(w)
     data.push(v.x,v.y,v.z)
    }
   }
  })
 }
 assert(data.length>0&&data.length%9===0&&data.every(Number.isFinite),name)
 writeFileSync(join(folder,name+'.bin'),new Float64Array(data))
}
function boxes(name,bb){
 const meshes=bb.map(([x,y,z,w,h,d])=>{
  const o=new T.Mesh(new T.BoxGeometry(w,h,d))
  o.position.set(x,y,z);return o
 })
 mesh(name,...meshes)
}
root.updateMatrixWorld(true)
for(const [n,g] of Object.entries({lattice:stages[0][0],axis:stages[0][1],LC:berth.base,G01:crewHall.root,
 HL:berth.hangars.structures[0].root,HR:berth.hangars.structures[1].root,
 B1:line,damage:dc,upperA:mounts[0],upperB:mounts[1],support:truss(),people:bridges(),...transfer()}))mesh(n,g)
mesh('sockets',...stages[0].slice(2))
for(const id of ['A','B','C']){
 mesh(id,housing(null,id))
 mesh(id+'original',former(null,id))
 mesh(id+'extended',extension(null,id))
}
if(active){
 // Same assembly and static contact exceptions as the flight build.
 // Newly installed gates belong to HX corridors, not to pre-existing obstacles.
 const {buildHades}=await import('../../olympus/hadesRig.js')
 const {hadesTransit}=await import('../../olympus/hadesTransit.js')
 const {hadesCargo}=await import('../../olympus/hadesCargo.js')
 const live={state:{bLine:{loads:[2]},recovered:[0,0,0,0,2,0]}}
 const intake=hadesCargo(live,{state:{demo:false}},{powered:()=>true},lock)
 const x=buildHades(null,transport,hadesTransit({x:100,y:0,z:0},lock),lock,controls)
 x.sync(intake,{receipts:[2]})
 mesh('B',x.shell,x.hall.room,x.hall.roof)
 mesh('guide',x.external)
 mesh('outlet',x.outlet,x.route.getObjectByName('四座侧取执行器'),x.route.getObjectByName('LC-01 / 可拆密封件'))
 mesh('support',x.frame)
 mesh('people',x.gallery.root,...controls.entries.filter(e=>e.id==='HAD').map(e=>e.parent))
 mesh('B1',line)
}
boxes('addition',[auxiliary])
for(const j of [2,3]){
 for(const m of library){
  refit(j,m.id);mesh(m.id+'_'+j,mounts[j])
 }
 refit(j,null)
}
const existing=layout().filter(o=>o.owner!=='X02'&&o.id!=='G01 双闸')
boxes('water',existing.filter(o=>o.id==='净水干管').map(o=>o.box))
for(const [k,ids] of Object.entries({O2:['O2','外甲板巡检'],L03:['L03','短颈检修层'],window:['B1 观察窗','B1 巡检梯']})){
 boxes(k,existing.filter(o=>ids.includes(o.id)).map(o=>o.box))
}
boxes('lift',existing.filter(o=>o.id.includes('双闸')&&!o.hub||['LC-01 转接井','双舷横轨','HR 货梯','HL 货梯'].includes(o.id)).map(o=>o.box))
const lanes={}
for(const r of riseOptions){
 arch(r)
 mesh('port'+r,homePort.world)
 mesh('gate'+r,dc.root||dc)
 lanes[r]=fittings(r).fleet.map(f=>f.lane)
 assert.equal(lanes[r].length,3)
}
assert.equal(cells.length,16)
assert.deepEqual(hoists,[324.5,303.4])
assert.deepEqual(levels,[28.5,41.5])
assert.equal(limit,4);assert.equal(seal,40)
assert.deepEqual(points,[[341.14,-1.098,-26.19],[341.14,-4.25,-26.2],[312,-4.25,-26.2],[312,-9,-26.2],[312,-9,9.65]])
assert.deepEqual(takeoff[0],pilot[4])
assert.deepEqual(rail[0],spool.at(-1))
assert.deepEqual(rail.at(-1),internal[0])
for(const p of [spool,rail,internal,takeoff,...lifts.map(walk)]){
 for(let i=1;i<p.length;i++)assert.equal(p[i].filter((v,j)=>v!==p[i-1][j]).length,1)
}
const fields=[floor.aisle,...floor.gates,...floor.turn],keep=[floor.hand,floor.refuge,floor.pull,floor.equipment,...floor.jobs,...floor.wait,[308.82,-44.78,2.75,3.18],[322.5,-44,1.18,1.58],[331.88,-52.74,3.2,1.34]]
const overlaps=([x,z,w,d],[a,b,u,v])=>Math.abs(x-a)<(w+u)/2-1e-6&&Math.abs(z-b)<(d+v)/2-1e-6
for(const [i,box] of keep.entries()){
 for(const clear of [...fields,...keep.slice(i+1)])assert.ok(!overlaps(box,clear),JSON.stringify([box,clear]))
}
assert.ok(Math.hypot(2.15,.68)<floor.turn[0][2])
assert.ok(floor.turn.every(q=>q[2]===2.6&&q[3]===2.6))
const data={lanes,pilot,legs,riseOptions,lengths:{pilot:length(pilot),rail:length(rail),reserve:length(takeoff),B1:length(points)},
 mouths:lifts,ports:library.map(m=>m.id),extents:auxiliary,sites,cells:cells.map(o=>[o.x,o.y,o.d])}
writeFileSync(join(folder,'geometry.json'),JSON.stringify(data))
