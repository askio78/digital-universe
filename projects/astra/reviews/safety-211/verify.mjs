// Assumptions are deliberately independent of the game state and command rules.
import assert from 'node:assert/strict'
import {readFileSync} from 'node:fs'
import {createHash} from 'node:crypto'
import {readShip,box3} from '../space-206/survey.mjs'
import {outfitted} from '../../olympus/shipPlan.js'
import {hardware} from '../../olympus/foreStructure.js'
import {bowSkin} from './hull.mjs'
import {blackout} from './evidence.mjs'
import {bays,gate as g,scenario,ranges,evacuation,policy,budget,flexure,rnd,windowCases,gasket,panel,boxCases} from './spec.js'
import {route,branches} from '../flagship-208/design.js'
const src=readFileSync(new URL('../../../../docs/olympus/panorama-210/verification.json',import.meta.url))
const sourceSHA256=createHash('sha256').update(src).digest('hex')
assert.equal(sourceSHA256,'3f6813b5d0605ed392bfdd1f617bde0fd9f915ed3b76d785a6c3a1b7215cb962')
const oldLog=console.log
let output=''
try{
 console.log=s=>output+=s+'\n'
 await import('../panorama-210/verify.mjs')
}finally{console.log=oldLog}
assert(src.equals(Buffer.from(output)))
const prior=JSON.parse(src),survey=await readShip(),{sha,near,hits,profiles}=await bowSkin()
assert.equal(sha,survey.sha);assert.equal(sha,prior.shipHash)
assert.deepEqual(bays,prior.bays)
const bodies=[...outfitted(),...hardware().map(({id,at,size})=>({id,box:[...at,...size]}))]
const scans=[]
function scan(name,x,y,z,w,h,d){
 const box=[79+z,28.30+y,-x,d,h,w].map(v=>rnd(v))
 const overlap=bodies.filter(o=>box3(box).intersectsBox(box3(o.box))).map(o=>o.id)
 scans.push({name,box,overlap,triangles:survey.scan(box)})
}
for(const c of boxCases)for(const y of [c.top,c.low])scan(c.name+(y>0?'上':'下'),0,y,c.z,14.92,c.h,c.d)
for(const d of [-1,1]){
 for(const x of [4.85,7.51]){
  for(const y of [-2.29,4.38])scan('B 回接座',d*x,y,2.932,.91,.88,.34)
 }
 scan('B 下斜撑',d*5.96,-2.29,1.61,3.23,.32,2.53)
 scan('短闸',d*1.26,1.19,17.03,2.52,2.38,2.90)
 scan('侧向待援室',d*4.38,1.19,17.03,3.74,2.38,2.90)
 scan('储气与预留',d*7.52,1.19,17.03,2.54,2.38,2.90)
}
const pressureStructure=boxCases.map(c=>({...c,conservative:flexure(c),clearSpan:flexure(c,101,9)}))
assert(pressureStructure[1].conservative.deflectionMM<pressureStructure[0].conservative.deflectionMM)
const comparison={
 fromPanel:prior.load,pressureStructure,elasticModulusGPa:200,densityKgPerM3:7850,
 strip:bays.map(b=>({id:b.id,sensitivity:[.034,.068,.102].map(t=>panel(b,t))})),
 independentSeals:bays.map(b=>({id:b.id,test:Object.keys(windowCases).map(k=>({k,...gasket(b,k)}))})),
 gapToCasingMM:{top:rnd(1000*(4.12-.21-(3.155+.331+.333+.0185))),bottom:rnd(1000*(.795-.21+.175-.331-.333-.0185))}}
