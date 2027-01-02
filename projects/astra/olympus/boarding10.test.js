import assert from 'node:assert/strict'
import {portTransit,transfers} from './portTransit.js'
import {riseOptions} from './harbour.js'
import {pressure} from './pressure.js'
import {jumpHold} from './jumpPads.js'
const xyz=p=>[p.x,p.y,p.z]
const near=(x,y,e=1e-6)=>assert.ok(Math.abs(x-y)<e,x+' vs '+y)
const separation=(p,q)=>Math.hypot(...xyz(p).map((n,i)=>n-q[i]))
let checks=0,frames=0,faults=0,braked=0,longest=0
function journey(rise,i){
 const p={x:318,y:0,z:.84},m=portTransit(p,rise),{s,gate:g}=m
 const dc=pressure(s.fit)
 const supply={power:true,life:true,port:true,stop:0}
 m.setGuard(()=>supply.port?'':'母港失电')
 g.connect({crew:()=>supply.power,life:()=>supply.life,pressure:i=>dc.state('C'+(i+1)).p,stop:()=>supply.stop++})
 const side=i===1?1:-1,origin=i?'dock'+i:'lower',room='ship'+i
 const dt=.025
 function tick(t=dt){
  const a=s.trip,pos=xyz(p)
  const old=a?.distance
  m.advance(t,supply.power,supply.port?'':'失电')
  if(a){
   frames++
   const car=m.carAt(a.car)
   if(a.distance>0&&a.distance<a.length)assert.equal(a.open,0)
   if(a.open>0){
    assert.ok(a.distance===0||a.distance===a.length)
    assert.equal(a.speed,0)
   }
   const d=separation(p,pos)
   assert.ok(d<=11*t+.00001,'step '+d+' m / '+t+' s')
   if(a.speed)assert.ok(Math.abs(a.speed)<=8.1)
   if(a.distance!==old)near(separation(p,car.at),0)
   if(s.trip){
    assert.equal(m.aboard(),null)
    assert.ok(!m.refit(24))
    assert.match(jumpHold({portOps:m,pressure:dc,rail:{},grid:{main:()=>true,powered:()=>true},seated:()=>false,boat:{pilot:()=>false}})||' ',/10|接驳/)
   }
  }
 }
 function done(at){
  for(let n=0;s.trip&&n<3400;n++)tick()
  assert.equal(s.trip,null)
  assert.equal(m.aboard(),at)
 }
 function ride(to,goal=room){
  assert.ok(m.ride(to,goal))
  done(to)
 }
 function approach(){
  m.walk(0,-6)
  ride('hall')
  ride(transfers[i])
  if(i)m.walk(0,side*29)
  assert.equal(m.aboard(),origin)
 }
 function home(){
  if(i)m.walk(0,-26*side)
  ride('hall',null);ride('axis',null)
  m.walk(0,6)
  assert.ok(!m.inside())
 }
 function advance(to){
  const t=s.trip
  for(let n=0;n<2500&&!to(t);n++)tick()
  assert.ok(to(t))
 }
 function frozen(){
  const t=s.trip
  advance(()=>t.alarm&&!t.brake&&!t.open||t.alarm&&!t.distance)
  const pos=xyz(p),saved=t.elapsed
  tick(15)
  assert.deepEqual(xyz(p),pos)
  assert.equal(t.elapsed,saved)
  assert.equal(t.speed,0)
  assert.equal(t,s.trip)
  assert.ok(!m.refit(rise)&&!m.ride('axis')&&!m.dispatch([i]))
  faults++
 }
 return {s,g,p,m,dc,supply,origin,room,advance,tick,done,ride,approach,home,frozen}
}
for(const rise of riseOptions)for(const i of [0,1,2]){
 const j=journey(rise,i)
 const {s,g,m,dc,origin,room,advance,tick,done,ride,approach,home,frozen,p,supply}=j
 const c=g.contacts[i],z=dc.state('C'+(i+1))
 approach()
 for(const sensor of ['fore','aft','meter','ready','free','seal']){
  c[sensor]=false
  assert.ok(!m.ride(room)&&g.reason(i))
  c[sensor]=true;checks++
 }
 z.p=NaN;assert.ok(!m.ride(room));z.p=100.65;assert.ok(!m.ride(room));z.p=101
 if(i===0){
  m.central.s.pressure=102
  assert.ok(!g.reason(i));m.central.s.pressure=102.0001
  assert.ok(!m.ride(room));m.central.s.pressure=101
 }
 for(const stage of ['align','close','go','stop','open','crew','port','ready','meter','lock','fire']){
  const point=xyz(p),r=g.records.length
  assert.ok(m.ride(room))
  const t=s.trip
  assert.equal(t.ship,i);assert.equal(t.aim,i)
  if(stage==='align')tick(.01)
  else if(stage==='close')advance(t=>t.elapsed>.36)
  else if(stage==='open')advance(t=>t.elapsed>t.duration-.33)
  else advance(t=>t.distance>(stage==='stop'?18.89:stage==='go'?1:9))
  const x=t.distance,v=t.speed
  if(stage==='crew')supply.power=false
  else if(stage==='port')supply.port=false
  else if(stage==='ready')c.ready=false
  else if(stage==='meter')c.meter=false
  else if(stage==='lock')c.aft=false
  else if(stage==='fire')s.pressureBlock=()=> '分区隔离'
  else assert.ok(!m.dispatch([i]))
  tick()
  assert.ok(t.alarm&&s.trip===t&&!m.sim.queue.length)
  if(t.speed)assert.ok(!g.rescue())
  frozen()
  assert.ok(!g.records.slice(0,-r||undefined).some(q=>q.event==='接收舱交人'))
  if(v){
   const stop=t.distance-x
   assert.ok(stop>0&&stop<=v*v/8+1e-7)
   braked++;longest=Math.max(longest,stop)
  }
  if(['crew','meter','lock','fire'].includes(stage))assert.ok(!g.rescue())
  supply.power=c.ready=c.meter=c.aft=true
  delete s.pressureBlock
  frozen()
  supply.life=false;assert.ok(!g.rescue())
  supply.life=true
  assert.ok(g.rescue()&&!g.rescue())
  supply.port=true
  done(origin)
  assert.ok(!g.records.some(q=>q.event==='接收舱交人'))
  assert.ok(separation(p,point)<1.2)
 }
 ride(room)
 assert.equal(m.blocking(i),'登舰梯或接收舱有人')
 assert.equal(m.blocking((i+1)%3),'登舰接驳或接回未清场')
 assert.ok(!m.dispatch([0,1,2])&&g.reserved())
 m.walk(30,0);assert.ok(p.x>=329&&p.x<329.21)
 m.walk(-26,0)
 assert.ok(m.ride(origin));advance(t=>t.distance>7.6)
 // A departure request during evacuation cannot reverse an escape.
 assert.ok(!m.dispatch([i])&&!s.trip.alarm)
 supply.power=false;tick()
 frozen();supply.power=true;assert.ok(g.rescue())
 done(origin)
 assert.deepEqual(g.records.filter(q=>q.event==='接收舱交人').map(q=>q.i),[i])
 assert.equal(supply.stop,24)
 assert.ok(!g.reserved())
 home()
 for(const k of [0,1]){
  g.supports[k]=false
  assert.ok(!m.available()&&!m.refit(rise)&&!m.dispatch([0,1,2]))
  g.supports[k]=true
 }
 assert.ok(m.available())
 // Reserved approach on the arc, manual withdrawal, second loss during
 // reverse travel. Holding is continuous and revokes the K walking order.
 m.walk(0,-6);ride('hall')
 assert.ok(m.ride(transfers[i],room))
 advance(t=>t.distance>t.length*.48)
 assert.ok(!m.dispatch([i]));frozen()
 assert.ok(g.rescue());advance(t=>t.speed< -1.1)
 supply.life=false;tick()
 frozen();supply.life=true;assert.ok(g.rescue());done('hall')
 ride('axis',null);m.walk(0,6)
}
console.log('10 · 9 configurations',JSON.stringify({checks,frames,faults,braked,longest}))
