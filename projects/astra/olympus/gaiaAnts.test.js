import assert from 'node:assert/strict'
import {ants,team,posts} from './gaiaAnts.js'
import {countPlan,watts} from './gaiaSpec.js'
import {transfer} from './cargoCell.js'
for(const [i,n] of [10,13,16].entries()){
 const r=team(i),a=r.filter(u=>u.active)
 assert.equal(new Set(r.map(u=>u.core)).size,r.length)
 assert.equal(r.length,posts.length+n-countPlan[i][0])
 assert.equal(a.length,n)
 assert.equal(a.reduce((s,b)=>s+watts[b.i],0),[980,1240,1510][i])
}
let ready=true,power=true
const c={list:Array(12).fill({id:'mess'}),onPost:()=>ready}
const a=ants(c,{power:()=>power})
assert(a.assign('work',2));a.advance(11);assert.equal(a.s.job.t,8)
assert(!a.sign());assert(a.confirm());ready=false;assert(!a.sign());ready=true
assert(a.sign());assert(!a.sign());ready=false
a.advance(1.65);assert.equal(transfer(a.s.job.t).owner,'W01 工蚁')
power=false;a.advance(25);power=true;a.advance(4);assert.equal(a.s.job.t,9.65)
assert(a.confirm());a.advance(3.45);assert.equal(transfer(a.s.job.t).owner,'待检位')
a.advance(18);a.advance(55);assert.equal(a.s.records.length,1)
ready=true
for(const k of ['keys','steps','jet','life','swap']){
 assert(a.assign(k,0,true));assert(!a.assign(k));a.advance(16);assert(a.s.job.done)
}
console.log('PASS 10/13/16 · five chassis · held, signed, de-powered, recovered · unique custody')
