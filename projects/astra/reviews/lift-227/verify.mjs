import {capture} from './probe.mjs'
import {plan,frame,hazards,yielding} from './motion.js'
import assert from 'node:assert/strict'
import {writeFileSync} from 'node:fs'
import {fileURLToPath} from 'node:url'
const d=capture(),mm=x=>+(1000*x).toFixed(2),gap={},where={}
function min(k,n,p,s){
 if(gap[k]==null||n<gap[k]){
  gap[k]=n
  where[k]=[p.o.start,p.i,s.rt.toFixed(3)]
 }
}
const distance=(x,z,a,b)=>Math.hypot(Math.max(Math.abs(x)-a,0),Math.max(Math.abs(z)-b,0))
function sweep(p,s){
 const {m,r}=p,{y,z,inner,outer,hands,angle}=s
 assert(!(inner&&outer))
 assert(!inner||y===0)
 assert(!outer||y===r.y)
 if(y>0&&y<r.y)assert(s.locked)
 const zScale=m.i?.85:1,zOffset=m.i?.34:0
 const c=Math.cos(angle),a=Math.sin(angle)
 if(y===0&&Math.abs(z-m.inside)<1.08+.11*zScale)assert(inner>=.999)
 if(y===r.y&&Math.abs(z-m.outside)<1.08+.11*zScale)assert(outer>=.999)
 for(const [x,h] of hands){
  min('shoulderToBody',distance(x*c-(h-z)*a,x*a+(h-z)*c,.325,1)-.28,p,s)
  if(y===0){
   if(Math.abs(h-m.inside)<.28+.11*zScale)assert(inner>=.999)
   for(const [X,U,W,D] of [[1.49,2.34,1,.30],[1.07,2.12,.14,.14],[1.53,2.41,.69,.18]]){
    min('shoulderToPost',distance(Math.abs(x)-X,h-(U*zScale+zOffset),W/2,D*zScale/2)-.28,p,s)
   }
  }
  if(y===r.y&&Math.abs(h-m.outside)<.28+.11*zScale)assert(outer>=.999)
 }
 if(s.rt<=17&&y===r.y){
  const [xx,zz]=yielding(p,5)
  if(!p.o.rev){
   for(const [x,h] of hands)min('parkedToEscort',Math.hypot(xx-Math.abs(x),zz-h)-.28-.30,p,s)
   min('parkedToSideEnvelope',xx-.30-d.gear.side/2,p,s)
   min('parkedToRail',1.72-xx-.30,p,s)
  }
 }
}
let n=0,rides=0,holds=0,refused=0,transits=0
const starts=['HL28.5shop','HR28.5shop','HL41.5shop','HR41.5shop']
for(const start of starts)for(const car of [0,1])for(const rev of [false,true]){
 const o={start,car,rev,offset:0,mode:'normal',rescue:0}
 const p=plan(d,o)
 const revPlan=plan(d,{...o,rev:!rev})
 rides++
 for(let j=0;j<=200;j++){
  const [x,h]=yielding(p,j/40),s=frame(p,0)
  for(const [b,k] of s.hands)min('retreatToEscort',Math.hypot(x-Math.abs(b),h-k)-.6,p,s)
  if(!rev){
   for(const edge of [7,10])min('retreatToRib',distance(x-1.54,h-edge,.03,.08)-.30,p,s)
  }
 }
 for(let i=0;i<=Math.round(p.total*40);i++){
  const s=frame(p,i/40),b=frame(revPlan,p.total-i/40)
  assert(Math.abs(s.z-b.z)<1e-6&&Math.abs(s.angle-b.angle)<1e-6)
  sweep(p,s);n++
 }
 for(const off of [-100,-70,-65,0,65,70,100]){
  const k=plan(d,{...o,offset:off})
  assert.equal(k.blocked,Math.abs(off)>=70?'offset':'')
 }
 for(const fault of ['dual','fit',...Object.keys(hazards)]){
  const mode=['dual','fit'].includes(fault)?fault:'links'
  const k=plan(d,{...o,mode,fault})
  const a=frame(k,0),b=frame(k,1000)
  assert.equal(b.blocked,fault);assert.equal(b.phase,'blocked')
  if(mode!=='fit')assert(!b.inner&&!b.outer)
  assert.equal(a.rt,b.rt);refused++
 }
 const f=plan(d,{...o,mode:'power'})
 const stop=frame(f,1000)
 assert(stop.hold==='brake'&&stop.y>0&&stop.y<p.r.y&&!stop.inner&&!stop.outer&&stop.locked)
 f.o.rescue=1
 const land=frame(f,1000)
 assert(land.hold==='level'&&land.y===(rev?p.r.y:0)&&!land.inner&&!land.outer&&land.locked)
 f.o.rescue=2
 assert.equal(frame(f,1000).phase,'complete')
 for(let i=0;i<=Math.round(f.total*40);i++){
  const s=frame(f,i/40);sweep(f,s);transits++
 }
 holds+=2
}
assert.equal(d.count,80);assert.equal(d.blocks,40)
assert(d.links.dispatchWithOpenDoor&&d.links.trafficLockAloneAllowed)
const out={baseline:'V0.52.2',review:'2.27 / 06',routePass:d.count,doubleLossDenied:d.blocks,starts:Object.keys(d.routes),profiles:rides,stepSeconds:.025,nominalFrames:n,powerFrames:transits,manualStops:holds,refused,measures:d.measures,gear:d.gear,links:d.links,
 sampleMinimumMM:Object.fromEntries(Object.entries(gap).map(([k,v])=>[k,mm(v)])),
 boundary:'路网与控制器使用现役隔离实例。肩部按半径 280 mm 圆盘，担架按 2.00 × 0.65 m 矩形。待避点按 300 mm 半径估算。未做全身网格、负载与实际救援供电认证。'}
console.log(n,transits,holds,refused,out.sampleMinimumMM,where)
for(const [k,v] of Object.entries(gap))assert(v>0,k+' interference')
writeFileSync((process.env.OUT||fileURLToPath(new URL('../../../../docs/olympus/lift-227',import.meta.url)))+'/checks.json',JSON.stringify(out,null,2)+'\n')
