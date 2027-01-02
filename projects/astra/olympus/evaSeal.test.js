import assert from 'node:assert/strict'
import test from 'node:test'
import {passages} from './passages.js'
import {pressure} from './pressure.js'
import {airlock,INNER,OUTER,PORT} from './eva.js'
import {limits03 as G} from './evaSeal.js'
import {evaPractice} from './evaPractice.js'
const map=passages(undefined,undefined,true,true)
const near=(a,b,t=1e-6)=>assert(Math.abs(a-b)<t,a+' vs '+b)
function certify(q){
 const {dc,l}=q
 near(dc.balance(),0)
 for(const c of Object.values(l.chambers)){
  assert(!(c.inner&&c.outer))
  if(c.inner)assert.equal(c.pressure,101)
  if(c.outer)assert.equal(c.pressure,0)
  assert(c.pressure>=0&&c.pressure<=101&&c.inner>=0&&c.inner<=1&&c.outer>=0&&c.outer<=1)
 }
 assert(dc.s.evaReserve>=0&&dc.s.evaOxygen>=0&&dc.s.gas>=0)
}
function lab(d=1){
 const p={x:PORT,z:d*24.4,y:0,target:0},dc=pressure(map.fit,true)
 const b={main:true,power:true,fire:0}
 const grid={main:()=>b.main,powered:k=>k==='crew'&&b.power}
 const l=airlock(p,()=>0,()=>!b.main,i=>b.fire===i,{grid,dc})
 const s=l.s,c=l.chambers[d]
 s.side=s.target=d
 function go(z){l.walk(0,d*z-p.z)}
 function admit(){
  assert(!l.authorize(-d));assert(l.action());l.cycle(1.2)
  assert.equal(c.mode,'entry');go(30)
 }
 function purge(){
  admit();assert(l.action());assert(l.exposed());assert(!dc.refill());l.cycle(5)
  assert.equal(c.mode,'vacuum')
 }
 return {l,s,c,dc,p,b,go,admit,purge}
}
for(const d of [1,-1]){
 test('X161 '+d+' · no remote, no double use, shared gas and oxygen limits',()=>{
  const {l,s,c,p,go,admit,dc,b}=lab(d)
  p.x+=.24;assert(!l.action());p.x=PORT
  b.fire=d;assert(!l.action());b.fire=0
  b.power=false;assert(!l.action());b.power=true
  admit()
  const gas=dc.s.gas
  for(const v of [0,G.minimum-1,NaN]){
   dc.s.evaOxygen=v;assert(!l.action());assert(!s.armed);near(dc.s.gas,gas)
  }
  dc.s.evaOxygen=900;dc.s.gas=G.volume*2-.001
  assert(!l.action());dc.s.gas=gas
  b.main=false;assert(!l.action());b.main=true
  assert(l.action());assert(!l.action());l.cycle(6)
  assert(!l.authorize(-d));near(dc.s.evaReserve,G.volume*2)
  assert(l.action());l.cycle(6);assert.equal(c.mode,'entry')
  go(24);l.cycle(2);assert.equal(s.receipts.length,0);assert(!s.armed)
  near(dc.s.gas,gas-G.volume);near(dc.balance(),0);near(dc.s.evaReserve,0)
  assert(dc.refill());near(dc.balance(),0);assert(!dc.refill())
 })
 test('X161 '+d+' · no trapping on either occupied sill at loss of power',()=>{
  for(const z of [INNER-.5,INNER,INNER+.49,OUTER-.5,OUTER,OUTER+.48,35.86]){
   const q=lab(d),{l,s,c,b,go,p}=q
   const outer=z>30
   if(outer)q.purge()
   else {assert(l.action());l.cycle(2)}
   go(z);near(p.z,d*z)
   b.power=b.main=false;l.dark(3)
   assert.equal(c.mode,'hold')
   assert.equal(c[outer?'outer':'inner'],1)
   if(outer){go(38);assert(!s.flight)}
   go(outer?30:24)
   near(p.z,d*(outer?30:24));l.dark(2)
   assert(!c.inner&&!c.outer&&!l.action())
   b.power=true;l.cycle(5)
   if(outer){
    assert.equal(c.mode,'hold');assert(!c.inner&&!c.outer)
    assert(l.action());l.cycle(6);go(24);l.cycle(2)
   }
   certify(q);assert(!l.busy()&&!s.armed&&!s.receipts.length)
  }
 })
 test('X161 '+d+' · suit sweep around both sides, interrupt and resume at six rates',()=>{
  for(const fps of [10,20,30,60,120,144]){
   const h=1/fps,q=lab(d),{l,p,s,go,b}=q
   q.purge()
   if(fps===20)l.walk(.18,0)
   go(37);assert(s.flight);assert(l.select());s.auto=true
   let turn=false
   for(let i=0;i<fps*45&&s.flight;i++){
    l.cycle(h)
    if(i===3*fps){l.stop();assert(!s.auto);b.main=false;s.auto=true}
    const {x,z}=p,y=s.height
    l.fly(h,[0,0,0],false)
    assert(Math.hypot(x-p.x,y-s.height,z-p.z)<=54*h+1e-6)
    if(Math.abs(s.height)>.01){
     turn=true;assert(Math.hypot(s.height,p.z)>=G.turn-1e-6)
    }
    certify(q)
   }
   assert(turn&&!s.flight&&s.side===-d)
   assert(l.action());l.cycle(6);assert.equal(s.mode,'verify')
   go(0);assert(Math.abs(p.z)>INNER)
   assert(l.action());l.cycle(1);go(-24.4);l.cycle(2)
   assert.equal(s.receipts.length,1);assert(!s.armed&&!l.exposed())
   near(s.receipts[0].gas,2*G.volume);certify(q)
  }
 })
 test('X161 '+d+' · loss during inward passage has priority over a fresh departure',()=>{
  for(const r of [35.18,34.4,33.15]){
   const q=lab(d),{l,s,c,p,go,b}=q
   q.purge();go(37);s.auto=true
   const tick=()=>{l.cycle(.05);l.fly(.05,[0,0,0],false);certify(q)}
   for(let i=0;i<100&&Math.abs(p.z)>r;i++)tick()
   b.power=b.main=false
   for(let i=0;i<100;i++)tick()
   if(r>OUTER)assert(s.flight&&Math.abs(p.z)>OUTER)
   else assert(!s.flight&&!c.outer&&c.mode==='hold')
   b.power=true
   for(let i=0;i<180&&s.flight;i++)tick()
   assert(!s.flight);assert(l.action());l.cycle(5);assert.equal(c.mode,'verify')
   assert(!c.inner&&!c.outer);certify(q)
  }
 })
}
test('Do not sacrifice the last charged return port to a second change of mind',()=>{
 const q=lab(),{l,b,s,go}=q
 q.purge();go(37)
 b.main=false
 assert(l.select());l.cycle(1);assert(!l.select())
 l.cycle(5);assert.equal(l.chambers[-1].mode,'vacuum')
 assert(!l.select());assert.equal(s.target,-1)
 s.auto=true
 for(let i=0;i<500&&s.flight;i++){l.cycle(.05);l.fly(.05,[0,0,0],false)}
 assert(!s.flight);assert(l.action());l.cycle(6)
 assert(l.action());l.cycle(2);go(-24);l.cycle(2)
 assert.equal(s.receipts.length,1);certify(q)
})
test('A dark emergency consumes finite oxygen, cannot refill or issue a good receipt',()=>{
 const q=lab(),{l,c,p,b,s,dc,go}=q
 q.purge();go(37);s.auto=true
 for(let i=0;i<70&&s.flight;i++){l.cycle(.05);l.fly(.05,[0,0,0],false)}
 near(p.z,30,.051);assert(l.action())
 b.power=false;l.dark(940);l.dark(10)
 assert(!c.outer&&!c.inner&&s.expired&&s.armed&&!dc.refill())
 assert.equal(dc.s.overdue,1);near(dc.s.evaOxygen,0)
 b.power=true;l.cycle(1)
 assert(l.action());l.cycle(6);assert(l.action());l.cycle(1)
 go(24);l.cycle(2);assert(s.receipts[0].overdue)
 certify(q)
})
test('Isolation of practice and physical confirmation on every recovery',()=>{
 for(const key of ['in','back','turn','loss','sensor','clear']){
  const m=evaPractice(map,key),{a,lock:l,dc,grid}=m
  m.tick(75)
  if(key==='loss'||key==='sensor'){
   assert.equal(a.stage,5);assert(!m.act('check'));assert(!l.s.inner&&!l.s.outer)
   assert(m.act('repair'));m.tick(75);assert.equal(a.stage,5)
   assert(m.act('check'));m.tick(75)
  }
  if(!a.done){
   assert.equal(a.stage,8);assert(!l.s.inner&&!l.s.outer)
   assert(m.act('check'));m.tick(75)
  }
  assert(a.done&&!m.act('check'));assert.equal(l.s.receipts.length,1)
  certify({l,dc});near(grid.balance(),0)
 }
})
