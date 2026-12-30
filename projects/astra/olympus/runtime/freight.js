// Attach the supply monitor and B1 line to the live hold and handover records.
import {buildHades} from '../hadesRig.js'
import {buildPilot} from '../pilotRig.js'
import {buildForge} from '../forgeRig.js'
import {buildOre} from '../oreRig.js'
import {buildFlow} from '../flowRig.js'
import {flowPlant} from '../flowPlant.js'
import {pilotFlow} from '../pilotFlow.js'
import {hadesCargo} from '../hadesCargo.js'
import {crossRig} from '../crossRig.js'
import {orders} from '../orders.js'
import {readDepot,bayX} from '../stockWalk.js'
import {supply} from '../supply.js'
import {stores} from '../stores.js'
import {drop} from '../cargoDeck.js'
import {gallery,DOCK} from '../sortie.js'
import * as T from 'three'
import {crewHall,well,ship,stages,rings,berth} from '../hull.js'
import {corridor} from '../interior.js'
import {$,clamp} from './session.js'

export function bindFreight(session,assembly,transit,late){
 const {screenState,travelState,controls,cameraState,release}=session
 const {scene,command,passage,starboard,say,canvas,renderer,orbit,wake,person,portOps,pressure,rig,syncCabins,
  frame,grid,systems,drive}=assembly
 const {boat,flight,car,xport,skyLift,inDock,rail,atRing,inPassage,quick,usedShortcut,chooseRoute,spawn,jump,
  inService,outboundBlock,ringStatus}=transit

 let remoteRail=null
 function renderReceiving(job,cam,dt){
  if(!job){
   if(!remoteRail&&!rail.receiving)return
   rail.receiving=null;rail.called=false;rail.refreshStock=true;remoteRail=null;travelState.onFloor=false
   if(travelState.deck)travelState.deck.syncRadial(rail,0)
   return
  }
  if(job.keel){
   const root=job.root
   root.matrixAutoUpdate=false;root.matrix.copy(job.frame);root.matrixWorldNeedsUpdate=true
   try{renderer.render(scene,cam)}finally{root.matrixAutoUpdate=true;root.updateMatrix()}
   return
  }
  if(!travelState.deck){travelState.deck=corridor();scene.add(travelState.deck.scene);spawn()}
  const local=quick()&&!monitor.duty()&&(travelState.onFloor||travelState.inside&&late.bindings.inWarehouse())
  if(!local&&!remoteRail)remoteRail={...rail,hub:431,offset:90,gate:0,inDepot:true,refreshStock:true}
  const state=remoteRail||rail
  if(!state.receiving||job.receipt&&!state.receiving.receipt){
   state.liveStock=job.live;state.refreshStock=true
  }
  state.receiving=job
  const root=job.root
  root.matrixAutoUpdate=false;root.matrix.copy(job.frame);root.matrixWorldNeedsUpdate=true
  root.visible=!job.receipt
  try{
   if(travelState.onFloor&&job.warning){
    travelState.onFloor=false;document.body.classList.add('surface');$('cargoView').hidden=false
   }
   if(!remoteRail&&job.t>=114.15&&!job.warning&&!job.h.plan.full){
    if(!travelState.onFloor){
     travelState.onFloor=true
     cameraState.yaw=Math.PI/2;cameraState.pitch=-Math.atan(.085);release()
     document.body.classList.remove('surface');$('cargoView').hidden=true
    }
    if(job.receipt&&!state.called){state.called=true;rail.scanBay=job.h.spoke}
    ringStatus();late.walking.walk(dt)
   }else{
    travelState.deck.syncRadial(state,dt)
    cam.layers.enable(1);cam.far=65;cam.updateProjectionMatrix()
    renderer.render(scene,cam)
   }
  }finally{
   root.matrixAutoUpdate=true;root.updateMatrix();root.visible=true
  }
 }
 const monitor=supply(scene,renderer,berth,boat,release,wake,renderReceiving,grid)
 const mission=stores(scene,boat,systems,release,wake,berth,monitor,()=>travelState.inside,outboundBlock,grid)
 if(mission.live.rows().length)rail.liveStock=mission.live
 const lineRig=crossRig(scene,true)
 const hades=buildHades(ship,lineRig,xport,pressure,rig)
 stages[4].push(hades.root)
 const waterRoute=orders(mission.live,rail,monitor,wake)
 const splitter=flowPlant(mission.live,waterRoute,grid,pressure,drive,rings,monitor,wake)
 const pipe=pilotFlow(mission.live,waterRoute,grid,pressure,wake)
 const splitRig=buildFlow(ship)
 const mineralRig=buildOre(ship)
 const forgeRig=buildForge(ship)
 stages[4].push(splitRig.root,mineralRig.root,forgeRig.root)
 const pipeRig=buildPilot(ship,crewHall)
 stages[4].push(pipeRig.root)
 const intake=hadesCargo(mission.live,waterRoute,grid,pressure,wake)
 $('waterHere').onclick=()=>{
  if(travelState.nearWater<0)return
  if($('orders').hidden)$('ordersKey').click()
  waterRoute.openStation(travelState.nearWater)
 }
 function resetTail(){cameraState.tailYaw=cameraState.tailPitch=0;cameraState.tailZoom=1}
 for(const [id,d] of [['slideLeft',-1],['slideRight',1]]){
  $(id).onpointerdown=e=>{e.currentTarget.setPointerCapture(e.pointerId);controls.slide=d;wake()}
  $(id).onlostpointercapture=()=>controls.slide=0
 }
 canvas.addEventListener('wheel',e=>{
  if(!travelState.inside||!cameraState.tailCam)return
  e.preventDefault()
  cameraState.tailZoom=clamp(cameraState.tailZoom*Math.exp(e.deltaY*.001),.78,1.45);wake()
 },{passive:false})
 $('tailCam').onclick=()=>{if(flight.seat===0){cameraState.tailCam=!cameraState.tailCam;resetTail();wake()}}
 $('limit').onclick=()=>{boat.control('limit');wake()}
 for(const id of ['supply','drive','lamp'])$(id).onclick=()=>{
  boat.control(id,!!outboundBlock());wake()
 }
 const panelRay=new T.Raycaster()
 canvas.onpointerup=e=>{
  if(!travelState.inside||mission.active()||flight.seat!==0||!controls.touchStart||Math.hypot(e.clientX-controls.touchStart.x,e.clientY-controls.touchStart.y)>6)return
  controls.touchStart=null
  const rect=canvas.getBoundingClientRect()
  panelRay.setFromCamera({x:2*(e.clientX-rect.left)/rect.width-1,y:1-2*(e.clientY-rect.top)/rect.height},travelState.deck.cam)
  const hit=panelRay.intersectObjects(berth.controls,false)[0]
  if(hit&&hit.distance<2){
   const id=hit.object.userData.command
   if(id==='launch'){if(flight.phase==='就座')$('board').click()}
   else $(id).click()
  }
 }
 $('perspective').onclick=()=>{
  if(!boat.flying())return
  if(!cameraState.tailCam)cameraState.cockpit=!cameraState.cockpit
  cameraState.tailCam=false;cameraState.panorama=false;cameraState.yaw=Math.PI/2;cameraState.pitch=0;wake()
 }
 $('panorama').onclick=()=>{
  if(!boat.flying())return
  cameraState.panorama=!cameraState.panorama;cameraState.cockpit=true;cameraState.tailCam=false;cameraState.yaw=Math.PI/2;cameraState.pitch=0;wake()
 }
 $('stow').onclick=()=>{if(inDock()&&boat.present()&&!boat.pilot()&&boat.local().z>=-5.5&&boat.local().z< -2.5){flight.stow=1-flight.stow;wake()}}
 $('otherSeat').onclick=()=>{if(inDock()&&!boat.pilot()&&boat.row()>=0)board(1)}
 $('board').onclick=()=>board(0)
 function board(side){
  if(!inDock())return
  if(monitor.duty()&&(monitor.inFlight()||!boat.doorway()))return
  if(outboundBlock()&&flight.phase==='就座'){say(outboundBlock());return}
  if(boat.flying()&&!mission.cancel('board'))return
  boat.action(!!outboundBlock(),side)
  if(boat.pilot()){cameraState.yaw=Math.PI/2;cameraState.pitch=0}
  release();wake()
 }
 $('lap').onclick=()=>{boat.orbit();wake()}
 $('disembark').onclick=()=>{
  if(!['就座','乘坐'].includes(flight.phase)||flight.power!=='断电')return
  cameraState.tailCam=false;cameraState.panorama=false;boat.leave();cameraState.yaw=-flight.berth.d*Math.PI/2;cameraState.pitch=0;wake()
 }
 $('enter').onclick=()=>{
  if(screenState.mode==='pilotRun'||screenState.mode==='x02'||screenState.mode==='hangars'||screenState.mode==='prometheus'||screenState.mode==='pressure')frame('all')
  $('toast').textContent=''
  const first=!travelState.deck
  if(first){travelState.deck=corridor();scene.add(travelState.deck.scene)}
  syncCabins()
  scene.fog=new T.FogExp2(0x0a1422,.036)
  for(const groups of stages)for(const g of groups)g.visible=true
  starboard.group.visible=passage.group.visible=true;well.visible=true;command.room.visible=true;travelState.deck.cam.far=5100
  travelState.inside=true;orbit.enabled=false;document.body.classList.add('inside')
  if(first)spawn();else wake()
 }
 function focusReceipt(live){
  if(rail.delivery.demo)live=waterRoute.training
  rail.liveStock=live
  const rows=live?live.rows():readDepot(),row=rows.at(-1)
  rail.refreshStock=true
  if(!row||!quick())return
  usedShortcut()
  person.x=431+bayX(row.sector);rail.shift=0;person.z=106.09
  cameraState.yaw=Math.PI/2;cameraState.pitch=-.085;rail.scanBay=row.sector
  wake()
 }
 function visitDepot(live=mission.live.rows().length?mission.live:null){
  if(!quick())return chooseRoute('depot')
  if(!travelState.deck){
   $('enter').click()
   usedShortcut()
   Object.assign(rail,{hub:431,offset:90,returning:true,spoke:Math.round(rings[1].rotation.x/(Math.PI/4)),open:1})
   person.x=427.6;person.z=104.52;cameraState.yaw=.68;cameraState.pitch=-.15;focusReceipt(live)
   wake()
  }else{
   $('enter').click()
   if(late.bindings.inWarehouse())focusReceipt(live)
   else if(!atRing()||!rail.offset)jump(4)
  }
 }
 $('depotEntry').onclick=()=>visitDepot()
 $('returnEntry').onclick=()=>{
  if(!quick())return chooseRoute('depot')
  visitDepot(mission.live)
  if($('orders').hidden)$('ordersKey').click()
  waterRoute.openReturns(-1)
 }
 function beginInbound(i=0){
  $('supplyVisit').click()
  if(!monitor.active()){say('请先回坞断电');return}
  $('supplyNav').lastElementChild.click()
  monitor.run(i)
 }
 $('runInbound').onclick=()=>beginInbound()
 $('oreInbound').onclick=()=>beginInbound(1)
 $('switchStock').onclick=()=>focusReceipt(rail.liveStock?null:mission.live)
 $('cargoView').addEventListener('stored',({detail})=>{
  rail.liveStock=detail.live;rail.refreshStock=true
  if(monitor.duty()){
   monitor.close()
   monitor.finishDuty('S0'+detail.row.sector+' 已签收 · 净水 15 kg · 残料 1 kg')
   rail.scanBay=detail.row.sector;mission.refresh();wake();return
  }
  if(travelState.onFloor){monitor.close();wake();return}
  if(!quick()||remoteRail||travelState.deck&&!late.bindings.inWarehouse()){
   $('visitReceipt').textContent='返回当前舱段 · 后环 S0'+detail.row.sector+' 已入库'
   $('visitReceipt').onclick=()=>monitor.close()
   return
  }
  $('visitReceipt').textContent='查看本次入库 · S0'+detail.row.sector
  $('visitReceipt').onclick=()=>{monitor.close();visitDepot(detail.live)}
 })
 window.addEventListener('storage',()=>{rail.refreshStock=true;wake()})
 // Explicit shortcuts, never called on a flight or delivery event.
 function visitStop(stock,dest){
  if(!quick())return chooseRoute(stock?(monitor.duty()?.sector?'rack'+monitor.duty().sector:'depot'):dest==='freight'?'freight':dest==='wing'?'Q01':'window')
  if(portOps.inside()||car.moving||skyLift.moving)return
  if(!travelState.inside||inPassage()||person.y||person.target||rail.moving||boat.pilot()||inService()||travelState.seated||inDock()&&!car.lower&&!gallery(person)&&person.z>35.55){
   say('请先回到通道层，或等待接驳舱停稳');return
  }
  release();travelState.circuit=null
  usedShortcut()
  Object.assign(rail,{hub:431,shift:0,offset:stock?90:0,open:stock?1:0,gate:0,returning:stock,
   spoke:stock?Math.round(rings[1].rotation.x/(Math.PI/4)):null,home:null,angle:0,syncing:false,elapsed:0})
  boat.wing.down=dest==='wing'
  boat.wing.depth=boat.wing.down?drop:0
  car.lower=dest==='freight';car.depth=car.lower?drop:0
  if(stock){
   const id=monitor.duty()?.sector||mission.live.rows().at(-1)?.sector||5
   rail.liveStock=rail.delivery.demo?waterRoute.training:mission.live;rail.refreshStock=true
   person.x=431+bayX(id);person.z=106.09;cameraState.yaw=Math.PI/2;cameraState.pitch=-.085
  }else{
   person.x=325.3;person.z=37.1;cameraState.yaw=2.32;cameraState.pitch=-.045
   if(car.lower){person.x=321.1;person.z=39.5;cameraState.yaw=2.72;cameraState.pitch=-.17}
   if(dest==='wing'){person.x=310.92;person.z=15.23;cameraState.yaw=-1.17;cameraState.pitch=-.17}
   if(dest==='lift'){person.x=327.5;person.z=32.5;cameraState.yaw=Math.PI;cameraState.pitch=0}
  }
  wake()
 }
 $('toWing').onclick=()=>visitStop(false,'wing')
 $('toFreight').onclick=()=>visitStop(false,'freight')
 $('deckLift').onclick=()=>{
  if(inDock()&&car.start(person.x-DOCK,person.z)){release();wake()}
 }
 $('toDock').onclick=()=>visitStop(false)
 $('toStock').onclick=()=>visitStop(true)

 return {monitor,mission,lineRig,hades,waterRoute,splitter,pipe,splitRig,mineralRig,forgeRig,pipeRig,intake,
  visitDepot,beginInbound,visitStop}
}
