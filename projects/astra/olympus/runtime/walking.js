// Keep physical movement, camera, local prompts and rendering in their original order.
import {nearTable} from '../holoControl.js'
import {transitHints} from '../hadesTransit.js'
import {deckName} from '../hangarCrew.js'
import {here as onHangar,levels} from '../hangars.js'
import {destinations as waterStations} from '../delivery.js'
import {above,platform,aboard as inLift} from '../lookout.js'
import {inShop} from '../maintenance.js'
import {inLab,atLabScreen} from '../analysisRoom.js'
import {nearest} from '../crewWay.js'
import {bayAt,bayReport} from '../stockWalk.js'
import {drop} from '../cargoDeck.js'
import {gallery,DOCK} from '../sortie.js'
import {bays,power,thermal} from '../engineering.js'
import {chart,portChart} from '../navigation.js'
import {eyeHeight} from '../flagDeck.js'
import {stationAt} from '../pressureSpec.js'
import {chamberHint} from '../pressureBoundary.js'
import {onBridge,TOP} from '../lift.js'
import {crewHall,berth} from '../hull.js'
import {stops} from '../interior.js'
import {$,v} from './session.js'

export function createWalk(session,assembly,transit,freight,bindings,portView,stations,motion){
 const {screenState,travelState,cameraState}=session
 const {scene,motor,command,passage,starboard,renderer,lift,person,backup,portOps,pressure,windows,syncCabins,
  catalog,grid,eng,systems,pm,drive}=assembly
 const {boat,flight,car,climb,xport,way,repair,aboardWay,skyLift,atO1,dockNear,inDock,tram,rail,aft,localX,
  onDeck,atRing,lock,air,inPassage,inDriveHall,hot,otherLevel}=transit
 const {monitor,mission,lineRig,waterRoute,intake}=freight
 const {inHall,inWarehouse,cabin,currentRoom}=bindings
 const {updatePort,updateDock,flightBlock}=portView
 const {portDesk,portPassenger,position,projection,pl,hx,dcPanel}=stations
 const {advance}=motion

 function placeCamera(dt,cam){
  rail.inDepot=aft()&&rail.offset===90&&person.z>=97.15&&Math.abs(localX())<18
  travelState.deck.syncRadial(rail,dt)
  travelState.deck.syncEngineering(systems,catalog,hot(),grid,pressure.service12)
  passage.update(lock.chambers[1])
  starboard.update(lock.chambers[-1])
  cam.layers.set(1)
  if(travelState.onFloor||monitor.walking()&&rail.receiving&&!rail.receiving.receipt&&rail.inDepot)cam.layers.enable(8)
  if(lock.outside()||(inPassage()&&air.outer>0))cam.layers.enable(0)
  else cam.layers.disable(0)
  crewHall.sync(way.open,way.bulk)
  berth.works.sync(car)
  if(!xport.here()&&!above(person)&&!portOps.inside()&&!climb.inside())travelState.deck.sync(lift.cabin())
  const {x,y,z,want,target}=person
  const upper=y===TOP,aboard=onBridge(person)
  command.update(lift.cabin(),windows,pressure,grid,travelState.inside&&person.y>24||screenState.mode==="insidePlan")
  scene.fog.density=inPassage()?.00045:upper?.006:.036
  if(travelState.seated)cam.position.set(92.62,29.48,1.01)
  else cam.position.set(x+rail.shift,y+(aboard?eyeHeight(x,z):0)+air.height-.05-car.depth-boat.wing.depth,z)
  cam.far=rail.offset===90?65:5100
  cam.fov=travelState.seated?60:74;cam.aspect=innerWidth/innerHeight
  const localPM=pm.at(),pmOpen=localPM&&innerWidth>860&&!$('pmDock').hidden&&!document.body.classList.contains('folded')
  const stationLocal=stationAt(position())
  const dcOpen=stationLocal&&dcPanel.open()&&innerWidth>860&&!document.body.classList.contains('folded')
  if(stationLocal)cam.fov=Math.max(90,Math.min(124,2*Math.atan(.69*innerHeight/innerWidth)*180/Math.PI))
  if(localPM){
   const span=pmOpen?$('pmDock').getBoundingClientRect().left-20:innerWidth
   const fit=2*Math.atan(.86*innerHeight/span)*180/Math.PI
   cam.fov=Math.min(125,Math.max(cam.fov,fit))
  }
  if(pl.open()&&innerWidth>910&&!document.body.classList.contains('folded'))cam.setViewOffset(innerWidth,innerHeight,(innerWidth-$('plDock').getBoundingClientRect().left+8)/2,0,innerWidth,innerHeight)
  else if(hx.open()&&innerWidth>860&&!document.body.classList.contains('folded'))cam.setViewOffset(innerWidth,innerHeight,(innerWidth-$('hxDock').getBoundingClientRect().left+8)/2,0,innerWidth,innerHeight)
  else if(dcOpen)cam.setViewOffset(innerWidth,innerHeight,(innerWidth-$('dcDock').getBoundingClientRect().left+12)/2,0,innerWidth,innerHeight)
  else if(pmOpen)cam.setViewOffset(innerWidth,innerHeight,(innerWidth-$('pmDock').getBoundingClientRect().left)/2,0,innerWidth,innerHeight)
  else if(portDesk.safety.local()&&innerWidth>900&&!document.body.classList.contains('folded')){
   cam.setViewOffset(innerWidth,innerHeight,189,0,innerWidth,innerHeight)
  }else if(cam.view?.enabled)cam.clearViewOffset()
  cam.updateProjectionMatrix()
  cam.up.set(0,1,0)
  cam.lookAt(cam.position.x+Math.cos(cameraState.yaw),cam.position.y+Math.tan(cameraState.pitch),cam.position.z+Math.sin(cameraState.yaw))
  return {x,y,z,want,target,upper,aboard,localPM}
 }
 function deckPrompts({x,y,z,want,target,upper,aboard}){
  const i=stops.findIndex(([p])=>Math.abs(x-p)<5)
  const moving=y!==target
  $('door').hidden=!lift.near()||moving||z< -2
  $('door').disabled=lift.reserved()||lift.inDoor()||lift.calling()||pressure.failed('L01')&&!lift.inside()
  $('door').textContent=lift.calling()?'正在呼梯':lift.away()?'呼梯 E':lift.inDoor()?'通行中':want?'关门 E':'开门 E'
  $('ride').hidden=!lift.inside()&&!backup.aboard()
  $('ride').disabled=moving||lift.inside()&&pressure.failed('L01')
  $('ride').textContent=moving?(target?'上行中':'下行中'):y?'下行 R':'上行 R'
  $('readout').textContent=lift.inside()?'L01 升降舱　·　高度 '+y.toFixed(1)+' 米':(i<0?'中央通道':stops[i][1])+'　·　'+x.toFixed(1)+' 米'
  $('info').textContent=i<0?'沿龙骨通行 · 距离从舰首起算':i?stops[i][2]:moving?'抬头可见井道与天窗':lift.inside()?'按 R 上行 · 转身后可原路返回':want?'向前走进升降舱，门槛有人时保持开启':'按 E 开门 · 按住 W 走进升降舱'
  $('stations').hidden=upper
  $('deckName').textContent=upper?'奥林匹斯号　 /　指挥甲板':'奥林匹斯号　 /　轴向通道'
  $('seat').hidden=!travelState.seated&&pressure.s.id==='BR'||!aboard||Math.hypot(x-93.86,z-1.01)>1.12
  $('seat').textContent=travelState.seated?'离席 F':'入座 F'
  $('face').hidden=!aboard||travelState.seated
  $('locate').hidden=!aboard||travelState.seated
  for(const id of ['forward','back'])$(id).hidden=travelState.seated
  $('control').hidden=!aboard
  $('control').textContent=screenState.turn?'暂停双环 G':'启动双环 G'
  $('guide').textContent=upper?'拖动环视　WASD 移动　F 入座或离席　G 控制双环　Esc 总装视图':'拖动环视　WASD 移动　Shift 加速　Esc 总装视图　·　N 舰内导航　K 沿线行走'
  if(upper){
   $('info').textContent=aboard?(travelState.seated?'舰长席已就位 · 按 F 离席':'靠近中央座椅按 F 入座 · 返程可点「步行至梯口」'):(moving?'正在关闭舱门':want?'转身直走至通道中央，再点「面向舰首」':'按 E 开门')
   if(aboard&&z>.25&&x>98)$('info').textContent='再往外走一步，离开门框后点「面向舰首」'
   if(aboard)$('readout').textContent=(travelState.seated?'舰长席':'指挥舰桥')+'　·　'+(drive.every(Boolean)?'双环运行中':screenState.turn?drive[0]?'前环运行':'后环运行':'双环已暂停')
  }
  if(backup.near()&&z< -1.2||backup.s.trip?.ride){
   $('readout').textContent='L01-B　·　右舷应急梯　/　'+backup.s.y.toFixed(1)+' m'
   $('info').textContent=backup.moving()?backup.s.trip.ride?'应急升降中 · 等候开门':'正在呼梯 · 等候平台到站':backup.aboard()?'按 R 升降 · 沿标线离开':'沿右舷灯带走到梯内'
   $('door').hidden=true
  }else if(lift.near()&&pressure.failed('L01'))$('info').textContent='L01 停运 · 开门离梯，向右舷乘 L01-B'
  updatePort()
  if(atRing()){
   const arrived=rail.offset===90, busy=rail.moving,back=rail.returning
   $('stations').hidden=tram.active()
   $('door').hidden=true
   $('ride').hidden=!tram.aboard()||busy
   $('ride').textContent=arrived?'返回龙骨 R':aft()?'前往后环 R':'前往前环 R'
   $('deckName').textContent=aft()?'奥林匹斯号　 /　后环接驳':'奥林匹斯号　 /　前环接驳'
   $('readout').textContent=(aft()?'R02　·　':'R01　·　')+(busy&&rail.syncing?'转接角 '+Math.round(rail.angle*180/Math.PI%360)+'°':busy?(back?'返回龙骨':'前往前环')+'　'+Math.round(back?rail.offset:90-rail.offset)+' 米':arrived?(aft()?'后环生态甲板':'前环居住甲板'):'轴向通道')
   $('info').textContent=busy?(rail.open?'正在关闭舱门':rail.syncing?(back?'接驳舱正在对准固定站台':'接驳舱正在同步辐条'):'舱门联锁 · 到站自动开启'):tram.aboard()?'按 R 发车，或从开门侧离舱':arrived?(aft()?'两侧通往生态环廊':'右转 A01 与卫浴 · 左转 A02 与餐厅'):'龙骨端已对接 · 走进左舷接驳舱'
  }
  const room=currentRoom()
  $('bearing').hidden=!inHall()&&!cabin()
  $('bearing').textContent=room?'面向房门':cabin()?'面向大厅':Math.cos(cameraState.yaw)<-.9?'面向接驳舱':'面向 A 区'
  $('lights').hidden=!cabin()
  $('lights').textContent=rail.night?'日间照明 L':'夜间照明 L'
  $('locker').hidden=!room
  if(cabin()){
   $('deckName').textContent='前重力环　 /　'+(localX()>0?'A02':'A01')+' 八人住舱'
   $('readout').textContent=room?'单人舱 0'+((room.id-1)%8+1):Math.abs(localX())<12?'公共休息区':'居住走道'
   $('info').textContent=room?'按 E 操作个人储物柜 · L 切换照明':'两侧各四间单人舱 · 沿橙线返回 R01'
   if(room){
    const i=room.id-1,open=rail.lockers[i]
    $('locker').textContent=(open?'关闭':'打开')+'储物柜 E'
    if(rail.travel[i]!==Number(open))$('info').textContent=(open?'柜门上升中':'柜门下降中')+' · 按 E 反向'
    else if(open)$('info').textContent='储物柜已打开 · 在床尾面向柜口查看四层隔间'
   }
  }
  $('circuit').hidden=!travelState.circuit&&(inWarehouse()||!onDeck()||Math.abs(localX())>=2)
  $('circuit').textContent=travelState.circuit?'停止巡览':'绕环巡览'
  $('ringDrive').hidden=!atRing()
  $('ringDrive').disabled=false
  $('ringDrive').textContent=(drive[aft()?1:0]?'暂停':'恢复')+(aft()?'后环':'前环')
  if(onDeck()&&(aft()||localX()>7||localX()<=-24)){
   $('bearing').textContent=Math.abs(localX())<1.5?'面向接驳舱':'面向近路'
   if(Math.abs(localX())>7)$('info').textContent='沿环廊可回到 '+(aft()?'R02':'R01')+' · Shift 加速'
   if(Math.abs(localX())>7)$('readout').textContent=(aft()?'生态环廊':'生活环廊')+'　·　距站 '+Math.round(Math.abs(localX()))+' 米'
  }
  if(travelState.circuit){
   $('bearing').hidden=true
   $('info').textContent='巡览 '+Math.floor(travelState.circuit.distance)+' / 628 米 · 移动可中止'
  }
  $('voyage').disabled=hot()
  $('voyage').textContent=hot()?'待主机冷却':'实采联运'
  return i
 }
 function servicePrompts(cam,{x,z,aboard}){
  const duty=monitor.duty()
  const wing=boat.inWing()
  const windowBay=inDock()&&(wing||car.lower||gallery(person))
  $('voyage').hidden=!!duty||!inWarehouse()&&!windowBay
  $('oreInbound').hidden=$('runInbound').hidden=!!duty||!inWarehouse()
  $('rackCheck').hidden=!inWarehouse()
  $('rackCheck').disabled=pressure.s.id==='R02'
  $('switchStock').hidden=!!duty||!inWarehouse()||!mission.live.rows().length
  $('switchStock').textContent=rail.liveStock?'看演练仓':'看实采仓'
  if(inWarehouse()){
   const id=bayAt(localX()),q=rail.patrols[id<=4?0:1],report=bayReport(rail.goods,id)
   const task=q.manual&&q.id===id
   $('bearing').textContent=Math.abs(localX())<.94?'面向出口':'对准蓝线'
   const latest=rail.goods.at(-1)
   const marks=latest?.sector===id?' · '+report.slots.slice(latest.retired?-1:-2).map(slot=>slot.name).join(' / '):''
   $('deckName').textContent='R02　/　'+(rail.liveStock===waterRoute.training?'配送演练':rail.liveStock?'实采':'演练')+'总仓'+(latest?'　最近入库 S0'+latest.sector+marks+' · 绿灯标记':'　暂无入库 · 可启动入库演练')
   $('readout').textContent=report.summary
   $('rackCheck').textContent='巡检 S0'+id+' E'
   $('info').textContent=task?(q.done?'巡检完成 · '+([0,1,2].map(k=>report.slots.filter(s=>s.kind===k)).filter(a=>a.length).map(a=>a[0].name+(a.length>1?' 至 '+a.at(-1).name:'')).join('　')||'本区空置'):q.scan>=0?'正在扫描货架':'工蚁前往 S0'+id):'蓝色净水 · 金色精矿 · 橙色残料　沿蓝线返回大厅'
  }else if(aft()&&onDeck()&&Math.abs(localX())<7&&!travelState.circuit)$('info').textContent='正前方通往总仓 · 两侧为生态环廊'
  const station=lock.outside()?-1:eng.near(person),bay=station<0?-1:eng.occupied(person)
  $('inspect').hidden=true;$('inspect').disabled=false
  if(aboard)$('readout').textContent+='　·　'+thermal(systems)
  if(station>=0){
   $('ride').hidden=true
   $('stations').hidden=bay>=0
   if(bay<0){
    const target=station===power||Math.sin(cameraState.yaw)>=0?station:station+2
    $('info').textContent=target===power?'进入动力间 · 靠近冷却面板切换回路':bays[target].name+' · '+(catalog.get(systems.slots[target])?.title||'空位封闭')+' · 转身查看另一侧'
   }else{
    const engine=bay===power,ready=Math.abs(z)>=(engine?10:6.3)
    $('deckName').textContent=engine?'普罗米修斯　 /　动力间':'K1　 /　'+bays[bay].name+' 检修廊'
    $('readout').textContent=engine?thermal(systems):catalog.get(systems.slots[bay]).title+' · '+(systems.tested[bay]?'锁座自检通过':'等待自检')
    $('info').textContent=!ready?'走近末端面板 · 原路返回轴向通道':engine?'蓝色 A、绿色 B 运行，红色隔离 · 舰桥同步显示':catalog.get(systems.slots[bay]).desc
    $('inspect').hidden=!ready
    $('inspect').disabled=engine&&(!grid.main()||grid.pumps()<2)
    $('inspect').textContent=$('inspect').disabled?'前往 PM-01 排查':engine?'切换至 '+(systems.loop?'A':'B')+' 路 E':'锁座自检 E'
   }
  }
  const tunnel=inDriveHall(),m=pressure.service12
  $('permit12').hidden=bay!==power||!m||!m.operator()&&!tunnel
  $('permit12').textContent=m?.active()?'12 检修复点':'登记巡检'
  if(m?.active())screenState.checked=m.s.order.checks.length
  $('tunnel').hidden=bay!==power||!tunnel&&(hot()||z<6.9||z>9.1)
  $('tunnel').textContent=tunnel?'面向动力间':'面向检修廊'
  if(bay===power&&!tunnel&&z<10)$('info').textContent=hot()?'主机运转或冷却 · 检修廊已封闭':m?.active()?m.s.alarm||'12 号已锁定点火 · 点「检修复点」查看工单':stations.bypass.active()?'05 接应中 · Shift + Y 选 12 · 配电台旁让行':'在入口登记巡检 · 携工具请按 Shift + Y 选 12 号'
  if(tunnel){
   $('readout').textContent='P3 检修廊　·　'+(x>611?'抵达三联主机':'距主机 '+Math.ceil(612.8-x)+' 米')
   $('inspect').hidden=x<=611||screenState.checked===3
   $('inspect').textContent='核对 0'+(screenState.checked+1)+' 号机 E'
   $('info').textContent=x>611?'主机安装核对 '+screenState.checked+'/3 · '+(motor.held()?'待检修 '+motor.faults().join('、'):'点火联锁生效'):'点火已锁定 · Shift 加速 · 沿灯带返回动力间'
  }
  if(travelState.onFloor){
   const job=rail.receiving
   for(const id of ['voyage','runInbound','oreInbound','switchStock','rackCheck','exit','inventory'])$(id).hidden=true
   $('info').textContent=job.receipt?'签收完成 · 绿灯指示本批货位':'S0'+job.h.spoke+'  ·  双轨送入 '+job.h.plan.targets.map(a=>a.name).join(' / ')+'　·　可自由走动'
  }else $('exit').hidden=$('inventory').hidden=false
  updateDock(cam)
  return {duty,wing,windowBay,station}
 }
 function workAreas(cam,{x,z},{duty,wing,windowBay}){
  if(!duty)mission.update(cam)
  else{
   $('board').hidden=monitor.inFlight()||!inDock()||!boat.doorway()
   for(const id of ['bayCam','prospect','leaveSite','otherSeat','stow'])$(id).hidden=true
   $('exit').hidden=true
   $('ringDrive').disabled=aft()&&drive[1]
   $('toStock').textContent=duty.sector?'总仓 S0'+duty.sector:'后环总仓'
   if(inDock()&&monitor.inFlight())$('info').textContent=onHangar(person)?'远程作业中 · 登艇廊联锁':'登艇廊已联锁 · 由 32 米处进入侧面观景窗'
   if(inDock()&&!monitor.inFlight()&&(boat.pilot()||boat.row()>=0))$('info').textContent=boat.pilot()?'货运作业中 · 按 F 离席后可步行':'货运作业中 · 可步行至尾门按 E 离艇'
   if(inWarehouse()&&duty.sector)$('info').textContent='本批送往 S0'+duty.sector+'　·　'+(bayAt(localX())===duty.sector?'已在目标货架前':'可沿橙线步行前往')
  }
  if(!lock.outside()&&!person.y&&Math.abs(x-nearest(x))<1.75&&Math.abs(z)<=1.2){
   $('deckName').textContent='奥林匹斯号　 /　轴向通道'
   $('readout').textContent='G01　·　右舷外廊入口'
   $('info').textContent='沿青色灯带穿过两道自动门'
  }
  if(aboardWay()){
   const main=z< -16.5
   if(main)cam.layers.enable(0)
   scene.fog.density=main?.001:.016
   $('stations').hidden=true
   $('deckName').textContent='G01　/　右舷船员外廊'
   $('readout').textContent=main?(x<290?'前段':x>342?'后段':'中段')+'　·　舰轴 '+x.toFixed(1)+' 米':'主轴联络廊　·　自动门'
   $('info').textContent=main?'最近主轴入口 '+nearest(x)+' m　·　M01 分析室 285 m　·　M02 维修间 339.5 m':'沿青色灯带通往外廊 · 舱门感应开启'
  }
  const lab=aboardWay()&&inLab(person),consoleNear=lab&&atLabScreen(person)
  $('labView').hidden=!consoleNear
  if(lab){
   const rows=mission.live.rows(),stock=mission.inventory()
   const blocked=flightBlock(stock,rows)
   const state=duty?duty.stage:blocked||(stock.cargo?'样品待卸货':'航前检查通过 · 可派出信使号')
   $('deckName').textContent='M01　/　任务准备与样本分析'
   $('readout').textContent=state
   $('info').textContent=consoleNear?'实采 '+rows.length+' 批　·　E 切换数据　·　沿橙线返回 G01':'靠近中央大屏操作 · 左侧为冰体示意投影'
   $('labView').textContent=screenState.labDetail?'任务准备 E':'总仓分布 E'
   $('voyage').hidden=!consoleNear||!!duty
   $('voyage').disabled=!!blocked
   $('voyage').textContent=blocked|| (stock.cargo?'卸货并联运':'派出信使号')
   crewHall.syncLab(rows,stock,state,screenState.labDetail,performance.now())
  }
  const workshop=aboardWay()&&inShop(person)
  $('dispatchArm').hidden=!workshop
  if(workshop){
   const platform=z< -27.5,q=repair.pose
   $('deckName').textContent=platform?'O2　/　维修观景平台':'M02　/　工程维修工作间'
   $('readout').textContent='外甲板巡检　·　'+q.phase+'　'+q.count+' / 3'
   $('info').textContent=platform?'面向外窗俯看装甲板 · 由中央门返回 M02':'沿橙线前往 O2 · 339.5 米处返回 G01'
   $('dispatchArm').disabled=pressure.s.id==='M02'||repair.claimed||repair.active||!grid.powered('shop')
   $('dispatchArm').textContent=repair.claimed?'02 工单 · Shift + G':pressure.s.id==='M02'?'隔离 · 检修臂保持':grid.held('shop')?'巡检臂 · '+grid.held('shop'):repair.active?'巡检 '+Math.floor(q.progress*100)+'%':q.count?'再次巡检 E':'派出巡检臂 E'
  }else if(aboardWay()&&z< -16.5&&x>321&&x<343){
   $('info').textContent='339.5 米处转向外窗进入 M02 · 313 米返回主轴'
  }
  const liftHere=inDock()&&!climb.inside()&&car.inside(person.x-DOCK,person.z)
  $('deckLift').hidden=!liftHere
  $('deckLift').textContent=car.moving?'运行中':car.lower?'升至观景廊 R':'下至货运层 R'
  if(!onHangar(person)&&(liftHere||car.lower||inDock()&&person.x>=326)){
   scene.fog.density=.009
   $('stow').hidden=true
   $('deckName').textContent='LC-01　/　'+(liftHere||!car.lower?'货运升降机':person.x>329?'侧翼设备间':'密封货运观察廊')
   $('readout').textContent=liftHere||!car.lower?'下降深度 '+car.depth.toFixed(2)+' 米':person.x>329?'H01 卷扬机 · H02 重装预留':person.z<21?'TK-01 低温接收':person.z>36?'LC-01 转接井':'独立货运轨道'
   $('info').textContent=liftHere?car.moving?'舱门联锁 · 请稍候':'R 乘梯 · 朝舱门走出':!car.lower?'走入升降机按 R':person.x>329?'从侧壁橙线返回货运廊':'沿窗至 TK-01 · 对面为升降机与设备间'
  }else if(wing){
   scene.fog.density=.012
   $('deckName').textContent='LC-01　 /　资源处理翼'
   $('readout').textContent=person.x<306&&person.z>19.5?'巡检梯':boat.wing.down?person.z<14.15?'C01 来料交接':'Q01 检疫 · A / B 加工 · C 隔离':'上层联络廊'
   $('info').textContent=boat.wing.down?'B1 观察窗在巡检廊西侧下层 · 沿橙线下楼':'沿橙线至尽头，左转下楼到巡检廊'
   if(boat.wing.depth>drop){
    $('readout').textContent=boat.wing.depth<8.59?'B1 接收间巡检梯':'B1 密封观察窗　/　已收 '+rail.delivery.receipts.filter(Boolean).length+' 箱'
    $('info').textContent='隔窗观察 LC-01 · 用水与配送 → 跨舱回运'
   }
  }else if(inDock()&&!car.lower&&person.z>14&&person.z<22){
   $('info').textContent=boat.wing.traffic?.s.wait||'面向货运廊，向右转入处理翼 · J 物资'
  }else if(windowBay){
   scene.fog.density=.006
   $('readout').textContent='LC-01　·　转接井观察窗'
   $('info').textContent=person.z>35?'沿橙线返回 · 观景廊尽头右转入梯':'沿青灯至侧窗 · 直行入梯按 R'
   $('stow').hidden=true
  }else if(inDock()&&person.z>=28&&person.z<35.5)$('info').textContent='沿青色灯带进入侧面观景窗'
  return {lab,workshop}
 }
 function observation(cam,dx,dz,{y,z},{duty},{lab,workshop}){
  const sky=atO1(),observing=sky&&platform(person)
  $('roofRide').hidden=!sky||!inLift(person)
  $('watchBoat').hidden=$('shield').hidden=!observing
  if(!observing||dx||dz)skyLift.track=false
  if(sky){
   const high=above(person),inCar=inLift(person)
   $('stations').hidden=high||z>1.2||skyLift.moving
   $('door').hidden=$('ride').hidden=true
   $('roofRide').disabled=skyLift.moving
   $('roofRide').textContent=skyLift.moving?'运行中':high?'返回主轴 R':'前往 O1 R'
   $('deckName').textContent=observing?'O1　/　坞顶起降观察台':inCar?'L02　/　坞顶升降机':high?'O1　/　坞顶通道':'主轴　/　L02 入口'
   $('readout').textContent=inCar?'高度 '+y.toFixed(1)+' m':high?'距观察台 '+Math.ceil(52-z)+' m':'309.5 m　·　起降观察台'
   $('info').textContent=skyLift.moving?'升降门联锁 · 到站自动开启':inCar?'按 R 乘梯 · 沿橙色引导线通行':high?'沿灯带直行 · Shift 加速':'沿橙线进入升降舱'
   if(high&&z>14){cam.layers.set(0);scene.fog.density=.00065}
   if(observing){
    const pos=berth.craft.position,range=cam.position.distanceTo(pos)
    const stock=mission.inventory(),blocked=flightBlock(stock,mission.live.rows())
    $('voyage').hidden=!!duty
    $('voyage').disabled=!!blocked
    $('voyage').textContent=blocked||(stock.cargo?'卸货并联运':'派出信使号')
    $('shield').textContent=skyLift.closed?'开启防护窗 E':'关闭防护窗 E'
    $('watchBoat').textContent=skyLift.track?'返回观察台 T':'机库镜头 T'
    $('readout').textContent=(duty?.dock||'泊位锁定')+'　·　艇距 '+range.toFixed(1)+' m'
    $('info').textContent=skyLift.closed?'防护窗已闭合 · 按 E 开启':'左舷机库在上方 · T 查看信使号接力镜头'
    if(skyLift.track){
     // A relay camera is needed when the keel or a closed gate blocks O1.
     const docked=Math.hypot(pos.y,pos.z)<102
     if(docked)cam.position.copy(berth.craft.localToWorld(v(6.86,3.21,11.73)))
     else cam.position.copy(pos).add(v(-16,11,Math.sign(pos.z||1)*19))
     $('info').textContent='O1 视频中继 · 拖动或按 T 返回观察台'
     cam.lookAt(pos)
    }
   }
  }
  $('surfaceGo').hidden=!boat.flying()||mission.active()
  $('mapBox').hidden=!screenState.showMap||mission.active()||mission.inspecting()
  $('toggleMap').hidden=false
  $('toggleMap').classList.toggle('on',screenState.showMap)
  travelState.nearWater=waterStations.findIndex(({x,z},i)=>(i?aboardWay():inHall()&&aft())&&Math.hypot((i?person.x:localX())-x,person.z-z)<2.9)
  rail.localStation=inHall()&&aft()&&!inWarehouse()&&Math.abs(localX())<7.5?0:lab?1:workshop&&person.z>=-27.5?2:-1
  $('waterHere').hidden=travelState.nearWater<0
  if(travelState.nearWater>=0){
   const station=waterStations[travelState.nearWater]
   $('waterHere').textContent=station.code+' 水站 Y'
   if(!duty)$('info').textContent=station.code+' · '+station.label+'水站　/　按 Y 查看用水与回收'
  }
  if(waterRoute.active||rail.delivery.demo){
   for(const id of ['runInbound','oreInbound','switchStock','voyage'])$(id).hidden=true
  }
  const pickup=rail.delivery.collect
  if(rail.delivery.follow&&pickup&&pickup.i<3&&pickup.i===rail.localStation){
   const {i,x,k,phase}=pickup,d=waterStations[i],base=d.x+(i?0:431)+x
   cam.position.set(base-1.21,-.55,d.z+2.66)
   cam.lookAt(base,-1.16,d.z+1.03)
   $('readout').textContent=d.code+' · W06　/　'+(k?'废弃滤芯':'封存浓液')
   $('info').textContent=phase+'　/　WASD 返回人物'
  }
  if(rail.delivery.follow&&inWarehouse()){
   const p=rail.delivery.pose,u=p?.x||0
   const side=(p?.source.slot.x??0)>0?-1:1
   cam.position.set(431+u+side*1.24,.27,107.23)
   cam.lookAt(431+u,(p?.y??.27)-.12,109)
   if(p)$('readout').textContent='取罐位 S0'+p.source.sector+' · W-0'+(p.source.i+1)+(pickup?'　/　空罐回收':'　/　申领 '+p.kg+' kg')
   $('info').textContent='W05 · '+(p?.phase||'泵站待命')+'　/　WASD 返回人物'
  }
 }
 function transferPrompts(cam,i,{aboard,localPM},{duty,wing,station}){
  const elevator=climb.board(),bridgeHint=climb.description()
  $('flightLift').hidden=$('levelSwitch').hidden=!elevator
  if(elevator){
   $('levelSwitch').hidden=climb.failed(elevator)||climb.sealed(elevator,otherLevel())
   $('flightLift').hidden=climb.failed(elevator)&&!climb.sealed(elevator,person.y)||!person.y&&climb.sealed(elevator,levels[0])
   $('flightLift').textContent=(person.y?'返回主轴':'前往下层')+' R'
   $('levelSwitch').textContent='前往'+deckName(otherLevel())
  }
  if(bridgeHint&&!lock.outside()){
   $('deckName').textContent='B　/　上置双舷机库'
   $('readout').textContent=bridgeHint.status+'　·　'+person.x.toFixed(1)+' m'
   $('info').textContent=bridgeHint.info
   if(climb.inside()){
    $('stations').hidden=true
    $('ride').hidden=$('door').hidden=$('deckLift').hidden=true
    $('guide').textContent='拖动环视　WASD 移动　R 乘梯　M 地图　·　沿青线返回'
    if(person.y&&Math.abs(person.z)>6.5){cam.layers.enable(0);scene.fog.density=.005}
   }
  }
  const atPort=!lock.outside()&&(portOps.inside()||portOps.near())
  if(atPort){
   syncCabins()
   scene.fog.density=portOps.inside()?.005:.026
   if(portOps.inside()){cam.far=340;cam.updateProjectionMatrix()}
  }
  if(atPort)portPassenger.sync(cam)
  else $('pcTravel').hidden=true
  if(localPM){
   $('info').textContent=localPM==='grid'?'E 操作 PM-01 配电台 · 对面为 P3 检修廊':'E 操作 PM-E 应急席 · 沿走道返回 L01'
   $('readout').textContent=grid.bus()+'　·　'+grid.s.draw.toFixed(2)+' MW　·　'+grid.s.temperature.toFixed(1)+' K'
  }
  if(aboard&&nearTable(position())){
   $('info').textContent='E 查看全息态势台 · H 收起／展开'
   $('readout').textContent=!projection.powered()?'投影失电':projection.s.folded?'投影待机':'母舰在线 · 同步本航次'
  }
  if(!lock.outside())transitHints(person,xport,pressure,intake,scene)
  const post=stationAt(position())
  if(post){$('readout').textContent=post.name;$('info').textContent='按 E 操作损管台 · 核对舱压与备用通道'}
  const wait=chamberHint(pressure,position())
  if(pressure.s.masked)$('info').textContent=wait||'个人氧已接通 · 按 O 查看损管，沿标线撤离'
  if(!$('mapBox').hidden&&atPort)portChart(person,cameraState.yaw,portOps)
  else if(!$('mapBox').hidden)chart(person,cameraState.yaw,air,travelState.seated,atRing()?rail:null,station,systems,catalog,dockNear()?(wing?{wing:true,down:boat.wing.down}:car.lower?{lower:true}:duty?{...flight,remote:true,phase:duty.dock||'停泊'}:flight):null,rail.delivery.collect,boat.desk,pressure)
  Array.from($('stations').children).forEach((btn,k)=>btn.classList.toggle('on',k===i))
 }
 function drawDeck(cam,{wing,windowBay},{workshop}){
  if(onHangar(person)&&!windowBay&&Math.abs(person.z)>47&&cam.position.distanceToSquared(berth.craft.position)<130)cam.layers.enable(3)
  const cutaway=cameraState.tailCam&&flight.phase==='就座'
  const clearView=!mission.active()&&cameraState.panorama&&boat.flying()&&!cameraState.tailCam
  if(clearView)berth.craft.visible=false
  if(cutaway)berth.passage.visible=berth.sleeve.visible=false
  try{
   const line=rail.delivery
   if(workshop)cam.layers.enable(13)
   if(line.lineView&&!(boat.pilot()||lock.outside()||rail.moving||car.moving)){
    lineRig.follow(cam,line)
    $('deckName').textContent='B1　/　'+(line.demo?'演练':'实采')+'　·　M02 → LC-01'
    $('readout').textContent=(line.lineView==='shop'?'发车井':line.lineView==='dock'?'密封接收间':'随车')+'　/　'+(line.line?.phase||'待命')
    $('info').textContent=(line.line?'B1-0'+(line.line.i+1)+'　·　':'')+'LC-01 在座 '+line.receipts.filter(Boolean).length+' 箱　·　WASD 返回人物'
    renderer.render(scene,cam)
   }else if(wing&&boat.wing.depth>0){
    cam.layers.enable(13)
    cam.layers.enable(8);cam.far=36;cam.updateProjectionMatrix()
    monitor.observe(()=>renderer.render(scene,cam))
   }else renderer.render(scene,cam)
  }
  finally{
   berth.bay.cover.visible=true
   if(cutaway)berth.passage.visible=berth.sleeve.visible=true
   if(clearView)berth.craft.visible=true
  }
 }
 function walk(dt){
  const {cam,dx,dz}=advance(dt)
  const pose=placeCamera(dt,cam)
  const stop=deckPrompts(pose)
  const service=servicePrompts(cam,pose)
  const areas=workAreas(cam,pose,service)
  observation(cam,dx,dz,pose,service,areas)
  transferPrompts(cam,stop,pose,service)
  drawDeck(cam,service,areas)
 }

 return {walk}
}
