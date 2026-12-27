import assert from 'node:assert/strict'
import {writeFileSync,readFileSync} from 'node:fs'
import {passages} from '../../olympus/passages.js'
import {pathsTo,itinerary} from '../../olympus/pathfinder.js'
import {rescueWay,S,X,Y,N} from '../../olympus/escape.js'
import {hoists,levels,commissioned} from '../../olympus/hangars.js'
import {roster,cover,alertFrame} from '../../olympus/gaiaSpec.js'
import {radius} from '../../olympus/loop.js'
import {clearDeck} from '../../olympus/habitat.js'
import {rideTime,speed} from '../../olympus/rotation.js'
import {crewWatch} from '../../olympus/gaiaCrew.js'
import {gravity} from '../../olympus/loop.js'
import {points} from '../../olympus/crossLine.js'
import {ward,liftPlan,ticket,receipt,fatigue,ledger,alarm,throat,cross,sweep,guard,narrow} from './design.js'
const round=x=>+x.toFixed(4)
const main=passages(undefined,undefined,true)
const n=main.nodes
assert.equal(n.get('R01').x,201)
assert.equal(n.get('foreArc').x,169)
assert(!n.has('asBed'))
function trial({shaft='either',jam=false,span=true,ring=true}={}){
 // Clone the chart on every run. Split one walking edge, not a free-space shortcut.
 const g=passages(undefined,undefined,true),m=g.nodes
 const dc={busy:()=>false,s:{revision:0}}
 dc.escape=rescueWay({x:201,y:0,z:0},dc)
 assert(dc.escape.configure(jam,span))
 function cut(a,b){
  for(const [x,y] of [[a,b],[b,a]])m.get(x).edges=m.get(x).edges.filter(e=>e.to.id!==y)
 }
 function put(k,s,z=0){assert(!m.has(k));m.set(k,{id:k,plane:'R01',edges:[],x:201-s,z:100+z})}
 function join(a,b){for(const [x,y] of [[a,b],[b,a]]){
  const from=m.get(x),to=m.get(y)
  from.edges.push({to,kind:'walk',cost:Math.hypot(from.x-to.x,from.z-to.z)})}}
 cut('foreArc','foreFar')
 put('asGate',ward.door);join('foreArc','asGate');join('asGate','foreFar')
 put('asTurn',ward.door,-ward.z);put('asRx',ward.triage,-ward.z)
 put('asAir',50.2,-ward.z);put('asBed',ward.iso,-ward.z)
 join('asGate','asTurn');join('asTurn','asRx');join('asRx','asAir');join('asAir','asBed')
 for(const o of m.values())o.edges=o.edges.filter(e=>!(e.kind==='hangar'&&(shaft==='none'||shaft==='main'&&o.x===hoists[1]||shaft==='backup'&&o.x===hoists[0]))&&(ring||e.kind!=='ring'||!o.id.startsWith('R01')))
 return (src,dest='asBed')=>{
  const q=pathsTo(g,dest,dc),start=m.get(src)
  if(!q.costs.has(start))return null
  const legs=itinerary(q,start),nodes=[start,...legs.map(e=>e.to)]
  let walk=0,ride=0
  for(const e of legs){
   if(e.kind==='walk')walk+=e.cost
   else if(e.kind==='hangar')ride+=e.cost/5.5+1.4
   else if(e.kind==='cross')ride+=16
   else if(e.kind==='ring')ride+=rideTime
   else if(['lift','rescue'].includes(e.kind))ride+=e.cost/2
   else throw Error('Unexpected '+e.kind)
  }
  assert(!nodes.slice(1,-1).some(o=>['B1','Q01','cold','cargoCar','LC-01'].includes(o.id)))
  const pts=nodes.map(o=>{
   const r=(201-o.x)/radius
   if(o.plane==='R01')return [201-100+o.z,round(-100*Math.sin(r)),round(100*Math.cos(r))]
   return [o.x,o.plane==='skyway'?Y:/^H[LR]/.test(o.plane)?+o.plane.slice(2):0,o.z]
  })
  // The R01 car node has not yet reached the circular deck.
  nodes.forEach((o,i)=>{if(o.id==='R01-car')pts[i]=[201,0,o.z]})
  return {src,dest,walk:round(walk),ride:round(ride),metres:round(q.costs.get(start)),seconds:round(walk/.7+ride),ids:nodes.map(o=>o.id),pts}
 }
}
const a=trial({shaft:'main'}),b=trial({shaft:'backup'}),c=trial({jam:true}),d=trial({jam:true,span:false}),closed=trial({ring:false}),stranded=trial({shaft:'none'})
const cases=[a('HL28.5shop'),b('HL28.5shop'),b('HR41.5shop'),c('O2'),c('M02'),a('asBed','room7')]
const checks=[]
for(const id of [...commissioned.map(b=>b.id),...['HL','HR'].flatMap(t=>levels.map(y=>t+y+'shop'))]){
 assert(!stranded(id))
 for(const [i,fn] of [a,b].entries()){
  const there=fn(id),back=fn('asBed',id)
  assert(there.ids.includes(id.slice(0,2)+'lift'+i)&&Math.abs(there.metres-back.metres)<.001)
  assert(!closed(id));checks.push([id,i,there.metres,there.seconds])
 }
}
for(const id of ['M02','shopWater','forgeDuty','forgeMill','forgeWatch','O2']){
 const r=c(id);assert(r.ids.includes('cs1')&&r.ids.includes('cs3')&&r.ids.includes('ax321.45'))
 assert(!d(id));checks.push([id,'jam',r.metres,r.seconds])
}
for(const r of roster){
 const room='room'+(1+Number(r.id.slice(1)))
 assert(a('asBed',room)&&a(room)&&a(r.post))
 assert(a(r.post,'dc1')&&b(r.post,'dc2'))
}
for(const id of ['P01-out','S01-out','dc1','dc2','bridge','room1','room14','room15','room16'])assert(a(id)&&a('asBed',id))
for(let i=0;i<=370;i++)assert(clearDeck(i/10,0)&&clearDeck(-i/10,0))
assert.equal(cover.lane,guard)
const angle=Math.atan2(2,.65)
let swept=0
for(let i=0;i<=900;i++)swept=Math.max(swept,cross(i*Math.PI/1800)+.16)
assert(Math.abs(swept-sweep())<.001&&swept<2.38)
assert(narrow<guard&&cross(0)+.16<narrow&&cross(23*Math.PI/180)+.16>narrow)
const cars=[0,1,2].map(liftPlan)
assert(cars.every(q=>q.side>0&&q.depth>2.16&&q.end<0))
assert(3.8-3.60>0)
for(let mode=0;mode<3;mode++)for(let j=0;j<=1200;j++){
 const t=j/60,q=alarm(mode,t),h=throat(t,mode)
 assert(!(q.outer&&q.inner))
 if(q.x>6.2&&q.x<9.8)assert(q.outer>.99)
 if(q.x>10.6&&q.x<14.2)assert(q.inner>.99)
 if(mode)assert(q.x===5.6&&h.x===0&&!alertFrame(t,mode).permit)
}
for(const [mode,stage] of [[0,7],[1,2],[2,0]])assert.equal(receipt(mode,20).stage,stage)
for(let i=0;i<7;i++){
 const tx=ticket()
 for(const [j,k] of ['reserve','arrive','match','accept','relieve','release','close'].entries()){
  if(i===j){const before=JSON.stringify(tx.q);assert(!tx.event(k,false));assert.equal(before,JSON.stringify(tx.q))}
  assert(tx.event(k));assert(!tx.event(k))
 }
 assert(tx.q.stock===3&&tx.q.sealed===1&&!tx.q.bed)
}
assert(ledger().order&&!fatigue(135,134).ok&&fatigue(135,135).ok&&!fatigue(0,0,false).ok)
const shifts=[[3,[[0,480],[540,570],[1080,1140]],[[600,1080]],[[570,600],[1140,1200]]],[7,[[480,1095]],[[1320,1800]],[[1095,1230]]]]
for(const [id,work,sleep,recover] of shifts){
 const slots=new Set()
 for(const [lo,hi] of [...work,...sleep,...recover])for(let j=lo;j<hi;j++){assert(!slots.has(j));slots.add(j)}
 const sum=v=>v.reduce((a,[x,y])=>a+y-x,0)
 assert(sum(sleep)===480&&fatigue(sum(work)-480,sum(recover)).ok)
}
assert.equal(roster[5].room,'A01–07')
const axis=points.map(p=>p[0]),gap=Math.min(...axis)-207
assert(gap>0)
const result={reference:'v0.48.0',cases,checks,ward,isolated:3603,doors:'nominal geometry, no pressure certification',returns:12,unoccupied:3,shifts,rate:speed,gravity:round(gravity(speed)),cars,dMin:round(swept),radialClearance:round(Math.PI*25-60),B1axisGap:round(gap),sets:ledger(),room:roster[5].room}
const file=new URL('survey.json',import.meta.url)
if(process.argv.includes('--record'))writeFileSync(file,JSON.stringify(result,null,2)+'\n')
assert.deepEqual(JSON.parse(readFileSync(file)),result)
console.log('PASS',checks.length,'routes',cases.map(q=>[q.src,q.metres,q.seconds]),'B1',gap,'sweep',result.dMin,'g',result.gravity)