assert(Object.values(comparison.gapToCasingMM).every(n=>n>0))
for(const {test} of comparison.independentSeals){
 for(const t of test)if(t.mid!==null)assert(Math.abs(t.innerKN+t.outerKN-t.forceKN)<.001)
 assert.equal(test[1].outerKN,0);assert.equal(test[2].innerKN,0)
 assert.equal(test[3].mid,null);assert.equal(test[4].mid,null)
}
const flow=[]
for(const d of [-1,1])for(const [n,path] of [route('D',d),...branches('D',d)].entries()){
 let points=0,old=Infinity,under=Infinity
 for(let i=1;i<path.length;i++){
  const a=path[i-1],b=path[i],k=Math.ceil(Math.hypot(a[0]-b[0],a[2]-b[2])/.01)
  for(let j=0;j<=k;j++){
   const cc=t=>a[t]+(b[t]-a[t])*j/k,x=Math.abs(cc(0)),y=cc(1),z=cc(2)
   if(Math.hypot(Math.max(4.39-x,0,x-5.31),Math.max(2.76-z,0,z-3.11))<.455){
    old=Math.min(old,y-(-1.055+.44));under=Math.min(under,y-(-2.29+.44))
   }
   points++
  }
 }
 flow.push({d,n,points,oldClear:old===Infinity?null:rnd(old),belowDeck:under===Infinity?null:rnd(under)})
}
assert(flow.some(f=>f.oldClear<0&&f.belowDeck>0))
const curve=blackout(),cases=[],totals=budget()
assert.equal(curve[400],prior.br.failed[1])
for(const key of Object.keys(scenario))for(const d of [-1,1]){
 let before=null,minDelta=10,crossings=0,peakGas=0,travel=0
 const samples=[]
 for(let n=0;n<=ranges[key]*20;n++){
  const t=n/20,u=evacuation(key,t,curve,d)
  const {entry,exit,side,p,br,x,z}=u
  assert(!u.complete&&u.remaining>=0&&u.p<=101.001)
  if(!u.original){
   assert([entry,exit,side].filter(x=>x>0).length<=1)
   if(entry>0)assert(Math.abs(p-br)<=policy.cutoff)
   if(exit>0||side>0)assert(Math.abs(p-101)<=policy.cutoff)
   if(key==='hold')assert(!exit)
   if(['lost','empty'].includes(key))assert(!entry&&!side&&!exit)
   if(key==='stop')assert(!side&&!exit)
   for(const [pos,open]of [[g.near,entry],[g.far,exit]]){
    const gap=Math.abs(z-pos)
    if(gap<g.radius+.10){
     assert.equal(open,1)
     const spare=g.clear/2-Math.abs(x-u.lane*g.axis)-g.radius
     minDelta=Math.min(spare,minDelta);assert(spare>0)
    }
    if(before&&before.z<pos&&z>=pos)crossings++
   }
   if(Math.abs(Math.abs(x)-g.side)<g.radius+.08){
    assert.equal(side,1)
    assert(Math.abs(z-g.mid)+g.radius<g.sideGap/2)
   }
   if(before&&Math.abs(before.x)<g.side&&Math.abs(x)>=g.side)crossings++
  }
  if(before){
   const step=Math.hypot(x-before.x,z-before.z)
   travel+=step
   assert(step<=1.7/20)
   assert(u.gas>=before.gas)
  }
  before=u
  peakGas=Math.max(peakGas,u.gas)
  if(n%100===0||t===ranges[key])samples.push([t,br,p,entry,exit,side,x,z])
 }
 if(before.arrival!==null)assert.equal(crossings,2)
 cases.push({key,d,label:scenario[key],travel:rnd(travel),arrival:before.arrival,end:before.outcome,gasM3:peakGas,crossings,
  minHalfClearance:minDelta===10?null:rnd(minDelta),samples})
}
const summary={archive:'2.11',base:'693807a22c1a46b8f0b0bd78373205c0a0d56b1e',sourceSHA256,ship:sha,runtime:'V0.50.2',
 state:'D++ 布局确定，专项待审，未施工',original:{network:prior.retained.network,paths:prior.retained.paths,br20:prior.br.failed},
 hull:{profiles,near:near.length/9,hits:hits.length/9,registered:bodies.length,scans},comparison,flow,gate:g,policy,totals,
 columns:['t','BR','lock','entry','exit','side','lateral','aft'],cases,
 limits:['B 的支承只作几何与简支敏感性比选。两梁质量未含接头和附属结构。','玻璃条带按 70 GPa 单层线弹性筛查，挠度不满足小变形假设时不得解释为实际位移。','夹层示意压力没有计入热漂和漏气率。','短闸使用独立气源和已穿压服的假设。同步压力为理想边界，不是流体解算。20 Hz 仅检门槛、次序和单人样点。未模拟完整救援、升降与签收。']}
console.log(JSON.stringify(summary,null,2))
