// Build the single scene, its camera presets, lifts and shared power plant.
import {commandRig} from '../zeusRig.js'
import {bayControl} from '../zeusBays.js'
import {prometheus} from '../prometheus.js'
import {sectionStops} from '../passagePlot.js'
import {mainBay} from '../hangars.js'
import {above} from '../lookout.js'
import {shipPlan} from '../shipPlan.js'
import {atlas} from '../atlas.js'
import {keelPlan} from '../keelPlan.js'
import {propulsion} from '../propulsion.js'
import {exhaust} from '../nozzles.js'
import {engineering} from '../engineering.js'
import {portTransit} from '../portTransit.js'
import {savedRise} from '../portConsole.js'
import {fitModule} from '../portStructure.js'
import {portCabins} from '../portCabins.js'
import {planner} from '../capacity.js'
import {survey} from '../scale.js'
import {port} from '../port.js'
import {flagRescue} from '../flagRescue.js'
import {flagWindows} from '../flagWindows.js'
import {walkable} from '../flagDeck.js'
import {bridge,sky} from '../bridge.js'
import {pressure as damageControl} from '../pressure.js'
import {pressureRig} from '../pressureRig.js'
import {rescueRail} from '../rescueRail.js'
import {rescueLift} from '../rescueLift.js'
import {liftState} from '../lift.js'
import * as T from 'three'
import {OrbitControls} from 'three/addons/controls/OrbitControls.js'
import {powerScreen} from '../powerScreen.js'
import {powerDesk} from '../powerPanel.js'
import {loopLamp} from '../powerDeck.js'
import {powerPlant,emergencyStrips,ship,homePort,stages,rings,ports,library,mounts,radiator,driveMaterials,jets,
 berth} from '../hull.js'
import {corridor} from '../interior.js'
import {$,v} from './session.js'

