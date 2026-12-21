import assert from 'node:assert/strict'
import {route,sources,options,segments,receiver,hatch,joint,distance,cabinets,reservations,trunkBox} from './returnRoutes.js'
import {layout} from './shipPlan.js'
for(const code of sources)for(const plan of options){
 const path=route(plan,code)
 assert.deepEqual(path[0],cabinets[code])
 assert.deepEqual(path.at(-1),receiver)
 assert.equal(path.includes(joint),code==='E02')
 assert.ok(distance(path)>0)
 const links=segments(plan,code)
 const span=links.reduce((n,{a,b})=>n+distance([a,b]),0)
 assert.ok(Math.abs(span-distance(path))<1e-7)
 assert.equal(links.length,path.length-(code==='E02'?2:1))
 for(const [i,{a,b,rotor}] of links.entries()){
  const j=code==='E02'&&i>=path.indexOf(hatch)?i+1:i
  assert.deepEqual(a,path[j])
  assert.deepEqual(b,path[j+1])
  assert.equal(rotor,j<path.indexOf(hatch))
  assert.ok(distance([a,b])>0)
 }
}
const intersects=(a,b)=>a.slice(0,3).every((v,i)=>2*Math.abs(v-b[i])<a[i+3]+b[i+3])
const built=layout().filter(o=>!o.planned&&!o.hub&&['主轴','G01','K01','M01','M02','巡检廊','检疫加工'].includes(o.id))
for(const box of [...reservations.map(p=>p[1]),...segments('B').filter(p=>!p.rotor&&p.a[1]!==-1.098).map(p=>trunkBox(p,1.6))]){
 for(const part of built)assert.ok(!intersects(box,part.box),part.id+' / '+box)
}

// In the planned shaft the outer edge of the main passage must stay inside
// the inner rotating service envelope throughout the full turn.
const axis=built.find(p=>p.id==='主轴').box
assert.ok(hatch[2]-.8>Math.hypot(axis[4]/2,axis[5]/2))
assert.deepEqual([hatch[0],-hatch[2],hatch[1]],joint)
assert.equal(segments('B').filter(p=>p.a[0]===cabinets.M02[0]&&p.b[0]===312).length,1)
