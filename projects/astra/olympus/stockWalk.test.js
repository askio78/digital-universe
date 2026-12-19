import assert from 'node:assert/strict'
import {bayX,bayAt,bayReport,patrol,readDepot} from './stockWalk.js'
import {transfer} from './transfer.js'
import {clearLoop} from './loop.js'

for(let id=1;id<=8;id++){
 for(const offset of [-1.87,0,1.87])assert.equal(bayAt(bayX(id)+offset),id)
 const index=Number(id>4),bot=patrol(index)
 bot.call(id)
 bot.call(index?1:8)
 let scanning=false,finished=false,resumed=false
 for(let i=0;i<240;i++){
  const q=bot.step(.1)
  assert.equal(Number(bayAt(q.x)>4),index)
  if(q.manual){
   assert.equal(q.id,id)
   if(q.scan>=0){assert.equal(q.x,bayX(id));scanning=true}
   if(q.done)finished=true
  }else resumed=true
 }
 assert.ok(scanning&&finished&&resumed)
}
const rows=[{id:'a',sector:5,lane:-1,product:150},{id:'b',sector:5,lane:1,product:122}]
globalThis.localStorage={getItem:()=>JSON.stringify([...rows,...rows])}
assert.equal(bayReport(readDepot(),5).summary,'S05　4/24 位　·　净水 15　精矿 12.2　残料 4.8 kg')
assert.equal(bayReport(readDepot(),4).slots.length,0)
delete globalThis.localStorage
assert.deepEqual(readDepot(),[])
assert.equal(clearLoop(0,3,false,1),false)
assert.equal(clearLoop(0,3,true,0),false)
const p={x:431,y:0,z:0},t=transfer(p)
function move(n,x,z){for(let i=0;i<n;i++)t.step(.1,x,z)}
move(10,0,0);move(30,0,.15);t.ride();move(150,0,0)
assert.equal(t.s.offset,90)
move(100,0,.14)
assert.ok(p.z>107.6&&p.z<=107.82)
move(130,.14,0)
assert.ok(p.x>446&&p.x<=446.26)
move(50,0,-.14)
assert.ok(p.z>=103.5&&p.z<103.65)
move(109,-.14,0)
move(65,0,-.14)
assert.ok(t.aboard())
