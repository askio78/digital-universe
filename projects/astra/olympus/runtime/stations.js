// Wire the operational desks to one device registry, ship clock and walk guide.
import {hologram} from '../holoControl.js'
import {holoRig} from '../holoRig.js'
import {flagshipDesk} from '../flagDesk.js'
import {shipBalance} from '../shipBalance.js'
import {zeusDesk} from '../zeusDesk.js'
import {supervisor} from '../athena.js'
import {relief} from '../zeusRelief.js'
import {commandWatch} from '../zeusDispatch.js'
import {bypassDesk} from '../bypassDesk.js'
import {mount05} from '../bypassRig.js'
import {refugeDesk} from '../refugeDesk.js'
import {drill08} from '../refugeDrill.js'
import {refugePlant} from '../refugePlant.js'
import {bypassPlant} from '../bypassPlant.js'
import {medicalDesk} from '../medicalDesk.js'
import {clinicalPeople} from '../medicalScenes.js'
import {gaiaDesk} from '../gaiaDesk.js'
import {gaiaHome} from '../gaiaHome.js'
import {ants} from '../gaiaAnts.js'
import {stock11} from '../stock11.js'
import {fold09} from '../fold09.js'
import {crewWatch} from '../gaiaCrew.js'
import {watchModels} from '../gaiaPeople.js'
import {fieldDesk} from '../fieldDesk.js'
import {hadesDesk} from '../hadesDesk.js'
import {forgeDesk} from '../forgeDesk.js'
import {forgePlant} from '../forgePlant.js'
import {oreDesk} from '../oreDesk.js'
import {orePlant} from '../orePlant.js'
import {flowDesk} from '../flowDesk.js'
import {pilotDesk} from '../pilotDesk.js'
import {walkGuide} from '../walkGuide.js'
import {travelPanel} from '../travelPanel.js'
import {hangarHud} from '../hangarHud.js'
import {hud} from '../hud.js'
import {shipWatch} from '../shipWatch.js'
import {passengerPanel,portConsole} from '../portConsole.js'
import {damagePanel} from '../damagePanel.js'
import {damageOps} from '../damageOps.js'
import {floorPosition} from '../pathfinder.js'
import {medicalPlant} from '../medicalPlant.js'
import {service12} from '../service12.js'
import {passageDesk} from '../passageDesk.js'
import {ship,stages,rings,ports,library,jets,berth,homePort} from '../hull.js'
import {$} from './session.js'