export function createAssembly(session,late){
 const {screenState,travelState,release}=session

 const scene=new T.Scene
 function sun(x,y,z,color,intensity){
  const l=new T.DirectionalLight(color,intensity);l.position.set(x,y,z);scene.add(l)
 }
 scene.add(ship,new T.HemisphereLight(0xe0eaff,0x8696b8,1.12))
 sun(-3,5,1.5,0xffdfb7,3.1);sun(1,2,-4,0xb5d8ff,4.1);sun(3,-2,2,0x9cb9ea,.85)
 const motor=propulsion(),engineState=motor.s,plumes=exhaust(scene,jets,driveMaterials)
 const measure=survey(scene)
 planner($('crew'))
 $('plan').onclick=()=>$('crew').showModal()
 sky(scene)
 const command=bridge(scene),passage=port(scene),starboard=port(scene,-1)
 let timer
 function say(t){clearTimeout(timer);$('toast').textContent=t;timer=setTimeout(()=>$('toast').textContent='',3000)}
 const canvas=$('view')
 if(!canvas.getContext('webgl2',{alpha:true,antialias:true})){
  $('toast').textContent='需要 WebGL 2，请开启浏览器硬件加速';throw Error('WebGL 2')
 }
 const renderer=new T.WebGLRenderer({canvas,alpha:true,antialias:true})
 renderer.toneMapping=T.ACESFilmicToneMapping
 renderer.toneMappingExposure=1.13
 const camera=new T.PerspectiveCamera(28,1,1,6000),ortho=new T.OrthographicCamera(-1,1,1,-1,1,5000)
 const orbit=new OrbitControls(camera,canvas)
 orbit.enableDamping=true;orbit.minDistance=38;orbit.maxDistance=4500
 // A slow GPU or a background tab can defer the first frame past the idle
 // deadline. Retain one redraw without advancing the simulation while hidden.
 function wake(){screenState.frameDue=true;screenState.awake=performance.now()+2000}
 orbit.addEventListener('change',wake)
 orbit.addEventListener('start',()=>{orbit.autoRotate=false;$('auto').classList.remove('on')})
 const lift=liftState(()=>pressure.failed('L01')||pressure.flag?.sealed(),(x,z)=>cores.valid(x,z),(x,z)=>cores.front.obstruct(x,z)),person=lift.s,backup=rescueLift(person,()=>pressure.failed('L01B')||pressure.flag?.sealed())
 const portOps=portTransit(person,savedRise(),(fit,pos,unit)=>homePort.sync(fit.fleet,pos,unit))
 const emergencyRail=rescueRail(backup)
 scene.add(emergencyRail.root)
 const pressure=damageControl(portOps.s.fit,true)
 const flag=flagRescue(pressure,person),windows=flagWindows(pressure)
 flag.inShaft=()=>lift.reserved()||lift.calling()||lift.inDoor()||lift.inside()||backup.reserved()||backup.moving()||backup.aboard()
 lift.deck((x,z)=>walkable(x,z,flag))
 const rig=pressureRig(pressure,emergencyRail)
 scene.add(rig.root,rig.inspection.root)
 let portRooms
 function syncCabins(){
  if(!portRooms)portRooms=portCabins(scene,portOps)
  portRooms.sync()
 }
 stages[0].forEach(g=>g.traverse(o=>o.layers.enable(19)))
 stages[2].forEach(g=>g.traverse(o=>{o.layers.enable(18);o.layers.enable(21)}))
 const overviewPlan=shipPlan(scene,camera,orbit,rings,wake,frame,mounts,berth,stages,portOps,()=>({map:late.stations.guide.current(),state:late.stations.trafficState}))
 const proposal=keelPlan(scene,frame,wake)
 const sections=atlas(camera,orbit,wake,hub=>{
  if(!travelState.deck){travelState.deck=corridor();scene.add(travelState.deck.scene);late.transit.spawn()}
  syncCabins()
  if(!late.transit.xport.here()&&!above(person)&&!portOps.inside()&&!late.transit.climb.inside())travelState.deck.sync(lift.cabin());travelState.deck.syncEngineering(systems,catalog,late.transit.hot(),grid,pressure.service12)
  travelState.deck.syncRadial({...late.transit.rail,hub:hub||201,offset:hub?90:0,inDepot:hub===431,refreshStock:true,liveStock:late.freight.mission.live,receiving:null},0)
 },frame,portOps,()=>late.transit.boat.desk.s.home)
 $('areaRoute').onclick=()=>{
  const id=sectionStops[$('areaTitle').textContent]
  if(!id)return
  frame('all');late.transit.chooseRoute(id)
 }
 $('crewStart').onclick=()=>{
  frame('all');$('enter').click()
  if($('travel').hidden)$('travelKey').click()
 }
 $('seeBuilt').onclick=e=>{e.preventDefault();frame('shipPlan')}
 const shots={
  pilotRun:[330,.3,1,.65,72,48],
  x02:[316,.3,1,.65,72,48],
  pressure:[303.4,.95,.82,.7,16,12],
  prometheus:[561,-.48,1,.74,100,83],
  hangars:[316,-.3,1,.45,285,192],
  portC:[316,-.5,-1,1,320,220],
  harbour:[316,-.5,-1,1,320,240],
  fleet:[316,-.5,-1,1,320,240],
  hades:[316,.4,-.85,-1,220,160],
  poseidon:[335,-.62,.52,1,760,356],
  returnPlan:[355,.45,1,.52,285,260],
  shipPlan:[325,-.37,.46,1,754,357],
  insidePlan:[316,0,1,1,110,85],
  keelPlan:[316,-.13,1,.49,280,202],
  drydock:[316,.49,.37,-1,151,83],
  measure:[340,0,0,1,790,495],hatch:[161,0,0,1,9.2,12.2],
  all:[309,-.69,.34,1,744,395],bow:[92,-.65,.32,1,242,148],mid:[316,-.26,.33,1,315,193],aft:[650,1,.17,.36,222,162],side:[340,0,0,1,750,380]
 }
 function frame(id){
  if(screenState.mode==='pilotRun'&&id==='pilotRun'){late.stations.pl.resize();return}
  if(screenState.mode==='pilotRun'&&id!=='pilotRun')late.stations.pl.toggle(false)
  if(screenState.mode==='x02'&&id!=='x02')late.stations.hx.toggle(false)
  if(screenState.mode==='pressure'&&id!=='pressure')late.stations.dcPanel.study(false)
  if(screenState.mode==='prometheus'&&id!=='prometheus')pm.studyMode(false)
  if(screenState.mode==='hangars'&&id!=='hangars'){
   late.stations.flightDesk.toggle(false)
   for(const i of [2,3])for(const o of stages[i])o.visible=screenState.stage>=i
  }
  if(screenState.mode==='portC'&&id!=='portC')late.stations.portDesk.toggle(false)
  screenState.mode=id
  homePort.world.visible=screenState.stage===4&&!['fleet','hades','harbour'].includes(id)
  proposal(id==='keelPlan')
  const [x,a,b,c,width,height]=shots[id],aspect=innerWidth/innerHeight
  const portrait=aspect<.86
  const span=Math.max(width/aspect,height)*(innerHeight<510?1.18:1)
  orbit.enabled=!['side','measure','hatch'].includes(id)
  orbit.autoRotate=false;$('auto').classList.remove('on')
  for(let key of Object.keys(shots))$(key).classList.toggle('on',id===key)
  camera.aspect=aspect
  camera.setViewOffset(innerWidth,innerHeight,0,innerHeight*(id==='keelPlan'?.115:portrait?.045:.018),innerWidth,innerHeight)
  orbit.target.set(x,id==='drydock'?35:0,id==='drydock'?mainBay.z:0)
  camera.position.copy(orbit.target).addScaledVector(v(a,b,c).normalize(),span/(2*Math.tan(14*Math.PI/180)))
  orbit.update()
  ortho.left=-span*aspect/2;ortho.right=-ortho.left;ortho.top=span/2;ortho.bottom=-span/2
  ortho.position.set(x,0,1400);ortho.lookAt(x,0,0);ortho.updateProjectionMatrix()
  overviewPlan.toggle(['shipPlan','returnPlan','poseidon','hades','fleet','harbour'].includes(id),id)
  sections.toggle(id==='insidePlan')
  measure(id,ortho)
  if(id==='portC')late.stations.portDesk.toggle(true)
  if(id==='prometheus')pm.studyMode(true)
  if(id==='pressure')late.stations.dcPanel.study(true)
  if(id==='x02')late.stations.hx.toggle(true)
  if(id==='pilotRun')late.stations.pl.toggle(true)
  const historical=['fleet','hades','harbour'].includes(id)
  late.freight.forgeRig.root.visible=late.freight.mineralRig.root.visible=late.freight.splitRig.root.visible=late.freight.pipeRig.root.visible=late.freight.hades.root.visible=screenState.stage===4&&!historical
  berth.hangars.world.visible=berth.craft.visible=!historical&&screenState.stage>=4
  if(id==='hangars')late.stations.flightDesk.toggle(true)
  wake()
 }
 for(let id of Object.keys(shots))$(id).onclick=()=>{
  if(id==='pilotRun'||id==='x02'||id==='pressure'||id==='prometheus'||id==='hangars'||id==='portC'||id==='harbour'||id==='fleet'||id==='hades'||id==='poseidon'||id==='returnPlan'||id==='shipPlan'||id==='insidePlan'||id==='keelPlan'||id==='drydock'||id==='measure'||id==='hatch')build(4)
  if(id==='bow'&&screenState.stage<1)build(1)
  if(id==='aft'&&screenState.stage<3)build(3)
  frame(id)
 }
 function size(){
  renderer.setPixelRatio(Math.min(2,devicePixelRatio,Math.sqrt(3200000/innerWidth/innerHeight)))
  renderer.setSize(innerWidth,innerHeight,false);if(!travelState.inside)frame(screenState.mode);else wake()
 }
 const names=['龙骨','舰首','双环','动力','舾装']
 const notes=['中央通道与桁架 · 四个 K1 安装位','前向观测台 · 双侧对接口','固定轴承座 · 四向转接通道','三联推进器 · 散热总管与推力架','']
 const catalog=new Map(library.map(m=>[m.id,m]))
 const grid=prometheus(),eng=engineering(grid),systems=eng.s
 const pmWall=powerScreen()
 ship.add(pmWall.root);stages[3].push(pmWall.root)
 function syncRadiators(dt=0){
  powerPlant.sync(grid,dt)
  radiator.forEach((m,i)=>m.color.setHex(loopLamp(grid,i)))
  emergencyStrips.color.setHex(loopLamp(grid,2))
 }
 syncRadiators()
 const cores=pressure.cores=bayControl(pressure,grid)
 const coreRig=commandRig(scene,command.room,cores)
 const pm=powerDesk({grid,frame,camera,orbit,person,wake,release,walk:id=>late.transit.chooseRoute(id),
  aboard:()=>travelState.inside&&!travelState.seated&&!late.transit.boat.pilot()&&!late.freight.monitor.inFlight()&&!late.transit.landing.alive()&&!late.freight.mission.active()&&!late.freight.mission.paused(),
  canStudy:()=>!travelState.inside&&!late.freight.monitor.active()&&!late.transit.landing.alive()&&['all','bow','mid','aft','side','hatch','measure','drydock'].includes(screenState.mode),
  canRoute:()=>!travelState.seated&&!late.transit.boat.pilot()&&!late.freight.monitor.inFlight()&&(!late.freight.monitor.active()||late.freight.monitor.walking())&&!late.transit.landing.alive()&&!late.freight.mission.paused()&&!late.freight.mission.active()&&(travelState.inside||['prometheus','all','bow','mid','aft','side','hatch','measure','drydock'].includes(screenState.mode))
 })
 function load(slots){
  for(const [i,id] of slots.entries()){
   const mount=mounts[i];mount.clear()
   if(id)fitModule(mount,i,catalog.get(id))
   mount.traverse(o=>o.layers.enable(18))
  }
  portOps.modules(mounts.filter(m=>m.children.length).map(m=>{
   m.updateWorldMatrix(true,true)
   const bounds=new T.Box3().setFromObject(m,true)
   return {name:m.name,box:[...bounds.getCenter(new T.Vector3()).toArray(),...bounds.getSize(new T.Vector3()).toArray()]}
  }))
  notes[4]='全长 680 米　·　环径 210 米　·　K1 已装 '+slots.filter(Boolean).length+'/4　·　双舷 B　·　母港 C'
 }
 load(systems.slots)
 for(const n of names){
  const btn=document.createElement('button');btn.textContent=n
  btn.onclick=()=>{build(names.indexOf(n));frame(screenState.mode==='side'?'side':screenState.stage===0?'mid':'all')}
  $('steps').append(btn)
 }
 function build(n){
  starboard.group.visible=passage.group.visible=command.room.visible=n>=1
  screenState.stage=n
  for(let i=0;i<stages.length;i++){
   for(const g of stages[i])g.visible=i<=n
   $('steps').children[i].classList.toggle('on',n===i)
  }
  $('stage').innerHTML='<b>0'+(n+1)+'</b> / 05　'+['承力骨架','指挥舰首','重力环就位','动力段接合','全舰总装'][n]
  $('details').textContent=notes[n]
  $('spin').disabled=n<2;wake()
 }
 const drive=[true,true]
 function drives(){
  screenState.turn=drive.some(Boolean)
  $('spin').textContent=screenState.turn?'双环暂停':'双环启动'
  $('spin').classList.toggle('on',screenState.turn)
  wake()
 }
 $('spin').onclick=()=>{drive.fill(!screenState.turn);drives()}
 $('ringDrive').onclick=()=>{const i=late.transit.aft()?1:0;drive[i]=!drive[i];drives()}
 $('auto').onclick=()=>{if(!orbit.enabled)frame('all');orbit.autoRotate=!orbit.autoRotate;$('auto').classList.toggle('on',orbit.autoRotate);wake()}
 $('import').onclick=()=>$('file').click()
 $('file').onchange=async e=>{
  const f=e.target.files[0];if(!f)return
  try{
   if(f.size>8192)throw Error()
   const {schema,slots}=JSON.parse(await f.text())
   if(schema!=='astra-680/k1'||!Array.isArray(slots)||slots.length!==ports.length||!slots.every((id,i)=>id===null||catalog.get(id)?.type===ports[i].type))throw Error()
   if(!late.transit.platformNotice(slots))return
   if(late.transit.applySlots(slots))say('已载入星渊号 K1 方案，本次预览有效')
   else say('检修廊有人，已拒绝变更对应模块')
  }catch{say('请使用星渊号 V2.0 导出的 K1 配置文件')}
  e.target.value=''
 }

 return {scene,motor,engineState,plumes,command,passage,starboard,say,canvas,renderer,camera,ortho,orbit,wake,
  lift,person,backup,portOps,emergencyRail,pressure,flag,windows,rig,get portRooms(){return portRooms},
  syncCabins,overviewPlan,sections,frame,size,catalog,grid,eng,systems,pmWall,syncRadiators,cores,coreRig,
  pm,load,build,drive}
}
