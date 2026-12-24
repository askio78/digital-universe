import assert from 'node:assert/strict'
import {passages} from './passages.js'
import {pathsTo,itinerary,nextLeg} from './pathfinder.js'
import {pressure} from './pressure.js'
import {clipMotion,closedStop} from './pressureBoundary.js'
import {gatePoint,muster} from './pressureSpec.js'
import {fittings} from './portTransit.js'
import {liftState,TOP} from './lift.js'
import {crewAccess} from './hangarCrew.js'
import {rescueLift} from './rescueLift.js'
import {hoists,levels} from './hangars.js'

for(const rise of [18,24,30]){
 const map=passages(fittings(rise)),dc=pressure(map.fit)
 const node=id=>map.nodes.get(id)
 for(const z of dc.zones){
  const f=pressure(map.fit),start=node(z.target)
  assert.ok(start&&z.contains(start),z.id)
  for(const id of ['L01','HL','HR','HAD'])f.fail(id)
  assert.ok(f.isolate(z.id,'leak',start),z.id)
  const escape=pathsTo(map,f.exit(start),f)
  for(const p of map.places){
   if(p.id.endsWith('-out'))continue
   const shelter=z.id==='G01'&&p.plane==='hades'
   const path=shelter?pathsTo(map,f.exit(p),f):escape
   const steps=itinerary(path,p)
   if(shelter){
    assert.equal(path.end.id,'shelter')
    assert.ok(!escape.costs.has(p)&&steps.every(n=>n.to.plane==='hades'))
   }else if(p.plane==='hades')assert.ok(steps.some(n=>n.to.id==='HX-B-top'))
   if(z.contains(p))assert.ok(closedStop(f,p))
   if(!z.contains(p))assert.ok(!steps.some(n=>z.contains(n.to)),p.id+' traverses '+z.id)
   assert.ok(!steps.some(n=>n.kind==='lift'||n.kind==='hangar'&&n.to.x===hoists[0]))
   if(/^H[LR]/.test(p.plane))assert.ok(steps.some(n=>n.kind==='hangar'&&n.to.x===hoists[1]))
   if(p.plane==='bridge')assert.ok(steps.some(n=>n.kind==='rescue'))
   if(steps.length)assert.ok(nextLeg(map,path,p)?.leg,p.id)
  }
  for(const s of muster)assert.ok(!z.contains(node(s.id)))
  if(z.id==='AX'){
   const legs=itinerary(pathsTo(map,'dc2',f),node('dc1'))
   assert.ok(['g313','g387'].every(id=>legs.some(l=>l.to.id===id)))
   assert.ok(!legs.some(l=>l.to.id==='ax350'))
  }
  if(z.primary){
   const g=z.primary
   for(const d of [1,-1]){
    const [x,,a]=gatePoint(g,d)
    const r=clipMotion(f,{x,z:a,plane:g.plane},0,-4*g.d*d)
    assert.ok(Math.abs(r.dz)<1)
   }
   const wait=node(g.plane+'wait')
   const next=nextLeg(map,escape,{...wait,z:z.d*8})
   assert.equal(next.leg.to,wait)
  }
 }
}
const dc=pressure(fittings()),lift=liftState(()=>dc.failed('L01')),p=lift.s
const b=rescueLift(p)
dc.fail('L01')
lift.door();lift.step(1,0,4);lift.ride()
assert.ok(!lift.inside()&&p.target===0)
p.z=-1.1
b.step(0,-3.5)
assert.ok(b.aboard()&&b.ride())
for(let i=0;i<101;i++){
 const last=p.y
 b.tick(.1);b.step(4,0)
 assert.ok(p.y>=last&&p.y-last<.54)
}
assert.equal(p.y,30)
assert.equal(lift.cabin().y,0)
dc.fixLift('L01');dc.advance(6)
b.step(0,4)
assert.ok(!b.aboard())
lift.door();assert.ok(lift.calling())
for(let n=0;n<70;n++)lift.step(.1,0,0)
assert.ok(!lift.calling()&&p.open===1&&lift.cabin().y===TOP)
Object.assign(p,{y:0,z:-1.1,x:100,target:0})
b.step(0,-4);assert.ok(!b.aboard()&&b.moving())
b.tick(11);b.step(0,-2.1)
assert.ok(b.aboard()&&p.y===0)
for(const y of levels){
 const f=pressure(fittings())
 const person={x:hoists[0],y:0,target:0,z:4.4}
 const c=crewAccess(person,{pilot:()=>false},f)
 assert.ok(c.ride(y))
 c.tick(1);f.fail('HL')
 const last=person.y;c.tick(.1)
 assert.ok(person.y>=last&&person.y<last+1)
 c.tick(20);assert.equal(person.y,y)
 assert.ok(!c.ride(0))
 const id=y===levels[0]?'HL1':'HL2'
 assert.ok(f.isolate(id,'fire',{plane:'HL'+y,x:person.x,z:person.z}))
 assert.ok(c.ride(0));c.tick(20);assert.equal(person.y,0)
 c.step(0,-4.4);c.step(0,4.4)
 assert.ok(!c.board())
}
console.log('21 区 × 3 档 · 四部主梯同时停运、G01 绕行、备用导轨与载人缓降通过')
