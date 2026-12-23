import assert from 'node:assert/strict'
import {sortie} from './sortie.js'
import {initial,expedition,process,deposit,decode,encode} from './water.js'
import {recoveryFlight} from './voyage.js'
for(const abort of ['initial','outbound','drone','sealed','never']){
 const s=initial(),boat=sortie({x:431,z:106,y:0}),trip=expedition(boat.s,s)
 let saves=0,called=false,result
 const flight=recoveryFlight(boat,trip,()=>saves++)
 for(let i=0;i<1800;i++){
  if(!called&&(abort==='initial'||abort==='outbound'&&boat.s.phase==='离舰'||
    abort==='drone'&&result?.time>6||abort==='sealed'&&result?.time>12)){
   flight.recall();called=true
  }
  result=flight.step(.1)
  if(result.done)break
 }
 assert.ok(result.done&&boat.s.locked&&boat.s.power==='断电'&&boat.s.phase==='停泊',abort)
 assert.equal(result.recall,abort!=='never')
 const loaded=['never','sealed'].includes(abort)
 assert.equal(saves,Number(loaded));assert.equal(s.cargo,loaded?20:0)
 if(!loaded)continue
 assert.ok(process(s,'unload',['TK-01'],true))
 deposit(s,{id:'test',lane:-1,sector:3,product:150})
 assert.equal(s.ice,4);assert.deepEqual(s,decode(encode(s)))
}