export function createStations(session,assembly,transit,freight){
 // A modal work station owns keyboard input until released. Keep
 // native select, wheel and accessibility keys on the target element.
 window.addEventListener('keydown',e=>{
  if(document.body.classList.contains('passageOn')&&e.shiftKey&&/^Key/.test(e.code)){
   e.preventDefault();e.stopImmediatePropagation()
  }
 },true)
 const {screenState,travelState,cameraState,release}=session
 const {scene,motor,engineState,command,say,renderer,camera,orbit,wake,lift,person,backup,portOps,pressure,flag,
  windows,rig,syncCabins,sections,frame,size,grid,systems,cores,build,drive}=assembly
 const {boat,flight,car,climb,xport,escape,way,repair,aboardWay,lookout,skyLift,atO1,inDock,tram,rail,clinic,
  localX,lock,inPassage,quick,usedShortcut,chooseRoute,inService,hot,visitHangar,dockEntry,landing}=transit
 const {monitor,mission,waterRoute,splitter,pipe,forgeRig,intake}=freight

 function portEntry(){
  if(!quick())return chooseRoute('pc-axis')
  if(!travelState.inside)$('enter').click()
  if(portOps.inside())return
  if(inPassage()||skyLift.moving||car.moving||climb.inside()||person.y||person.target||tram.active()||aboardWay()||atO1()&&person.z>1.2||inDock()||inService()||boat.pilot()||travelState.seated){
   say('请先回到主轴通道');return
  }
  release();rail.delivery.lineView='';rail.delivery.follow=false
  usedShortcut()
  person.x=318;person.z=.64;cameraState.yaw=-Math.PI/2;cameraState.pitch=-.06
  syncCabins();wake()
 }
 const portStop=document.createElement('button')
 portStop.textContent='L03 母港';portStop.onclick=portEntry;$('stations').append(portStop)
 const harbourHold=()=>grid.held('port')?'母港断电 · '+grid.held('port'):hot()?'请先停机并等待主机冷却':boat.pilot()||monitor.duty()?'信使号作业中':lock.exposed()?'气闸作业中':''
 portOps.setGuard(harbourHold)
 portOps.gate.connect({crew:()=>grid.powered('crew'),life:()=>grid.powered('life'),
  stop:why=>guide.stop(why)})
 const portDesk=portConsole({
  ops:portOps,scene,camera,orbit,frame,wake,say,enter:portEntry,delivery:rail.delivery,
  paused:()=>(rail.delivery.demo?waterRoute.training:mission.live).state.bLine?.trip?.paused,
  hold:harbourHold,onsite:()=>chooseRoute('safety01'),
  refit:()=>assembly.portRooms?.sync()
 })
 const portPassenger=passengerPanel({ops:portOps,safety:portDesk.safety,person,release,wake,look:y=>{cameraState.yaw=y;cameraState.pitch=0;wake()}})
 $('pcSection').onclick=()=>{frame('insidePlan');sections.port()}
 $('portEntry').onclick=portEntry
 $('liveHangarPlan').onclick=()=>$('hangars').click()
 $('livePortPlan').onclick=$('hbBuilt').onclick=()=>$('portC').click()
 $('portKit').onclick=()=>{
  $('portC').click()
  $('pcRefit').open=true
  if($('pcPanel').hidden)$('pcToggle').click()
 }
 const flightDesk=hangarHud({
  boat,model:berth.hangars,scene,frame,camera,orbit,enter:visitHangar,board:dockEntry,
  section:b=>{frame('insidePlan');sections.hangar(b)},
  occupied:()=>!!monitor.duty()||mission.active(),release,wake,
  focus(shot){
   for(const o of stages[2])o.visible=!['overview','axial','cargo'].includes(shot)
   for(const o of stages[3])o.visible=shot!=='axial'
  }
 })
 $('hangarEntry').onclick=()=>visitHangar(boat.desk.s.home.d)
 window.addEventListener('resize',size)
 build(4);size()
 const position=()=>floorPosition(trafficState)
 const ore=orePlant({live:mission.live,grid,pressure,orders:waterRoute,monitor,rings,drive,rail,wake,
  home:()=>boat.s.berth.id,canUnload:()=>boat.s.locked&&boat.s.power==='断电'&&!boat.s.hatch&&!boat.s.link&&!boat.s.open&&!mission.batch()})
 const forge=forgePlant({live:mission.live,grid,pressure,repair,wake,station:()=>{
  if(!travelState.inside||boat.pilot()||lock.outside())return ''
  const p=position(),map=guide.current()
  return ['forgeDuty','forgeMill','forgeWatch','LC-01','M02','O2','room1'].find(id=>{
   const n=map.nodes.get(id);return n&&n.plane===p.plane&&Math.hypot(n.x-p.x,n.z-p.z)<1.12
  })||''
 }})
 const crew=crewWatch(()=>guide.current(),pressure,{lift,backup,
  power:()=>grid.powered('crew'),occupied:k=>medical.run?.step()?.edge===k||k==='ring'&&(medical.front04.s.car||medical.front04.cabin.s.busy)||
   (k==='ring'?rail.moving:k==='lift'?person.y!==person.target:k==='hangar'?climb.motion():k==='cross'&&!!escape.state.trip)})
 crew.add(5,true)
 const showCrew=watchModels(scene,crew,()=>portOps.s.fit)
 const antsOnBoard=ants(crew,{power:()=>grid.powered('shop')&&grid.main(),alarm:()=>!!pressure.s.id,
  request:()=>travelState.inside&&rail.offset===90&&rail.hub===201&&Math.abs(localX()-31.5)<3.6,
  busy:()=>!!monitor.duty()||!!mission.batch()||!!waterRoute.active})
 const homeWatch=gaiaHome({crew,ants:antsOnBoard,grid,dc:pressure,chart:()=>guide.current(),escape})
 const medical=medicalPlant({chart:()=>guide.current(),crew,dc:pressure,fleet:antsOnBoard,clinic,climb,rail,phase:()=>drive[0]?rings[0].rotation.x:NaN,clock:()=>homeWatch.s.seconds,grid,position,
  occupied:k=>k!=='walk'&&([...crew.cars.values()].some(a=>a.leg?.kind===k)||
   (k==='ring'?rail.moving||tram.aboard():k==='hangar'?climb.motion():k==='cross'&&!!escape.state.trip))})
 flag.custody.setDuty(a=>!medical.q.bed&&!medical.s.waiting&&!medical.s.training&&
  !medical.s.order06&&!medical.s.order07&&(a.order02||medical.board.eligible(a.i))&&!(antsOnBoard.s.job&&!antsOnBoard.s.job.done&&!antsOnBoard.s.job.drill&&
   (antsOnBoard.s.job.operator===a.i||antsOnBoard.s.job.kind==='alert'&&a.i===7)))
 homeWatch.s.medical={hold:medical.hold,checkpoint:medical.checkpoint,validate:medical.validate,restore:medical.restore}
 const bypass=bypassPlant({chart:()=>guide.current(),crew,dc:pressure,way,grid,position,medical,hot})
 const show05=mount05(scene,bypass)
 const refuge=refugePlant({chart:()=>guide.current(),crew,dc:pressure,bypass,xport,grid,position,medical,hot})
 refuge.training=kind=>drill08(guide.current(),kind)
 homeWatch.s.bypass=()=>portOps.gate.reserved()?'10 · 登舰接回未清场':pressure.service12?.hold()||refuge.hold()||bypass.hold()
 const fold=fold09({position,crew,dc:pressure,grid,boat,fleet:antsOnBoard,medical})
 const devices={fold,refuge,bypass,flag,windows,cores,medical,gaia:homeWatch,ants:antsOnBoard,crew,escape,forge,ore,pipe,intake,xport,pressure,backup,position,grid,monitor,mission,rail,rings,drive,lock,lift,tram,boat,climb,portOps,lookout,way,repair,motor,waterRoute,
  panel:()=>travelState.inside?'舰内':'总装与工作台',lighting:()=>scene.children.filter(o=>o.isLight&&o.visible&&o.intensity>0).length+' 组场景灯'}
 const trimBook=devices.balance=shipBalance(devices,systems,ports,library,jets)
 const watch=shipWatch(devices)
 const trafficState={
  escape,intake,xport,pressure,backup,position,grid,mission,landing,rings,person,rail,boat,portOps,climb,lift,lock,skyLift,tram,lookout,monitor,systems,hot,seated:()=>travelState.seated,
  face(aim){travelState.arrivalLook=aim;wake()},
  prepare(){
   travelState.arrivalLook=null;release();travelState.circuit=null;skyLift.track=rail.delivery.follow=false;rail.delivery.lineView=''
   if(monitor.duty()?.follow)monitor.follow(false)
  }
 }
 const localDesk=fieldDesk({person,boat,lock,monitor,mission,waterRoute,inside:()=>travelState.inside,wake})
 const guide=walkGuide(trafficState)
 devices.watch=watch;devices.chart=()=>guide.current()
 devices.stock=stock11(devices)
 devices.service=service12(devices)
 devices.inside=()=>travelState.inside
 const athena=supervisor(devices)
 const zeus=devices.zeus=commandWatch(devices,athena)
 const changeWatch=relief(devices,zeus)
 const gaia=gaiaDesk({renderer,watch,home:homeWatch,crew,fleet:antsOnBoard,escape,guide,chooseRoute,release,wake,dc:pressure,position,inside:()=>travelState.inside})
 const asDesk=medicalDesk({renderer,watch,home:homeWatch,medical,guide,chooseRoute,release,wake,inside:()=>travelState.inside})
 const zaDesk=zeusDesk({scene,renderer,d:devices,change:changeWatch,chooseRoute,release,guide,wake,
  available:()=>travelState.inside&&!boat.pilot()&&!gaia.open()&&!asDesk.open()&&!hf.open()&&!mission.active()&&!monitor.active()})
 $('zaEntry').onclick=$('zaOn').onclick=()=>zaDesk.show()
 const showCarry=clinicalPeople(scene,medical,()=>portOps.s.fit)
 $('medEntry').onclick=()=>asDesk.show('intake',false)
 $('medOn').onclick=()=>asDesk.show('intake',true)
 $('gaiaEntry').onclick=()=>gaia.show()
 $('gaiaOn').onclick=()=>gaia.show()
 const projection=devices.projection=hologram(devices)
 const projector=holoRig(scene,ship,devices,systems)
 const flagDesk=flagshipDesk({projection,command,flag,windows,scene,renderer,dc:pressure,grid,watch,lift,guide,route:chooseRoute,position,wake,release,inside:()=>travelState.inside,seated:()=>travelState.seated,
  available:()=>!boat.pilot()&&!mission.active()&&!monitor.active()&&!gaia.open()&&!asDesk.open()&&!zaDesk.open()})
 $('flagEntry').onclick=$('flagOn').onclick=()=>flagDesk.show('capt')
 const damage=damageOps(trafficState,guide,()=>{if(!travelState.inside)$('enter').click()})
 const nav=travelPanel(guide,trafficState,wake,quick,({block,site},dest)=>{
  if(block){say(block);return}
  syncCabins()
  ;[cameraState.yaw,cameraState.pitch]=site.look
  travelState.arrivalLook=null
  if(site.plane==='R02')rail.liveStock=rail.delivery.demo?waterRoute.training:mission.live
  say('已传送 · '+(site.id===dest.id?dest.name:dest.id==='P3'?'动力间 · 需入口登记':'EX-01 登艇廊')+(site.label==='传送'?'':' · '+site.label))
 })
 const hf=forgeDesk({plant:forge,renderer,rig:forgeRig,guide,release,wake,chooseRoute,repair})
 const dm=oreDesk({plant:ore,renderer,position,inside:()=>travelState.inside,guide,wake,release,chooseRoute})
 const fl=flowDesk({plant:splitter,orders:waterRoute,renderer,position,inside:()=>travelState.inside,guide,wake,release,chooseRoute})
 const pl=pilotDesk({camera,orbit,pipe,orders:waterRoute,grid,live:mission.live,position,inside:()=>travelState.inside,wake,frame,chooseRoute,guide})
 $('plFeature').onclick=$('plPlanLink').onclick=$('plFromChart').onclick=()=>$('pilotRun').click()
 const hx=hadesDesk({camera,orbit,intake,waterRoute,pressure,person,xport,grid,wake,inside:()=>travelState.inside,frame,chooseRoute,guide,live:mission.live})
 $('hxFeature').onclick=$('hxPlan').onclick=()=>$('x02').click()
 const dcPanel=damagePanel({pressure,rig,grid,backup,position,guide,damage,frame,wake,climb,say,camera,orbit,state:trafficState,
  inside:()=>travelState.inside,enter:()=>{if(!travelState.inside)$('enter').click()},
  canUse:()=>!boat.pilot()&&!mission.active()&&!landing.alive()&&(!monitor.active()||monitor.walking())&&(travelState.inside||['all','bow','aft','mid','side','drydock','hatch','measure'].includes(screenState.mode))})
 $('dcFeature').onclick=()=>$('pressure').click()
 $('stationEntry').onclick=()=>{if(!travelState.inside)$('enter').click();if($('travel').hidden)$('travelKey').click();$('padsAll').click()}
 const deskAvailable=()=>!document.body.classList.contains('passageOn')&&!boat.pilot()&&!mission.active()&&!monitor.active()&&!gaia.open()&&!asDesk.open()&&!zaDesk.open()&&!flagDesk.open()&&!hf.open()&&!dm.open()&&!fl.open()&&!document.querySelector('dialog[open]')
 const rfDesk=refugeDesk({renderer,guide,watch,live:refuge,damage,release,wake,position,available:()=>deskAvailable()&&!byDesk.open()})
 const byDesk=bypassDesk({renderer,guide,watch,bypass,damage,release,wake,position,available:()=>deskAvailable()&&!rfDesk.open()})
 const psDesk=passageDesk({renderer,harbour:homePort.world,guide,watch,homeWatch,devices,medical,crew,grid,position,release,wake,
  available:()=>deskAvailable()&&!rfDesk.open()&&!byDesk.open(),
  link(k,mode='live'){
   if(k==='pmwait'){chooseRoute('grid');guide.post12();if(!guide.walking)guide.toggle();return}
   if(k==='r02post'){chooseRoute('R02');guide.post11();if(!guide.walking)guide.toggle();return}
   if(['pc-axis','ship0','ship1','ship2','check0','check1','safety01','engine','P3','grid','P01','S01','LC-01','B1','Q01','C01','R02','depot','rack4','E02'].includes(k)){chooseRoute(k);if(!guide.walking)guide.toggle();return}
   if(k==='flag')return flagDesk.show('gate')
   if(k==='za')return zaDesk.show()
   if(['01','02','03','04','09','10','11','12'].includes(k))return psDesk.show(k,'live')
   if(k==='08')return rfDesk.show(mode)
   if(k==='05')return byDesk.show(mode)
   if((k==='06'||k==='07')&&mode!=='live')return asDesk.show(k+mode,false)
   asDesk.show(k==='06'?'transfer':k==='07'?'lock':'intake',true)
  }})
 $('psEntry').onclick=$('psOn').onclick=()=>psDesk.show()
 $('rfEntry').onclick=$('rfOn').onclick=()=>rfDesk.show()
 $('bpEntry').onclick=$('bpOn').onclick=()=>byDesk.show()
 const updateHud=hud({pipe,intake,watch,pressure,rail,lock,boat,portOps,waterRoute,repair,engine:engineState,drive,rings,mission,flight,assembled:()=>travelState.inside?4:screenState.stage,release})

 return {portEntry,portDesk,portPassenger,flightDesk,position,ore,forge,showCrew,antsOnBoard,devices,trimBook,
  watch,trafficState,localDesk,guide,gaia,asDesk,zaDesk,showCarry,projection,projector,flagDesk,nav,hf,dm,
  fl,pl,hx,dcPanel,updateHud,changeWatch,zeus,crew,medical,homeWatch,damage,refuge,rfDesk,bypass,byDesk,show05,psDesk}
}
