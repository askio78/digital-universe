import {attachArmour} from './armourConsole.js'
import {hologram,nearTable} from './holoControl.js'
import {holoRig} from './holoRig.js'
import {flagshipDesk} from './flagDesk.js'
import {shipBalance} from './shipBalance.js'
import {zeusDesk} from './zeusDesk.js'
import {supervisor} from './athena.js'
import {relief} from './zeusRelief.js'
import {commandWatch} from './zeusDispatch.js'
import {observe,evidence} from './zeusSignals.js'
import {commandRig} from './zeusRig.js'
import {bayControl} from './zeusBays.js'
import {medicalDesk} from './medicalDesk.js'
import {clinicalPeople} from './medicalScenes.js'
import {gaiaDesk} from './gaiaDesk.js'
import {gaiaHome} from './gaiaHome.js'
import {laneModel} from './gaiaLane.js'
import {ants} from './gaiaAnts.js'
import {crewWatch} from './gaiaCrew.js'
import {watchModels} from './gaiaPeople.js'
import {rescueWay} from './escape.js'
import {rescueRig} from './rescueRig.js'
import {prometheus} from './prometheus.js'
import {fieldDesk} from './fieldDesk.js'
import {sectionStops} from './passagePlot.js'
import {hadesDesk} from './hadesDesk.js'
import {buildHades} from './hadesRig.js'
import {deckLayer,wellLayer,trackLayer,outerLayer} from './hadesInterior.js'
import {buildPilot} from './pilotRig.js'
import {forgeDesk} from './forgeDesk.js'
import {forgePlant} from './forgePlant.js'
import {buildForge} from './forgeRig.js'
import {buildOre} from './oreRig.js'
import {oreDesk} from './oreDesk.js'
import {orePlant} from './orePlant.js'
import {flowDesk} from './flowDesk.js'
import {buildFlow} from './flowRig.js'
import {flowPlant} from './flowPlant.js'
import {pilotDesk} from './pilotDesk.js'
import {pilotFlow} from './pilotFlow.js'
import {hadesCargo} from './hadesCargo.js'
import {hadesTransit,transitHints} from './hadesTransit.js'
import {walkGuide} from './walkGuide.js'
import {travelPanel} from './travelPanel.js'
import {hangarHud} from './hangarHud.js'
import {crewAccess,activeSides,deckName} from './hangarCrew.js'
import {here as onHangar,label as hangarLabel,mainBay,levels,hoists} from './hangars.js'
import {destinations as waterStations} from './delivery.js'
import {crossRig} from './crossRig.js'
import {dropX} from './recovery.js'
import {waterFull} from './warehouse.js'
import {orders} from './orders.js'
import {observation,above,lobby,platform,aboard as inLift,shaftX} from './lookout.js'
import {hud} from "./hud.js"
import {shipPlan} from './shipPlan.js'
import {inspectionRun,inShop} from './maintenance.js'
import {atlas} from './atlas.js'
import {inLab,atLabScreen} from './analysisRoom.js'
import {walkway,inWay,nearest} from './crewWay.js'
import {keelPlan} from './keelPlan.js'
import {readDepot,bayX,bayAt,bayReport} from './stockWalk.js'
import {surface} from './surface.js'
import {supply} from './supply.js'
import {stores} from './stores.js'
import {drop} from './cargoDeck.js'
import {sortie,seats,gallery,DOCK} from './sortie.js'
import {p3Panel} from './p3Panel.js'
import {propulsion,driveText} from './propulsion.js'
import {exhaust} from './nozzles.js'
import {engineering,bays,power,thermal,inTunnel} from './engineering.js'
import {gravity,length as circumference} from './loop.js'
import {speed} from './rotation.js'
import {shipWatch} from './shipWatch.js'
import {locker} from './locker.js'
import {roomAt} from './habitat.js'
import {transfer,HUB} from './transfer.js'
import {chart,portChart} from './navigation.js'
import {portTransit} from './portTransit.js'
import {passengerPanel,portConsole,savedRise} from './portConsole.js'
import {fitModule} from './portStructure.js'
import {portCabins} from './portCabins.js'
import {planner} from './capacity.js'
import {survey} from './scale.js'
import {airlock,sites,nameOf,PORT,INNER,OUTER} from './eva.js'
import {port} from './port.js'
import {flagRescue} from './flagRescue.js'
import {flagWindows} from './flagWindows.js'
import {eyeHeight,walkable} from './flagDeck.js'
import {bridge,sky} from './bridge.js'
import {pressure as damageControl} from './pressure.js'
import {jumpHold} from './jumpPads.js'
import {pressureRig,inspectionLayer} from './pressureRig.js'
import {damagePanel} from './damagePanel.js'
import {stationAt,reserve,banks} from './pressureSpec.js'
import {damageOps,connectSafety} from './damageOps.js'
import {rescueRail} from './rescueRail.js'
import {rescueLift} from './rescueLift.js'
import {clipMotion,chamberHint} from './pressureBoundary.js'
import {floorPosition} from './pathfinder.js'
import {liftState,onBridge,TOP,X} from './lift.js'
import {medicalPlant} from './medicalPlant.js'
import {isolation} from './medicalIsolation.js'
import * as T from 'three'
import {OrbitControls} from 'three/addons/controls/OrbitControls.js'
import {GLTFExporter} from 'three/addons/exporters/GLTFExporter.js'
import {powerScreen} from './powerScreen.js'
import {powerDesk} from './powerPanel.js'
import {equipment,plantLayer,loopLamp} from './powerDeck.js'
import {powerPlant,emergencyStrips,crewHall,well,ship,homePort,stages,rings,ports,library,mounts,radiator,driveMaterials,jets,berth} from './hull.js'
import '../workbench/space.js'
import {corridor,stops} from './interior.js'
const $=id=>document.getElementById(id),v=(...a)=>new T.Vector3(...a)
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
let tick=0,timer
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
let stage=4,mode='all',turn=true,awake=0,frameDue=true
// A slow GPU or a background tab can defer the first frame past the idle
// deadline. Retain one redraw without advancing the simulation while hidden.
function wake(){frameDue=true;awake=performance.now()+2000}
orbit.addEventListener('change',wake)
orbit.addEventListener('start',()=>{orbit.autoRotate=false;$('auto').classList.remove('on')})
const lift=liftState(()=>pressure.failed('L01'),(x,z)=>cores.valid(x,z),(x,z)=>cores.front.obstruct(x,z)),person=lift.s,backup=rescueLift(person)
const portOps=portTransit(person,savedRise(),(fit,pos,unit)=>homePort.sync(fit.fleet,pos,unit))
const emergencyRail=rescueRail(backup)
scene.add(emergencyRail.root)
const pressure=damageControl(portOps.s.fit,true)
const flag=flagRescue(pressure,person),windows=flagWindows(pressure)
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
const overviewPlan=shipPlan(scene,camera,orbit,rings,wake,frame,mounts,berth,stages,portOps,()=>({map:guide.current(),state:trafficState}))
const proposal=keelPlan(scene,frame,wake)
const sections=atlas(camera,orbit,wake,hub=>{
 if(!deck){deck=corridor();scene.add(deck.scene);spawn()}
 syncCabins()
 if(!xport.here()&&!above(person)&&!portOps.inside()&&!climb.inside())deck.sync(lift.cabin());deck.syncEngineering(systems,catalog,hot(),grid)
 deck.syncRadial({...rail,hub:hub||201,offset:hub?90:0,inDepot:hub===431,refreshStock:true,liveStock:mission.live,receiving:null},0)
},frame,portOps,()=>boat.desk.s.home)
$('areaRoute').onclick=()=>{
 const id=sectionStops[$('areaTitle').textContent]
 if(!id)return
 frame('all');chooseRoute(id)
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
 if(mode==='pilotRun'&&id==='pilotRun'){pl.resize();return}
 if(mode==='pilotRun'&&id!=='pilotRun')pl.toggle(false)
 if(mode==='x02'&&id!=='x02')hx.toggle(false)
 if(mode==='pressure'&&id!=='pressure')dcPanel.study(false)
 if(mode==='prometheus'&&id!=='prometheus')pm.studyMode(false)
 if(mode==='hangars'&&id!=='hangars'){
  flightDesk.toggle(false)
  for(const i of [2,3])for(const o of stages[i])o.visible=stage>=i
 }
 if(mode==='portC'&&id!=='portC')portDesk.toggle(false)
 mode=id
 homePort.world.visible=stage===4&&!['fleet','hades','harbour'].includes(id)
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
 if(id==='portC')portDesk.toggle(true)
 if(id==='prometheus')pm.studyMode(true)
 if(id==='pressure')dcPanel.study(true)
 if(id==='x02')hx.toggle(true)
 if(id==='pilotRun')pl.toggle(true)
 const historical=['fleet','hades','harbour'].includes(id)
 forgeRig.root.visible=mineralRig.root.visible=splitRig.root.visible=pipeRig.root.visible=hades.root.visible=stage===4&&!historical
 berth.hangars.world.visible=berth.craft.visible=!historical&&stage>=4
 if(id==='hangars')flightDesk.toggle(true)
 wake()
}
for(let id of Object.keys(shots))$(id).onclick=()=>{
 if(id==='pilotRun'||id==='x02'||id==='pressure'||id==='prometheus'||id==='hangars'||id==='portC'||id==='harbour'||id==='fleet'||id==='hades'||id==='poseidon'||id==='returnPlan'||id==='shipPlan'||id==='insidePlan'||id==='keelPlan'||id==='drydock'||id==='measure'||id==='hatch')build(4)
 if(id==='bow'&&stage<1)build(1)
 if(id==='aft'&&stage<3)build(3)
 frame(id)
}
function size(){
 renderer.setPixelRatio(Math.min(2,devicePixelRatio,Math.sqrt(3200000/innerWidth/innerHeight)))
 renderer.setSize(innerWidth,innerHeight,false);if(!inside)frame(mode);else wake()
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
const pm=powerDesk({grid,frame,camera,orbit,person,wake,release,walk:chooseRoute,
 aboard:()=>inside&&!seated&&!boat.pilot()&&!monitor.inFlight()&&!landing.alive()&&!mission.active()&&!mission.paused(),
 canStudy:()=>!inside&&!monitor.active()&&!landing.alive()&&['all','bow','mid','aft','side','hatch','measure','drydock'].includes(mode),
 canRoute:()=>!seated&&!boat.pilot()&&!monitor.inFlight()&&(!monitor.active()||monitor.walking())&&!landing.alive()&&!mission.paused()&&!mission.active()&&(inside||['prometheus','all','bow','mid','aft','side','hatch','measure','drydock'].includes(mode))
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
 btn.onclick=()=>{build(names.indexOf(n));frame(mode==='side'?'side':stage===0?'mid':'all')}
 $('steps').append(btn)
}
function build(n){
 starboard.group.visible=passage.group.visible=command.room.visible=n>=1
 stage=n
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
 turn=drive.some(Boolean)
 $('spin').textContent=turn?'双环暂停':'双环启动'
 $('spin').classList.toggle('on',turn)
 wake()
}
$('spin').onclick=()=>{drive.fill(!turn);drives()}
$('ringDrive').onclick=()=>{const i=aft()?1:0;drive[i]=!drive[i];drives()}
$('auto').onclick=()=>{if(!orbit.enabled)frame('all');orbit.autoRotate=!orbit.autoRotate;$('auto').classList.toggle('on',orbit.autoRotate);wake()}
$('import').onclick=()=>$('file').click()
$('file').onchange=async e=>{
 const f=e.target.files[0];if(!f)return
 try{
  if(f.size>8192)throw Error()
  const {schema,slots}=JSON.parse(await f.text())
  if(schema!=='astra-680/k1'||!Array.isArray(slots)||slots.length!==ports.length||!slots.every((id,i)=>id===null||catalog.get(id)?.type===ports[i].type))throw Error()
  if(!platformNotice(slots))return
  if(applySlots(slots))say('已载入星渊号 K1 方案，本次预览有效')
  else say('检修廊有人，已拒绝变更对应模块')
 }catch{say('请使用星渊号 V2.0 导出的 K1 配置文件')}
 e.target.value=''
}
let exportView=null
async function exportAssembly(portOnly){
 if(exportView!==null)return
 if(!portOnly&&(monitor.inFlight()||boat.pilot()&&!['就座','乘坐'].includes(flight.phase))){say('请先将信使号回收至上置机库');return}
 const button=$(portOnly?'pcExport':'save'),title=button.textContent
 exportView=mode
 $('save').disabled=$('pcExport').disabled=true
 button.textContent='生成 GLB…'
 try{
  const n=stage
  if(!portOnly&&n>=3)pmWall.sync(grid)
  const copy=(portOnly?homePort.world:ship).clone()
  const {rise}=portOps.s.fit
  copy.name=portOnly?'OLYMPUS-01 / C':'OLYMPUS-01'
  if(portOnly||stage===4)copy.userData={...copy.userData,version:'0.51.1',rise,units:'m',central01:portOps.central.snapshot(),berths:portOps.sim.pos.map((_,i)=>portOps.stroke(i).drop)}
  if(portOnly||n===4){
   rig.sync()
   const hardware=rig.root.clone()
   if(portOnly)hardware.children.slice().filter(o=>!o.name.startsWith('DC / C')).forEach(o=>hardware.remove(o))
   // Preserve the two independently surveyed BR groups at hull level so
   // clearance tests still see every other pressure boundary.
   if(!portOnly)for(const part of [...hardware.children])if(part.name.startsWith('DC / BR /'))copy.add(part)
   copy.add(hardware)
   copy.userData.damageControl={...pressure.snapshot(),reserve,banks,l01B:backup.s.y,
    boundaries:pressure.zones.filter(z=>!portOnly||z.stop).map(({id,gates,primary})=>({id,gates,primary}))}
  }
  if(!portOnly&&n===4){
   copy.add(emergencyRail.root.clone())
   coreRig.addTo(copy)
   copy.userData.balance={simulation:true,units:'m,t,kN',...trimBook.read(false)}
   const x=copy.getObjectByName(hades.root.name)
   if(x)x.visible=true
   const remove=[]
   const installed=copy.getObjectByName(pipeRig.root.name)
   const demeter=copy.getObjectByName(mineralRig.root.name)
   demeter.visible=true
   demeter.traverse(o=>{if(o.userData.indicator)remove.push(o)})
   const hf=copy.getObjectByName(forgeRig.root.name)
   hf.visible=true
   copy.userData.hephaestus={order:'WO-047-02',plate:[348.6,-1.657,-37.78],berth:'M02',access:['forgeDuty','forgeMill','forgeWatch'],pressurised:false}
   copy.userData.demeter={location:[323.39,-11.5,3.1],single:true,solid:'S04',industrial:false}
   const flow=copy.getObjectByName(splitRig.root.name)
   flow.visible=true
   flow.traverse(o=>{if(o.userData.indicator)remove.push(o)})
   copy.userData.flow={branch:49.822,axes:[436.1,437.34],dry:436.72,stroke:1.2,grey:'E02 to LC-01 quarantine',access:['labWater','B1','E02','depot','rack4','shopWater']}
   installed.visible=true
   installed.traverse(o=>{if(o.userData.indicator)remove.push(o)})
   copy.userData.poseidon={unit:'P-01',from:'M02',to:'LC-01',length:67.19,access:['shopWater','B1'],
    power:'pilot',maintenanceM:{feed:1.7,drain:1.4,receiver:1.8},X02:'blind / no connection',inventory:'excluded'}
   x?.traverse(o=>{if(o.userData.intakeParcel)remove.push(o)})
   remove.forEach(o=>o.removeFromParent())
   const original=lineRig.fixed.clone()
   original.name='B1 / LC-01 接收间与原座'
   copy.add(original)
   copy.userData.hades={variant:'B revised',unit:'X02',service:'HAD-01',shell:[316,-16,-60,40,22,36],
    wells:xport.cars.map(q=>({x:q.x,y:q.y,z:-22,id:q.id})),branch:'hades',capacity:{industrial:6,quarantine:6},
    reserve:['HAD-02','HAD-03','HAD-04','HAD-05','26x26x7 m','Poseidon capped'],inventory:'excluded'}
   copy.add(command.exportModel())
   copy.userData.flagship={revision:'D++',posts:16,viewports:windows.snapshot(),locks:flag.snapshot()}
   copy.userData.prometheus={...grid.snapshot(),equipment,datum:'centre x,y,z then length,height,width (m)'}
   copy.userData.hangars={plan:'B',standard:boat.desk.online.map(b=>b.id),service:['HL','HR'],
    vehicle:'EX-01',berth:boat.desk.s.home.id,cargo:'LC-01',levels:[...levels],k1:[...systems.slots]}
   copy.userData.personnel={units:'m',axes:['aft','dorsal','port'],points:guide.current().places.map(p=>({id:p.id,name:p.name,type:p.type,plane:p.plane,x:p.x,z:p.z}))}
  }
  // Convert the M01 specimen's legacy Phong gloss on the cloned mesh
  // only. glTF supports PBR, and otherwise falls back to fully matte.
  copy.traverse(o=>{
   const m=o.material
   if(!m?.isMeshPhongMaterial)return
   o.material=new T.MeshStandardMaterial({color:m.color,emissive:m.emissive,transparent:m.transparent,
    opacity:m.opacity,flatShading:m.flatShading,side:m.side,metalness:0,roughness:(2/(m.shininess+2))**.25})
  })
  const buffer=await new GLTFExporter().parseAsync(copy,{binary:true,onlyVisible:true})
  const url=URL.createObjectURL(new Blob([buffer],{type:'model/gltf-binary'}))
  const a=document.createElement('a');a.download=portOnly?'Olympus-C-'+rise+'m.glb':'Olympus-01-stage-'+(n+1)+'.glb';a.href=url;a.click()
  setTimeout(()=>URL.revokeObjectURL(url),10000);say(portOnly?'已导出母港外部结构与三舰快照':'已导出当前总装阶段')
 }catch{say('导出失败，请重新打开页面再试')}finally{
  $('save').disabled=$('pcExport').disabled=false
  button.textContent=title;exportView=null;wake()
 }
}
$('pcExport').onclick=()=>exportAssembly(true)
$('save').onclick=()=>exportAssembly(false)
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
let labDetail=false
$('labView').onclick=()=>{if(atLabScreen(person)){labDetail=!labDetail;wake()}}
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
let circuit=null
const atRing=()=>!lock.outside()&&!inPassage()&&tram.near()
const evaHold=()=>pressure.zone()?.air===air.side||!grid.main()||!grid.powered('crew')||hot()||!!monitor.duty()||boat.pilot()||!!portOps.sim.queue.length
const lock=airlock(person,portOps.safeRadius,evaHold,d=>pressure.zone()?.air===d),air=lock.s
let vertical=0,slide=0
const inPassage=()=>lock.outside()||(lock.near()&&Math.abs(person.z)>1.2)
for(const m of scene.children.filter(m=>m.isLight))for(const layer of [1,15,16,17,18,19,20,21,27,plantLayer,inspectionLayer,deckLayer,wellLayer,trackLayer,outerLayer,31])m.layers.enable(layer)
// Legacy deep links can select a starting scene while the page is loading.
// From then on the default is continuous travel, including job shortcuts.
let loadingEntry=true
const quick=()=>loadingEntry||$('allowJump').checked&&!jumpHold(trafficState)
function usedShortcut(){
 if(!loadingEntry)nav.markQuick()
}
function chooseRoute(id){
 arrivalLook=null
 if(!inside)$('enter').click()
 guide.select(id)
 wake()
}
function spawn(){
 person.x=X;person.z=-1.18;yaw=Math.PI/2;pitch=.085;wake()
}
let arrivalLook=null
let seated=false
let inside=false,deck,yaw,pitch,drag,held=0
const keys=new Set(),clamp=T.MathUtils.clamp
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
 yaw=Math.PI/2;pitch=i?.025:.085;wake()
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
 if(mission.live.oreCargo||mission.batch()){say('物资处理期间请保持当前配装');return false}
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
const outboundBlock=()=>mission.live.oreCargo?'矿物工单 · 保留艇位':mission.batch()?'请等待物资批次结算':grid.held('cargo')?'起飞供电 · '+grid.held('cargo'):hot()?'主机未冷却':lock.exposed()?'气闸作业中':portOps.sim.queue.length?'母港正在调度':boat.desk.reason(boat.desk.s.home)||boat.desk.reason(boat.desk.s.target)
const serviceP3=p3Panel({motor,ship,ready:()=>grid.powered('drive')&&pressure.s.id!=='PM',wake})
const ignitionBlocked=()=>motor.held()||pressure.s.id==='PM'||!grid.powered('drive')||!!portOps.sim.queue.length||!!monitor.duty()||inDriveHall()||lock.exposed()||(boat.pilot()&&(flight.phase!=='就座'||flight.power!=='断电'))
$('throttle').oninput=e=>{engineState.target=Number(e.target.value);wake()}
$('ignite').onclick=()=>{motor.toggle(ignitionBlocked());if(engineState.phase==='预热')checked=0;wake()}
$('tunnel').onclick=()=>{
 if(inDriveHall())yaw=Math.PI
 else yaw=Math.atan2(8-person.z,526.66-person.x)
 pitch=0;wake()
}
let checked=0,panelKey=''
function enginePanel(){
 const panel=$('propulsion'),s=engineState
 const powerRoom=inside&&inService()&&eng.occupied(person)===power
 const show=inside?(onBridge(person)||powerRoom):(mode==='aft'||mode==='prometheus')&&stage>=3
 if(panel.hidden===show)panel.hidden=!show
 serviceP3(show&&!flagDesk.open())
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
 $('heatNote').textContent=motor.held()?'主推故障 · 检修复测后解锁':grid.held('drive')?grid.held('drive')+' · 查看配电':monitor.duty()?'信使号联运中':portOps.sim.queue.length?'母港作业中':blocked?'人员未撤离':thermal(systems)+' · '+(hot()?'检修门锁定':'检修门开放')
}
$('inspect').onclick=()=>{
 if(inDriveHall()){
  if(person.x>611&&checked<3){
   const unit=ship.getObjectByName('推进器 '+(checked+1))
   if(unit?.children[0]?.name==='P3 / 0'+(checked+1)&&!hot())checked++
   wake()
  }
  return
 }
 if(inService()){eng.act(person,mounts.map(m=>m.children[0]?.name));syncRadiators();wake()}}
let showMap=true
$('toggleMap').onclick=()=>{showMap=!showMap;$('mapBox').classList.remove('big');wake()}
$('mapBox').onclick=()=>$('mapBox').classList.toggle('big')
function visit(side){
 if(!quick())return chooseRoute(side>0?'P01':'S01')
 if(portOps.inside())return
 if(!aboardWay()&&!inDock()&&!inService()&&!person.y&&!person.target&&!inPassage()&&!(atRing()&&tram.active())){
  usedShortcut()
  air.side=air.target=side;person.x=PORT;person.z=-1.12*side;yaw=side*Math.PI/2;pitch=.14;wake()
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
 person.x=shaftX;person.z=-.68;yaw=Math.PI/2;pitch=0;wake()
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
 person.x=313;person.z=0;yaw=-Math.PI/2;pitch=0;wake()
}
$('stations').append(gateStop)
function hallShortcut(){
 return inDock()&&climb.inside()&&[0,...levels].includes(person.y)&&!climb.cars.some(a=>a.trip?.ride)&&!boat.pilot()&&Math.abs(person.z)<45.5
}
function visitHangar(d){
 if(!quick())return chooseRoute((d>0?'HL':'HR')+'lift0')
 if(!inside)$('enter').click()
 if(!activeSides.includes(d)||!hallShortcut()&&(inPassage()||skyLift.moving||car.moving||person.y||person.target||tram.active()||aboardWay()||atO1()&&person.z>1.2||inDock()||inService()||boat.pilot()||portOps.inside()||seated)){
  say('请先回到主轴通道');return
 }
 release();rail.delivery.lineView='';rail.delivery.follow=false
 usedShortcut()
 person.y=person.target=0;person.x=hoists[0];person.z=.43*d;yaw=d*Math.PI/2;pitch=0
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
 if(!inside)$('enter').click()
 if(boat.pilot()||boat.present()&&Math.abs(person.z)>=45.5)return
 if(monitor.duty()||!hallShortcut()&&(inPassage()||skyLift.moving||car.moving||climb.inside()||person.y||person.target||tram.active()||aboardWay()||atO1()&&person.z>1.2||inDock()||inService()||portOps.inside()||seated)){
  say('请在主轴通道、信使号停泊后进入');return
 }
 release();rail.delivery.lineView='';rail.delivery.follow=false
 const b=boat.desk.s.home
 usedShortcut()
 Object.assign(person,{x:b.x,y:b.y,target:b.y,z:b.d*49.1})
 yaw=b.d*Math.PI/2;pitch=-.01;syncCabins();wake()
}
$('dockEntry').onclick=dockEntry
const landing=surface(berth,renderer,flight,release,wake)
$('surfaceGo').onclick=()=>{
 if(!mission.active()&&boat.flying()){
  if(flight.phase==='绕舰巡航')boat.orbit()
  landing.start(false)
 }
}
let onFloor=false,remoteRail=null
function renderReceiving(job,cam,dt){
 if(!job){
  if(!remoteRail&&!rail.receiving)return
  rail.receiving=null;rail.called=false;rail.refreshStock=true;remoteRail=null;onFloor=false
  if(deck)deck.syncRadial(rail,0)
  return
 }
 if(job.keel){
  const root=job.root
  root.matrixAutoUpdate=false;root.matrix.copy(job.frame);root.matrixWorldNeedsUpdate=true
  try{renderer.render(scene,cam)}finally{root.matrixAutoUpdate=true;root.updateMatrix()}
  return
 }
 if(!deck){deck=corridor();scene.add(deck.scene);spawn()}
 const local=quick()&&!monitor.duty()&&(onFloor||inside&&inWarehouse())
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
  if(onFloor&&job.warning){
   onFloor=false;document.body.classList.add('surface');$('cargoView').hidden=false
  }
  if(!remoteRail&&job.t>=114.15&&!job.warning&&!job.h.plan.full){
   if(!onFloor){
    onFloor=true
    yaw=Math.PI/2;pitch=-Math.atan(.085);release()
    document.body.classList.remove('surface');$('cargoView').hidden=true
   }
   if(job.receipt&&!state.called){state.called=true;rail.scanBay=job.h.spoke}
   ringStatus();walk(dt)
  }else{
   deck.syncRadial(state,dt)
   cam.layers.enable(1);cam.far=65;cam.updateProjectionMatrix()
   renderer.render(scene,cam)
  }
 }finally{
  root.matrixAutoUpdate=true;root.updateMatrix();root.visible=true
 }
}
const monitor=supply(scene,renderer,berth,boat,release,wake,renderReceiving,grid)
const mission=stores(scene,boat,systems,release,wake,berth,monitor,()=>inside,outboundBlock,grid)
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
let nearWater=-1
$('waterHere').onclick=()=>{
 if(nearWater<0)return
 if($('orders').hidden)$('ordersKey').click()
 waterRoute.openStation(nearWater)
}
let cockpit=false,tailCam=false,panorama=false
let tailYaw=0,tailPitch=0,tailZoom=1
function resetTail(){tailYaw=tailPitch=0;tailZoom=1}
for(const [id,d] of [['slideLeft',-1],['slideRight',1]]){
 $(id).onpointerdown=e=>{e.currentTarget.setPointerCapture(e.pointerId);slide=d;wake()}
 $(id).onlostpointercapture=()=>slide=0
}
canvas.addEventListener('wheel',e=>{
 if(!inside||!tailCam)return
 e.preventDefault()
 tailZoom=clamp(tailZoom*Math.exp(e.deltaY*.001),.78,1.45);wake()
},{passive:false})
$('tailCam').onclick=()=>{if(flight.seat===0){tailCam=!tailCam;resetTail();wake()}}
$('limit').onclick=()=>{boat.control('limit');wake()}
for(const id of ['supply','drive','lamp'])$(id).onclick=()=>{
 boat.control(id,!!outboundBlock());wake()
}
const panelRay=new T.Raycaster()
let touchStart
canvas.onpointerup=e=>{
 if(!inside||mission.active()||flight.seat!==0||!touchStart||Math.hypot(e.clientX-touchStart.x,e.clientY-touchStart.y)>6)return
 touchStart=null
 const rect=canvas.getBoundingClientRect()
 panelRay.setFromCamera({x:2*(e.clientX-rect.left)/rect.width-1,y:1-2*(e.clientY-rect.top)/rect.height},deck.cam)
 const hit=panelRay.intersectObjects(berth.controls,false)[0]
 if(hit&&hit.distance<2){
  const id=hit.object.userData.command
  if(id==='launch'){if(flight.phase==='就座')$('board').click()}
  else $(id).click()
 }
}
$('perspective').onclick=()=>{
 if(!boat.flying())return
 if(!tailCam)cockpit=!cockpit
 tailCam=false;panorama=false;yaw=Math.PI/2;pitch=0;wake()
}
$('panorama').onclick=()=>{
 if(!boat.flying())return
 panorama=!panorama;cockpit=true;tailCam=false;yaw=Math.PI/2;pitch=0;wake()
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
 if(boat.pilot()){yaw=Math.PI/2;pitch=0}
 release();wake()
}
$('lap').onclick=()=>{boat.orbit();wake()}
$('disembark').onclick=()=>{
 if(!['就座','乘坐'].includes(flight.phase)||flight.power!=='断电')return
 tailCam=false;panorama=false;boat.leave();yaw=-flight.berth.d*Math.PI/2;pitch=0;wake()
}
$('enter').onclick=()=>{
 if(mode==='pilotRun'||mode==='x02'||mode==='hangars'||mode==='prometheus'||mode==='pressure')frame('all')
 $('toast').textContent=''
 const first=!deck
 if(first){deck=corridor();scene.add(deck.scene)}
 syncCabins()
 scene.fog=new T.FogExp2(0x0a1422,.036)
 for(const groups of stages)for(const g of groups)g.visible=true
 starboard.group.visible=passage.group.visible=true;well.visible=true;command.room.visible=true;deck.cam.far=5100
 inside=true;orbit.enabled=false;document.body.classList.add('inside')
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
 yaw=Math.PI/2;pitch=-.085;rail.scanBay=row.sector
 wake()
}
function visitDepot(live=mission.live.rows().length?mission.live:null){
 if(!quick())return chooseRoute('depot')
 if(!deck){
  $('enter').click()
  usedShortcut()
  Object.assign(rail,{hub:431,offset:90,returning:true,spoke:Math.round(rings[1].rotation.x/(Math.PI/4)),open:1})
  person.x=427.6;person.z=104.52;yaw=.68;pitch=-.15;focusReceipt(live)
  wake()
 }else{
  $('enter').click()
  if(inWarehouse())focusReceipt(live)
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
 if(onFloor){monitor.close();wake();return}
 if(!quick()||remoteRail||deck&&!inWarehouse()){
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
 if(!inside||inPassage()||person.y||person.target||rail.moving||boat.pilot()||inService()||seated||inDock()&&!car.lower&&!gallery(person)&&person.z>35.55){
  say('请先回到通道层，或等待接驳舱停稳');return
 }
 release();circuit=null
 usedShortcut()
 Object.assign(rail,{hub:431,shift:0,offset:stock?90:0,open:stock?1:0,gate:0,returning:stock,
  spoke:stock?Math.round(rings[1].rotation.x/(Math.PI/4)):null,home:null,angle:0,syncing:false,elapsed:0})
 boat.wing.down=dest==='wing'
 boat.wing.depth=boat.wing.down?drop:0
 car.lower=dest==='freight';car.depth=car.lower?drop:0
 if(stock){
  const id=monitor.duty()?.sector||mission.live.rows().at(-1)?.sector||5
  rail.liveStock=rail.delivery.demo?waterRoute.training:mission.live;rail.refreshStock=true
  person.x=431+bayX(id);person.z=106.09;yaw=Math.PI/2;pitch=-.085
 }else{
  person.x=325.3;person.z=37.1;yaw=2.32;pitch=-.045
  if(car.lower){person.x=321.1;person.z=39.5;yaw=2.72;pitch=-.17}
  if(dest==='wing'){person.x=310.92;person.z=15.23;yaw=-1.17;pitch=-.17}
  if(dest==='lift'){person.x=327.5;person.z=32.5;yaw=Math.PI;pitch=0}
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
function release(){slide=0;vertical=0;keys.clear();held=0;drag=null}
$('exit').onclick=()=>{
 guide.stop()
 if(portOps.s.trip){say('请等待接驳舱停稳');return}
 if(xport.riding()||car.moving||skyLift.moving||climb.cars.some(a=>a.trip?.ride))return
 if(monitor.duty()){say('航次执行中 · 可在舰内走动或查看跟踪镜头');return}
 if(!mission.cancel('exit'))return
 rail.delivery.lineView=''
 if(rail.delivery.demo&&!waterRoute.active&&!waterRoute.training.state.bLine?.had&&!waterRoute.training.state.pilot&&!waterRoute.training.state.flow)waterRoute.use(false)
 circuit=null;scene.fog=null;build(stage)
 inside=false;release();document.body.classList.remove('inside','flight')
 orbit.enabled=!['side','measure','hatch'].includes(mode)
 if(camera.view.fullWidth!==innerWidth||camera.view.fullHeight!==innerHeight)frame(mode)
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
$('look').onclick=()=>{yaw=Math.atan2(-person.z,300-person.x);pitch=-Math.atan2(air.height,Math.hypot(person.z,300-person.x));wake()}
for(const [id,d] of [['up',1],['down',-1]]){
 $(id).onpointerdown=e=>{e.currentTarget.setPointerCapture(e.pointerId);vertical=d;wake()}
 $(id).onlostpointercapture=()=>vertical=0
}
$('door').onclick=()=>{if(lock.near())lock.action();else lift.door();wake()}
$('ride').onclick=()=>{if(portOps.inside()||atO1())return;if(xport.aboard())xport.ride();else if(backup.aboard())backup.ride();else if(atRing())tram.ride();else if(!lock.near()&&!inService()&&!inDock())lift.ride();wake()}
$('locate').onclick=()=>{
 if(!onBridge(person)||seated)return
 chooseRoute('upper')
 if(!guide.walking)guide.toggle()
}
$('face').onclick=()=>{yaw=Math.PI;pitch=0;wake()}
$('control').onclick=()=>{if(onBridge(person))$('spin').click()}
$('seat').onclick=()=>{
 if(!seated&&pressure.s.id==='BR')return
 if(!onBridge(person)||Math.hypot(person.x-93.86,person.z-1.01)>1.12)return
 seated=!seated
 if(seated){yaw=Math.PI+.106;pitch=-.143}
 wake()
}
const inHall=()=>atRing()&&rail.offset===90&&!rail.moving&&person.z>=97.15
const inWarehouse=()=>inHall()&&aft()&&person.z>=103
$('rackCheck').onclick=()=>{
 if(!inWarehouse()||pressure.s.id==='R02')return
 const id=bayAt(localX())
 rail.scanBay=id;rail.refreshStock=true
 yaw=Math.atan2(109.8-person.z,bayX(id)-localX());pitch=-.2;wake()
}
const cabin=()=>atRing()&&!aft()&&rail.offset===90&&Math.abs(localX())>8&&Math.abs(localX())<24
const currentRoom=()=>cabin()&&roomAt(localX(),person.z-100)
$('bearing').onclick=()=>{
 if(!inHall()&&!cabin())return
 const room=currentRoom()
 if(inWarehouse()){
  yaw=Math.atan2((Math.abs(localX())<.94?100:104.25)-person.z,-localX())
 }else if(!room&&(aft()||localX()>7||localX()<=-24)){
  yaw=Math.abs(localX())<1.5?-Math.PI/2:localX()>0?Math.PI:0
 }else if(room)yaw=Math.atan2(100+room.side*1.8-person.z,HUB+room.x-person.x)
 else if(cabin())yaw=Math.atan2(100-person.z,HUB-7.95-person.x)
 else if(Math.cos(yaw)<-.9)yaw=Math.atan2(96.5-person.z,HUB-person.x)
 else yaw=Math.atan2(100-person.z,HUB-8-person.x)
 pitch=0;wake()
}
$('lights').onclick=()=>{if(cabin()){rail.night=!rail.night;wake()}}
$('locker').onclick=()=>{
 const room=currentRoom()
 if(!room)return
 const i=room.id-1
 rail.lockers[i]=!rail.lockers[i]
 const dz=room.side*locker.front+100-person.z,dx=HUB+room.x+locker.x-person.x
 if(room.side*dz>0){
  yaw=Math.atan2(dz,dx)
  pitch=Math.atan2(-.32,Math.hypot(dx,dz))
 }
 wake()
}
$('reverse').onclick=()=>{skyLift.track=false;yaw+=Math.PI;pitch=0;wake()}
for(const [id,d] of [['back',-1],['forward',1]]){
 $(id).onpointerdown=e=>{e.currentTarget.setPointerCapture(e.pointerId);held=d;wake()}
 $(id).onlostpointercapture=()=>held=0
}
window.addEventListener('blur',()=>{release();guide.stop()})
window.addEventListener('keydown',e=>{
 if($('returnSlots').open||['routeFind','routeGroup'].includes(e.target?.id))return
 if(monitor.duty()&&e.code==='Escape'&&monitor.walking()&&!mission.paused()){
  $('mapBox').classList.remove('big');release();return
 }
 if(onFloor&&!['KeyW','KeyA','KeyS','KeyD','ShiftLeft','ShiftRight','KeyM'].includes(e.code))return
 if(monitor.duty()?.follow&&['KeyW','KeyA','KeyS','KeyD'].includes(e.code))monitor.follow(false)
 if(monitor.active()&&!onFloor&&!monitor.walking()){
  e.preventDefault()
  if(e.code==='Escape')monitor.duty()?monitor.follow(false):monitor.close()
  return
 }
 if(landing.alive()){e.preventDefault();landing.key(e);return}
 if(!inside||mission.paused())return
 if(!boat.pilot()&&!mission.active()&&!e.repeat){
  if(['KeyE','KeyR','KeyT','KeyF','KeyG'].includes(e.code))arrivalLook=null
  if(e.code==='KeyN'){$('travelKey').click();wake();return}
  if(e.code==='KeyK'&&guide.target){guide.toggle();wake();return}
  if(['KeyW','KeyA','KeyS','KeyD','KeyR','KeyF','KeyT','Space','KeyQ'].includes(e.code))guide.stop()
 }
 if(e.code==='KeyG'&&e.shiftKey&&!e.repeat&&!boat.pilot()&&forge.local){
  e.preventDefault();hf.show(true);return
 }
 if(e.code==='KeyU'&&e.shiftKey&&!e.repeat&&!boat.pilot()&&dm.local()){
  e.preventDefault();dm.show(true,({'EX-01':'load',window:'load',C01:'load',Q01:'qc',freight:'mill',depot:'rack',rack4:'rack',E02:'filter'})[dm.local()]);return
 }
 if(e.code==='KeyU'&&!e.repeat&&!boat.pilot()&&fl.local()){
  e.preventDefault();fl.show(true,({labWater:'lab',shopWater:'path',B1:'end',depot:'cargo',rack4:'cargo'})[fl.local()]);return
 }
 if(e.code==='KeyV'&&!e.repeat&&!boat.pilot()&&pl.local()){e.preventDefault();return}
 if(!e.repeat&&!flagDesk.open()&&onBridge(person)&&!boat.pilot()){
  if(e.code==='KeyH'){e.preventDefault();projection.action('fold');wake();return}
  if(e.code==='KeyE'&&nearTable(position())){e.preventDefault();flagDesk.show('holo');return}
 }
 if(e.code==='KeyE'&&!e.repeat&&escape.local()&&escape.ride()){e.preventDefault();return}
 if(e.code==='KeyE'&&!e.repeat&&hx.local()){e.preventDefault();return}
 if(e.code==='KeyE'&&!e.repeat&&dcPanel.local()){e.preventDefault();return}
 if(e.code==='KeyE'&&!e.repeat&&pm.local()){e.preventDefault();return}
 if(portPassenger.key(e))return
 if(e.code==='KeyG'&&!e.repeat&&boat.flying()&&!mission.active()){$('surfaceGo').click();return}
 if(e.code==='KeyT'&&!e.repeat&&!$('landingSlot').hidden){$('landingSlot').click();return}
 if(e.code==='KeyU'&&!e.repeat&&flight.phase==='就座'){$('bayCam').click();return}
 if(e.code==='KeyJ'&&!e.repeat){$('inventory').click();return}
 if(e.code==='KeyZ'&&!e.repeat&&boat.flying()){$('prospect').click();return}
 if(mission.active()&&!['KeyR','Escape','KeyM'].includes(e.code))return
 if(e.code==='Space')e.preventDefault()
 if(e.key==='Escape'&&$('mapBox').classList.contains('big'))$('mapBox').classList.remove('big')
 else if(e.key==='Escape')$('exit').click()
 else if(e.code==='KeyY'&&!e.repeat&&nearWater>=0)$('waterHere').click()
 else if(e.code==='KeyM'&&!e.repeat)$('toggleMap').click()
 else if(e.code==='KeyH'&&!e.repeat&&boat.flying())$('panorama').click()
 else if(e.code==='KeyN'&&!e.repeat&&flight.seat===0)$('tailCam').click()
 else if(e.code==='KeyX'&&!e.repeat&&boat.flying())$('limit').click()
 else if(e.code==='KeyU'&&!e.repeat&&!boat.pilot()&&fl.local()){
  e.preventDefault();fl.show(true,({labWater:'lab',shopWater:'path',B1:'end',depot:'cargo',rack4:'cargo'})[fl.local()]);return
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
 touchStart={x:e.clientX,y:e.clientY}
 if(inside){canvas.setPointerCapture(e.pointerId);drag=[e.clientX,e.clientY]}
}
canvas.onlostpointercapture=()=>drag=null
canvas.onpointermove=e=>{
 if(!drag)return
 guide.stop();arrivalLook=null
 rail.delivery.lineView='';rail.delivery.follow=false;skyLift.track=false
 if(tailCam&&(boat.flying()||flight.phase==='就座')){
  tailYaw=clamp(tailYaw-(e.clientX-drag[0])*.006,-1.32,1.32)
  tailPitch=clamp(tailPitch+(e.clientY-drag[1])*.006,-1,1)
  drag=[e.clientX,e.clientY];wake();return
 }
 yaw-=(e.clientX-drag[0])*.005
 pitch=clamp(pitch+(e.clientY-drag[1])*.005,-1.35,1.35)
 drag=[e.clientX,e.clientY];wake()
}
function updatePort(){
 const d=air.side,side=nameOf(d),z=person.z*d,out=lock.outside(),near=lock.near(),inLock=z>INNER+.5&&z<OUTER-.5
 const admit=z>=INNER-3&&z<INNER-.5&&air.mode==='ready'
 const outbound=d*Math.sin(yaw)>0
 const vacuumHint=outbound?'外门已开 · 向前出舱，按 E 复压回舰':'按 E 关闭外门并复压，或继续舱外活动'
 const entryHint=!grid.main()?'应急供电 · 仅返舱，沿内门返回':portOps.sim.queue.length?'母港调度中 · 等待泊位停稳':hot()?'主机热态 · 禁止泄压，请沿内门返回':monitor.duty()||boat.pilot()?'信使号作业中 · 暂停出舱':outbound?'按 E 关闭内门并泄压，或转身返回':'内门已开 · 向前走回轴向通道'
 const canCycle=!out&&!air.auto&&inLock&&['entry','vacuum'].includes(air.mode)
 $('cycle').hidden=!near||out||!(admit||canCycle)
 $('cycle').disabled=canCycle&&air.mode==='entry'&&evaHold()
 $('cycle').textContent=admit?'开启内门 E':air.mode==='entry'?'泄压出舱 E':'复压回舰 E'
 for(const id of ['look','home','up','down'])$(id).hidden=!out
 $('tour').hidden=!out||(air.auto&&!air.tour)
 $('tour').textContent=air.tour?'取消巡航':'巡航至'+sites[air.site][0]
 $('home').hidden=!out||air.tour
 $('destination').hidden=!out||air.auto
 $('destination').textContent='目标 '+nameOf(air.target)+' · T 切换'
 if(!near)return
 $('stations').hidden=inPassage()
 $('ride').hidden=true
 $('deckName').textContent='奥林匹斯号　 /　'+side
 $('readout').textContent=side+'　·　'+Math.round(air.pressure)+' kPa'
 const modes={shut:'内门关闭中',admit:'正在开启内门',sealIn:'内门关闭中',pump:'正在泄压，等待外门解锁',release:'外门开启中',sealOut:'外门关闭中',fill:'正在复压，等待内门解锁'}
 let hint=(d>0?'沿橙色':'沿青色')+'引导线前往内门 · 距离 '+Math.round(INNER-z)+' 米'
 if(!outbound&&air.mode==='entry')hint=entryHint
 if(z>=INNER-.5)hint=air.mode==='vacuum'?'外门已开，向外移动至失重区':'请走离门槛再操作'
 if(admit)hint='按 E 开启内门，走入气闸'
 if(canCycle)hint=air.mode==='entry'?entryHint:vacuumHint
 if(air.auto)hint='正在通过外门'
 $('info').textContent=modes[air.mode]||hint
 $('guide').textContent='WASD 移动　Shift 加速　E 操作气闸　·　通行时两道门互锁'
 if(out){
  const target=nameOf(air.target)
  $('deckName').textContent='奥林匹斯号　 /　舱外导航'
  $('readout').textContent='距'+target+'　'+Math.hypot(person.x-PORT,person.z-air.target*OUTER,air.height).toFixed(1)+' 米'
  $('home').textContent=air.auto?'取消返舱 R':'辅助返舱 R'
  $('home').disabled=air.auto&&air.leg==='对准入口'&&Math.hypot(person.z,air.height)<36
  $('info').textContent=air.tour?'检修巡航 · '+air.leg:air.auto?'辅助返舱 · '+air.leg:air.blocked?'接近舰体 · 请向外移动后再绕行':'按 T 切换返舱目标 · 按 R 自动绕行至入口'
  $('guide').textContent='WASD 平移　空格上升　Q 下降　Shift 加速　M 地图'
 }
}
$('circuit').onclick=()=>{
 if(circuit)circuit=null
 else if(onDeck()&&Math.abs(localX())<2)circuit={phase:'center',distance:0,velocity:0}
 wake()
}
function updateDock(cam){
 const s=flight,piloting=boat.pilot(),free=boat.flying(),seated=s.phase==='就座'
 const z=boat.local().z+46,upperBay=onHangar(person),direction=s.berth.d*Math.sin(yaw)
 const row=boat.row(),door=boat.doorway(),rider=s.phase==='乘坐'
 $('landingSlot').hidden=!!monitor.duty()||mission.active()||!inDock()||!onHangar(person)||!(free||seated||!piloting&&Math.abs(person.z)<=46)
 $('landingSlot').textContent='返航 '+boat.desk.s.target.id+' T'
 $('abortReturn').hidden=s.phase!=='返航'||!!monitor.duty()
 $('board').hidden=!inDock()||(!piloting&&!door&&row<0)||(piloting&&!free&&!seated)
 $('otherSeat').hidden=!inDock()||piloting||row<0
 if(row>=0)$('otherSeat').textContent=seats[row+1].name+' B'
 $('stow').hidden=!inDock()||!boat.present()||piloting||z<40.5||z>=43.5
 $('stow').textContent=(s.stow?'关闭':'开启')+'储物柜 C'
 document.body.classList.toggle('flight',free||tailCam)
 $('slideLeft').hidden=$('slideRight').hidden=!free
 $('tailCam').hidden=s.seat!==0||(!seated&&!free)
 $('tailCam').textContent=tailCam?'返回视角 N':'艇尾 N'
 $('limit').hidden=!free
 $('limit').textContent='推力 '+Math.round(s.limit*100)+'% X'
 $('perspective').hidden=!free
 $('perspective').textContent=tailCam?'退出艇尾 V':cockpit?'跟随视角 V':'驾驶视角 V'
 $('panorama').hidden=!free||tailCam
 $('panorama').textContent=panorama?'显示座舱 H':'全景 H'
 $('lap').hidden=!free
 const powered=s.power!=='断电',driveOn=!['断电','通电','待命'].includes(s.power)
 $('disembark').hidden=(!seated&&!rider)||powered
 $('supply').hidden=$('drive').hidden=!seated
 $('lamp').hidden=s.seat!==0
 $('supply').textContent=powered?'断电 P':'通电 P'
 $('supply').disabled=driveOn||!!monitor.duty()
 $('drive').textContent=driveOn?'停机 I':'启动推进 I'
 $('drive').disabled=['断电','通电','停机'].includes(s.power)||(!driveOn&&!!outboundBlock())
 $('lamp').textContent='照明 · '+s.light+' L'
 $('board').disabled=seated&&(s.power!=='就绪'||!!outboundBlock())
 $('board').classList.toggle('on',!$('board').disabled)
 $('supply').classList.toggle('on',seated&&(!powered||s.returned&&s.power==='待命'))
 $('drive').classList.toggle('on',seated&&(s.power==='待命'&&!s.returned||s.power==='就绪'&&s.returned))
 $('reverse').hidden=piloting
 for(const [id,walk,fly] of [['up','升','上升 空格'],['down','降','下降 Q'],['forward','前进','前进 W'],['back','后退','后退 S']]){
  const label=free?fly:walk
  if($(id).textContent!==label)$(id).textContent=label
 }
 if(!dockNear())return
 $('ride').hidden=true
 $('stations').hidden=inDock()
 if(!upperBay){
  $('deckName').textContent='LC-01　 /　密封货运与加工'
  $('readout').textContent=person.z<14?'货务区入口':person.z<22?'船务大厅':'货运升降机与观景廊'
  $('info').textContent=person.z>1.2?'沿橙线返回主轴 · 侧翼通往加工区':'沿橙线进入物流区 · 前往信使号请乘机库梯'
  return
 }
 $('deckName').textContent=s.berth.id+'　/　'+hangarLabel(s.berth.d)+'机库　·　'+(s.berth.tier?'上层':'下层')
 $('readout').textContent=piloting?'EX-01  信使　·　'+s.phase:z<14?'机库入口':z<22?'候船厅':z<40?'登艇廊':z<43.5?'装备舱':z<46.7?'乘员舱':'信使号驾驶舱'
 $('info').textContent=z<45.2?'沿橙线直行至驾驶位 · Shift 加速':'按 E 入座 · 转身可步行返回'
 $('board').textContent=free?'辅助回坞 R':seated?'申请离舰 E':door?(s.open?'关闭双门 E':'开启双门 E'):row>=0?seats[row].name+' E':''
 $('lap').textContent=s.phase==='绕舰巡航'?'停止巡航':'绕舰巡航'
 if(!piloting){
  if(inDock()&&direction<-.4)$('info').textContent='沿橙线返回轴向通道'
  if(door)$('info').textContent=z>39.28&&z<40.48?'门槛保护 · 请继续前行':boat.passage()?'双门已开 · 通行后可按 E 关闭':s.open?'正在依次开门':s.link||s.hatch?'正在关闭':'按 E 开启廊门与艇门'
  if(!door&&z>=40.5&&z<43.5)$('info').textContent='舱外服 · 生命保障背包 · 野外设备　/　C 操作 S01'
  else if(z>=43.5&&direction>=-.4)$('info').textContent=row===0?'E 主驾驶 · B 副驾驶':'沿过道前往驾驶舱 · E / B 选择座位'
  return
 }
 $('forward').hidden=$('back').hidden=!free
 $('up').hidden=$('down').hidden=!free
 $('guide').textContent=free?'W/S 前后　A/D 左右　空格/Q 升降　R 回坞':'舱门联锁 · 泊位锁定并复压后可离席'
 $('info').textContent=free?'距中轴 '+Math.round(s.r)+' 米　·　'+(s.phase==='绕舰巡航'?'巡航 '+Math.floor(s.lap*100)+'%':'高度 '+Math.round(s.r*Math.sin(s.a))+' 米'):seated?(hot()?'主机未冷却 · 请在舰尾停机':'泊位锁定 · 按 E 离舰，F 离席'):'自动引导中 · 请保持就座'
 if(free){
   const channels=[['主推',s.output[0]],['反推',s.reverse],[s.side>0?'右移':'左移',Math.abs(s.side)],[s.lift>0?'上升':'下降',Math.abs(s.lift)]]
   if(s.pulse&&(s.reverse||s.side||s.lift))$('info').textContent+='　·　'+s.pulse.mode
   $('info').textContent+='　·　'+(channels.filter(([,v])=>v>.0001).map(([name,v])=>name+' '+Math.max(1,Math.round(v*100))+'%').join('　')||'喷口待机')
  }
 if(rider||seated)$('info').textContent=seats[s.seat].name+(rider?' · 拖动环视 · F 离席':hot()?' · 主机未冷却':' · E 封舱离舰 · F 离席')
 if(seated){
  const hint={断电:s.returned?'F 离席 · 到尾门按 E 返回母舰':'P 接通电源 · F 离席',通电:'驾驶屏依次上线',待命:s.returned?'P 断电后离席 · I 再次启动':'I 启动推进 · 自动关闭双门',自检:'检查舱门、储物柜和泊位锁定',预热:'推进器预热中',就绪:s.returned?'I 停机 → P 断电 → F 离席':'E 申请离舰 · I 停机',停机:'等待推进器停转'}
  $('info').textContent='主驾驶　/　'+s.power+'　·　'+(outboundBlock()||hint[s.power])
  $('guide').textContent='点击驾驶台开关或使用快捷键 · L 切换照明'
 }
 scene.fog.density=.00034
 const sn=Math.sin(s.bank),cs=Math.cos(s.bank)
 if(['收廊','解锁','锁定','接廊'].includes(s.phase)){
  $('info').textContent='泊位监控　·　'+({收廊:'登艇廊收回',解锁:'释放锁爪',锁定:'锁爪闭合',接廊:'登艇廊对接'})[s.phase]
  cam.layers.set(0)
  const b=s.berth
  cam.position.set(b.x+6.65*b.d,b.y+3.1,47.55*b.d)
  cam.lookAt(b.x+.88*b.d,b.y-1.14,54*b.d)
 }else if(tailCam&&(seated||free)){
  cam.layers.set(0)
  const craft=berth.craft
  cam.up.set(0,1,0).applyQuaternion(craft.quaternion)
  const az=seated?clamp(tailYaw,-.66,.66):tailYaw+.28
  const el=seated?clamp(tailPitch+.14,-.32,.48):tailPitch+.23
  const distance=seated?Math.min(11.2,9*tailZoom):16*tailZoom
  const target=new T.Vector3(0,-.35,-6.7).applyQuaternion(craft.quaternion).add(craft.position)
  cam.position.set(Math.sin(az)*Math.cos(el),Math.sin(el),-Math.cos(az)*Math.cos(el))
   .multiplyScalar(distance).applyQuaternion(craft.quaternion).add(target)
  cam.lookAt(target)
  $('guide').textContent='拖动旋转 · 滚轮缩放 · N 返回'
  if(seated)$('readout').textContent='艇尾检视 · 登艇廊已隐藏'
 }else if(!cockpit&&(s.r>128||free||s.phase==='返航')){
  cam.layers.set(0)
  cam.position.set(-10,12*cs+30*sn,30*cs-12*sn).add(berth.craft.position)
  cam.up.set(0,cs,-sn)
  cam.lookAt(v(1,6*cs-22*sn,-22*cs-6*sn).add(berth.craft.position))
 }else{
  cam.layers.set(0)
  const seat=seats[s.seat],q=berth.craft.quaternion
  const wide=cockpit&&!seated&&!rider
  if(wide){cam.fov=89;cam.updateProjectionMatrix()}
  cam.position.set(wide?.64:seat.x,wide?.19:-.25,seat.z+(wide?.32:0)).applyQuaternion(q).add(berth.craft.position)
  cam.up.set(0,1,0).applyQuaternion(q)
  const a=yaw-seat.angle
  cam.lookAt(new T.Vector3(Math.cos(a),Math.tan(pitch)-.035,Math.sin(a)).applyQuaternion(q).add(cam.position))
 }
}
function flightBlock(stock,rows){
 return outboundBlock()?outboundBlock():!systems.slots.includes('TK-01')?'缺少 TK-01':waterFull(rows)?'净水货位已满':stock.ice>80?'低温仓余量不足':flight.open||flight.hatch||flight.link?'登艇廊双门未闭':flight.phase!=='停泊'||flight.power!=='断电'||!flight.locked?'等待回坞断电':''
}
function walk(dt){
 if(portOps.s.heading!==null){yaw=portOps.s.heading;pitch=-.04;portOps.s.heading=null}
 const {cam}=deck
 const f=held+Number(keys.has('KeyW'))-Number(keys.has('KeyS')),r=Number(keys.has('KeyD'))-Number(keys.has('KeyA'))
 const dist=seated?0:dt*(keys.has('ShiftLeft')||keys.has('ShiftRight')?4.5:1.4)/Math.max(1,Math.hypot(f,r))
 if(f||r){rail.delivery.follow=false;rail.delivery.lineView=''}
 const forward=f*Math.cos(yaw)-r*Math.sin(yaw),lateral=f*Math.sin(yaw)+r*Math.cos(yaw)
 let dx=dist*forward,dz=dist*lateral
 if(f||r||circuit||mission.paused()||seated||boat.pilot()||drag){
  guide.stop();arrivalLook=null
 }
 const steer=guide.drive(dt)
 if(steer){
  const delta=Math.atan2(Math.sin(steer.angle-yaw),Math.cos(steer.angle-yaw))
  if(Math.abs(delta)<1.03){dx=steer.dx;dz=steer.dz}
  yaw+=clamp(delta,-dt*4,dt*4)
  pitch+=clamp(-pitch,-dt,dt)
 }
 if(arrivalLook&&!steer){
  const [a,b]=arrivalLook,delta=Math.atan2(Math.sin(a-yaw),Math.cos(a-yaw))
  yaw+=clamp(delta,-dt*3.8,dt*3.8)
  pitch+=clamp(b-pitch,-dt*1.6,dt*1.6)
  if(Math.abs(delta)<.01&&Math.abs(b-pitch)<.01)arrivalLook=null
 }
 if(circuit&&(f||r||!onDeck()))circuit=null
 if(circuit){
  const c=circuit
  const target=c.phase==='finish'?-Math.PI/2:0
  yaw+=clamp(Math.atan2(Math.sin(target-yaw),Math.cos(target-yaw)),-dt*2.6,dt*2.6)
  pitch+=clamp(-pitch,-dt,dt)
  if(c.phase==='center'){
   dx=clamp(-localX(),-dt*1.5,dt*1.5)
   dz=clamp(100-person.z,-dt*1.5,dt*1.5)
   if(Math.abs(localX())<.001&&Math.abs(person.z-100)<.001&&Math.cos(yaw)>.999)c.phase='tour'
  }else if(c.phase==='tour'){
   const remaining=circumference-c.distance
   c.velocity=Math.min(12,c.velocity+dt*4,Math.sqrt(8*remaining))
   dx=Math.min(remaining,c.velocity*dt);c.distance+=dx
   if(remaining<=dx)c.phase='finish'
  }else if(Math.sin(yaw)<-.999){yaw=-Math.PI/2;circuit=null}
 }
 if(!flag.riding())flag.request(position(),dx,dz)
 cores.request(position(),dz)
 if(pressure.s.id)({dx,dz}=clipMotion(pressure,position(),dx,dz))
 if(flag.riding()){dx=dz=0}
 else if(lock.outside()||air.auto){
  const guiding=air.auto,focus=air.tour?Math.min(680,sites[air.site][1]):PORT
  lock.fly(dt,[forward,vertical+Number(keys.has('Space'))-Number(keys.has('KeyQ')),lateral],keys.has('ShiftLeft')||keys.has('ShiftRight'))
  if(guiding){
   const bearing=Math.atan2(-person.z,focus-person.x)
   const gap=bearing-yaw
   yaw+=Math.atan2(Math.sin(gap),Math.cos(gap))*Math.min(1,dt*4)
   pitch+=(-Math.atan2(air.height,Math.hypot(focus-person.x,person.z))-pitch)*Math.min(1,dt*4)
  }
 }else if(escape.handles())way.move(person,dx,dz)
 else if(xport.here())xport.step(dx,dz)
 else if(lock.near())lock.walk(dx,dz)
 else if(portOps.inside()||portOps.near()&&dz<0)portOps.walk(dx,dz)
 else if(atO1()&&(above(person)||person.z>1.2||skyLift.moving||dz>0))lookout.step(person,0,dx,dz)
 else if(aboardWay()||!person.y&&Math.abs(person.x-nearest(person.x))<2&&person.z<=0&&dz<0)way.move(person,dx,dz)
 else if(dockNear()||climb.handles(dz)){
  if(climb.handles(dz))climb.step(dx,dz,monitor.inFlight())
  else boat.walk(dx,dz,monitor.inFlight())
 }
 else if(atRing())tram.step(0,dx,dz,true,ringAngle())
 else if(eng.near(person)>=0)eng.step(person,dx,dz,hot())
 else if(backup.handles(dz))backup.step(dx,dz)
 else lift.step(0,dx,dz)
 rail.inDepot=aft()&&rail.offset===90&&person.z>=97.15&&Math.abs(localX())<18
 deck.syncRadial(rail,dt)
 deck.syncEngineering(systems,catalog,hot(),grid)
 passage.update(lock.chambers[1])
 starboard.update(lock.chambers[-1])
 cam.layers.set(1)
 if(onFloor||monitor.walking()&&rail.receiving&&!rail.receiving.receipt&&rail.inDepot)cam.layers.enable(8)
 if(lock.outside()||(inPassage()&&air.outer>0))cam.layers.enable(0)
 else cam.layers.disable(0)
 crewHall.sync(way.open,way.bulk)
 berth.works.sync(car)
 if(!xport.here()&&!above(person)&&!portOps.inside()&&!climb.inside())deck.sync(lift.cabin())
 const {x,y,z,open,want,target}=person
 const upper=y===TOP,aboard=onBridge(person)
 command.update(lift.cabin(),windows,pressure,grid,inside&&person.y>24||mode==="insidePlan")
 scene.fog.density=inPassage()?.00045:upper?.006:.036
 if(seated)cam.position.set(92.62,29.48,1.01)
 else cam.position.set(x+rail.shift,y+(aboard?eyeHeight(x,z):0)+air.height-.05-car.depth-boat.wing.depth,z)
 cam.far=rail.offset===90?65:5100
 cam.fov=seated?60:74;cam.aspect=innerWidth/innerHeight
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
 cam.lookAt(cam.position.x+Math.cos(yaw),cam.position.y+Math.tan(pitch),cam.position.z+Math.sin(yaw))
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
 $('seat').hidden=!seated&&pressure.s.id==='BR'||!aboard||Math.hypot(x-93.86,z-1.01)>1.12
 $('seat').textContent=seated?'离席 F':'入座 F'
 $('face').hidden=!aboard||seated
 $('locate').hidden=!aboard||seated
 for(const id of ['forward','back'])$(id).hidden=seated
 $('control').hidden=!aboard
 $('control').textContent=turn?'暂停双环 G':'启动双环 G'
 $('guide').textContent=upper?'拖动环视　WASD 移动　F 入座或离席　G 控制双环　Esc 总装视图':'拖动环视　WASD 移动　Shift 加速　Esc 总装视图　·　N 舰内导航　K 沿线行走'
 if(upper){
  $('info').textContent=aboard?(seated?'舰长席已就位 · 按 F 离席':'靠近中央座椅按 F 入座 · 返程可点「步行至梯口」'):(moving?'正在关闭舱门':want?'转身直走至通道中央，再点「面向舰首」':'按 E 开门')
  if(aboard&&z>.25&&x>98)$('info').textContent='再往外走一步，离开门框后点「面向舰首」'
  if(aboard)$('readout').textContent=(seated?'舰长席':'指挥舰桥')+'　·　'+(drive.every(Boolean)?'双环运行中':turn?drive[0]?'前环运行':'后环运行':'双环已暂停')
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
 $('bearing').textContent=room?'面向房门':cabin()?'面向大厅':Math.cos(yaw)<-.9?'面向接驳舱':'面向 A 区'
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
 $('circuit').hidden=!circuit&&(inWarehouse()||!onDeck()||Math.abs(localX())>=2)
 $('circuit').textContent=circuit?'停止巡览':'绕环巡览'
 $('ringDrive').hidden=!atRing()
 $('ringDrive').disabled=false
 $('ringDrive').textContent=(drive[aft()?1:0]?'暂停':'恢复')+(aft()?'后环':'前环')
 if(onDeck()&&(aft()||localX()>7||localX()<=-24)){
  $('bearing').textContent=Math.abs(localX())<1.5?'面向接驳舱':'面向近路'
  if(Math.abs(localX())>7)$('info').textContent='沿环廊可回到 '+(aft()?'R02':'R01')+' · Shift 加速'
  if(Math.abs(localX())>7)$('readout').textContent=(aft()?'生态环廊':'生活环廊')+'　·　距站 '+Math.round(Math.abs(localX()))+' 米'
 }
 if(circuit){
  $('bearing').hidden=true
  $('info').textContent='巡览 '+Math.floor(circuit.distance)+' / 628 米 · 移动可中止'
 }
 $('voyage').disabled=hot()
 $('voyage').textContent=hot()?'待主机冷却':'实采联运'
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
 }else if(aft()&&onDeck()&&Math.abs(localX())<7&&!circuit)$('info').textContent='正前方通往总仓 · 两侧为生态环廊'
 const station=lock.outside()?-1:eng.near(person),bay=station<0?-1:eng.occupied(person)
 $('inspect').hidden=true;$('inspect').disabled=false
 if(aboard)$('readout').textContent+='　·　'+thermal(systems)
 if(station>=0){
  $('ride').hidden=true
  $('stations').hidden=bay>=0
  if(bay<0){
   const target=station===power||Math.sin(yaw)>=0?station:station+2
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
 const tunnel=inDriveHall()
 $('tunnel').hidden=bay!==power||!tunnel&&(hot()||z<6.9||z>9.1)
 $('tunnel').textContent=tunnel?'面向动力间':'面向检修廊'
 if(bay===power&&!tunnel&&z<10)$('info').textContent=hot()?'主机运转或冷却 · 检修廊已封闭':'8 米处左转进 P3、右转到配电台，直行至冷却台'
 if(tunnel){
  $('readout').textContent='P3 检修廊　·　'+(x>611?'抵达三联主机':'距主机 '+Math.ceil(613.08-x)+' 米')
  $('inspect').hidden=x<=611||checked===3
  $('inspect').textContent='核对 0'+(checked+1)+' 号机 E'
  $('info').textContent=x>611?'主机安装核对 '+checked+'/3 · '+(motor.held()?'待检修 '+motor.faults().join('、'):'点火联锁生效'):'点火已锁定 · Shift 加速 · 沿灯带返回动力间'
 }
 if(onFloor){
  const job=rail.receiving
  for(const id of ['voyage','runInbound','oreInbound','switchStock','rackCheck','exit','inventory'])$(id).hidden=true
  $('info').textContent=job.receipt?'签收完成 · 绿灯指示本批货位':'S0'+job.h.spoke+'  ·  双轨送入 '+job.h.plan.targets.map(a=>a.name).join(' / ')+'　·　可自由走动'
 }else $('exit').hidden=$('inventory').hidden=false
 updateDock(cam)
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
  $('labView').textContent=labDetail?'任务准备 E':'总仓分布 E'
  $('voyage').hidden=!consoleNear||!!duty
  $('voyage').disabled=!!blocked
  $('voyage').textContent=blocked|| (stock.cargo?'卸货并联运':'派出信使号')
  crewHall.syncLab(rows,stock,state,labDetail,performance.now())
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
  $('info').textContent='面向货运廊，向右转入处理翼 · J 物资'
 }else if(windowBay){
  scene.fog.density=.006
  $('readout').textContent='LC-01　·　转接井观察窗'
  $('info').textContent=person.z>35?'沿橙线返回 · 观景廊尽头右转入梯':'沿青灯至侧窗 · 直行入梯按 R'
  $('stow').hidden=true
 }else if(inDock()&&person.z>=28&&person.z<35.5)$('info').textContent='沿青色灯带进入侧面观景窗'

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
 $('mapBox').hidden=!showMap||mission.active()||mission.inspecting()
 $('toggleMap').hidden=false
 $('toggleMap').classList.toggle('on',showMap)
 nearWater=waterStations.findIndex(({x,z},i)=>(i?aboardWay():inHall()&&aft())&&Math.hypot((i?person.x:localX())-x,person.z-z)<2.9)
 rail.localStation=inHall()&&aft()&&!inWarehouse()&&Math.abs(localX())<7.5?0:lab?1:workshop&&person.z>=-27.5?2:-1
 $('waterHere').hidden=nearWater<0
 if(nearWater>=0){
  const station=waterStations[nearWater]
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
 if(!$('mapBox').hidden&&atPort)portChart(person,yaw,portOps)
 else if(!$('mapBox').hidden)chart(person,yaw,air,seated,atRing()?rail:null,station,systems,catalog,dockNear()?(wing?{wing:true,down:boat.wing.down}:car.lower?{lower:true}:duty?{...flight,remote:true,phase:duty.dock||'停泊'}:flight):null,rail.delivery.collect,boat.desk,pressure)
 Array.from($('stations').children).forEach((btn,k)=>btn.classList.toggle('on',k===i))
 if(onHangar(person)&&!windowBay&&Math.abs(person.z)>47&&cam.position.distanceToSquared(berth.craft.position)<130)cam.layers.enable(3)
 const cutaway=tailCam&&flight.phase==='就座'
 const clearView=!mission.active()&&panorama&&boat.flying()&&!tailCam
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
function portEntry(){
 if(!quick())return chooseRoute('pc-axis')
 if(!inside)$('enter').click()
 if(portOps.inside())return
 if(inPassage()||skyLift.moving||car.moving||climb.inside()||person.y||person.target||tram.active()||aboardWay()||atO1()&&person.z>1.2||inDock()||inService()||boat.pilot()||seated){
  say('请先回到主轴通道');return
 }
 release();rail.delivery.lineView='';rail.delivery.follow=false
 usedShortcut()
 person.x=318;person.z=.64;yaw=-Math.PI/2;pitch=-.06
 syncCabins();wake()
}
const portStop=document.createElement('button')
portStop.textContent='L03 母港';portStop.onclick=portEntry;$('stations').append(portStop)
const harbourHold=()=>grid.held('port')?'母港断电 · '+grid.held('port'):hot()?'请先停机并等待主机冷却':boat.pilot()||monitor.duty()?'信使号作业中':lock.exposed()?'气闸作业中':''
portOps.setGuard(harbourHold)
const portDesk=portConsole({
 ops:portOps,scene,camera,orbit,frame,wake,say,enter:portEntry,delivery:rail.delivery,
 paused:()=>(rail.delivery.demo?waterRoute.training:mission.live).state.bLine?.trip?.paused,
 hold:harbourHold,onsite:()=>chooseRoute('safety01'),
 refit:()=>portRooms?.sync()
})
const portPassenger=passengerPanel({ops:portOps,safety:portDesk.safety,person,release,wake,look:y=>{yaw=y;pitch=0;wake()}})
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
 if(!inside||boat.pilot()||lock.outside())return ''
 const p=position(),map=guide.current()
 return ['forgeDuty','forgeMill','forgeWatch','LC-01','M02','O2','room1'].find(id=>{
  const n=map.nodes.get(id);return n&&n.plane===p.plane&&Math.hypot(n.x-p.x,n.z-p.z)<1.12
 })||''
}})
const crew=crewWatch(()=>guide.current(),pressure,{lift,backup,
 power:()=>grid.powered('crew'),occupied:k=>medical.run?.step()?.edge===k||
  (k==='ring'?rail.moving:k==='lift'?person.y!==person.target:k==='hangar'?climb.motion():k==='cross'&&!!escape.state.trip)})
crew.add(5,true)
const showCrew=watchModels(scene,crew,()=>portOps.s.fit)
const antsOnBoard=ants(crew,{power:()=>grid.powered('shop')&&grid.main(),alarm:()=>!!pressure.s.id,
 request:()=>inside&&rail.offset===90&&rail.hub===201&&Math.abs(localX()-31.5)<3.6,
 busy:()=>!!monitor.duty()||!!mission.batch()||!!waterRoute.active})
let showLane
const homeWatch=gaiaHome({crew,ants:antsOnBoard,grid,dc:pressure,chart:()=>guide.current(),escape})
const medical=medicalPlant({chart:()=>guide.current(),crew,dc:pressure,fleet:antsOnBoard,clinic,clock:()=>homeWatch.s.seconds,grid,position,
 occupied:k=>k!=='walk'&&([...crew.cars.values()].some(a=>a.leg?.kind===k)||
  (k==='ring'?rail.moving||tram.aboard():k==='hangar'?climb.motion():k==='cross'&&!!escape.state.trip))})
homeWatch.s.medical={hold:medical.hold,checkpoint:medical.checkpoint,validate:medical.validate,restore:medical.restore}
const devices={flag,windows,cores,medical,gaia:homeWatch,ants:antsOnBoard,crew,escape,forge,ore,pipe,intake,xport,pressure,backup,position,grid,monitor,mission,rail,rings,drive,lock,lift,tram,boat,climb,portOps,lookout,way,repair,motor,waterRoute,
 panel:()=>inside?'舰内':'总装与工作台',lighting:()=>scene.children.filter(o=>o.isLight&&o.visible&&o.intensity>0).length+' 组场景灯'}
const trimBook=devices.balance=shipBalance(devices,systems,ports,library,jets)
const watch=shipWatch(devices)
const trafficState={
 escape,intake,xport,pressure,backup,position,grid,mission,landing,rings,person,rail,boat,portOps,climb,lift,lock,skyLift,tram,lookout,monitor,systems,hot,seated:()=>seated,
 face(aim){arrivalLook=aim;wake()},
 prepare(){
  arrivalLook=null;release();circuit=null;skyLift.track=rail.delivery.follow=false;rail.delivery.lineView=''
  if(monitor.duty()?.follow)monitor.follow(false)
 }
}
const localDesk=fieldDesk({person,boat,lock,monitor,mission,waterRoute,inside:()=>inside,wake})
const guide=walkGuide(trafficState)
devices.watch=watch;devices.chart=()=>guide.current()
devices.inside=()=>inside
const athena=supervisor(devices)
const zeus=devices.zeus=commandWatch(devices,athena)
const changeWatch=relief(devices,zeus)
const gaia=gaiaDesk({renderer,watch,home:homeWatch,crew,fleet:antsOnBoard,escape,guide,chooseRoute,release,wake,dc:pressure,position,inside:()=>inside})
const asDesk=medicalDesk({renderer,watch,home:homeWatch,medical,guide,chooseRoute,release,wake,inside:()=>inside})
const zaDesk=zeusDesk({scene,renderer,d:devices,change:changeWatch,chooseRoute,release,guide,wake,
 available:()=>inside&&!boat.pilot()&&!gaia.open()&&!asDesk.open()&&!hf.open()&&!mission.active()&&!monitor.active()})
$('zaEntry').onclick=$('zaOn').onclick=()=>zaDesk.show()
const showCarry=clinicalPeople(scene,medical,()=>portOps.s.fit)
$('medEntry').onclick=()=>asDesk.show('intake',false)
$('medOn').onclick=()=>asDesk.show('intake',true)
$('gaiaEntry').onclick=()=>gaia.show()
$('gaiaOn').onclick=()=>gaia.show()
const projection=devices.projection=hologram(devices)
const projector=holoRig(scene,ship,devices,systems)
const flagDesk=flagshipDesk({projection,command,flag,windows,scene,renderer,dc:pressure,grid,watch,lift,guide,route:chooseRoute,position,wake,release,inside:()=>inside,seated:()=>seated,
 available:()=>!boat.pilot()&&!mission.active()&&!monitor.active()&&!gaia.open()&&!asDesk.open()&&!zaDesk.open()})
$('flagEntry').onclick=$('flagOn').onclick=()=>flagDesk.show('capt')
const damage=damageOps(trafficState,guide,()=>{if(!inside)$('enter').click()})
const nav=travelPanel(guide,trafficState,wake,quick,({block,site},dest)=>{
 if(block){say(block);return}
 syncCabins()
 ;[yaw,pitch]=site.look
 arrivalLook=null
 if(site.plane==='R02')rail.liveStock=rail.delivery.demo?waterRoute.training:mission.live
 say('已传送 · '+(site.id===dest.id?dest.name:'EX-01 登艇廊')+(site.label==='传送'?'':' · '+site.label))
})
const hf=forgeDesk({plant:forge,renderer,rig:forgeRig,guide,release,wake,chooseRoute,repair})
const dm=oreDesk({plant:ore,renderer,position,inside:()=>inside,guide,wake,release,chooseRoute})
const fl=flowDesk({plant:splitter,orders:waterRoute,renderer,position,inside:()=>inside,guide,wake,release,chooseRoute})
const pl=pilotDesk({camera,orbit,pipe,orders:waterRoute,grid,live:mission.live,position,inside:()=>inside,wake,frame,chooseRoute,guide})
$('plFeature').onclick=$('plPlanLink').onclick=$('plFromChart').onclick=()=>$('pilotRun').click()
const hx=hadesDesk({camera,orbit,intake,waterRoute,pressure,person,xport,grid,wake,inside:()=>inside,frame,chooseRoute,guide,live:mission.live})
$('hxFeature').onclick=$('hxPlan').onclick=()=>$('x02').click()
const dcPanel=damagePanel({pressure,rig,grid,backup,position,guide,damage,frame,wake,climb,say,camera,orbit,state:trafficState,
 inside:()=>inside,enter:()=>{if(!inside)$('enter').click()},
 canUse:()=>!boat.pilot()&&!mission.active()&&!landing.alive()&&(!monitor.active()||monitor.walking())&&(inside||['all','bow','aft','mid','side','drydock','hatch','measure'].includes(mode))})
$('dcFeature').onclick=()=>$('pressure').click()
$('stationEntry').onclick=()=>{if(!inside)$('enter').click();if($('travel').hidden)$('travelKey').click();$('padsAll').click()}
const updateHud=hud({pipe,intake,watch,pressure,rail,lock,boat,portOps,waterRoute,repair,engine:engineState,drive,rings,mission,flight,assembled:()=>inside?4:stage,release})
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
 if(location.hash==='#m01'){person.x=285;person.z=-22.72;pitch=.055}
 if(location.hash==='#briefing'){person.x=282.9;person.z=-23.22;yaw=-2.95;pitch=-.07}
 if(location.hash==='#m01Entry'){person.x=285;person.z=-18.39}
 if(location.hash==='#g01Fore')person.x=245
 if(location.hash==='#g01Aft')person.x=387
 if(location.hash==='#m02Entry'){person.x=339.5;person.z=-18.32}
 if(location.hash==='#m02'){person.x=339.5;person.z=-23.86;yaw=-.115;pitch=-.09}
 if(location.hash==='#o2'){person.x=348.85;person.z=-32.25;yaw=-1.86;pitch=-.205}
 if(location.hash==='#crewWay'){person.z=-18.32;yaw=-.27;pitch=-.06}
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
 if(location.hash==='#works'){person.x=330.35;person.z=42.25;yaw=-1.13;pitch=.19}
}
function crossEntry(demo=false){
 if(!quick())return chooseRoute('shopWater')
 if(portOps.inside()){say('请先返回主轴');return}
 $('enter').click()
 if(demo&&!mission.live.returning&&!mission.live.state.order)waterRoute.use(true,'cross')
 if(!boat.pilot()&&!rail.moving&&!person.y&&!person.target&&!inDock()&&!atRing()&&!inService()&&!inPassage()&&!aboardWay()){
  gateStop.click();person.x=342.1;person.z=-23.3;yaw=-1.95;pitch=-.37
 }
 if($('orders').hidden)$('ordersKey').click()
 waterRoute.openCross()
 rail.delivery.lineView='track';wake()
}
$('crossEntry').onclick=()=>crossEntry()
if(location.hash==='#crossLine'||location.hash==='#crossLive')crossEntry(location.hash==='#crossLine')
if(location.hash==='#crossWindow'){
 $('enter').click();visitStop(false,'wing')
 person.x=305.32;person.z=9.38;boat.wing.sync(person.x-316,person.z);yaw=.09;pitch=-.14
}
const sampleReturn=['#returnEco','#returnLab','#returnShop','#returnTank'].indexOf(location.hash)
const sampleStation=sampleReturn>=0?sampleReturn:['#irrigation','#labWash','#toolWash'].indexOf(location.hash)
if(sampleStation>=0||['#delivery','#supplyDesk','#nursery','#labTank','#shopTank'].includes(location.hash)){
 const route=['#nursery','#labTank','#shopTank','#supplyDesk'][sampleStation]||location.hash
 if(route==='#labTank'||route==='#shopTank'){
  $('enter').click();gateStop.click()
  person.x=route==='#labTank'?288.66:344.18;person.z=-24;yaw=-Math.PI/2;pitch=0
  $('sinks').value=route==='#labTank'?'1':'2'
 }else{
  visitDepot()
  waterRoute.use(route==='#delivery')
  if(route==='#nursery'){person.x=435;person.z=100;yaw=-Math.PI/2;pitch=0;$('sinks').value='0'}
  else if(route==='#delivery'||!mission.live.rows().length){person.x=429.65;person.z=106;yaw=1.12;pitch=0}
 }
 $('ordersKey').click()
 if(sampleStation>=0){
  waterRoute.use(true,sampleReturn>=0?'returns':true)
  if(sampleReturn===3){
   person.x=429.65;person.z=106;yaw=1.12;pitch=0
  }else{
   person.z=waterStations[sampleStation].z+(sampleReturn>=0?3.52:2.06)
   if(sampleReturn>=0){person.x+=dropX[sampleStation]*.5;pitch=-.36}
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
 if(location.hash==='#intake'){person.x=307.6;person.z=10.25;yaw=-.24;pitch=-.32}
 if(location.hash==='#wingEntry'){person.x=316;person.z=18;yaw=Math.PI;pitch=0}
}
if(/^#(zeus|athena)/.test(location.hash)){
 const [name,page]=location.hash.slice(1).split('/')
 zaDesk.show(name==='athena'?1:page==='bridge'?2:0,['safety','signals','log','plants','rescue','power','trim'].includes(page)?page:undefined)
}
if(location.hash.startsWith('#medical'))asDesk.show(location.hash.slice(8).toLowerCase()||'intake',false)
if(location.hash.startsWith('#gaia'))gaia.show(location.hash.slice(5).toLowerCase()||'crew')
if(location.hash==='#watch'){$('enter').click();visitStop(false)}
function ringStatus(){
 const status=$('ringStatus')
 if(!atRing()){status.hidden=true;return}
 status.hidden=false
 const degrees=Math.floor((ringAngle()*180/Math.PI%360+360)%360)
 const run=drive[aft()?1:0],mode=run?(aft()?'反转':'旋转中'):'已暂停'
 const value=(aft()?'　·　后环':'　·　前环')+mode+' '+degrees+'°'+(rail.offset===90?'　'+gravity(run?speed:0).toFixed(2)+' g':'')
 if(status.textContent!==value)status.textContent=value
}
// The remote helm and a locally piloted EX-01 must never both advance.
function advanceCraft(dt){
 if(monitor.inFlight()||landing.alive())return
 const input=inside&&(!monitor.active()||monitor.walking())&&!mission.paused()
 if(mission.active())mission.tick(dt)
 else if(boat.pilot()||flight.storage!==flight.stow||flight.link!==Number(flight.open)||flight.hatch!==Number(flight.open)){
  const axis=(a,b)=>Number(keys.has(a))-Number(keys.has(b))
  if(input&&boat.pilot())boat.step(dt,held+axis('KeyW','KeyS'),slide+axis('KeyD','KeyA'),vertical+axis('Space','KeyQ'))
  else boat.step(dt)
 }else return
 berth.update(flight,boat.desk)
}
function simulate(dt){
 const liftMoving=climb.motion(),portMoving=portOps.active(),survey=repair.active
 const servicing=boat.desk.s.workshops.some(w=>w.task>=0&&w.power&&!w.paused&&!w.feed)
 rail.atRack=inside&&inWarehouse()
 if(!inside&&mode!=='pilotRun'&&mode!=='x02'&&rail.delivery.demo&&!waterRoute.active&&!waterRoute.training.state.bLine?.had&&!waterRoute.training.state.pilot&&!waterRoute.training.state.flow)waterRoute.use(false)
 watch.advance(dt)
 coreRig.sync()
 rescueView()
 asDesk.advance(dt)
 showCrew(inside,position(),watch.seconds)
 showCarry(inside,position(),watch.seconds)
 if(inside&&rail.offset===90&&rail.hub===201)showLane??=laneModel(scene,antsOnBoard)
 showLane?.(inside?position():{})
 emergencyRail.sync();rig.sync()
 syncRadiators(dt)
 if(inside||mode==='insidePlan')pmWall.sync(grid)
 advanceCraft(dt)
 if(servicing&&!monitor.inFlight())berth.hangars.update(flight,boat.desk)
 if(liftMoving)berth.access.move(climb.cars)
 if(portMoving)portRooms?.sync()
 if(liftMoving||portMoving||servicing||survey&&!repair.active)wake()
 if(survey||repair.claimed||inside&&aboardWay()||way.doors.some(v=>v>0))crewHall.syncShop(way.doors,repair.pose)
 if(lock.outside()&&air.auto&&(!inside||monitor.active()&&!monitor.walking()))lock.fly(dt,[0,0,0],false)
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
 plumes(dt,engineState,inside||stage>=3,trimBook.mix(engineState.output))
 enginePanel()
}
const armour=attachArmour({ship,command,flagDesk,projection,projector,devices,renderer,scene,wake})
let lastHolo=-1
function animate(now){
 requestAnimationFrame(animate)
 const dt=Math.max(0,Math.min(.1,(now-tick)/1000));tick=now
 if(document.hidden)return
 const redraw=frameDue||now<=awake
 frameDue=false
 simulate(dt)
 const atConsole=inside&&onBridge(person)
 armour.update()
 const telemetry=projector.update(flagDesk.open()||atConsole,flagDesk.open()?flagDesk.inspect():atConsole&&nearTable(position()))
 const cadence=atConsole&&telemetry?.alerts.some(a=>a.plate||a.engine)?24:8
 if(telemetry&&projector.mount.visible&&inside&&!flagDesk.open()&&Math.floor(watch.seconds*cadence)!==lastHolo){
  lastHolo=Math.floor(watch.seconds*cadence);frameDue=true
 }
 localDesk.refresh()
 if(portDesk.safety.local())portDesk.safety.refresh()
 updateHud(now)
 pm.refresh()
 dcPanel.refresh()
 hx.refresh(now);pl.refresh(now)
 $('hfLocal').hidden=!inside||!forge.local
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
 if(inside){ringStatus();nav.refresh(now,yaw)}
 const servicing=!!escape.state.trip||escape.local()||!!intake.inspection||xport.moving()||lift.calling()||pressure.busy()||backup.moving()||pm.at()||guide.walking||arrivalLook||climb.motion()||waterRoute.active||skyLift.moving||skyLift.cover!==Number(skyLift.closed)||inside&&above(person)||repair.active||way.bulk.some(v=>v>0&&v<1)||inside&&aboardWay()&&inLab(person)||way.doors.some(v=>v>0&&v<1)||aboardWay()&&turn&&person.z< -16.5||way.open.some(v=>v>0&&v<1)||car.moving||monitor.walking()||rail.gate>0&&rail.gate<1||rail.inDepot||boat.pilot()||flight.storage!==flight.stow||flight.link!==Number(flight.open)||flight.hatch!==Number(flight.open)||(hot()&&(inService()||person.y===TOP||lock.outside()))||circuit||rail.moving||rail.open!==(atRing()?1:0)
 if(inside){if(servicing||(turn&&(person.y===TOP||inPassage()))||rail.animating||lock.moving()||vertical||held||keys.size||person.open!==person.want||person.y!==person.target||redraw){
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
 if(exportView===mode)return
 if(!forge.busy&&!intake.inspection&&mode!=='pressure'&&mode!=='prometheus'&&!pressure.busy()&&!repair.active&&!waterRoute.active&&!hot()&&!turn&&!orbit.autoRotate&&!redraw)return
 command.update(lift.cabin(),windows,pressure,grid,inside&&person.y>24||mode==="insidePlan")
 if(orbit.enabled)orbit.update(dt)
 pm.draw()
 dcPanel.draw()
 hx.draw();pl.draw()
 overviewPlan.update()
 portDesk.update()
 if(flightDesk.active()){flightDesk.clip();flightDesk.refresh();berth.hangars.update(flight,boat.desk)}
 if(mode==='insidePlan')sections.draw(renderer,scene,monitor.observe)
 else if(mode==='x02')hx.render(renderer,scene)
 else renderer.render(scene,orbit.enabled?camera:ortho)
}
requestAnimationFrame(animate)
armour.start(location.hash)
if(location.hash.startsWith('#flagship'))flagDesk.show(location.hash.split('/')[1]||'capt')
if(location.hash==='#jet'){$('antVisit').click();$('jetBase').click()}
if(location.hash==='#legs'){$('antVisit').click();$('legBase').click()}
if(location.hash==='#biped'){$('antVisit').click();$('twoBase').click()}
if(location.hash==='#face'){$('antVisit').click();$('portrait').click()}
if(location.hash==='#forge'){$('antVisit').click();$('forgeOpen').click()}
if(location.hash==='#arms'){$('antVisit').click();$('wave').click();document.querySelector('[data-group=gestures]').click()}
if(location.hash==='#cargo'){$('supplyVisit').click();$('supplyNav').lastElementChild.click()}
$('returnDemo').onclick=()=>{
 $('supplyVisit').click();$('supplyNav').lastElementChild.click()
 $('qcNext').dataset.route='#backhaul';$('qcNext').click()
}
if(['#backhaul','#returnCar','#backhaulOre','#qc','#isolate','#ice','#ore','#waterRun','#oreRun','#keel','#keelOre','#sync','#syncOre','#warehouse','#warehouseOre'].includes(location.hash)){
 $('supplyVisit').click();$('supplyNav').lastElementChild.click()
 $('qcNext').dataset.route=location.hash;$('qcNext').click()
}

loadingEntry=false
if(inside&&location.hash&&!location.hash.startsWith('#walk/')&&location.hash!=='#aboard')nav.markQuick()
if(['#aboard','#stations'].includes(location.hash)||location.hash.startsWith('#walk/')){
 $('enter').click()
 if(location.hash==='#stations'){yaw=.08;pitch=0;$('travelKey').click();$('padsAll').click()}
 else if(location.hash==='#aboard')$('travelKey').click()
 else chooseRoute(location.hash.slice(6))
}
