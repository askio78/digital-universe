// Use the live ship for boarding, module selection and arrival at stations.
import {rescueWay} from '../escape.js'
import {rescueRig} from '../rescueRig.js'
import {deckLayer,wellLayer,trackLayer,outerLayer} from '../hadesInterior.js'
import {hadesTransit} from '../hadesTransit.js'
import {crewAccess,activeSides} from '../hangarCrew.js'
import {label as hangarLabel,levels,hoists} from '../hangars.js'
import {observation,above,lobby,shaftX} from '../lookout.js'
import {inspectionRun,inShop} from '../maintenance.js'
import {atLabScreen} from '../analysisRoom.js'
import {walkway,inWay} from '../crewWay.js'
import {surface} from '../surface.js'
import {sortie} from '../sortie.js'
import {p3Panel} from '../p3Panel.js'
import {bays,power,thermal,inTunnel} from '../engineering.js'
import {gravity} from '../loop.js'
import {speed} from '../rotation.js'
import {transfer} from '../transfer.js'
import {airlock,PORT} from '../eva.js'
import {jumpHold} from '../jumpPads.js'
import {inspectionLayer} from '../pressureRig.js'
import {connectSafety} from '../damageOps.js'
import {onBridge,X} from '../lift.js'
import {isolation} from '../medicalIsolation.js'
import {plantLayer} from '../powerDeck.js'
import {crewHall,ship,rings,ports,library,mounts,berth} from '../hull.js'
import {stops} from '../interior.js'
import {$} from './session.js'

