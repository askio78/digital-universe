// V0.50.0 / 1.99 • read-only checks. Run with Node 24 from the repository root.
// All faults, occupants, medical and material inputs below are transient test objects.
import {resolve} from 'node:path'
import {pathToFileURL} from 'node:url'
import {readFileSync} from 'node:fs'
import {createHash} from 'node:crypto'
import assert from 'node:assert/strict'
const base='projects/astra/olympus/'
const load=name=>import(pathToFileURL(resolve(base+name+'.js')))
const data=JSON.parse(readFileSync('docs/olympus/acceptance/history/v0.50.0.json'))
for(const [k,v] of Object.entries({...data.inputs,...data.evidence.artifacts})){
 assert.equal(createHash('sha256').update(readFileSync(k)).digest('hex'),v,k)
}
const facts={release:data.commit,inputs:Object.keys(data.inputs).length,artifacts:Object.keys(data.evidence.artifacts).length}
const {passages}=await load('passages'),{pathsTo,itinerary}=await load('pathfinder')
const {edgeOpen}=await load('pressureBoundary'),{pressure}=await load('pressure')
const {loadCase,bayControl,stations}=await load('zeusBays')
const {jumpSite}=await load('jumpPads'),{fittings}=await load('portTransit')
const {prometheus}=await load('prometheus'),{branches,ratings}=await load('powerSpec')
const {stocks,consume,reserve,gaiaHome}=await load('gaiaHome')
const {rows}=await load('../reviews/zeus-050/interfaces')
const {roster,types,countPlan}=await load('gaiaSpec')
const {commissioned}=await load('hangars')
const round=n=>Math.round(n*1e6)/1e6
const routeMap=(rise=24,b)=>passages(fittings(rise),b,true,true,true)
const map=routeMap()
function rig(chart=map){
 const grid=prometheus(),dc=pressure(chart.fit,true),q=dc.cores=bayControl(dc,grid)
 function advance(sec,p,other={}){
  for(let left=sec;left>1e-8;left-=.1){
   const t=Math.min(.1,left)
   grid.advance(t,{...q.demand(),...other})
   q.advance(t,p)
  }
 }
 advance(.1)
 return {grid,dc,q,advance}
}
const {dc}=rig()
facts.structure=loadCase()
const path=pathsTo(map,'ax100',dc)
const optional=id=>id==='KB1'||id==='KB2'
facts.stops=map.places.map(p=>{
 const pathOut=pathsTo(map,p.id,dc),origin=map.nodes.get('ax100')
 const back=itinerary(path,p),go=itinerary(pathOut,origin)
 return {id:p.id,name:p.name,plane:p.plane,x:round(p.x),z:round(p.z),group:p.group,
  option:optional(p.id),go:go.length,back:back.length,returnFromZone:dc.zones.filter(q=>q.contains(p)).map(z=>z.id),
  pad:jumpSite(map,p.id)?.id??null,via:[...new Set(go.map(e=>e.kind))]}
})
facts.route={...Object.fromEntries(['all','default','jumpDefault','noZone','dualZone'].map((k,i)=>[k,facts.stops.filter(n=>[true,!n.option,!n.option&&n.pad!==null,!n.returnFromZone.length,n.returnFromZone.length>1][i]).length])),
 zones:dc.zones.map(z=>z.id),noPad:facts.stops.filter(s=>!s.pad).map(s=>s.id),scenarios:0,roundTrips:0,unreachable:[]}
