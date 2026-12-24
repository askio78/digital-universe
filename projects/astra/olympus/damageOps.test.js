import assert from 'node:assert/strict'
import {liftState} from './lift.js'
import {portTransit} from './portTransit.js'
import {pressure} from './pressure.js'
import {damageOps,connectSafety} from './damageOps.js'
import {rescueLift} from './rescueLift.js'
import {floorPosition} from './pathfinder.js'
import {transfer} from './transfer.js'
import {shipWatch} from './shipWatch.js'
import {walkway} from './crewWay.js'
import {observation} from './lookout.js'
import {airlock} from './eva.js'
import {crewAccess} from './hangarCrew.js'
import {sortie} from './sortie.js'
import {inspectionRun} from './maintenance.js'
import {propulsion} from './propulsion.js'
import {prometheus} from './prometheus.js'
import {bayAt} from './hangars.js'

function fixture(){
 const lift=liftState(),person=lift.s,portOps=portTransit(person),boat=sortie(person)
 const dc=pressure(portOps.s.fit),backup=rescueLift(person),climb=crewAccess(person,boat,dc)
 connectSafety(dc,boat,portOps)
 const isolated=d=>dc.zone()?.air===d
 const lock=airlock(person,portOps.safeRadius,()=>isolated(lock.s.side),isolated)
 const tram=transfer(person),rail=tram.s,way=walkway(),motor=propulsion(),lookout=observation()
 const grid=prometheus(),repair=inspectionRun(),drive=[true,true],rings=drive.map(()=>({rotation:{x:0}}))
 let water=0,line=0
 const waterRoute={loads:()=>({line:1,processing:1}),tick(dt,g){
  if(g.powered('water'))water+=dt
  if(g.powered('line'))line+=dt
 }}
 const state={grid,rail,rings,drive,lock,lift,tram,boat,climb,portOps,repair,motor,way,lookout,waterRoute,
  pressure:dc,person,backup,skyLift:lookout.s,monitor:{inFlight:()=>false},position:()=>floorPosition(state),prepare(){}}
 const ops=damageOps(state,{stop(){}},()=>{})
 const watch=shipWatch(state)
 function run(seconds){for(let i=0;i<seconds*10;i++)watch.advance(.1)}
 run(.2)
 return {...state,ops,watch,run,totals:()=>[water,line]}
}
{
 const {ops,pressure:dc,grid,watch,boat,run,repair,portOps,rings,totals}=fixture()
 const l=boat.desk.shop(1),r=boat.desk.shop(-1)
 assert.ok(boat.desk.service(1,0)&&boat.desk.service(-1,0)&&repair.start()&&portOps.dispatch([0]))
 run(2)
 assert.ok(ops.block('C1'))
 assert.ok(ops.start('HR2','leak',true))
 const progress=r.progress
 run(.1)
 assert.ok(Math.abs(grid.s.feeds.shop.actual-(.09+.88+.38))<1e-8)
 run(37.9)
 assert.equal(r.progress,progress)
 assert.ok(l.cycles===1&&repair.pose.count===3&&watch.warehouse.scans)
 assert.ok(boat.desk.clear(bayAt('HR-02'))&&!boat.desk.clear(bayAt('HR-06')))
 assert.deepEqual(portOps.sim.pos,[1,0,0])
 assert.equal(dc.state('HR2').p,4)
 assert.equal(dc.state('HL2').p,101)
 assert.ok(totals().every(t=>Math.abs(t-40.2)<1e-7)&&rings.every(q=>Math.abs(q.rotation.x)>6))
 grid.trip();run(3)
 assert.ok(grid.s.aux>0&&grid.powered('crew')&&grid.powered('life'))
 const before=totals()
 assert.ok(dc.repair()&&dc.fixLift('HR'))
 run(22)
 assert.deepEqual(totals(),before)
 assert.equal(dc.state().phase,'ready')
 assert.ok(dc.unseal()&&grid.start())
 run(30)
 assert.equal(r.cycles,1)
 assert.equal(l.cycles,1)
 assert.equal(dc.s.time,watch.seconds)
 assert.ok(Math.abs(grid.balance())<1e-5&&Math.abs(dc.balance())<1e-6)
}
{
 const {ops,repair,grid,run,pressure:dc}=fixture()
 assert.ok(repair.start())
 assert.ok(ops.start('M02','leak'))
 run(5)
 assert.equal(grid.s.feeds.shop.actual,.09)
 assert.equal(repair.pose.count,0)
 assert.ok(dc.repair());run(23);assert.ok(dc.unseal());run(1)
 assert.equal(grid.s.feeds.shop.actual,.09+.38)
}
for(const i of [0,1,2]){
 const {ops,portOps,run}=fixture()
 assert.ok(ops.start('C'+(i+1),'isolate',false))
 assert.ok(!portOps.dispatch([i])&&!portOps.available())
 const other=(i+1)%3
 assert.ok(portOps.dispatch([other]));run(35)
 assert.equal(portOps.sim.pos[i],0)
 assert.equal(portOps.sim.pos[other],1)
}
{
 const {lock,person:p,ops,run}=fixture()
 Object.assign(p,{x:161,z:24.4})
 lock.action();run(2);assert.ok(ops.block('P01'))
 p.z=21;run(2)
 assert.ok(ops.start('P01','fire'))
 p.z=24;lock.action();run(2)
 assert.equal(lock.chambers[1].mode,'ready')
 lock.s.flight=true;lock.s.target=-1;lock.select()
 assert.equal(lock.s.target,-1)
}
{
 const {ops,person:p,boat,run,pressure:dc,climb}=fixture()
 Object.assign(p,{x:boat.s.berth.x,z:-49.1,y:28.5,target:28.5})
 assert.ok(ops.block('HR1'))
 p.z=-43.5;assert.ok(ops.start('HR1','fire',true))
 climb.step(0,-10);assert.ok(Math.abs(p.z)<45.5)
 run(3)
 assert.ok(!boat.desk.depart()&&!ops.start('HL1','leak')&&dc.s.masked)
}
console.log('单区失压、独立舷侧机务、B1/净水支路、应急供电、双环、气闸与 C 泊位联锁通过')