export function createTransit(session,assembly,late){
 const {screenState,travelState,cameraState,release}=session
 const {scene,motor,engineState,say,renderer,wake,person,portOps,pressure,syncCabins,frame,grid,eng,systems,
  syncRadiators,load,build,drive}=assembly

 const boat=sortie(person,portOps.safeRadius),flight=boat.s,car=boat.car
 berth.works.sync(car)
 const climb=crewAccess(person,boat,pressure)
 connectSafety(pressure,boat,portOps)
 berth.access.move(climb.cars)
 const xport=hadesTransit(person,pressure),escape=rescueWay(person,pressure),way=walkway(xport,escape),repair=inspectionRun()
 pressure.escape=escape
 const rescueView=rescueRig(crewHall.root,escape,person)
 crewHall.syncShop(way.doors,repair.pose)
 $('dispatchArm').onclick=()=>{
  if(pressure.s.id!=='M02'&&grid.powered('shop')&&aboardWay()&&inShop(person)&&repair.start())wake()
 }
 $('labView').onclick=()=>{if(atLabScreen(person)){screenState.labDetail=!screenState.labDetail;wake()}}
 const aboardWay=()=>!lock.outside()&&inWay(person)
 const lookout=observation(),skyLift=lookout.s
 crewHall.syncRoof(skyLift)
 const atO1=()=>!lock.outside()&&(above(person)||lobby(person))
 const dockNear=()=>!xport.here()&&!portOps.inside()&&!atO1()&&!aboardWay()&&!lock.outside()&&(boat.near()||climb.inside())
 const inDock=()=>dockNear()&&(boat.active()||climb.inside())
 berth.update(flight,boat.desk)
 const tram=transfer(person),rail=tram.s
 const clinic=rail.clinic=isolation()
 const aft=()=>rail.hub===431
 const ringAngle=()=>rings[aft()?1:0].rotation.x
 const localX=()=>person.x-rail.hub+rail.shift
 const onDeck=()=>atRing()&&rail.offset===90&&!rail.moving&&person.z>=97.15
 const atRing=()=>!lock.outside()&&!inPassage()&&tram.near()
 const evaHold=()=>pressure.zone()?.air===air.side||!grid.main()||!grid.powered('crew')||hot()||!!late.freight.monitor.duty()||boat.pilot()||!!portOps.sim.queue.length
 const lock=airlock(person,portOps.safeRadius,evaHold,d=>pressure.zone()?.air===d,{dc:pressure,grid}),air=lock.s
 const inPassage=()=>lock.outside()||(lock.near()&&Math.abs(person.z)>1.2)
 for(const m of scene.children.filter(m=>m.isLight))for(const layer of [1,15,16,17,18,19,20,21,27,plantLayer,inspectionLayer,deckLayer,wellLayer,trackLayer,outerLayer,31])m.layers.enable(layer)
 // Legacy deep links can select a starting scene while the page is loading.
 // From then on the default is continuous travel, including job shortcuts.
 const quick=()=>travelState.loadingEntry||$('allowJump').checked&&!jumpHold(late.stations.trafficState)
 function usedShortcut(){
  if(!travelState.loadingEntry)late.stations.nav.markQuick()
 }
 function chooseRoute(id){
  travelState.arrivalLook=null
  if(!travelState.inside)$('enter').click()
  late.stations.guide.select(id)
  wake()
 }
 function spawn(){
  person.x=X;person.z=-1.18;cameraState.yaw=Math.PI/2;cameraState.pitch=.085;wake()
 }
 function jump(i){
  if(!quick())return chooseRoute('ax'+stops[i][0])
  if(portOps.inside()){say('请先乘 L03 返回主轴并走出升降舱');return}
  if(aboardWay()){say("请沿 G01 返回主轴");return}
  if(inDock()){say('请先返回母舰轴向通道');return}
  if(inService()){say('请先退回轴向通道');return}
  if(atRing()&&tram.active()){say('请先乘接驳舱返回轴向通道');return}
  if(inPassage()){say('请先复压并走回轴向通道');return}
  if(person.y||person.target){say('请先返回通道层');return}
  usedShortcut()
  person.x=stops[i][0];person.z=i?-1.1:-1.18
  cameraState.yaw=Math.PI/2;cameraState.pitch=i?.025:.085;wake()
 }
 stops.forEach(([,name],i)=>{
  const btn=document.createElement('button');btn.textContent=name;btn.onclick=()=>jump(i)
  $('stations').append(btn)
 })
 function platformNotice(slots){
  const changes=slots.some((id,i)=>i>=2&&id==='DK-04'&&systems.slots[i]!==id)
  return !changes||confirm('DK-04 为任务选装平台，腹挂后会遮挡母港中孔。保留 B1 浓液回运线。确认本次装配？')
 }
 function applySlots(slots){
  if(late.freight.mission.live.oreCargo||late.freight.mission.batch()){say('物资处理期间请保持当前配装');return false}
  if(portOps.inside()){say('10 · 请先乘 L03 回到主轴再配装');return false}
  if(portOps.sim.queue.length){say('母港调度中 · 请待泊位停稳后配装');return false}
  if(!eng.install(slots,lock.outside()?{x:0,y:0,z:0}:person))return false
  load(systems.slots);build(4);frame('mid')
  return true
 }
 const selects=ports.map((port,i)=>{
  const label=document.createElement('label'),select=document.createElement('select')
  label.textContent=port.id+'　'+(i<2?'背部':'腹部')+'　'+port.x+' 米'
  select.add(new Option('空位 · 封闭',''))
  for(const m of library)select.add(new Option(m.title+'　'+m.id,m.id))
  label.append(select);$('slots').append(label)
  return select
 })
 $('outfit').onclick=()=>{
  selects.forEach((el,i)=>el.value=systems.slots[i]||'')
  $('blocked').textContent=lock.outside()||!inService()?'DK-04 可按任务加装 · 常规留空两处腹挂锁座':bays[eng.occupied(person)].name+' 有人值守'
  $('fitting').showModal()
 }
 $('applyFit').onclick=()=>{
  const slots=selects.map(el=>el.value||null)
  if(!platformNotice(slots))return
  if(!applySlots(slots)){
   $('blocked').textContent='有人正在检修，不能替换或拆除该模块。方案未更改。'
   return
  }
  $('fitting').close();say('配装已更新 · 检修通路已同步')
 }
 $('exportFit').onclick=()=>{
  const a=document.createElement('a')
  a.href=URL.createObjectURL(new Blob([JSON.stringify({schema:'astra-680/k1',slots:systems.slots})],{type:'application/json'}))
  a.download='Olympus-K1.json';a.click();setTimeout(()=>URL.revokeObjectURL(a.href),2000)
 }
 const inService=()=>!lock.outside()&&eng.occupied(person)>=0
 const inDriveHall=()=>!lock.outside()&&inTunnel(person)
 const hot=()=>engineState.phase!=='待机'
 const outboundBlock=()=>portOps.gate.reserved()?'10 · 请先接回登舰人员':late.freight.mission.live.oreCargo?'矿物工单 · 保留艇位':late.freight.mission.batch()?'请等待物资批次结算':grid.held('cargo')?'起飞供电 · '+grid.held('cargo'):hot()?'主机未冷却':lock.exposed()?'气闸作业中':portOps.sim.queue.length?'母港正在调度':boat.desk.reason(boat.desk.s.home)||boat.desk.reason(boat.desk.s.target)
 const serviceP3=p3Panel({motor,ship,ready:()=>grid.powered('drive')&&pressure.s.id!=='PM',wake})
 const ignitionBlocked=()=>portOps.gate.reserved()||pressure.service12?.inhibit()||late.stations?.refuge?.active()||late.stations?.bypass?.active()||motor.held()||pressure.s.id==='PM'||!grid.powered('drive')||!!portOps.sim.queue.length||!!late.freight.monitor.duty()||inDriveHall()||lock.exposed()||(boat.pilot()&&(flight.phase!=='就座'||flight.power!=='断电'))
 $('throttle').oninput=e=>{engineState.target=Number(e.target.value);wake()}
 $('ignite').onclick=()=>{motor.toggle(ignitionBlocked());if(engineState.phase==='预热')screenState.checked=0;wake()}
 $('tunnel').onclick=()=>{
  if(inDriveHall())cameraState.yaw=Math.PI
  else cameraState.yaw=Math.atan2(8-person.z,526.66-person.x)
  cameraState.pitch=0;wake()
 }
 let panelKey=''
 function enginePanel(){
  const panel=$('propulsion'),s=engineState
  const powerRoom=travelState.inside&&inService()&&eng.occupied(person)===power
  const show=travelState.inside?(onBridge(person)||powerRoom):(screenState.mode==='aft'||screenState.mode==='prometheus')&&screenState.stage>=3
  if(panel.hidden===show)panel.hidden=!show
  serviceP3(show&&!late.stations.flagDesk.open())
  if(!show)return
  const blocked=ignitionBlocked()
  const key=[motor.held(),s.phase,s.target,Math.round(s.output),Math.round(s.heat*100),blocked,systems.loop,thermal(systems),grid.held('drive')].join('/')
  if(key===panelKey)return
  panelKey=key
  $('phase').textContent=s.phase
  $('setpoint').textContent=s.target+'%'
  $('actual').textContent=Math.round(s.output)+'%'
  $('warm').value=s.heat
  $('ignite').disabled=s.phase==='冷却'||(!hot()&&blocked)
  $('ignite').textContent=s.phase==='冷却'?'冷却中':hot()?'停机':motor.held()?'故障联锁':grid.held('drive')?'供电联锁':blocked?'检修联锁':'预热点火'
  $('heatNote').textContent=motor.held()?'主推故障 · 检修复测后解锁':grid.held('drive')?grid.held('drive')+' · 查看配电':late.freight.monitor.duty()?'信使号联运中':portOps.sim.queue.length?'母港作业中':portOps.gate.reserved()?'10 · 登舰接回中':pressure.service12?.busy()?'12 · 检修工单未复点':blocked?'人员未撤离':thermal(systems)+' · '+(hot()?'检修门锁定':pressure.service12?.problem(false)||'检修须登记')
 }
 $('permit12').onclick=()=>{
  const m=pressure.service12
  if(!m?.active()){
   if(m?.act('solo'))screenState.checked=0
   else say(m?.s.issue||'检修台未就绪')
  }else late.stations.psDesk.show('12','live')
  wake()
 }
 $('inspect').onclick=()=>{
  if(inDriveHall()){
   if(person.x>611&&screenState.checked<3){
    const unit=ship.getObjectByName('推进器 '+(screenState.checked+1))
    if(unit?.children[0]?.name==='P3 / 0'+(screenState.checked+1)&&!hot()&&pressure.service12?.inspect(screenState.checked))screenState.checked++
    wake()
   }
   return
  }
  if(inService()){eng.act(person,mounts.map(m=>m.children[0]?.name));syncRadiators();wake()}}
 $('toggleMap').onclick=()=>{screenState.showMap=!screenState.showMap;$('mapBox').classList.remove('big');wake()}
 $('mapBox').onclick=()=>$('mapBox').classList.toggle('big')
 function visit(side){
  if(!quick())return chooseRoute(side>0?'P01':'S01')
  if(portOps.inside())return
  if(!aboardWay()&&!inDock()&&!inService()&&!person.y&&!person.target&&!inPassage()&&!(atRing()&&tram.active())){
   usedShortcut()
   air.side=air.target=side;person.x=PORT;person.z=-1.12*side;cameraState.yaw=side*Math.PI/2;cameraState.pitch=.14;wake()
  }
 }
 for(const d of [1,-1]){
  const shortcut=document.createElement('button')
  shortcut.textContent=d>0?'左舷气闸':'右舷气闸'
  shortcut.onclick=()=>visit(d)
  $('stations').append(shortcut)
  $(d>0?'eva':'starboard').onclick=()=>{$('enter').click();visit(d)}
 }
 const roofStop=document.createElement('button')
 roofStop.textContent='O1 坞顶梯'
 roofStop.onclick=()=>{
  if(!quick())return chooseRoute('O1')
  if(portOps.inside())return
  if(aboardWay()||inDock()||inService()||person.y||person.target||inPassage()||skyLift.moving||atRing()&&tram.active())return
  usedShortcut()
  person.x=shaftX;person.z=-.68;cameraState.yaw=Math.PI/2;cameraState.pitch=0;wake()
 }
 $('stations').append(roofStop)
 $('roofEntry').onclick=()=>{$('enter').click();roofStop.click()}
 $('roofRide').onclick=()=>{if(atO1())lookout.ride(person);wake()}
 $('shield').onclick=()=>{skyLift.closed=!skyLift.closed;wake()}
 $('watchBoat').onclick=()=>{skyLift.track=!skyLift.track;wake()}
 const gateStop=document.createElement('button')
 gateStop.textContent='G01 外廊'
 gateStop.onclick=()=>{
  if(!quick())return chooseRoute('g313')
  if(portOps.inside())return
  if(aboardWay()||inDock()||inService()||person.y||person.target||inPassage()||atRing()&&tram.active())return
  usedShortcut()
  person.x=313;person.z=0;cameraState.yaw=-Math.PI/2;cameraState.pitch=0;wake()
 }
 $('stations').append(gateStop)
 function hallShortcut(){
  return inDock()&&climb.inside()&&[0,...levels].includes(person.y)&&!climb.cars.some(a=>a.trip?.ride)&&!boat.pilot()&&Math.abs(person.z)<45.5
 }
 function visitHangar(d){
  if(!quick())return chooseRoute((d>0?'HL':'HR')+'lift0')
  if(!travelState.inside)$('enter').click()
  if(!activeSides.includes(d)||!hallShortcut()&&(inPassage()||skyLift.moving||car.moving||person.y||person.target||tram.active()||aboardWay()||atO1()&&person.z>1.2||inDock()||inService()||boat.pilot()||portOps.inside()||travelState.seated)){
   say('请先回到主轴通道');return
  }
  release();rail.delivery.lineView='';rail.delivery.follow=false
  usedShortcut()
  person.y=person.target=0;person.x=hoists[0];person.z=.43*d;cameraState.yaw=d*Math.PI/2;cameraState.pitch=0
  syncCabins();wake()
 }
 for(const d of activeSides){
  const button=document.createElement('button')
  button.textContent=hangarLabel(d)+'机库';button.onclick=()=>visitHangar(d)
  $('stations').append(button)
 }
 const otherLevel=()=>person.y===levels[1]?levels[0]:levels[1]
 $('flightLift').onclick=()=>{if(climb.ride(person.y?0:levels[0])){release();wake()}}
 $('levelSwitch').onclick=()=>{if(climb.ride(otherLevel())){release();wake()}}
 function dockEntry(){
  if(!quick())return chooseRoute('gangway')
  if(!travelState.inside)$('enter').click()
  if(boat.pilot()||boat.present()&&Math.abs(person.z)>=45.5)return
  if(late.freight.monitor.duty()||!hallShortcut()&&(inPassage()||skyLift.moving||car.moving||climb.inside()||person.y||person.target||tram.active()||aboardWay()||atO1()&&person.z>1.2||inDock()||inService()||portOps.inside()||travelState.seated)){
   say('请在主轴通道、信使号停泊后进入');return
  }
  release();rail.delivery.lineView='';rail.delivery.follow=false
  const b=boat.desk.s.home
  usedShortcut()
  Object.assign(person,{x:b.x,y:b.y,target:b.y,z:b.d*49.1})
  cameraState.yaw=b.d*Math.PI/2;cameraState.pitch=-.01;syncCabins();wake()
 }
 $('dockEntry').onclick=dockEntry
 const landing=surface(berth,renderer,flight,release,wake)
 $('surfaceGo').onclick=()=>{
  if(!late.freight.mission.active()&&boat.flying()){
   if(flight.phase==='绕舰巡航')boat.orbit()
   landing.start(false)
  }
 }
 function ringStatus(){
  const status=$('ringStatus')
  if(!atRing()){status.hidden=true;return}
  status.hidden=false
  const degrees=Math.floor((ringAngle()*180/Math.PI%360+360)%360)
  const run=drive[aft()?1:0],mode=run?(aft()?'反转':'旋转中'):'已暂停'
  const value=(aft()?'　·　后环':'　·　前环')+mode+' '+degrees+'°'+(rail.offset===90?'　'+gravity(run?speed:0).toFixed(2)+' g':'')
  if(status.textContent!==value)status.textContent=value
 }

 return {boat,flight,car,climb,xport,escape,way,repair,rescueView,aboardWay,lookout,skyLift,atO1,dockNear,inDock,
  tram,rail,clinic,aft,ringAngle,localX,onDeck,atRing,evaHold,lock,air,inPassage,quick,usedShortcut,
  chooseRoute,spawn,jump,platformNotice,applySlots,inService,inDriveHall,hot,outboundBlock,enginePanel,
  gateStop,visitHangar,otherLevel,dockEntry,landing,ringStatus}
}
