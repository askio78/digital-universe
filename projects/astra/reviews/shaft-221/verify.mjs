import assert from 'node:assert/strict'
import {readFileSync,writeFileSync} from 'node:fs'
import {resolve} from 'node:path'
import {fileURLToPath} from 'node:url'
import {createHash} from 'node:crypto'
import {passages} from '../../olympus/passages.js'
import {pressure} from '../../olympus/pressure.js'
import {rescueWay} from '../../olympus/escape.js'
import {planCarry,evolve,convoy} from '../../olympus/medicalRoute.js'
import {N,Z,f,gates,mid,crewScenario,margins,enter,alarmTime,sample,lengths,near,far} from './model.js'
process.chdir(fileURLToPath(new URL('.',import.meta.url)))
const dst=resolve(process.env.OUT||'../../../../docs/olympus/shaft-221')
const hash=v=>createHash('sha256').update(v).digest('hex')
const close=(a,b)=>assert(Math.abs(a-b)<1e-7,a+' / '+b)
const map=passages(undefined,undefined,true,true,true)
const dc=pressure(map.fit,true)
dc.escape=rescueWay({x:201,y:0,z:0},dc)
for(const [i,id] of ['cb','cb1','cb2','ax321.45'].entries()){
 const n=map.nodes.get(id);close(n.x,N);close(n.z,[Z,...gates,0][i])
}
const base=planCarry(map,dc,'O2')
assert(dc.escape.configure(true,true))
const way=planCarry(map,dc,'O2'), reverse=planCarry(map,dc,'asBed','O2')
const block=evolve(way).script.filter(x=>x.kind==='cycle')
assert.equal(block.length,18)
assert.equal(evolve(reverse).script.filter(x=>x.kind==='cycle').length,0)
for(const [i,k] of block.entries()){
 const j=Math.floor(i/6)
 assert.equal(k.j,j);close(k.time,lengths[i%6])
 close(k.z0,i%6<=1?near[j]:i%6===5?far[j]:mid)
 close(k.z1,i%6===0?near[j]:i%6<4?mid:far[j])
}
const cart=convoy(way)
cart.advance(.05,{pair:true,clear:true,signal:false,sight:true,brake:true,power:true,latches:true})
assert(cart.s.stopped)
assert(dc.escape.configure(true,false))
const blocked=[]
for(const [,id] of crewScenario){
 assert.equal(planCarry(map,dc,id),null)
 assert.equal(planCarry(map,dc,'asBed',id),null)
 blocked.push(id)
}
assert.equal(new Set(blocked).size,6)
assert.equal(dc.escape.state.call,true)
const dims=margins()
close(dims.straight,550);close(dims.depth,700);close(dims.guard,-40)
assert(margins(58).radial>0&&margins(59).radial<0)
close(f.swing,Math.hypot(2,.65)+.16)
let samples=0,minGap=Infinity,gateMargin=Infinity
for(const rev of [false,true]){
 const center=enter(rev),fault=alarmTime(rev),s=sample(fault,rev,'fault')
 assert(s.fail&&s.j===1&&s.k===2&&s.done===1)
 assert.deepEqual(s.doors,[0,0]);close(s.positions[1][1],mid)
 assert.deepEqual(s.positions,sample(80,rev,'fault').positions)
 for(const t of [0,9,40,70,80]){
  for(const [mode,mm] of [['dual',0],['normal',60]]){
   const q=sample(t,rev,mode,mm)
   assert(q.hold&&q.t===0&&q.done===0)
   assert.deepEqual(q.doors,[0,0])
  }
 }
 for(let i=0;i<3;i++){
  const entry=sample(center+i*22+4,rev),exit=sample(center+i*22+15,rev)
  assert.equal(entry.j,i);assert.equal(exit.j,i)
  assert.equal(entry.doors[+rev],1);assert.equal(exit.doors[1-Number(rev)],1)
  assert.equal(sample(center+22*(i+1),rev).done,i+1)
 }
 for(const offset of [0,50,58]){
  let prev
  for(let i=0;i<=8000;i++){
   const t=i/100,q=sample(t,rev,'normal',offset)
   assert(q.doors[0]*q.doors[1]===0&&!q.hold)
   const [cx,cz]=q.positions[1],c=Math.cos(q.angle),d=Math.sin(q.angle)
   for(const [k,[x,z]] of q.positions.entries()){
    if(prev)assert(Math.hypot(x-prev[k][0],z-prev[k][1])<.017,'discontinuous '+[rev,t,k])
    for(const [a,v] of gates.entries())if(q.doors[a]<1){
     const gap=Math.abs(z-v)-(k===1?1.08:.3)-.078
     assert(gap>0,'door clearance '+[rev,t,k]);gateMargin=Math.min(gap,gateMargin)
    }
    if(k===1)continue
    // Distance between a 300 mm escort disc and the rounded 80 mm trolley buffer.
    const dx=x-cx,dz=z-cz
    const gap=Math.hypot(Math.max(0,Math.abs(dx*c+dz*d)-1),Math.max(0,Math.abs(dz*c-dx*d)-.325))-.38
    assert(gap>0,'helper clearance '+[rev,t,k,gap]);minGap=Math.min(gap,minGap)
   }
   prev=q.positions;samples++
  }
 }
 for(let i=0;i<=8500;i++){
  const t=i/100,q=sample(t,rev,'yield')
  if(t<5)assert(q.t===0&&q.doors.every(v=>!v))
  if(t>=5&&(!rev||q.t<=74))close(q.spacing,2.85)
  assert(q.spacing>=1.2399)
  if(q.j!==-1)assert(q.spacing===2.85)
  samples++
 }
}
const html=readFileSync(dst+'/index.html')
assert(!/<script[^>]+src=|<link[^>]+stylesheet|<iframe/i.test(html.toString()))
const data={archive:'2.21',baseline:'50699291b1a036820ea7c4199a339c2955a820fe',runtime:'v0.51.5',scope:'review only',htmlSHA256:hash(html),
 x:N,z:Z,doors:gates,unit:'metres',footprint:f,marginMillimetres:dims,offset60mm:margins(60).radial,
 regularMetres:base.metres,bypassMetres:way.metres,liveForwardRounds:3,liveReverseRounds:0,reviewRoundsEachDirection:3,
 secondsEachDirection:80,secondsInterlock:66,secondsBeforeYieldRelease:5,stepSeconds:.01,samples,
 assumedEscortRadius:.3,assumedLeafHalfDepth:.078,minPlanarEscortGap:minGap,minMovingOrClosedLeafGap:gateMargin,
 checkedOffsetsMillimetres:[0,50,58],blockedPosts:blocked,
 limitations:['Planar envelope only','Reverse, deflection, crew exchange and B01 waiting are proposals','No certification of hardware, braking, human grip or gas endurance']}
writeFileSync(dst+'/checks.json',JSON.stringify(data,null,2)+'\n')
console.log(data)
