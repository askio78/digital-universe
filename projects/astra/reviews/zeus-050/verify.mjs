import assert from 'node:assert/strict'
import {fileURLToPath} from 'node:url'
import {writeFileSync,readFileSync,existsSync} from 'node:fs'
import {inspect} from './envelopes.mjs'
import {decks,gates,study as p,volumes,cycle,disposition,power,docket} from './design.js'
import {rows} from './interfaces.js'
import {passages} from '../../olympus/passages.js'
import {pathsTo,itinerary} from '../../olympus/pathfinder.js'
import {demands,ratings,servicePoints} from '../../olympus/powerSpec.js'
import {TOP,furniture} from '../../olympus/lift.js'
import {compartments,gateBox} from '../../olympus/pressureSpec.js'
import {fittings} from '../../olympus/portTransit.js'
import {roster,chassis} from '../../olympus/gaiaSpec.js'
process.chdir(fileURLToPath(new URL('.',import.meta.url)))
const f=n=>+n.toFixed(4),sum=a=>Object.values(a).reduce((a,b)=>a+b,0)
const groups=readFileSync('../../../../docs/olympus/acceptance/modules.md','utf8').split('\n').filter(l=>/^\| [A-Z0-9-]+ \|/.test(l))
assert.deepEqual(groups.map(l=>l.split('|')[1].trim()),rows.map(r=>r[0]))
for(const [i,[id,source,...rest]] of rows.entries()){
 assert(groups[i].split('|')[3].trim().split(' ').includes(source)&&existsSync('../../olympus/'+source+'.js'),id)
 assert.equal(rest.length,4)
}
assert.equal(roster.length,12);assert.equal(chassis.length,5)
const trials=[
 [{},'准予排班'],[{rank:2},'执行并报告'],[{rank:2,scope:false},'保持锁定'],[{rank:3},'保持锁定'],
 [{rank:3,signed:true},'按批准范围执行'],[{rank:3,signed:true,revoked:true},'保持锁定'],
 [{rank:3,signed:true,scope:false},'保持锁定'],[{rank:4,signed:true},'拒绝代签'],
 [{rank:4,actor:'舰长'},'本人操作'],[{actor:'ATHENA'},'独立直报'],[{now:60},'保持锁定'],
 [{fresh:false},'现场保持'],[{rank:4,actor:'舰长',hard:true},'现场保持'],
 [{local:true,manual:true},'现场保护'],[{veto:true},'暂停争议动作'],[{manual:true},'人工接管'],
 [{received:true},'仅查回执'],[{rule:false},'保持锁定'],[{rank:3,rule:false,signed:true},'保持锁定'],[{rank:99},'拒绝']
]
for(const [input,expected] of trials)assert.equal(disposition(input),expected)
docket.forEach((d,i)=>assert.equal(disposition({rank:i+1}),d.at(-1)))
const basis=passages(undefined,undefined,true,true)
const br=compartments(fittings(24),true).find(x=>x.id==='BR')
assert.equal(br.gates[0].x,97.38)
assert.equal(TOP,30)
assert.deepEqual(servicePoints.emergency.x,87)
for(const {d} of decks)assert(furniture.some(([x,z])=>x===92&&z===d*5))
// Replace a real edge in a *copy*. Two independent vestibules per room.
// The forward and aft witnesses are distinct ends of the same axis, not two pressure zones.
function route({room='Z',from='bridge',fault='',end=room}={}){
 const graph=passages(undefined,undefined,true,true),n=graph.nodes,node=id=>n.get(id)
 const cut=(a,b)=>{for(const [x,y] of [[a,b],[b,a]]){
  assert(node(x).edges.some(e=>e.to.id===y))
  node(x).edges=node(x).edges.filter(e=>e.to.id!==y)
 }}
 const put=(id,x,z)=>{assert(!n.has(id));n.set(id,{id,x,z,plane:'axis',edges:[]});return id}
 function join(a,b){
  const s=node(a),t=node(b)
  assert(s.x===t.x||s.z===t.z)
  const cost=Math.hypot(s.x-t.x,s.z-t.z)
  for(const [u,v] of [[s,t],[t,s]])u.edges.push({to:v,kind:'walk',cost})
 }
 cut('ax100','ax161')
 let prev='ax100'
 for(const b of decks){
  const {d,id,x}=b
  put(id,x,d*p.deckway)
  for(const [i,k] of gates(b).entries()){
   const tag=id+(i+1),axis=put('ax'+k,k,0),corner=put(tag,k,d*p.deckway)
   join(prev,axis);prev=axis
   join(corner,id)
   const a=put(tag+'out',k,d*p.outer),c=put(tag+'in',k,d*p.inner)
   join(c,corner);join(a,c)
   if(![tag,id+'-both','axis'].includes(fault))join(axis,a)
  }
 }
 join(prev,'ax161')
 if(fault==='L01'||fault==='lifts')cut('l01','bridgeCar')
 if(fault==='lifts')cut('rescueLift','upperB')
 if(fault==='BR')cut('bridge','upper')
 if(fault==='axis')cut('ax122','ax142')
 const path=pathsTo(graph,end),start=node(from)
 if(!path.costs.has(start))return null
 const legs=itinerary(path,start),stations=[start,...legs.map(leg=>leg.to)]
 return {route:stations.map(a=>a.id),points:stations.map(a=>[a.x,a.plane==='bridge'?TOP:0,a.z]),
  cost:f(path.costs.get(start)),kind:legs.filter(l=>l.kind!=='walk').map(l=>l.kind)}
}
const cases={}
for(const {id} of decks){
 const go=(from,fault,end=id)=>route({room:id,from,fault,end})
 const tests={normal:go('bridge'),backup:go('bridge','L01'),front:go(id,id+'2','ax100'),
  aft:go(id,id+'1','ax161'),isolate:go(id,id+'-both','ax100'),blocked:go(id,'axis','ax161'),
  brLost:go('bridge','BR'),liftsLost:go('bridge','lifts'),manual:go('ax161','BR'),return:go(id,'','bridge')}
 assert.deepEqual(tests.normal.kind,['lift']);assert.deepEqual(tests.backup.kind,['rescue'])
 assert(tests.front.route.includes(id+'1')&&tests.aft.route.includes(id+'2'))
 assert(tests.manual&&!tests.brLost&&!tests.liftsLost&&!tests.blocked&&!tests.isolate)
 assert.equal(tests.return.cost,tests.normal.cost)
 cases[id]=tests
}
const testBoxes=volumes(),hits=inspect(testBoxes)
for(const [id,r] of Object.entries(hits)){
 if(id.includes('-CUT'))assert(r.passage>0&&!r.hull&&!r.bridge,id)
 else if(id==='C-link')assert(r.hull>0)
 else assert.equal(sum(r),0,id)
}
const step=.01
for(let i=0;i<=1400;i++){
 const a=cycle(i*step)
 assert(a.inner*a.outer===0)
 for(const [z,w] of [[p.inner,a.inner],[p.outer,a.outer]])
  if(Math.abs(a.z-z)<p.radius+.07)assert.equal(w,1)
}
const aisle=p.bank-p.depth/2-p.stroke-(p.deckway+p.aisle/2)
assert(aisle>.4&&p.hatch>2*p.radius&&p.inner-p.outer>2*p.radius+1.2)
const energy=decks.map(b=>Object.fromEntries(Object.entries(power(b)).map(([k,v])=>[k,f(v)])))
for(const [i,b] of decks.entries())assert(energy[i].heatMJ<b.buffer&&energy[i].coolMargin>0)
const grid=decks.reduce((s,b)=>s+b.kw/1000,0)
const load=u=>f(sum(demands(u))+grid)
const budget={main:ratings.mainMW,aux:ratings.auxMW,proposal:f(grid),quiet:load({rings:2}),
 peak:load({rings:2,phase:'航行',output:100,port:true,line:1,cargo:1}),delta:f(energy.reduce((s,b)=>s+b.moment,0))}
assert(budget.peak>ratings.mainMW&&budget.quiet<ratings.mainMW)
const survey={baseline:'v0.49.0',revision:'1.97',unbuilt:true,interfaces:rows.length,decisions:trials.length,
 chart:{nodes:basis.nodes.size,places:basis.places.length,gate:gateBox(br.gates[0])},cases,boxes:testBoxes,hits,
 egress:{minSideClearance:f((p.hatch-2*p.radius)/2),samples:1401,extractionMargin:f(aisle)},energy,budget}
writeFileSync('survey.json',JSON.stringify(survey,null,1)+'\n')
console.log('PASS',rows.length,'dependencies,',trials.length,'policies, 20 route cases, 1401 door samples')
console.log(JSON.stringify({budget,hits,energy}))
