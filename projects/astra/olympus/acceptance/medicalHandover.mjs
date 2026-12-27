// Onboard roster, clocks, posts, supplies and active clinical custody.
// No browser storage is touched. Exercise results must never grant real duty.
import assert from 'node:assert/strict'
import {passages} from '../passages.js'
import {crewWatch,start} from '../gaiaCrew.js'
import {gaiaHome} from '../gaiaHome.js'
import {ants} from '../gaiaAnts.js'
import {pressure} from '../pressure.js'
import {rescueWay} from '../escape.js'
import {medicalPlant} from '../medicalPlant.js'
import {isolation} from '../medicalIsolation.js'

const map=passages(undefined,undefined,true,true),chart=()=>map
let raw
const storage={getItem:()=>raw,setItem:(k,s)=>{assert.equal(k,'olympus.gaia.048');raw=s}}
function ship(){
 const dc=pressure(map.fit,true),way={doors:[0,0]}
 const escape=dc.escape=rescueWay({x:201,y:0,z:0},dc)
 const grid={main:()=>true,powered:()=>true}
 const crew=crewWatch(chart,dc,{occupied:k=>med.run?.step()?.edge===k})
 crew.add(5,true)
 const fleet=ants(crew)
 const home=gaiaHome({crew,chart,dc,grid,escape,ants:fleet})
 const med=medicalPlant({crew,chart,dc,grid,fleet,clinic:isolation(),clock:()=>home.s.seconds,
  occupied:k=>k!=='walk'&&[...crew.cars.values()].some(a=>a.leg?.kind===k)})
 const {hold,checkpoint,validate,restore}=med
 home.s.medical={hold,checkpoint,validate,restore}
 function until(t){
  const target=Math.round(t*3600)-start
  assert(target>=home.s.seconds)
  while(home.s.seconds<target){
   const dt=.25
   crew.advance(dt,home.s.seconds+dt)
   fleet.advance(dt)
   home.advance(dt)
   med.advance(dt)
   escape.advance(dt,way,true)
  }
 }
 return {home,med,crew,until}
}
const {home,med,crew,until}=ship()
const {command,q,board}=med
for(let i=0;i<2;i++)assert(home.trial()&&home.admit(),home.s.reason)
until(9)
assert(crew.onPost(5))
assert(command('reserve',true),med.s.note)
assert.match(home.handover(false,storage),/医疗/)
assert.equal(raw,undefined)
until(9.5)
assert.equal(q.phase,'bed')
assert(command('match','G06')&&command('send')&&command('accept'))
assert.equal(q.owner,'G08')
until(14.5)
assert(command('train'),med.s.note)
until(14.6)
assert(!command('answer',1)&&!command('certify'))
for(const i of [0,1,0])assert(command('answer',i),med.s.note)
assert(command('certify'),med.s.note)
until(16.1)
assert(command('offer')&&q.owner==='G08'&&command('take'),med.s.note)
assert.equal(q.owner,'G11')
assert(!crew.onPost(10))
assert(!command('release',true))
until(18.5)
assert(command('release',true),med.s.note)
until(19)
assert.equal(crew.list[5].id,'room7')
assert(command('confirm')&&command('clean'))
assert(q.kits===3&&q.used===1&&q.sealed===1)
until(21.5)
for(const i of [3,6,7,10]){
 assert.equal(board.s.debt[i],0)
 assert.equal(board.s.extra[i],board.s.rest[i])
}
assert.equal(board.s.sleep[3],8*3600)
// Once discharged, G06 rejoins her regular evening routine.
assert.equal(crew.list[5].id,'wash')
assert.match(home.handover(false,storage),/已保存/)
const next=ship()
assert.match(next.home.handover(true,storage),/已接班/)
assert.deepEqual(next.med.checkpoint(),med.checkpoint())
assert.equal(next.home.s.seconds,home.s.seconds)
assert(next.med.board.qualified(10))
assert.equal(next.crew.list.length,12)
console.log('PASS onboard 09:00–21:30 · G08 → G11 · protected sleep · returned · recovery',
 board.s.extra.map((x,i)=>[i+1,x]).filter(x=>x[1]))
const saved=JSON.parse(raw)
saved.medical.watch.mentor='G11'
raw=JSON.stringify(saved)
const bad=ship()
assert.match(bad.home.handover(true,storage),/校验失败/)
assert(!bad.med.board.qualified(10)&&bad.crew.list.length===4)
delete saved.medical
raw=JSON.stringify(saved)
const prior=ship()
assert.match(prior.home.handover(true,storage),/已接班/)
assert(!prior.med.board.qualified(10)&&prior.med.q.phase==='idle')
console.log('PASS self-signed certificate refused · prior format still opens without qualification')
