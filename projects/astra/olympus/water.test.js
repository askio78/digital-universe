import assert from 'node:assert/strict'
import {initial,process,decode,encode,expedition} from './water.js'
const slots=['TK-01','FR-02'],s=initial()
const f={phase:'停泊',r:180,a:0,bank:0,x:316,output:[0,0]}
const job=expedition(f,s)
const wait=n=>{for(let i=0;i<n*10;i++)job.tick(.1)}
job.act();assert.equal(job.m.phase,'待命')
f.phase='自由飞行'
function mine(){
 const outbound=f.r<480
 job.act();wait(3)
 if(outbound){assert(f.reverse>0);assert.deepEqual(f.output,[0,0])}
 wait(6);assert.equal(job.m.phase,'抵达');assert.equal(f.reverse,0)
 job.act();wait(5);assert.equal(job.m.phase,'发现水冰')
 job.act()
}
mine();wait(5);assert(!job.cancel());assert(job.m.recall);wait(10);assert.equal(s.cargo,0);assert.equal(job.m.phase,'待命')
mine();wait(15);assert(!job.cancel());assert(!job.m.recall);wait(15);assert.equal(s.cargo,0);wait(2);job.act();job.act();wait(12)
assert.equal(s.total,20);assert.equal(s.cargo,20)
assert(!process(s,'unload',slots,false))
assert(!process(s,'unload',[null,'FR-02'],true))
const doIt=id=>assert(process(s,id,slots,true))
doIt('unload');assert(!process(s,'unload',slots,true))
assert(!process(s,'purify',['TK-01'],true))
doIt('purify');doIt('use');doIt('reclaim')
assert.deepEqual(decode(encode(s)),{cargo:0,ice:10,water:9,grey:0,loss:1,total:20})
for(const change of [{total:60},{ice:-5},{grey:1.5},{cargo:80}])assert.throws(()=>decode(encode({...s,...change})))
for(let i=0;i<5;i++){mine();wait(32);job.cancel();if(i<4)doIt('unload')}
assert.equal(s.ice,90);assert(!process(s,'unload',slots,true))
doIt('purify');doIt('unload');assert.equal(s.ice,100)
assert.deepEqual(decode(encode(s)),s)
console.log('I-01 cancellation, capacity, K1 dependencies, conservation and restore OK')
