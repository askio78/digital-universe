import assert from 'node:assert/strict'
import {drill08} from './refugeDrill.js'
import {passages} from './passages.js'
const map=passages(undefined,undefined,true,true,true)
for(const mode of ['normal','single','dual','full','rescue','blackout','link']){
 const t=drill08(map,mode),{dc,xport,s}=t
 if(mode==='link'){
  assert(t.bypass.control.locked&&!dc.s.shelter.active&&!t.recall())
  t.grid.on=false;t.tick(.2);assert(!t.bypass.command('lock',false))
  t.grid.on=true;t.tick(.2);assert(t.bypass.command('lock',false))
 }else if(mode==='blackout'){
  t.tick(12)
  assert(xport.jam()&&Math.abs(xport.jam().y+4.5)<1e-6&&!xport.recover(false))
  assert(xport.recover(true));t.tick(115)
  assert(!xport.moving());xport.isolate(false)
 }else if(mode==='full')assert(!t.dispatch(1)&&t.count()===4&&t.seats()===4&&s.note.includes('第五人'))
 else if(mode==='rescue'){
  assert(!dc.unseal(t.position()))
  t.tick(25)
  assert.equal(dc.state().phase,'ready')
  assert(!t.recall()&&dc.unseal(t.position()))
  t.tick(1);assert(t.recall())
  t.tick(167)
  assert.equal(s.returned,4)
 }else if(mode==='dual'){
  t.tick(40);assert(t.seats()===4&&t.safe(t.position())&&s.returned===0)
  t.tick(1761);assert(dc.s.shelter.expired&&!dc.s.shelter.beacon)
  assert(Math.abs(dc.s.shelter.personSeconds-7200)<1e-5)
  assert(dc.repair(t.position()));t.tick(30);assert(dc.unseal(t.position()));t.tick(1)
  assert(t.recall());t.tick(170);assert(s.failed&&dc.s.rescued===0)
 }else{
  t.tick(80);assert.equal(s.phase,'watch')
  const actor=t.actors()[0].actor
  console.log('route',actor.metres,actor.route08.s)
  assert(Math.abs(actor.metres+actor.route08.s-(mode==='single'?66.67:41.43))<.001)
 }
 console.log('PASS',mode,s.phase,t.count())
}
