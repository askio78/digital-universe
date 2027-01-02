import assert from 'node:assert/strict'
import {passages} from './passages.js'
import {bridgePractice} from './bridgePractice.js'
import {flagRescue} from './flagRescue.js'
import {rating02,grade02} from './foreCustody.js'
import {pressure} from './pressure.js'
import {forePressure} from './forePressure.js'
import {edgeOpen} from './pressureBoundary.js'
import {pathsTo} from './pathfinder.js'
const map=passages(undefined,undefined,true,true,true)
const get=id=>map.nodes.get(id)
{
 const dc=pressure(map.fit,true),f=flagRescue(dc,{})
 const main=()=>edgeOpen(dc,get('bridgeCar'),get('l01'),'lift')
 const spare=()=>edgeOpen(dc,get('upperB'),get('rescueLift'),'rescue')
 assert(main()&&spare())
 assert(dc.fail('L01B')&&main()&&!spare()&&!f.isolated())
 assert(dc.fail('L01')&&!main()&&!spare()&&f.isolated())
 assert(dc.fixLift('L01B'))
 dc.advance(4.99);assert(!spare());dc.advance(.02);assert(spare()&&!main())
 assert(f.block(true)&&!spare()&&!main())
 assert(f.block(false)&&spare()&&!main())
 assert(pathsTo(map,'upper',dc).via.has(get('ax100')))
}
{
 const a=bridgePractice(map,'01','pin')
 a.tick(16)
 assert(a.s.hold&&a.f.by(1).entry===1&&!a.f.by(1).exit&&a.f.by(-1).crossings===1)
 assert(a.release());a.tick(25)
 assert(a.s.done&&a.f.lanes.every(l=>l.crossings===1))
 const b=bridgePractice(map,'01','loss')
 b.tick(12)
 assert(b.s.hold&&b.f.isolated()&&b.f.lanes.every(l=>!l.side&&!l.ticket))
 assert(b.release());b.tick(210)
 assert(b.s.done&&b.f.lanes.every(l=>l.receipts.length===1))
}
for(const mode of ['in','loss','dual','clear','load']){
 const m=bridgePractice(map,'02',mode),{f}=m
 let frames=0
 const play=()=>{
  for(let j=0;j<4800&&!m.s.stopped;j++){
   const old=f.lanes.map(l=>l.at.slice())
   m.tick(.05);frames++
   for(const [i,l] of f.lanes.entries()){
    const t=l.ticket,v=rating02(l)
    const span=Math.hypot(...l.at.map((v,j)=>v-old[i][j]))
    assert(span<=.05*grade02.rated+1e-8)
    assert(v.kwh<.21&&Math.abs(v.stop-1.521)<1e-8)
    assert(l.kwh>0&&l.heat<2&&l.oxygen>0&&l.scrub>0)
    assert(l.receipts.length<=1)
    if(t?.actor&&t.state!=='return'){
     const p=m.crew.location(t.actor)
     assert(t.actor.transport&&Math.hypot(p.x-l.at[0],p.z-l.at[2])<.001)
    }
   }
  }
 }
 play()
 if(mode!=='in'){
  assert(m.s.stopped&&!m.s.done&&f.by(1).ticket.reason)
  if(mode==='dual')assert(f.by(-1).ticket.reason)
  else assert.equal(f.by(-1).receipts.length,1)
  if(mode!=='clear')assert(!m.resume())
  assert(!f.receive(1)&&!f.count(1))
  m.restore();assert(!f.custody.resume(1))
  assert(m.resume());play()
 }
 assert(m.s.done)
 const r=f.lanes.map(l=>l.receipts[0])
 assert.equal(new Set(r.map(x=>x.serial)).size,2)
 assert.deepEqual(r.map(a=>[a.x,a.id,a.by]),[[154,'舰长','G04'],[158,'G05','G08']])
 assert(r.every(a=>a.time>a.received&&a.received>a.arrived&&a.arrived>a.depart))
 assert(f.lanes.every(l=>!l.post&&!l.ticket&&l.receipts.length===1))
 console.log(mode,frames,'frames, signed and counted once',r.map(a=>a.id))
}
{
 const a=bridgePractice(map,'02','in')
 a.tick(22)
 const {dc,f}=a,l=f.by(1),c=f.custody
 assert(l.ticket&&f.by(-1).ticket)
 const front=forePressure(dc,()=>{})
 dc.cores={front,allowed:front.allowed}
 front.outside[1].o=18
 const old=l.at.slice()
 a.tick(.3)
 assert.deepEqual(l.at,old)
 assert(f.lanes.every(l=>l.ticket.reason))
 assert(!c.grant(1,'舰长')&&!c.resume(1))
 front.outside[1].o=21.15
 assert(c.grant(1,'舰长')&&!c.resume(-1))
 dc.s.time+=91
 assert(!c.resume(1))
 assert(c.grant(1,'舰长')&&c.resume(1))
 assert(!f.by(-1).permit&&f.by(-1).ticket.reason)
 l.receiver.p=100.5;a.tick(.15)
 assert(l.ticket.reason&&!c.grant(1,'舰长'))
 l.receiver.p=101
 l.receiver.smoke=.01
 assert(!c.grant(1,'舰长'))
 l.receiver.smoke=0;l.receiver.signal=true
 l.locked=true;assert(!c.grant(1,'舰长'))
 l.locked=false;assert(c.grant(1,'舰长'))
 assert(!c.grant(-1,'舰长'))
}
{
 const a=bridgePractice(map,'01','loss');a.tick(16)
 const {f,crew}=a,l=f.by(1),c=f.custody
 const officer=crew.list.find(u=>u.r.id==='G04')
 officer.order08={};assert(!c.reserve(1,'G04'));delete officer.order08
 officer.order05={};assert(!c.reserve(1,'G04'));delete officer.order05
 assert(c.reserve(1,'G04')&&!c.reserve(-1,'G04')&&!c.grant(1,'舰长'))
 assert(c.dismiss(1)&&!l.post&&!officer.order02)
 assert(!f.dispatch(1,'担架'))
}
console.log('PASS independent well faults, gate pin, common air, timer, roster and signoff')
