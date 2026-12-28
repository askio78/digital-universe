import test from 'node:test'
import assert from 'node:assert/strict'
import {permission,grant} from './zeusPolicy.js'
const c={now:10,link:true,online:true,fresh:true,routine:true,review:true,epoch:1}
const ask=(kind,p={},r={})=>permission({actor:'ZEUS',id:5,kind,at:8,epoch:1,...r},{...c,...p})
test('Routine rules remain narrow, even without contact',()=>{
 assert.equal(ask('scan',{link:false}),'')
 for(const opts of [{online:false},{manual:true},{routine:false},{fresh:false},{check:true},{paused:true},{epoch:2},{now:128},{now:NaN}])assert.ok(ask('scan',opts))
 for(const kind of ['control','depart','missing','__proto__','toString'])assert.ok(ask(kind,{}, {rank:1}))
 for(const actor of ['ATHENA','舰长',''])assert.ok(ask('ant',{}, {actor}))
})
test('Single scope, single use and per-ticket limits',()=>{
 const g=grant('cool',0,1),a=grant('reserve',9,1,5)
 assert.equal(ask('cool',{grant:g}),'')
 assert.equal(ask('reserve',{approval:a}),'')
 for(const k of ['cool','reserve']){
  const key=k==='cool'?'grant':'approval',base=k==='cool'?g:a
  for(const change of [{left:0},{by:'ZEUS'},{end:10},{kind:'ant'},{end:Infinity},{end:400},{epoch:2}]){
   assert.ok(ask(k,{[key]:{...base,...change}}))
  }
  for(const p of [{review:false},{link:false},{manual:true}] )assert.ok(ask(k,{[key]:base,...p}))
 }
 assert.ok(ask('reserve',{approval:a},{id:6}))
 assert.ok(ask('reserve',{approval:a},{at:9.5}))
})
