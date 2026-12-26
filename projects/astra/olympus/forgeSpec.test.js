import assert from 'node:assert/strict'
import {clearShop} from './maintenance.js'
import {gap} from './hades.js'
import {equipped} from './shipPlan.js'
import {fittings} from './portTransit.js'
import {units,tool,sideTool,frame,aperture,cell,lock,strip,posts,wall,reserved,loads} from './forgeSpec.js'
import {pressure} from './pressure.js'
import {passages} from './passages.js'
import {pathsTo,itinerary} from './pathfinder.js'
const eq=(x,y)=>assert(Math.abs(x-y)<1e-7,[x,y].join(' vs '))
const overlap=(a,b)=>a.slice(0,3).every((x,i)=>Math.abs(x-b[i])+1e-6<(a[i+3]+b[i+3])/2)
assert(overlap(lock,tool))
for(const b of [cell,lock,strip,...frame])assert(!overlap(sideTool,b))
assert(!overlap(strip,reserved.turn))
const blanks=[]
wall((_,...b)=>blanks.push(b),0,352.72,0,-27.5,8.56,3.6,.2)
eq([...blanks,aperture].reduce((s,b)=>s+b[3]*b[4],0),8.56*3.6)
for(const b of [...blanks,...frame])assert(!overlap(lock,b))
eq(cell[0]-cell[3]/2-353.92-.51,.12)
const calc=loads()
assert(calc.ok);assert(!loads({pressure:280000}).ok);assert(!loads({cart:15000}).ok)
for(const rise of [18,24,30]){
 const fit=fittings(rise),items=equipped(fit),graph=passages(fit)
 const lowest=id=>Math.min(...items.filter(e=>e.id===id).flatMap(e=>Object.values(units).map(b=>gap(b,e.box))))
 for(const [id,minimum] of [['B1 回运线',11.38],['P-01 固定管',10.09],['W06 维修回运',9.94],['净水干管',1.54],['O2',1.34],['得墨忒耳双腔',42],['左舷独立工业舱候选',80]]){
  const q=lowest(id);assert(Number.isFinite(q)&&q>minimum,id+' '+q)
 }
 for(const id of ['G01','M02']){
  const dc=pressure(fit)
  assert(dc.isolate(id,'leak',graph.nodes.get('O2')))
  for(const name of ['HL','HR','L01','HAD'])assert(dc.fail(name))
  const exit=pathsTo(graph,'dc1',dc)
  for(const place of ['M02','O2',...posts.map(row=>row[0])]){
   const node=graph.nodes.get(place)
   assert(node&&exit.costs.has(node))
   const route=itinerary(exit,node).map(e=>e.to.id)
   assert(route.includes('shopDoor')&&route.at(-1)==='dc1')
  }
 }
 for(const id of ['g245','g313','g387']){
  const route=pathsTo(graph,id)
  assert(itinerary(route,graph.nodes.get('O2')).some(e=>e.to.id==='shopDoor'))
 }
}
for(const [id,x,z] of posts){
 const origin=z< -27.5?-31:-23.95
 for(let i=0;i<=200;i++){
  assert(clearShop(347+(x-347)*i/200,origin,[1,1,1]),id)
  assert(clearShop(x,origin+(z-origin)*i/200,[1,1,1]),id)
 }
}
for(let i=0;i<360;i++)for(const x of [-1,1])for(const z of [-.325,.325]){
 const q=i*Math.PI/180,u=x*Math.cos(q)-z*Math.sin(q),v=x*Math.sin(q)+z*Math.cos(q)
 assert(Math.max(Math.abs(u),Math.abs(v))<1.20)
 assert(clearShop(353.95+u,-23.95+v,[1,1,1]))
}
assert(!clearShop(355.3,-20.5,[1,1,1]))
console.log('PASS 3 rises, alternate axial routes with shared door, frame + bracket load screen, 360 turns',calc)
