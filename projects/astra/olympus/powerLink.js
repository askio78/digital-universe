// Integrate real device requests before advancing any actuator. A queued
// job keeps requesting its feeder during a trip, but consumes no electricity.
export function samplePlant({projection,flag,windows,rail,drive,lock,lift,boat,climb,portOps,lookout,way,repair,motor,waterRoute,monitor,mission,pressure,backup,intake,xport,pipe,ore,forge,ants,escape,medical,cores,bypass}){
 const p=lift.s,cover=lookout.s,d=boat.desk.s,flight=boat.s
 const water=waterRoute.loads?.()||{},cargo=monitor?.cargoLoad?.()||0
 const isolated=pressure?.zone()
 const active=portOps.sim.queue[0],central=active===0
 return {
  toolWatts:pressure?.service12?.watts()||0,
  front04Watts:medical?.front04?.watts()||0,lift06Watts:medical?.lift06?.watts()||0,bypassWatts:bypass?.watts()||0,...cores?.demand(),flagWatts:(projection?.watts()||0)+(flag?.watts()||0)+(windows?.watts()||0),asWatts:medical?.load()||0,gaia:ants?.demand(rail.stock11?.watts()),cross:!!escape?.state.trip&&!escape?.state.manual,
  pilot:pipe?.load()||0,hades:intake?.load()||0,damage:pressure?.load()||0,phase:motor.s.phase,output:motor.s.output,
  rings:drive.filter(Boolean).length,lock:lock.moving()||lock.exposed(),
  doors:!!pressure?.service12?.door()||!!(rail.stock11?.active()&&rail.gate>0&&rail.gate<1)||p.open!==p.want||cover.cover!==Number(cover.closed)||rail.open>0||rail.animating||
   way.doors.some(v=>v>0&&v<1)||way.bulk.some(v=>v>0&&v<1)||way.open.some(v=>v>0&&v<1),
  lift:!!(xport?.driveDemand?.()??xport?.moving())||!!lift.calling?.()||!!backup?.moving()||p.y!==p.target&&!xport?.riding?.()||cover.moving||boat.car.moving||climb.motion()||rail.moving||!!portOps.s.trip&&!portOps.s.trip.alarm,
  recovery:!d.parked||flight.power!=='断电'||monitor?.inFlight()||mission?.active(),
  port:active!=null&&(!central||!portOps.central.s.held),central,
  cargo:cargo+(ore?.load()||0)/1.55,flow:water.flow||0,line:water.line||0,delivery:water.delivery||0,
  water:(water.processing||0)+Number(!!mission?.batch?.()),
  shops:d.workshops.filter(w=>w.task>=0&&w.power&&!w.paused&&(!isolated?.side||isolated.d!==w.d)).length,
  forge:forge?.load()||0,
  repair:repair.active&&isolated?.id!=='M02'
 }
}
