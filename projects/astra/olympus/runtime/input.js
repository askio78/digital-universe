// Map keyboard, pointer and station controls to the live player.
import {nearTable} from '../holoControl.js'
import {platform} from '../lookout.js'
import {inShop} from '../maintenance.js'
import {atLabScreen} from '../analysisRoom.js'
import {bayX,bayAt} from '../stockWalk.js'
import {locker} from '../locker.js'
import {roomAt} from '../habitat.js'
import {HUB} from '../transfer.js'
import {onBridge} from '../lift.js'
import {$,clamp} from './session.js'

export function bindInput(session,assembly,transit,freight,late){
 const {screenState,travelState,controls,cameraState,keys,release}=session
 const {scene,say,canvas,camera,orbit,wake,lift,person,backup,portOps,pressure,frame,pm,build}=assembly
 const {boat,flight,car,climb,xport,escape,aboardWay,skyLift,atO1,inDock,tram,rail,aft,localX,atRing,lock,air,
  chooseRoute,inService,landing}=transit
 const {monitor,mission,waterRoute}=freight

 $('exit').onclick=()=>{
  late.stations.guide.stop()
  if(portOps.s.trip){say('请等待接驳舱停稳');return}
  if(xport.riding()||car.moving||skyLift.moving||climb.cars.some(a=>a.trip?.ride))return
  if(monitor.duty()){say('航次执行中 · 可在舰内走动或查看跟踪镜头');return}
  if(!mission.cancel('exit'))return
  rail.delivery.lineView=''
  if(rail.delivery.demo&&!waterRoute.active&&!waterRoute.training.state.bLine?.had&&!waterRoute.training.state.pilot&&!waterRoute.training.state.flow)waterRoute.use(false)
  travelState.circuit=null;scene.fog=null;build(screenState.stage)
  travelState.inside=false;release();document.body.classList.remove('inside','flight')
  orbit.enabled=!['side','measure','hatch'].includes(screenState.mode)
  if(camera.view.fullWidth!==innerWidth||camera.view.fullHeight!==innerHeight)frame(screenState.mode)
  wake()
 }
 $('cycle').onclick=()=>{lock.action();wake()}
 $('home').onclick=()=>{
  if(!lock.outside())return
  if(air.auto){
   if(air.leg!=='对准入口'||Math.hypot(person.z,air.height)>=36)lock.stop()
  }else air.auto=true
  wake()
 }
 $('tour').onclick=()=>{
  if(!lock.outside())return
  if(air.auto)lock.stop()
  else {air.tour=true;air.auto=true}
  wake()
 }
 $('destination').onclick=()=>{lock.select();wake()}
 $('look').onclick=()=>{cameraState.yaw=Math.atan2(-person.z,300-person.x);cameraState.pitch=-Math.atan2(air.height,Math.hypot(person.z,300-person.x));wake()}
 for(const [id,d] of [['up',1],['down',-1]]){
  $(id).onpointerdown=e=>{e.currentTarget.setPointerCapture(e.pointerId);controls.vertical=d;wake()}
  $(id).onlostpointercapture=()=>controls.vertical=0
 }
 $('door').onclick=()=>{if(lock.near())lock.action();else lift.door();wake()}
 $('ride').onclick=()=>{if(portOps.inside()||atO1())return;if(xport.aboard())xport.ride();else if(backup.aboard())backup.ride();else if(atRing())tram.ride();else if(!lock.near()&&!inService()&&!inDock())lift.ride();wake()}
 $('locate').onclick=()=>{
  if(!onBridge(person)||travelState.seated)return
  chooseRoute('upper')
  if(!late.stations.guide.walking)late.stations.guide.toggle()
 }
 $('face').onclick=()=>{cameraState.yaw=Math.PI;cameraState.pitch=0;wake()}
 $('control').onclick=()=>{if(onBridge(person))$('spin').click()}
 $('seat').onclick=()=>{
  if(!travelState.seated&&pressure.s.id==='BR')return
  if(!onBridge(person)||Math.hypot(person.x-93.86,person.z-1.01)>1.12)return
  travelState.seated=!travelState.seated
  if(travelState.seated){cameraState.yaw=Math.PI+.106;cameraState.pitch=-.143}
  wake()
 }
 const inHall=()=>atRing()&&rail.offset===90&&!rail.moving&&person.z>=97.15
 const inWarehouse=()=>inHall()&&aft()&&person.z>=103
 $('rackCheck').onclick=()=>{
  if(!inWarehouse()||pressure.s.id==='R02')return
  const id=bayAt(localX())
  rail.scanBay=id;rail.refreshStock=true
  cameraState.yaw=Math.atan2(109.8-person.z,bayX(id)-localX());cameraState.pitch=-.2;wake()
 }
 const cabin=()=>atRing()&&!aft()&&rail.offset===90&&Math.abs(localX())>8&&Math.abs(localX())<24
 const currentRoom=()=>cabin()&&roomAt(localX(),person.z-100)
 $('bearing').onclick=()=>{
  if(!inHall()&&!cabin())return
  const room=currentRoom()
  if(inWarehouse()){
   cameraState.yaw=Math.atan2((Math.abs(localX())<.94?100:104.25)-person.z,-localX())
  }else if(!room&&(aft()||localX()>7||localX()<=-24)){
   cameraState.yaw=Math.abs(localX())<1.5?-Math.PI/2:localX()>0?Math.PI:0
  }else if(room)cameraState.yaw=Math.atan2(100+room.side*1.8-person.z,HUB+room.x-person.x)
  else if(cabin())cameraState.yaw=Math.atan2(100-person.z,HUB-7.95-person.x)
  else if(Math.cos(cameraState.yaw)<-.9)cameraState.yaw=Math.atan2(96.5-person.z,HUB-person.x)
  else cameraState.yaw=Math.atan2(100-person.z,HUB-8-person.x)
  cameraState.pitch=0;wake()
 }
 $('lights').onclick=()=>{if(cabin()){rail.night=!rail.night;wake()}}
 $('locker').onclick=()=>{
  const room=currentRoom()
  if(!room)return
  const i=room.id-1
  rail.lockers[i]=!rail.lockers[i]
  const dz=room.side*locker.front+100-person.z,dx=HUB+room.x+locker.x-person.x
  if(room.side*dz>0){
   cameraState.yaw=Math.atan2(dz,dx)
   cameraState.pitch=Math.atan2(-.32,Math.hypot(dx,dz))
  }
  wake()
 }
 $('reverse').onclick=()=>{skyLift.track=false;cameraState.yaw+=Math.PI;cameraState.pitch=0;wake()}
 for(const [id,d] of [['back',-1],['forward',1]]){
  $(id).onpointerdown=e=>{e.currentTarget.setPointerCapture(e.pointerId);controls.held=d;wake()}
  $(id).onlostpointercapture=()=>controls.held=0
 }
 window.addEventListener('blur',()=>{release();late.stations.guide.stop()})
 window.addEventListener('keydown',e=>{
  if($('returnSlots').open||['routeFind','routeGroup'].includes(e.target?.id))return
  if(monitor.duty()&&e.code==='Escape'&&monitor.walking()&&!mission.paused()){
   $('mapBox').classList.remove('big');release();return
  }
  if(travelState.onFloor&&!['KeyW','KeyA','KeyS','KeyD','ShiftLeft','ShiftRight','KeyM'].includes(e.code))return
  if(monitor.duty()?.follow&&['KeyW','KeyA','KeyS','KeyD'].includes(e.code))monitor.follow(false)
  if(monitor.active()&&!travelState.onFloor&&!monitor.walking()){
   e.preventDefault()
   if(e.code==='Escape')monitor.duty()?monitor.follow(false):monitor.close()
   return
  }
  if(landing.alive()){e.preventDefault();landing.key(e);return}
  if(!travelState.inside||mission.paused())return
  if(!boat.pilot()&&!mission.active()&&!e.repeat){
   if(['KeyE','KeyR','KeyT','KeyF','KeyG'].includes(e.code))travelState.arrivalLook=null
   if(e.code==='KeyN'){$('travelKey').click();wake();return}
   if(e.code==='KeyK'&&late.stations.guide.target){late.stations.guide.toggle();wake();return}
   if(['KeyW','KeyA','KeyS','KeyD','KeyR','KeyF','KeyT','Space','KeyQ'].includes(e.code))late.stations.guide.stop()
  }
  if(e.code==='KeyG'&&e.shiftKey&&!e.repeat&&!boat.pilot()&&late.stations.forge.local){
   e.preventDefault();late.stations.hf.show(true);return
  }
  if(e.code==='KeyU'&&e.shiftKey&&!e.repeat&&!boat.pilot()&&late.stations.dm.local()){
   e.preventDefault();late.stations.dm.show(true,({'EX-01':'load',window:'load',C01:'load',Q01:'qc',freight:'mill',depot:'rack',rack4:'rack',E02:'filter'})[late.stations.dm.local()]);return
  }
  if(e.code==='KeyU'&&!e.repeat&&!boat.pilot()&&late.stations.fl.local()){
   e.preventDefault();late.stations.fl.show(true,({labWater:'lab',shopWater:'path',B1:'end',depot:'cargo',rack4:'cargo'})[late.stations.fl.local()]);return
  }
  if(e.code==='KeyV'&&!e.repeat&&!boat.pilot()&&late.stations.pl.local()){e.preventDefault();return}
  if(!e.repeat&&!late.stations.flagDesk.open()&&onBridge(person)&&!boat.pilot()){
   if(e.code==='KeyH'){e.preventDefault();late.stations.projection.action('fold');wake();return}
   if(e.code==='KeyE'&&nearTable(late.stations.position())){e.preventDefault();late.stations.flagDesk.show('holo');return}
  }
  if(e.code==='KeyE'&&!e.repeat&&escape.local()&&escape.ride()){e.preventDefault();return}
  if(e.code==='KeyE'&&!e.repeat&&late.stations.hx.local()){e.preventDefault();return}
  if(e.code==='KeyE'&&!e.repeat&&late.stations.dcPanel.local()){e.preventDefault();return}
  if(e.code==='KeyE'&&!e.repeat&&pm.local()){e.preventDefault();return}
  if(late.stations.portPassenger.key(e))return
  if(e.code==='KeyG'&&!e.repeat&&boat.flying()&&!mission.active()){$('surfaceGo').click();return}
  if(e.code==='KeyT'&&!e.repeat&&!$('landingSlot').hidden){$('landingSlot').click();return}
  if(e.code==='KeyU'&&!e.repeat&&flight.phase==='就座'){$('bayCam').click();return}
  if(e.code==='KeyJ'&&!e.repeat){$('inventory').click();return}
  if(e.code==='KeyZ'&&!e.repeat&&boat.flying()){$('prospect').click();return}
  if(mission.active()&&!['KeyR','Escape','KeyM'].includes(e.code))return
  if(e.code==='Space')e.preventDefault()
  if(e.key==='Escape'&&$('mapBox').classList.contains('big'))$('mapBox').classList.remove('big')
  else if(e.key==='Escape')$('exit').click()
  else if(e.code==='KeyY'&&!e.repeat&&travelState.nearWater>=0)$('waterHere').click()
  else if(e.code==='KeyM'&&!e.repeat)$('toggleMap').click()
  else if(e.code==='KeyH'&&!e.repeat&&boat.flying())$('panorama').click()
  else if(e.code==='KeyN'&&!e.repeat&&flight.seat===0)$('tailCam').click()
  else if(e.code==='KeyX'&&!e.repeat&&boat.flying())$('limit').click()
  else if(e.code==='KeyU'&&!e.repeat&&!boat.pilot()&&late.stations.fl.local()){
   e.preventDefault();late.stations.fl.show(true,({labWater:'lab',shopWater:'path',B1:'end',depot:'cargo',rack4:'cargo'})[late.stations.fl.local()]);return
  }
  if(e.code==='KeyV'&&!e.repeat&&boat.flying())$('perspective').click()
  else if(e.code==='KeyC'&&!e.repeat&&inDock())$('stow').click()
  else if(e.code==='KeyB'&&!e.repeat&&inDock())$('otherSeat').click()
  else if(e.code==='KeyF'&&!e.repeat)$(boat.pilot()?'disembark':'seat').click()
  else if(e.code==='KeyR'&&!e.repeat&&!$('flightLift').hidden)$('flightLift').click()
  else if(e.code==='KeyR'&&!e.repeat&&atO1())$('roofRide').click()
  else if(e.code==='KeyE'&&!e.repeat&&platform(person))$('shield').click()
  else if(e.code==='KeyT'&&!e.repeat&&platform(person))$('watchBoat').click()
  else if(e.code==='KeyE'&&!e.repeat&&aboardWay()&&atLabScreen(person))$('labView').click()
  else if(e.code==='KeyE'&&!e.repeat&&aboardWay()&&inShop(person))$('dispatchArm').click()
  else if(e.code==='KeyE'&&!e.repeat&&inWarehouse())$('rackCheck').click()
  else if(e.code==='KeyE'&&!e.repeat&&inDock())$('board').click()
  else if(e.code==='KeyR'&&!e.repeat&&boat.flying())$('board').click()
  else if(e.code==='KeyG'&&!e.repeat)$('control').click()
  else if(flight.seat===0&&!e.repeat&&['KeyP','KeyI','KeyL'].includes(e.code))$(({KeyP:'supply',KeyI:'drive',KeyL:'lamp'})[e.code]).click()
  else if(e.code==='KeyL'&&!e.repeat)$('lights').click()
  else if(e.code==='KeyE'&&!e.repeat)$(inService()?'inspect':currentRoom()?'locker':'door').click()
  else if(e.code==='KeyT'&&!e.repeat&&lock.outside())$('destination').click()
  else if(e.code==='KeyR'&&!e.repeat&&!$('deckLift').hidden)$('deckLift').click()
  else if(e.code==='KeyR'&&!e.repeat)$(lock.outside()?'home':'ride').click()
  else {keys.add(e.code);wake()}
 })
 window.addEventListener('keyup',e=>keys.delete(e.code))
 canvas.onpointerdown=e=>{
  controls.touchStart={x:e.clientX,y:e.clientY}
  if(travelState.inside){canvas.setPointerCapture(e.pointerId);controls.drag=[e.clientX,e.clientY]}
 }
 canvas.onlostpointercapture=()=>controls.drag=null
 canvas.onpointermove=e=>{
  if(!controls.drag)return
  late.stations.guide.stop();travelState.arrivalLook=null
  rail.delivery.lineView='';rail.delivery.follow=false;skyLift.track=false
  if(cameraState.tailCam&&(boat.flying()||flight.phase==='就座')){
   cameraState.tailYaw=clamp(cameraState.tailYaw-(e.clientX-controls.drag[0])*.006,-1.32,1.32)
   cameraState.tailPitch=clamp(cameraState.tailPitch+(e.clientY-controls.drag[1])*.006,-1,1)
   controls.drag=[e.clientX,e.clientY];wake();return
  }
  cameraState.yaw-=(e.clientX-controls.drag[0])*.005
  cameraState.pitch=clamp(cameraState.pitch+(e.clientY-controls.drag[1])*.005,-1.35,1.35)
  controls.drag=[e.clientX,e.clientY];wake()
 }

 return {inHall,inWarehouse,cabin,currentRoom}
}
