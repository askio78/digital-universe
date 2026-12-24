import assert from 'node:assert/strict'
import {liftState} from './lift.js'
import {airlock} from './eva.js'
import {transfer} from './transfer.js'
import {crewAccess} from './hangarCrew.js'
import {walkway} from './crewWay.js'
import {observation} from './lookout.js'
import {sortie} from './sortie.js'
import {propulsion} from './propulsion.js'
import {inspectionRun} from './maintenance.js'
import {portTransit} from './portTransit.js'
import {shipWatch} from './shipWatch.js'
import {prometheus} from './prometheus.js'
import {engineering} from './engineering.js'
const lift=liftState(),p=lift.s,lock=airlock(p),tram=transfer(p),rail=tram.s,boat=sortie(p)
const motor=propulsion(),climb=crewAccess(p,boat),portOps=portTransit(p),repair=inspectionRun()
const rings=[{rotation:{x:0}},{rotation:{x:0}}],drive=[true,true]
const grid=prometheus(),eng=engineering(grid)
portOps.setGuard(()=>grid.held('port'))
let line=0,water=0,utility=0
const waterRoute={loads:()=>({delivery:1,processing:2,line:1}),tick:(dt,g)=>{
 if(g.powered('line'))line+=dt
 if(g.powered('water'))water+=dt
}}
const mission={batch:()=>true,active:()=>false,utility:dt=>{utility+=dt}}
const watch=shipWatch({grid,rail,rings,drive,lock,lift,tram,boat,climb,portOps,repair,motor,
 way:walkway(),lookout:observation(),waterRoute,mission})
function advance(n){for(let i=0;i<n;i++)watch.advance(.1)}
function near(a,b){assert.ok(Math.abs(a-b)<1e-6,[a,b])}
const w=boat.desk.shop(1),v=boat.desk.shop(-1)
eng.act({x:524,y:0,z:11})
assert.equal(grid.s.lead,1)
grid.fault(1)
assert.equal(eng.s.loop,0)
eng.act({x:524,y:0,z:11})
assert.equal(grid.s.lead,0)
grid.fault(1)
assert.ok(boat.desk.service(1,0)&&boat.desk.service(-1,0))
assert.ok(portOps.dispatch([0,1,2]))
advance(40)
w.power=false
advance(105)
assert.equal(v.cycles,1)
const c=portOps.central
assert.ok(c.drop()>0&&c.drop()<46)
const distance=c.drop()
grid.isolate('port');advance(22)
assert.ok(c.s.held&&c.s.alarm.includes('断电'))
near(c.drop(),distance)
near(line,16.7);near(water,16.7)
assert.ok(!portOps.command('clear')&&!portOps.command('abort'))
grid.isolate('port');advance(2)
assert.ok(c.s.held)
assert.ok(portOps.command('clear')&&portOps.command('abort'))
advance(260)
assert.ok(c.docked()&&portOps.sim.pos.every(v=>!v)&&!portOps.sim.queue.length)
assert.ok(boat.desk.service(-1,0))
assert.ok(portOps.dispatch([1]))
advance(14)
const pos=portOps.sim.pos[1]
grid.trip()
const before=[w.progress,v.progress,line,water,utility,watch.warehouse.scans]
lift.door()
advance(30)
assert.equal(lift.s.open,1)
assert.ok(grid.s.aux>0&&grid.s.feeds.crew.actual>0)
assert.deepEqual(before,[w.progress,v.progress,line,water,utility,watch.warehouse.scans])
near(pos,portOps.sim.pos[1])
assert.ok(grid.start())
advance(55)
assert.ok(line>before[2]&&water===before[3]&&v.progress===before[1])
assert.ok(portOps.sim.pos[1]>pos)
advance(24)
assert.ok(water>before[3]&&v.progress>before[1]&&w.progress===before[0])
advance(150)
assert.ok(v.cycles===2&&w.cycles===0)
w.power=true;advance(140)
assert.equal(w.cycles,1)
advance(130)
motor.toggle(false);advance(95)
assert.equal(motor.s.phase,'运行')
assert.ok(grid.s.feeds.drive.actual>0&&grid.s.exhaust>0)
grid.trip();advance(2)
assert.equal(motor.s.phase,'冷却')
assert.ok(grid.s.exhaust>0)
assert.ok(grid.start());advance(140)
assert.equal(motor.s.phase,'待机')
assert.equal(grid.s.feeds.drive.actual,0)
near(grid.balance(),0)
console.log('Single ship clock · flight deck brakes, manual lockout, cold berth abort, emergency lift, automatic staged pickup and P3 shutdown OK')
