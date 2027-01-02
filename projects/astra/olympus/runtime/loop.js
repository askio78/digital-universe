// One simulation step precedes every visible desk, including remote and cutaway views.
import {attachArmour} from '../armourConsole.js'
import {nearTable} from '../holoControl.js'
import {laneModel} from '../gaiaLane.js'
import {above} from '../lookout.js'
import {inLab} from '../analysisRoom.js'
import {onBridge,TOP} from '../lift.js'
import {crewHall,ship,berth} from '../hull.js'
import {$} from './session.js'

export function createFrameLoop(session,assembly,transit,freight,bindings,stations,walking){
 const {screenState,travelState,controls,cameraState,keys}=session
 const {scene,engineState,plumes,command,renderer,camera,ortho,orbit,wake,lift,person,backup,portOps,
  emergencyRail,pressure,windows,rig,overviewPlan,sections,grid,pmWall,syncRadiators,coreRig,pm}=assembly
 const {boat,flight,car,climb,xport,escape,way,repair,rescueView,aboardWay,skyLift,rail,atRing,lock,air,
  inPassage,inService,hot,enginePanel,landing,ringStatus}=transit
 const {monitor,mission,hades,waterRoute,splitter,pipe,splitRig,mineralRig,forgeRig,pipeRig,intake}=freight
 const {inWarehouse}=bindings
 const {portDesk,flightDesk,position,ore,forge,showCrew,antsOnBoard,devices,trimBook,watch,localDesk,guide,gaia,
  asDesk,zaDesk,showCarry,projection,projector,flagDesk,nav,hf,dm,fl,pl,hx,dcPanel,updateHud}=stations
 const {walk}=walking

 let tick=0,showLane
 // The remote helm and a locally piloted EX-01 must never both advance.
 function advanceCraft(dt){
  if(monitor.inFlight()||landing.alive())return
  const input=travelState.inside&&(!monitor.active()||monitor.walking())&&!mission.paused()
  if(mission.active())mission.tick(dt)
  else if(boat.pilot()||flight.storage!==flight.stow||flight.link!==Number(flight.open)||flight.hatch!==Number(flight.open)){
   const axis=(a,b)=>Number(keys.has(a))-Number(keys.has(b))
   if(input&&boat.pilot())boat.step(dt,controls.held+axis('KeyW','KeyS'),controls.slide+axis('KeyD','KeyA'),controls.vertical+axis('Space','KeyQ'))
   else boat.step(dt)
  }else return
  berth.update(flight,boat.desk)
 }
 function simulate(dt){
  const liftMoving=climb.motion()||!!devices.medical.lift06.car,portMoving=portOps.active(),survey=repair.active
  const servicing=boat.desk.s.workshops.some(w=>w.task>=0&&w.power&&!w.paused&&!w.feed)
  rail.atRack=travelState.inside&&inWarehouse()
  if(!travelState.inside&&screenState.mode!=='pilotRun'&&screenState.mode!=='x02'&&rail.delivery.demo&&!waterRoute.active&&!waterRoute.training.state.bLine?.had&&!waterRoute.training.state.pilot&&!waterRoute.training.state.flow)waterRoute.use(false)
  watch.advance(dt)
  coreRig.sync()
  rescueView()
  stations.psDesk.advance(dt)
  stations.rfDesk.advance(dt)
  stations.byDesk.advance(dt)
  stations.show05(travelState.inside)
  asDesk.advance(dt)
  showCrew(travelState.inside,position(),watch.seconds)
  showCarry(travelState.inside,position(),watch.seconds)
  if(travelState.inside&&rail.offset===90&&rail.hub===201)showLane??=laneModel(scene,antsOnBoard)
  showLane?.(travelState.inside?position():{})
  emergencyRail.sync();rig.sync()
  syncRadiators(dt)
  if(travelState.inside||screenState.mode==='insidePlan')pmWall.sync(grid)
  advanceCraft(dt)
  if(servicing&&!monitor.inFlight())berth.hangars.update(flight,boat.desk)
  if(liftMoving||devices.medical.lift06.car)berth.access.move(climb.cars)
  if(portMoving)assembly.portRooms?.sync()
  if(liftMoving||portMoving||servicing||survey&&!repair.active)wake()
  if(survey||repair.claimed||travelState.inside&&aboardWay()||way.doors.some(v=>v>0))crewHall.syncShop(way.doors,repair.pose)
  if(lock.outside()&&air.auto&&(!travelState.inside||monitor.active()&&!monitor.walking()))lock.fly(dt,[0,0,0],false)
  hades.sync(intake,rail.delivery);crewHall.water(rail.delivery)
  const q=splitter.snapshot()
  rail.delivery.split=q
  splitRig.update(q)
  const hfJob=forge.snapshot()
  if(hfJob.j||forgeRig.root.userData.wasOn){forgeRig.update(hfJob.pose,hfJob.j);forgeRig.root.userData.wasOn=!!hfJob.j}
  const lot=ore.snapshot()
  mineralRig.update(lot)
  rail.delivery.ore=lot.demo?null:lot
  pipe.syncRig(pipeRig)
  crewHall.syncRoof(skyLift)
  plumes(dt,engineState,travelState.inside||screenState.stage>=3,trimBook.mix(engineState.output))
  enginePanel()
 }
 const armour=attachArmour({ship,command,flagDesk,projection,projector,devices,renderer,scene,wake})
 let lastHolo=-1
 function animate(now){
  const dt=Math.max(0,Math.min(.1,(now-tick)/1000));tick=now
  if(document.hidden)return
  const redraw=screenState.frameDue||now<=screenState.awake
  screenState.frameDue=false
  simulate(dt)
  const atConsole=travelState.inside&&onBridge(person)
  armour.update()
  const telemetry=projector.update(flagDesk.open()||atConsole,flagDesk.open()?flagDesk.inspect():atConsole&&nearTable(position()))
  const cadence=atConsole&&telemetry?.alerts.some(a=>a.plate||a.engine)?24:8
  if(telemetry&&projector.mount.visible&&travelState.inside&&!flagDesk.open()&&Math.floor(watch.seconds*cadence)!==lastHolo){
   lastHolo=Math.floor(watch.seconds*cadence);screenState.frameDue=true
  }
  localDesk.refresh()
  if(portDesk.safety.local())portDesk.safety.refresh()
  updateHud(now)
  pm.refresh()
  dcPanel.refresh()
  hx.refresh(now);pl.refresh(now)
  $('hfLocal').hidden=!travelState.inside||!forge.local
  if(stations.psDesk.open()){if(mission.live.mining)monitor.draw(dt);stations.psDesk.draw(now);return}
  if(stations.rfDesk.open()){if(mission.live.mining)monitor.draw(dt);stations.rfDesk.draw(now);return}
  if(stations.byDesk.open()){if(mission.live.mining)monitor.draw(dt);stations.byDesk.draw(now);return}
  if(flagDesk.open()){if(!armour.render(now))flagDesk.render(now,telemetry);return}
  if(zaDesk.open()){if(mission.live.mining)monitor.draw(dt);zaDesk.render(now);return}
  if(asDesk.open()){if(mission.live.mining)monitor.draw(dt);asDesk.draw(now);return}
  if(gaia.open()){if(mission.live.mining)monitor.draw(dt);gaia.draw(now);return}
  if(hf.open()){if(mission.live.mining)monitor.draw(dt);hf.draw(now);return}
  if(dm.open()){if(mission.live.mining)monitor.draw(dt);dm.draw(now);return}
  if(fl.open()){if(mission.live.mining)monitor.draw(dt);fl.draw(now);return}
  if(monitor.walking()){
   monitor.draw(dt)
   const link=monitor.link()
   const job=link&&!link.keel?link:null
   if(!rail.receiving||job?.receipt&&!rail.receiving.receipt){
    if(rail.liveStock!==mission.live||job?.receipt)rail.refreshStock=true
    rail.liveStock=mission.live
   }
   rail.receiving=job
  }else if(monitor.active()){
   monitor.draw(dt)
   return
  }
  if(landing.alive()){landing.draw(dt);return}
  if(travelState.inside){ringStatus();nav.refresh(now,cameraState.yaw)}
  const servicing=pressure.service12?.active()||!!escape.state.trip||escape.local()||!!intake.inspection||xport.moving()||lift.calling()||pressure.busy()||backup.moving()||pm.at()||guide.walking||travelState.arrivalLook||climb.motion()||waterRoute.active||skyLift.moving||skyLift.cover!==Number(skyLift.closed)||travelState.inside&&above(person)||repair.active||way.bulk.some(v=>v>0&&v<1)||travelState.inside&&aboardWay()&&inLab(person)||way.doors.some(v=>v>0&&v<1)||aboardWay()&&screenState.turn&&person.z< -16.5||way.open.some(v=>v>0&&v<1)||car.moving||monitor.walking()||rail.gate>0&&rail.gate<1||rail.inDepot||boat.pilot()||flight.storage!==flight.stow||flight.link!==Number(flight.open)||flight.hatch!==Number(flight.open)||(hot()&&(inService()||person.y===TOP||lock.outside()))||travelState.circuit||rail.moving||rail.open!==(atRing()?1:0)
  if(travelState.inside){if(servicing||(screenState.turn&&(person.y===TOP||inPassage()))||rail.animating||lock.moving()||controls.vertical||controls.held||keys.size||person.open!==person.want||person.y!==person.target||redraw){
    const job=monitor.walking()&&rail.receiving
    if(!job)walk(dt)
    else{
     const root=job.root
     root.matrixAutoUpdate=false;root.matrix.copy(job.frame);root.matrixWorldNeedsUpdate=true
     root.visible=!job.receipt
     try{walk(dt)}finally{root.matrixAutoUpdate=true;root.updateMatrix();root.visible=true}
    }
   }
   return
  }
  // Leave the preview frame up while the cloned model's canvas textures
  // are encoded. Continuous software draws can starve canvas.toBlob.
  // Simulation, workstations and crew movement above keep running.
  if(screenState.exportView===screenState.mode)return
  if(!forge.busy&&!intake.inspection&&screenState.mode!=='pressure'&&screenState.mode!=='prometheus'&&!pressure.busy()&&!repair.active&&!waterRoute.active&&!hot()&&!screenState.turn&&!orbit.autoRotate&&!redraw)return
  command.update(lift.cabin(),windows,pressure,grid,travelState.inside&&person.y>24||screenState.mode==="insidePlan")
  if(orbit.enabled)orbit.update(dt)
  pm.draw()
  dcPanel.draw()
  hx.draw();pl.draw()
  overviewPlan.update()
  portDesk.update()
  if(flightDesk.active()){flightDesk.clip();flightDesk.refresh();berth.hangars.update(flight,boat.desk)}
  if(screenState.mode==='insidePlan')sections.draw(renderer,scene,monitor.observe)
  else if(screenState.mode==='x02')hx.render(renderer,scene)
  else renderer.render(scene,orbit.enabled?camera:ortho)
 }

 return {armour,animate}
}