for(const r of [18,24,30])for(const berth of commissioned){
 const g=routeMap(r,berth),d=rig(g).dc,root=g.nodes.get('ax100')
 const back=pathsTo(g,'ax100',d)
 // Walk directed edges in both directions. No assumed symmetry, no jump edges.
 const reach=new Set([root])
 for(const n of reach)for(const {to,kind} of n.edges)if(edgeOpen(d,n,to,kind))reach.add(to)
 for(const n of g.places){
  if(back.costs.has(n)&&reach.has(n))facts.route.roundTrips++
  else facts.route.unreachable.push([r,berth.id,n.id])
 }
 facts.route.scenarios++
}
facts.bays=[]
for(const [i,id] of stations.entries())for(const mode of ['normal','single','both','axis','AX-leak','BR-fire']){
 const {grid,dc,q,advance}=rig()
 const p=map.nodes.get(id),b=q.bays[i]
 if(['single','both'].includes(mode))assert(q.isolate(b.locks[0].id,p))
 if(mode==='both')assert(q.isolate(b.locks[1].id,p))
 if(mode==='axis')assert(q.isolate('axis',p))
 if(mode.startsWith('AX')||mode.startsWith('BR')){
  const z=mode.slice(0,2)
  assert(dc.isolate(z,mode.slice(3),map.nodes.get(dc.zones.find(a=>a.id===z).target)))
  for(let j=0;j<300;j++)dc.advance(.1,p,true)
 }
 advance(60,p)
 const destinations=['ax100','ax118','dc1','dc2']
 const escape=destinations.filter(k=>pathsTo(map,k,dc).costs.has(p))
 const to=pathsTo(map,'ax100',dc)
 facts.bays.push({id,mode,escape,exit:to.costs.has(p)?itinerary(to,p)[0]?.to.id:null,atRisk:b.persons,
   air:round(b.air),message:q.hint(p),hatch:b.locks.map(l=>[l.failed,l.p]),dc:dc.s.id||'-',
   axis100to161:pathsTo(map,'ax100',dc).costs.has(map.nodes.get('ax161'))})
}
facts.config={signals:rows.map(r=>r[0]),people:roster.length,robotTypes:types,units:countPlan.map(v=>v.reduce((a,b)=>a+b,0))}
facts.power={}
function state(x){
 return {bus:x.grid.bus(),pumps:x.grid.pumps(),main:x.grid.main(),life:x.grid.powered('life'),load:round(x.grid.s.draw),
  nodes:x.q.bays.map(b=>[b.mode,round(b.cell),round(b.heat),b.trip]),balance:round(x.grid.balance())}
}
for(const kind of ['normal','Z-only','A-only','one-pump','two-pumps','main-loss','both-hot','manual-off']){
 const x=rig(),{grid:g,q,advance}=x
 if(kind==='Z-only'||kind==='A-only')g.isolate(q.bays[+(kind==='A-only')].feed)
 if(kind.endsWith('pumps')||kind==='one-pump')g.fault(0)
 if(kind==='two-pumps')g.fault(1)
 if(kind==='main-loss')g.trip()
 if(kind==='both-hot')q.bays.forEach(b=>{b.cold=false})
 if(kind==='manual-off')q.bays.forEach(b=>{b.online=false;b.trip=true})
 advance(5)
 const beginning=state(x)
 const t={after5:beginning}
 if(['two-pumps','main-loss','both-hot','manual-off'].includes(kind)){
  advance(1915);t.after1920=state(x)
  advance(240);t.after2160=state(x)
  // Person 114 m requests an outer door with the local controllers stopped.
  const l=q.bays[0].locks[0],p={plane:'axis',x:l.x,z:1.9}
  q.request(p,1);advance(1,p)
  t.Z1outer=l.outer
 }
 if(kind==='two-pumps'){
  t.startBeforeCooling=g.start()
  g.fault(0);t.startAfterCooling=g.start();advance(30)
  t.beforeReset=state(x)
  t.resets=q.bays.map(b=>q.recover(b));advance(.5)
  t.afterReset=state(x)
  advance(360)
  t.recoverAfterCooling=q.bays.map(b=>q.recover(b));advance(1)
  t.afterCooling=state(x)
  g.fault(0)
  for(let i=1;i<=120;i++){
   advance(1)
   for(const b of q.bays)if(b.mode==='断电')t['secondLoss'+b.id]??=i
  }
  t.afterSecondLoss=state(x)
 }
 facts.power[kind]=t
}
facts.circuits=[]
for(const {id,title,stage} of branches){
 const x=rig(),g=x.grid
 const load={lift:true,cross:true,lock:true,recovery:true,doors:true,rings:2,port:true,central:true,line:1,cargo:1,flow:.12,delivery:1,water:1,shops:2,repair:true,forge:.4,pilot:.06,hades:.4,phase:'运行',output:30}
 if(id==='bench'||id==='spare')g.bench(id)
 x.advance(.5,null,load)
 const before=g.s.feeds[id],opened=g.isolate(id)
 x.advance(.5,null,load)
 const after=g.s.feeds[id]
 if(opened)g.isolate(id)
 x.advance(.5,null,load)
 const restored=g.s.feeds[id]
 facts.circuits.push({id,title,stage,request:before.request,initial:before.actual,switched:opened,blocked:after.actual,restored:restored.actual,balance:round(g.balance())})
}
facts.gaia=[]
for(const n of [5,8,13])for(const [power,rate] of [[true,.8],[true,.6],[false,.8]]){
 const s=stocks()
 const snap=()=>[s.water,s.oxygen,s.food,s.capacity,s.returned,s.hour,s.plant.harvest].map(round)
 const line={n,power,rate}
 for(let i=1;i<=24*32;i++){
  if(!consume(s,n,3600,rate,power)){
   line.completedHours=i-1;line.stalled=snap();consume(s,n,3600,rate,power);line.next=snap();break
  }
  if(i===168||i===216)line['h'+i]=snap()
 }
 facts.gaia.push(line)
}
{
 const {dc,grid}=rig()
 const h=gaiaHome({crew:{list:[],add(){}},ants:{s:{},expand:()=>true},grid,dc,chart:()=>map,escape:{state:{span:true}}})
 grid.isolate('water');grid.advance(.1)
 const first=h.trial(),admit=first?h.admit():false
 facts.noWater={water:grid.powered('water'),check:h.check(),first,admit,batch:h.s.batch}
}
const {sections,portSections}=await load('atlas')
const {outfitted}=await load('shipPlan')
const {isolation}=await load('medicalIsolation')
const {team}=await load('gaiaAnts')
const {jobs,mainBay}=await load('hangars')
facts.plan={sections:sections.length,port:portSections(map.fit).length,sectionNames:[...sections,...portSections(map.fit)].filter(q=>/宙斯|雅典娜|计算舱|Z1|Z2|A1前室|A2前室/.test(q[0])),
  fitted:outfitted(map.fit).length,boxes:outfitted(map.fit).filter(a=>/宙斯|雅典娜|计算舱|Z1|Z2|A1前室|A2前室/.test(a.id)),
  modulesFacingBays:outfitted(map.fit).filter(n=>n.box[0]>=111&&n.box[0]<=153).map(n=>n.id)}
