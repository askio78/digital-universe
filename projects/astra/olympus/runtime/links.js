// Open the requested scene only after the controls and physical systems are connected.
import {destinations as waterStations} from '../delivery.js'
import {dropX} from '../recovery.js'
import {$} from './session.js'

export function loadScene(session,assembly,transit,freight,stations){
 const {cameraState}=session
 const {say,wake,person,portOps,sections,frame}=assembly
 const {boat,aboardWay,skyLift,inDock,rail,atRing,inPassage,quick,chooseRoute,inService,gateStop,visitHangar}=transit
 const {mission,waterRoute,visitDepot,beginInbound,visitStop}=freight
 const {portEntry,flightDesk,ore,forge,gaia,asDesk,zaDesk,hf,dm,fl,pl}=stations

 if(/^#forge(Drill|Fit|Mill|Swap|Gate|Scan|Cover|Rail)$/.test(location.hash)){
  if(location.hash==='#forgeDrill')forge.use(true,true)
  hf.show(true,({Mill:'mill',Swap:'swap',Gate:'lock',Scan:'scan',Cover:'cover',Rail:'rail'})[location.hash.slice(6)])
 }
 if(/^#ore(Drill|Fit|Cell|Rack|Mill|Filter)$/.test(location.hash)){
  if(location.hash==='#oreDrill')ore.use(true,true)
  dm.show(true,({Rack:'rack',Mill:'mill',Filter:'filter'})[location.hash.slice(4)])
 }
 if(/^#flow(Drill|Fit|Lab|Ring|Cargo|End|Path)$/.test(location.hash)){
  if(location.hash==='#flowDrill')fl.use(true,true)
  fl.show(true,({Lab:'lab',Ring:'ring',Cargo:'cargo',End:'end',Path:'path'})[location.hash.slice(5)])
 }
 if(['#poseidonRun','#poseidonLine','#poseidonEnd','#poseidonBranch','#poseidonFit','#poseidonB1','#poseidonDrill'].includes(location.hash)){
  frame('pilotRun')
  if(location.hash==='#poseidonDrill')pl.use(true)
 }
 if(location.hash==='#pressure')frame('pressure')
 if(location.hash==='#prometheus')frame('prometheus')
 if(['#berth01','#portC','#portNeck','#portFront','#portLink','#portRoute'].includes(location.hash))frame('portC')
 if(location.hash==='#portWalk')portEntry()
 if(location.hash==='#hangarDeck'){frame('insidePlan');sections.hangar()}
 if(location.hash==='#portSection')$('pcSection').click()
 if(['#harbour','#harbourA','#harbourB','#harbourC','#harbourD','#harbourEnd','#harbourGate','#harbourShell','#harbourDrive','#harbourLoop','#harbourPath','#harbourLink'].includes(location.hash))frame('harbour')
 if(['#fleet','#fleetA','#fleetB','#fleetC','#fleetBay','#fleetKeel'].includes(location.hash)||/^#fleet[ABC][1-7]$/.test(location.hash))frame('fleet')
 if(['#hades','#x02','#hadesFit','#hadesDeck','#hadesLine','#hadesWells','#hadesHull','#hadesTrace'].includes(location.hash))frame('x02')
 if(['#hadesReview','#hadesA','#hadesB','#hadesC'].includes(location.hash))frame('hades')
 if(location.hash==='#poseidon'||location.hash==='#poseidonPilot')frame('poseidon')
 if(location.hash==='#returnPlan')frame('returnPlan')
 if(location.hash==='#shipPlan')frame('shipPlan')
 if(location.hash==='#crewRoutes'){frame('shipPlan');document.querySelector('[data-state="crew"]').click()}
 if(location.hash==='#insidePlan')frame('insidePlan')
 if(location.hash==='#keelPlan')frame('keelPlan')
 if(['#crewWay','#g01','#m02','#o2','#m02Entry','#m01','#m01Entry','#briefing','#g01Fore','#g01Aft'].includes(location.hash)){
  $('enter').click();gateStop.click()
  if(location.hash==='#m01'){person.x=285;person.z=-22.72;cameraState.pitch=.055}
  if(location.hash==='#briefing'){person.x=282.9;person.z=-23.22;cameraState.yaw=-2.95;cameraState.pitch=-.07}
  if(location.hash==='#m01Entry'){person.x=285;person.z=-18.39}
  if(location.hash==='#g01Fore')person.x=245
  if(location.hash==='#g01Aft')person.x=387
  if(location.hash==='#m02Entry'){person.x=339.5;person.z=-18.32}
  if(location.hash==='#m02'){person.x=339.5;person.z=-23.86;cameraState.yaw=-.115;cameraState.pitch=-.09}
  if(location.hash==='#o2'){person.x=348.85;person.z=-32.25;cameraState.yaw=-1.86;cameraState.pitch=-.205}
  if(location.hash==='#crewWay'){person.z=-18.32;cameraState.yaw=-.27;cameraState.pitch=-.06}
 }
 if(['#o1','#o1Lift','#o1Walk'].includes(location.hash)){
  $('roofEntry').click()
  if(location.hash!=='#o1Lift'){
   skyLift.height=person.y=person.target=15
   person.z=10
   if(location.hash==='#o1'){person.x=311.5;person.z=55.6;skyLift.track=true}
  }
 }
 if(['#hangars','#drydock','#hangarLeft','#hangarRight','#hangarSection','#hangarFront','#hangarShop','#hangarCargo'].includes(location.hash)){
  frame('hangars')
  const index={'#drydock':'star','#hangarLeft':'port','#hangarRight':'star','#hangarSection':'section','#hangarFront':'axial','#hangarShop':'shop','#hangarCargo':'cargo'}[location.hash]
  if(index)flightDesk.see(index)
 }
 if(location.hash==='#hangarWalk'||location.hash==='#hangarWalkL')visitHangar(location.hash==='#hangarWalkL'?1:-1)
 if(['#freightDeck','#liftD01','#works'].includes(location.hash)){
  $('enter').click();visitStop(false,location.hash==='#liftD01'?'lift':'freight')
  if(location.hash==='#works'){person.x=330.35;person.z=42.25;cameraState.yaw=-1.13;cameraState.pitch=.19}
 }
 function crossEntry(demo=false){
  if(!quick())return chooseRoute('shopWater')
  if(portOps.inside()){say('请先返回主轴');return}
  $('enter').click()
  if(demo&&!mission.live.returning&&!mission.live.state.order)waterRoute.use(true,'cross')
  if(!boat.pilot()&&!rail.moving&&!person.y&&!person.target&&!inDock()&&!atRing()&&!inService()&&!inPassage()&&!aboardWay()){
   gateStop.click();person.x=342.1;person.z=-23.3;cameraState.yaw=-1.95;cameraState.pitch=-.37
  }
  if($('orders').hidden)$('ordersKey').click()
  waterRoute.openCross()
  rail.delivery.lineView='track';wake()
 }
 $('crossEntry').onclick=()=>crossEntry()
 if(location.hash==='#crossLine'||location.hash==='#crossLive')crossEntry(location.hash==='#crossLine')
 if(location.hash==='#crossWindow'){
  $('enter').click();visitStop(false,'wing')
  person.x=305.32;person.z=9.38;boat.wing.sync(person.x-316,person.z);cameraState.yaw=.09;cameraState.pitch=-.14
 }
 const sampleReturn=['#returnEco','#returnLab','#returnShop','#returnTank'].indexOf(location.hash)
 const sampleStation=sampleReturn>=0?sampleReturn:['#irrigation','#labWash','#toolWash'].indexOf(location.hash)
 if(sampleStation>=0||['#delivery','#supplyDesk','#nursery','#labTank','#shopTank'].includes(location.hash)){
  const route=['#nursery','#labTank','#shopTank','#supplyDesk'][sampleStation]||location.hash
  if(route==='#labTank'||route==='#shopTank'){
   $('enter').click();gateStop.click()
   person.x=route==='#labTank'?288.66:344.18;person.z=-24;cameraState.yaw=-Math.PI/2;cameraState.pitch=0
   $('sinks').value=route==='#labTank'?'1':'2'
  }else{
   visitDepot()
   waterRoute.use(route==='#delivery')
   if(route==='#nursery'){person.x=435;person.z=100;cameraState.yaw=-Math.PI/2;cameraState.pitch=0;$('sinks').value='0'}
   else if(route==='#delivery'||!mission.live.rows().length){person.x=429.65;person.z=106;cameraState.yaw=1.12;cameraState.pitch=0}
  }
  $('ordersKey').click()
  if(sampleStation>=0){
   waterRoute.use(true,sampleReturn>=0?'returns':true)
   if(sampleReturn===3){
    person.x=429.65;person.z=106;cameraState.yaw=1.12;cameraState.pitch=0
   }else{
    person.z=waterStations[sampleStation].z+(sampleReturn>=0?3.52:2.06)
    if(sampleReturn>=0){person.x+=dropX[sampleStation]*.5;cameraState.pitch=-.36}
   }
   if(sampleReturn>=0)waterRoute.openReturns(sampleReturn)
   else waterRoute.openStation(sampleStation)
  }
 }
 if(location.hash==='#returnDesk')$('returnEntry').click()
 if(location.hash==='#depot'||location.hash==='#voyage')visitDepot()
 if(location.hash==='#training')visitDepot(null)
 if(location.hash==='#inbound'||location.hash==='#inboundOre')beginInbound(Number(location.hash==='#inboundOre'))
 if(location.hash==='#aft')frame('aft')
 if(location.hash==='#ball'){$('antVisit').click();$('ballBase').click()}
 if(location.hash==='#myr')$('antVisit').click()
 if(location.hash==='#supply')$('supplyVisit').click()
 if(location.hash==='#surface')$('trial').click()
 if(location.hash==='#dock')$('dockEntry').click()
 if(location.hash==='#processWing'||location.hash==='#intake'||location.hash==='#wingEntry'){
  $('enter').click();visitStop(false,location.hash==='#wingEntry'?'entry':'wing')
  if(location.hash==='#intake'){person.x=307.6;person.z=10.25;cameraState.yaw=-.24;cameraState.pitch=-.32}
  if(location.hash==='#wingEntry'){person.x=316;person.z=18;cameraState.yaw=Math.PI;cameraState.pitch=0}
 }
 if(/^#(zeus|athena)/.test(location.hash)){
  const [name,page]=location.hash.slice(1).split('/')
  zaDesk.show(name==='athena'?1:page==='bridge'?2:0,['safety','signals','log','plants','rescue','power','trim'].includes(page)?page:undefined)
 }
 const physical=/^#passage(\d\d)([a-z0-9]*)$/i.exec(location.hash)
 if(physical)stations.psDesk.show(physical[1],physical[2].toLowerCase()||'live')
 if(location.hash.startsWith('#refuge08'))stations.rfDesk.show(location.hash.slice(9).toLowerCase()||'live')
 if(location.hash.startsWith('#bypass05'))stations.byDesk.show(location.hash.slice(9).toLowerCase()||'live')
 if(location.hash.startsWith('#lift06')){
  const page=location.hash.slice(7).toLowerCase()
  asDesk.show('06'+page,page==='live'||!page)
 }
 if(location.hash.startsWith('#medical'))asDesk.show(location.hash.slice(8).toLowerCase()||'intake',false)
 if(location.hash.startsWith('#gaia'))gaia.show(location.hash.slice(5).toLowerCase()||'crew')
 if(location.hash==='#watch'){$('enter').click();visitStop(false)}
}
