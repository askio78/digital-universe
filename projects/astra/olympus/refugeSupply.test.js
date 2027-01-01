import assert from 'node:assert/strict'
import {kit08,reserve08,sustain08} from './refugeSupply.js'
const close=(a,b)=>assert(Math.abs(a-b)<1e-6,a+' vs '+b)
for(const n of [1,2,3,4]){
 const a=kit08()
 sustain08(a,3,n);assert.equal(a.battery,3.6)
 a.active=true
 for(let i=0;i<12000;i++)sustain08(a,.1,n)
 close(a.personSeconds,n*1200);close(a.usedMJ,2.4);close(a.battery,1.2)
 assert(!reserve08(a).low)
 sustain08(a,300,n)
 close(reserve08(a).seconds,300);assert(reserve08(a).urgent&&reserve08(a).low)
 assert(!a.expired&&a.beacon)
 sustain08(a,300,n)
 assert(a.expired&&!a.beacon);close(a.usedMJ,3.6);close(a.personSeconds,1800*n)
 close(a.air,1800-450*n)
}
console.log('PASS HX-S independent air, energy, expiration and no grid credit')
