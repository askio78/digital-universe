import assert from 'node:assert/strict'
import {prometheus} from './prometheus.js'
import {ratings as R,branches,demands,radiation} from './powerSpec.js'
const near=(a,b,t=1e-6)=>assert.ok(Math.abs(a-b)<t,a+' != '+b)
const cruise={rings:2}
const full={...cruise,phase:'运行',output:100}
const simultaneous={...full,lift:true,lock:true,recovery:true,doors:true,port:true,central:true,line:true,
 cargo:true,delivery:true,water:3,shops:2,repair:true}
function prove(g){
 const {s}=g
 near(g.balance(),0)
 near(s.generated+s.aux+s.shore+s.buffer,s.draw)
 near(s.rejected,s.banks.reduce((a,b)=>a+b,0))
 assert.ok(s.draw<=s.demand+1e-8&&s.temperature>=R.floorK-1e-6)
 assert.ok(s.generated<=2*R.mainMW+1e-8&&s.aux<=R.auxMW+1e-8)
 for(const key of ['fuel','auxFuel','battery','ups'])assert.ok(s[key]>=0&&s[key]<=R[key+'MJ'])
 for(const b of branches){
  const f=s.feeds[b.id]
  near(f.actual,f.block?0:f.request)
 }
}
assert.ok(radiation(410,R.bankArea)>radiation(400,R.bankArea))
assert.equal(new Set(branches.map(b=>b.id)).size,branches.length)
assert.ok(demands(simultaneous).crew>demands(cruise).crew)
const protectedLoads=['life','crew','pump']
for(const dt of [.1,.016666666666666666,.073]){
 const g=prometheus(),s=g.s
 function step(t,request=cruise){
  for(let i=0;i<t-1e-8;i+=dt){g.advance(Math.min(dt,t-i),request);prove(g)}
 }
 for(const d of [NaN,-1,Infinity,0])g.advance(d,full)
 assert.equal(s.time,0)
 for(const k of protectedLoads)assert.ok(!g.isolate(k))
 assert.ok(!g.isolate('foo')&&!g.bench('life')&&!g.start()&&!g.rescue())
 step(60)
 assert.ok(s.fuel<R.fuelMJ&&s.auxFuel===R.auxFuelMJ)
 assert.ok(s.banks[0]>0&&s.banks[1]===0)
 assert.ok(g.select(1));step(1)
 assert.equal(s.banks[0],0);assert.ok(s.banks[1]>0)
 assert.ok(g.fault(1)&&!g.select(1));step(1)
 assert.equal(s.lead,0);assert.equal(s.banks[1],0)
 assert.ok(g.fault(1));step(90,full)
 assert.ok(s.banks[0]&&s.banks[1]&&s.exhaust>0&&!s.protect)
 const saved=s.exhaust
 assert.ok(g.trip());assert.ok(!g.trip())
 assert.equal(g.held('port'),'应急保供')
 step(2.4,simultaneous)
 assert.ok(!s.generated&&!s.aux&&s.ups<R.upsMJ&&s.exhaust<saved&&s.banks[2])
 for(const k of protectedLoads)assert.ok(g.powered(k))
 assert.ok(!g.powered('drive')&&!g.powered('water'))
 step(.4,simultaneous)
 assert.ok(s.aux>0&&s.auxFuel<R.auxFuelMJ&&s.aux<=4.8)
 assert.ok(g.start()&&!g.start()&&!g.switchSet(0))
 step(4.9,simultaneous)
 assert.ok(!g.main())
 step(.3,simultaneous)
 assert.equal(g.main(),1)
 assert.ok(g.powered('line')&&!g.powered('shop')&&!g.powered('drive'))
 step(2,simultaneous)
 assert.equal(g.main(),2)
 assert.ok(g.powered('shop')&&!g.powered('drive'))
 step(2,simultaneous)
 assert.equal(s.starts,1)
 assert.ok(g.powered('drive')&&!s.starting)
 assert.ok(g.isolate('shop')&&g.held('shop'));step(2)
 assert.ok(!s.feeds.shop.actual&&g.powered('water'))
 assert.ok(g.isolate('shop'));step(1)
 assert.ok(g.powered('shop'))
 assert.ok(g.fault(0)&&g.fault(1)&&!g.start());step(5)
 assert.ok(!g.main()&&s.aux>0)
 assert.ok(g.fault(0)&&g.start());step(2)
 assert.ok(g.fault(0));step(6)
 assert.ok(!s.starting&&!g.main()&&s.starts===1)
 assert.ok(g.fault(1)&&g.start());step(10)
 assert.equal(s.starts,2)
 assert.ok(s.history.length<=121&&s.events.length<=16)
}
{
 const g=prometheus(),s=g.s
 g.switchSet(1)
 g.advance(10,full)
 assert.ok(s.buffer>0&&s.battery<R.batteryMJ)
 g.advance(120,full)
 assert.ok(s.low&&!g.powered('drive'))
 assert.ok(s.battery>=R.low*R.batteryMJ-1e-8)
 assert.ok(g.powered('crew')&&g.powered('life'))
 g.switchSet(1);g.advance(150,cruise)
 assert.ok(!s.low);near(s.battery,R.batteryMJ)
 prove(g)
}
{
 const g=prometheus(),s=g.s
 g.bench('bench');g.bench('spare')
 g.advance(.1,simultaneous)
 assert.ok(s.demand>2*R.mainMW&&s.buffer>0)
 let maximum=0
 for(let k=0;k<3600;k++){
  g.advance(.1,simultaneous);maximum=Math.max(s.temperature,maximum);prove(g)
  if(s.protect)break
 }
 assert.ok(s.protect&&!s.bench&&!s.spare&&maximum<R.tripK+1)
 assert.ok(!g.powered('shop')&&g.powered('crew'))
 g.advance(250,cruise);assert.ok(!s.protect);prove(g)
 g.fault(0);g.advance(400,simultaneous)
 assert.ok(s.temperature<R.tripK+1)
 prove(g)
}
{
 // End-of-fuel fixture, no free reset on a double failure.
 const g=prometheus(),s=g.s
 s.fuel=.25;s.auxFuel=.2;s.ups=.15
 const original=g.balance()
 g.advance(5,simultaneous)
 assert.ok(!g.main()&&!g.start()&&!g.powered('life'))
 assert.ok(g.rescue())
 g.advance(2,simultaneous)
 assert.ok(g.powered('crew')&&s.shore>0)
 near(original,g.balance())
 assert.ok(!g.start())
}
console.log('PROMETHEUS · power and heat budgets, transfer, low reserve, lost loops, failed restart and recovery OK')
