import test from 'node:test'
import assert from 'node:assert/strict'
import {passages} from './passages.js'
import {trial06} from './liftDesk.js'
const map=passages(undefined,undefined,true,true,true)
test('06 · 独立演练复用原控制器，主备、清场、双断、门锁和两次人工复核',()=>{
 for(const key of ['normal','reverse','yield','backup','dual','power','link','ring','door','bed','fit']){
  const m=trial06(map,key),{s,lift06:l}=m
  assert(m.drill)
  if(key==='dual'){assert(s.waiting&&!m.run&&!m.q.bed);continue}
  if(key==='link'){assert(s.note.includes('05')&&!m.q.bed,s.note);continue}
  if(key==='door'){assert(m.q.phase==='reserved'&&!m.clinic.sealed()&&!m.run);continue}
  if(key==='ring'){assert(!m.q.bed&&!m.run);continue}
  assert(m.run?.transfer,key+' / '+s.note)
  if(key==='power'){
   assert.equal(l.s.phase,'stopped');assert(m.command('rescue06'));m.tick(180)
   assert.equal(l.s.phase,'level');l.s.blackout=false;assert(m.command('level06'))
  }
  if(key==='yield'){
   assert(l.s.robot>0&&!l.s.clearance);m.tick(1);assert(!m.run.s.t)
  }
  if(key==='backup')assert(m.run.transfer.m.i===1)
  if(key==='fit')assert(s.fit06&&m.run.step().action==='lead')
  m.tick(820)
  assert(s.last06,key+' / '+m.run?.s.hold)
  if(key==='bed')assert.equal(m.q.phase,'bed')
  else assert(!m.q.bed&&m.q.kits===4)
 }
})
