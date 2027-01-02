import assert from 'node:assert/strict'
import {exercise12} from './servicePractice.js'
import {rail12 as r,service12,near12,hall12} from './service12.js'
import {passages} from './passages.js'
import {pressure} from './pressure.js'
import {crewWatch,start} from './gaiaCrew.js'
import {engineering,duty12,turnout12} from './engineering.js'
import {demands,ratings} from './powerSpec.js'
import {ants} from './gaiaAnts.js'
import {propulsion} from './propulsion.js'

const fresh=()=>exercise12('manual')
const near=(a,b,eps=1e-8)=>assert(Math.abs(a-b)<eps,[a,b])
function locked(a){
 const {api:m,d}=a
 assert(m.inhibit())
 d.motor.toggle(false)
 assert.equal(d.motor.s.phase,'待机')
 assert(!m.act('clear'))
}
function sign(a){
 const {api:m,d}=a
 const q=m.s.order
 assert(m.operator()&&m.accounted())
 for(const k of ['person','robot','tool']){
  if(q.count[k])continue
  locked(a)
  assert(m.act(k))
  assert(!m.act(k))
 }
 assert(m.signed()&&m.inhibit())
 assert(m.act('clear')&&!m.act('clear'))
 assert(!m.active()&&!m.inhibit()&&!m.unit()&&m.s.records.length===1)
 assert.equal(d.motor.s.phase,'待机')
}
// The bench returning to standby does not imply zero residual energy.
for(const key of ['in','loss','back','clear','hot','tool']){
 const a=exercise12(key),{api:m,act,d,tick,status:w}=a
 let recovered=0
 if(key==='hot'){
  assert.equal(d.motor.s.phase,'运行')
  assert(!m.active()&&!m.s.gate&&!act('solo')&&act('cool'))
  tick(6)
  assert.equal(d.motor.s.phase,'待机')
  assert(d.grid.s.exhaust>r.exhaust&&!act('join'))
  tick(120)
  assert(!m.active()&&w.stop&&act('join'))
 }else if(key==='loss'){
  assert(m.s.alarm&&!d.grid.main()&&!act('check')&&!act('clear'))
  const j=m.s.order,brake=j.car
  assert(j.withdraw&&j.speed===0)
  assert(act('power'))
  tick(5.1);assert(d.grid.main()===1&&!act('check'))
  tick(2);assert(d.grid.main()===2&&!act('check'))
  tick(2);assert(m.s.alarm&&!m.problem()&&j.car===brake)
  assert(act('check')&&!act('check'))
 }else if(key==='tool'){
  const q=m.s.order
  assert(q.dropped&&q.count.person&&q.count.robot&&!q.count.tool)
  assert(q.car===r.home&&m.toolX(q)===r.end+r.reach)
  assert(!act('tool')&&!act('clear')&&act('recover'))
  assert(!q.count.robot&&q.count.person&&!act('recover')&&!act('withdraw'))
  tick(14)
  assert(q.car>r.home&&m.toolX(q)===r.end+r.reach)
  assert(act('hold'));locked(a)
  const x=q.car
  m.advance(50)
  assert(q.car===x&&act('check'))
  recovered=1
 }
 locked(a)
 tick(220)
 const unit=m.unit()
 assert(w.stop&&unit&&unit.job===-12&&!unit.charge)
 const spend=m.s.order.initialWh-unit.wh
 assert(spend>(recovered?3.94:1.97)&&spend<(recovered?4.04:2.04))
 sign(a)
 assert.equal(unit.job,0)
 const b=m.s.records[0]
 assert.equal(b.recovered,recovered);near(b.consumedWh,spend)
 assert.deepEqual(b.checked,[1,2,3])
 assert(b.core==='MYR-13'&&b.kit==='PM-T01'&&b.visited&&b.at<b.until)
 assert(Math.abs(d.grid.balance())<1e-5)
 d.motor.toggle(false)
 assert.equal(d.motor.s.phase,'预热')
 console.log(key,b.checked,b.recovered,b.until-b.at,unit.wh)
}
{
 const a=fresh(),{api:m,d}=a,p=d.position(),eng=engineering(d.grid)
 assert(near12(p)&&!hall12(p))
 eng.step(p,12,0,false,m)
 assert(p.x<=525.87&&!m.act('solo'))
 eng.step(p,524-p.x,0,false,m)
 assert(m.act('solo')&&!m.act('join')&&!m.unit()&&m.door())
 assert.equal(demands({doors:m.door()}).crew,.37)
 m.advance(1.59)
 assert(m.s.gate<1)
 eng.step(p,5,0,false,m)
 assert(!hall12(p))
 m.s.secured=false
 const shutter=m.s.gate
 m.advance(3)
 assert(m.s.gate===shutter&&!m.door()&&!m.act('check'))
 eng.step(p,524-p.x,0,false,m)
 m.s.secured=true;assert(!m.problem()&&m.s.alarm&&m.act('check'))
 m.advance(.02);assert.equal(m.s.gate,1)
 eng.step(p,6,0,false,m);m.advance(.1)
 assert(hall12(p)&&m.s.order.entered)
 eng.step(p,0,6,false,m)
 assert(p.z<=r.laneMax)
 eng.step(p,0,-6,false,m)
 assert(p.z>=r.laneMin)
 eng.step(p,99,8-p.z,false,m)
 m.advance(.1)
 assert(p.x<=r.stop&&m.s.order.atEnd)
 assert(!m.inspect(1)&&m.inspect(0)&&!m.inspect(0))
 d.motor.report('P3 / 03')
 assert(d.motor.held()&&m.inspect(1)&&m.inspect(2)&&!m.inspect(3))
 assert(m.act('withdraw'));locked(a)
 eng.step(p,-88,0,false,m);m.advance(.1)
 eng.step(p,524-p.x,0,false,m);m.advance(3)
 sign(a)
 d.motor.toggle(false)
 assert.equal(d.motor.s.phase,'待机')
 assert(d.motor.held()&&!d.motor.retest('P3 / 03',false)&&d.motor.retest('P3 / 03',true))
 d.motor.toggle(false);assert.equal(d.motor.s.phase,'预热')
}
{
 const {d}=fresh()
 const a={...d,motor:propulsion(),ants:ants({list:[]})},m=service12(a)
 assert(!m.act('join'))
 a.ants.expand(1);assert(!m.act('join'))
 a.ants.expand(2)
 const bot=a.ants.s.units.find(u=>u.core===r.core)
 for(const [obj,key,value] of [[a.grid.s,'exhaust',r.exhaust],[a.grid.s,'temperature',ratings.resetK+.0001],
  [a.grid.s,'temperature',NaN],[a.grid.s,'protect',true],[a.pressure.s,'id','AX'],[m.s,'signal',false],
  [m.s,'secured',false],[bot,'job',2],[bot,'yield06',true],[bot,'yield07',true],[bot,'yield04',true],
  [bot,'wh',68],[bot,'wh',NaN],[a.ants.s,'shutdown',true],[a.pressure,'stock11',{booked:()=>true}],
  [a.bypass,'active',()=>true],[a.motor.s,'heat',.001],[a.motor.s,'output',1]]){
  const last=obj[key]
  obj[key]=value;assert(!m.act('join')&&!m.s.gate&&!m.active(),key);obj[key]=last
 }
 const at=a.position()
 at.plane='R02';assert(!m.act('solo'))
 at.plane='axis'
 bot.wh=68.00001
 assert(m.act('join')&&m.unit()===bot)
 for(const [obj,key,value] of [[m.s,'signal',false],[bot,'job',0],[a.ants.s,'shutdown',true],[a.pressure.s,'id','PM']]){
  const initial=obj[key]
  obj[key]=value;m.advance(.25)
  assert(m.s.alarm&&!m.act('check'))
  obj[key]=initial;m.advance(.25)
  assert(m.s.alarm&&m.act('check'))
 }
 assert(m.act('withdraw'));m.advance(3)
 sign({api:m,d:a})
}
{
 const a=exercise12('in'),{api:m,d}=a,q=m.s.order,p=d.position(),eng=engineering(d.grid)
 m.advance(2);eng.step(p,50,0,false,m);m.advance(7)
 assert(q.car>r.home)
 const stop=q.car,at=p.x,wh=m.unit().wh
 d.pressure.s.id='PM'
 m.advance(22)
 assert(m.s.alarm&&!q.speed&&m.s.gate===1&&q.car===stop)
 eng.step(p,9,.2,false,m);assert.equal(p.x,at)
 // Even unexpected heat must not trap an evacuee.
 eng.step(p,-50,8-p.z,true,m);m.advance(70)
 assert(near12(p)&&q.car===stop&&q.withdraw&&m.unit().wh===wh)
 d.pressure.s.id=''
 m.advance(6);locked(a)
 assert(q.car===stop&&m.act('check'))
 m.advance(70);sign(a)
 assert.equal(m.s.records[0].visited,false)
}