facts.fleet=[18,24,30].map(r=>({rise:r,hulls:fittings(r).fleet.map(v=>({name:v.name,at:v.at,roll:v.roll,drop:v.lane[4]-v.box[4]}))}))
facts.hangars={jobs,home:mainBay.id,berths:commissioned.map(b=>b.id)}
facts.config.roster=roster.map(({id,name,country,sex,post,room,shift})=>({id,name,country,sex,post,room,shift}))
facts.config.robots=team(2).map(({core,type,role,active})=>({core,type,role,active}))
const w=isolation()
const clear=[]
for(let i=1;i<=17;i++)clear.push(w.rinse())
facts.bed={clear,water:w.state.water,waste:w.state.waste}
{
 const {dc,grid}=rig()
 const crew={list:Array.from({length:4},(_,i)=>({id:'room'+(i+2),job:'待命',health:100,air:900,stamina:100}))}
 const home=gaiaHome({crew,ants:{s:{}},grid,dc,chart:()=>map,escape:{state:{span:true}}})
 grid.isolate('water');grid.advance(.1)
 for(let h=0;h<174;h++)home.advance(3600)
 const one={...home.s.stores}
 home.advance(3600)
 facts.short={accountHours:home.s.stores.hour,elapsedHours:home.s.seconds/3600,
  blocked:home.s.stores.blocked,life:grid.powered('life'),staticOxygen:home.s.stores.oxygen===one.oxygen,
  staticFood:home.s.stores.food===one.food,health:crew.list[0].health}
}
console.log(JSON.stringify(facts,null,2))
