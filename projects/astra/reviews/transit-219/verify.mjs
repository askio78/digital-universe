import {strict as assert} from 'node:assert'
import {readFileSync as read,writeFileSync as write} from 'node:fs'
import {fileURLToPath} from 'node:url'
import {resolve} from 'node:path'
import {survey,jam,dist,len,round} from './survey.mjs'
import {trips,solve,faults} from './routes.js'
import {sites} from './sites.js'
import {passages} from '../../olympus/passages.js'
import {itinerary,pathsTo} from '../../olympus/pathfinder.js'
import {passageLines,worldPoint} from '../../olympus/passagePlot.js'
import {commissioned,levels} from '../../olympus/hangars.js'
import {riseOptions} from '../../olympus/harbour.js'
import {fittings} from '../../olympus/portTransit.js'
import {planCarry,convoy,clearance,footprint as g} from '../../olympus/medicalRoute.js'
import {pressure} from '../../olympus/pressure.js'
import {clearFloor} from '../../olympus/flagFloor.js'
import {gate} from '../../olympus/flagSpec.js'
process.chdir(fileURLToPath(new URL('.',import.meta.url)))
const dst=resolve(process.env.OUT||'../../../../docs/olympus/transit-219')
const map=passages(undefined,undefined,true,true,true),data=survey(map),x=JSON.parse(read(dst+'/network.json'))
for(const [k,v] of Object.entries(data))assert.deepEqual(x[k],JSON.parse(JSON.stringify(v)))
const {edges,places,nodes,meters:m}=data
assert.equal(places.length,138);assert.equal(edges.length,325);assert.equal(Object.keys(nodes).length,296)
for(const s of sites){
 assert(nodes[s.id]&&trips[s.trip])
 for(const [id] of s.marks)assert(nodes[id],id)
}
const list=edges.filter(e=>!['pod','eva'].includes(e.k))
const ep=e=>[dist(e.p[0],nodes[e.a].p),dist(e.p.at(-1),nodes[e.b].p)]
const error=Math.max(...edges.flatMap(ep))
assert(error<.001,error)
for(const e of edges)assert(e.p.flat().every(Number.isFinite)&&e.m>0)
const active=places.filter(id=>!id.startsWith('KB'))
assert.equal(active.length,136)
let pairCount=0,maxDelta=0
for(const target of places){
 const path=pathsTo(map,target)
 for(const start of places){
  const r=solve(data,start,target,'ok',true)
  assert(r.pass);pairCount++
  const delta=Math.abs(r.c-path.costs.get(map.nodes.get(start)))
  maxDelta=Math.max(maxDelta,delta)
  assert(delta<.001,[start,target,delta])
 }
}
const summary={}
for(const [k] of Object.entries(faults)){
 const s=solve(data,'ax316','brHolo',k)
 const out=active.filter(id=>!s.reach.includes(id))
 summary[k]={blocked:s.blocked.length,unreachable:out}
}
assert.equal(summary.ok.unreachable.length,0)
assert(!solve(data,'ax316','KB2').pass)
const scenarios=trips.map(([a,b,f,t,_,sp],i)=>{
 const base=solve(data,a,b,'ok',false,sp),q=solve(data,a,b,f,false,sp)
 assert(base.pass)
 assert.equal(q.pass,![1,6,7,14,15,16].includes(i),t)
 assert(q.legs.every(leg=>!q.blocked.includes(leg.i)))
 if(i===2||i===3)assert(q.legs.some(e=>e.k==='pod'&&e.from===(i===2?'brPhold':'brShold')))
 if(i===4)assert(q.ids.includes('g387')&&q.ids.includes('g313')&&!q.ids.includes('ax350'))
 if(i===5)assert(q.ids.includes('cb')&&q.ids.includes('cb2'))
 return {task:t,from:a,to:b,condition:faults[f],normal:base.m,metres:q.pass?q.m:null,via:q.pass?q.ids:[]}
})
const refuge=solve(data,'had1','shelter','g01')
assert(refuge.pass)
let count=0,combinations=0,cutLinks=0,maxOffset=0,brush=0
for(const rise of riseOptions)for(const home of commissioned){
 const g=passages(fittings(rise),home,true,true,true)
 const out=pathsTo(g,'brHolo')
 assert.equal(g.places.length,138)
 const seen=new Set(),queue=[g.nodes.get('brHolo')]
 for(const n of queue){
  if(seen.has(n))continue
  seen.add(n)
  for(const arc of n.edges)if(!seen.has(arc.to))queue.push(arc.to)
 }
 for(const node of g.places){
  assert(seen.has(node)&&out.costs.has(node))
  itinerary(out,node);count++
 }
 if(home===commissioned[0])for(const line of passageLines(g).filter(e=>e.kind==='port')){
  const pt=line.points
  maxOffset=Math.max(maxOffset,dist(pt[0],worldPoint(line.a,g.fit)),dist(pt.at(-1),worldPoint(line.b,g.fit)))
  assert(pt.every(p=>p.every(Number.isFinite)));cutLinks++
 }
 combinations++
}
assert.equal(count,6624);assert(maxOffset<.001)
const shafts=['main','backup'],med=jam(map,false),jammed=jam(map,true),both=jam(map,true,false)
let directions=0
const starts=[...commissioned.map(b=>b.id),...['HL','HR'].flatMap(t=>levels.map(y=>t+y+'shop'))]
for(const id of starts)for(const lift of shafts){
 const a=planCarry(map,med,id,'asBed',lift),b=planCarry(map,med,'asBed',id,lift)
 assert(a&&b&&Math.abs(a.metres-b.metres)<.001);directions+=2
}
for(const [i,k] of shafts.entries())assert(Math.abs(planCarry(map,med,'HL28.5shop','asBed',k).metres-(i?scenarios[8].metres:scenarios[8].normal))<.001)
const checks=[]
for(const id of ['O2','M02','forgeDuty','forgeWatch','forgeMill','shopWater']){
 const p=planCarry(map,jammed,id)
 assert(!planCarry(map,both,id))
 const r=solve(data,id,'asBed','jam')
 assert(r.pass&&!solve(data,id,'asBed','both').pass)
 assert(Math.abs(p.metres-r.m)<.001)
 const crew=convoy(p),state={dc:jammed,pair:true,signal:true,sight:true,brake:true,power:true,latches:true,clear:true,fold:true,people:3,request:()=>true}
 for(let t=0;t<4900&&!crew.s.done;t++)crew.advance(.2,state)
 assert(crew.s.done&&crew.s.cycles===3&&crew.s.air>0,id)
 checks.push({id,m:round(r.m),cycles:crew.s.cycles,dualFailure:'hold'})
}
for(const e of list)if(nodes[e.a].plane==='bridge'&&e.k==='walk'){
 for(let i=1;i<e.p.length;i++){
  const [x,,z]=e.p[i]
  if(x<94.24){assert(clearFloor(-z,x-79),e.a+' '+e.b+' '+x+' '+z);brush++}
 }
}
const measures={throat:g.throat,required:g.guard,folded:g.width,turn:g.turn,swept:g.swing,diametralMargin:round(g.turn-g.swing),bridgeStraightMargin:round(gate.clear-g.width),hangarLifts:[0,1].map(i=>clearance(i)),cabins:checks}
assert(g.swing<g.turn&&g.guard>g.throat&&g.width<g.throat)
assert(gate.clear>g.width)
assert.equal(round(g.throat-g.guard),-.04)
const report={source:'v0.51.4',archive:'2.19',scope:'static review only',glb:x.sha,triangles:x.picked.reduce((s,q)=>s+q[2],0),planes:data.groups,defaultHome:data.home,defaultRise:data.rise,nodes:map.nodes.size,places:places.length,edges:list.length,special:3,endpointError:error,orderedPairs:pairCount,maxCostDifference:maxDelta,combinations,roundtrips:count,portTracks:cutLinks,portEndError:maxOffset,bridgeSamples:brush,medicalDirections:directions,measures,freight: data.cargo.map(len),refuge:refuge.m,scenarios,summary}
write(dst+'/checks.json',JSON.stringify(report,null,2)+'\n')
console.log(JSON.stringify({...report,summary:undefined,scenarios:undefined,planes:undefined,measures:undefined}))