// Direction reversal at normal acceleration, including sub-second travel
// and reversals immediately before reaching the end stop.
for(const [dt,at] of [[.015,.9],[.018,23.2],[.025,58.88],[.1,80],[.05,65],[.02,59.41]]){
 const {api:m,d}=exercise12('in'),q=m.s.order,p=d.position()
 m.advance(2)
 p.x=531
 let travel=0,top=0,peak=0,brake=0
 for(let t=0;t<170;t+=dt){
  if(t>=at&&!q.withdraw)assert(m.act('withdraw'))
  const x=q.car,v=q.speed
  m.advance(dt)
  if(q.withdraw&&q.car>x)brake+=q.car-x
  top=Math.max(top,Math.abs(q.speed));peak=Math.max(peak,Math.abs(q.speed-v)/dt)
  travel+=Math.abs(q.car-x)
  assert(q.car>=r.home-1e-9&&q.car<=r.end+1e-9&&Math.abs(q.car-x)<=r.cruise*dt+1e-9)
  if(q.withdraw&&q.car===r.home)break
 }
 assert(!q.speed&&q.car===r.home&&top<=r.cruise+1e-9&&peak<=r.accel+1e-8)
 assert(brake<=r.cruise**2/(2*r.accel)+1e-8)
 if(at>=65)near(travel,2*(r.end-r.home))
 assert(!m.accounted()&&m.s.gate===1)
 console.log('braking',dt,at,travel,brake,peak)
}
for(const pick of [false,true]){
 const a=exercise12('in'),{api:m,d}=a,q=m.s.order,p=d.position()
 m.advance(2);p.x=612;m.advance(74)
 assert(m.act('out')&&m.watts()===75)
 near((demands({toolWatts:m.watts()}).shop-demands().shop)*1e6,75)
 if(pick){m.advance(3);assert(m.act('in'))}
 m.advance(1.07)
 const held=q.transfer
 assert(held>0&&held<1&&!m.act('withdraw'))
 assert(m.act('hold')&&!m.watts())
 p.x=524;m.advance(40)
 assert(held===q.transfer&&q.car===r.end&&q.withdraw&&m.s.gate===1)
 assert(m.act('check'))
 m.advance(88)
 assert(m.accounted()&&q.dropped!==pick)
 if(!pick){assert(!m.act('tool')&&m.act('recover'));m.advance(180)}
 sign(a)
}
{
 const map=passages(undefined,undefined,true,true),dc=pressure(map.fit,true),crew=crewWatch(()=>map,dc)
 crew.add(13,true)
 const a=crew.list[8]
 a.id='engine'
 const visit=t=>crew.advance(.05,t*3600-start)
 const at=(x,z)=>Math.hypot(x-crew.location(a).x,z-crew.location(a).z)
 let previous=crew.location(a)
 for(let n=0;n<38;n++){
  visit(16)
  assert(at(previous.x,previous.z)<=.065001)
  previous=crew.location(a)
 }
 assert(!a.leg&&a.id==='grid'&&at(duty12.x,duty12.z)<1e-8)
 assert(at(turnout12.x,turnout12.z)>1.7)
 near(a.metres,Math.hypot(524-duty12.x,8-duty12.z))
}
console.log('PASS 12 · personal authorization, separate ignition release, staged recovery, lost item and retreat')
