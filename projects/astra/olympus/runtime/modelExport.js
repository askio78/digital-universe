// Export a clone. Restore temporary visibility and the shown projection on exit.
import {levels} from '../hangars.js'
import {reserve,banks} from '../pressureSpec.js'
import * as T from 'three'
import {GLTFExporter} from 'three/addons/exporters/GLTFExporter.js'
import {equipment} from '../powerDeck.js'
import {ship,homePort} from '../hull.js'
import {$} from './session.js'

export function bindModelExport(session,assembly,late){
 const {screenState}=session
 const {command,say,wake,backup,portOps,emergencyRail,pressure,flag,windows,rig,grid,systems,pmWall,coreRig}=assembly

 async function exportAssembly(portOnly){
  if(screenState.exportView!==null)return
  if(!portOnly&&(late.freight.monitor.inFlight()||late.transit.boat.pilot()&&!['就座','乘坐'].includes(late.transit.flight.phase))){say('请先将信使号回收至上置机库');return}
  const button=$(portOnly?'pcExport':'save'),title=button.textContent
  screenState.exportView=screenState.mode
  $('save').disabled=$('pcExport').disabled=true
  button.textContent='生成 GLB…'
  try{
   const n=screenState.stage
   if(!portOnly&&n>=3)pmWall.sync(grid)
   const copy=(portOnly?homePort.world:ship).clone()
   const {rise}=portOps.s.fit
   copy.name=portOnly?'OLYMPUS-01 / C':'OLYMPUS-01'
   if(portOnly||screenState.stage===4)copy.userData={...copy.userData,version:'0.51.1',rise,units:'m',central01:portOps.central.snapshot(),berths:portOps.sim.pos.map((_,i)=>portOps.stroke(i).drop)}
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
    copy.userData.balance={simulation:true,units:'m,t,kN',...late.stations.trimBook.read(false)}
    const x=copy.getObjectByName(late.freight.hades.root.name)
    if(x)x.visible=true
    const remove=[]
    const installed=copy.getObjectByName(late.freight.pipeRig.root.name)
    const demeter=copy.getObjectByName(late.freight.mineralRig.root.name)
    demeter.visible=true
    demeter.traverse(o=>{if(o.userData.indicator)remove.push(o)})
    const hf=copy.getObjectByName(late.freight.forgeRig.root.name)
    hf.visible=true
    copy.userData.hephaestus={order:'WO-047-02',plate:[348.6,-1.657,-37.78],berth:'M02',access:['forgeDuty','forgeMill','forgeWatch'],pressurised:false}
    copy.userData.demeter={location:[323.39,-11.5,3.1],single:true,solid:'S04',industrial:false}
    const flow=copy.getObjectByName(late.freight.splitRig.root.name)
    flow.visible=true
    flow.traverse(o=>{if(o.userData.indicator)remove.push(o)})
    copy.userData.flow={branch:49.822,axes:[436.1,437.34],dry:436.72,stroke:1.2,grey:'E02 to LC-01 quarantine',access:['labWater','B1','E02','depot','rack4','shopWater']}
    installed.visible=true
    installed.traverse(o=>{if(o.userData.indicator)remove.push(o)})
    copy.userData.poseidon={unit:'P-01',from:'M02',to:'LC-01',length:67.19,access:['shopWater','B1'],
     power:'pilot',maintenanceM:{feed:1.7,drain:1.4,receiver:1.8},X02:'blind / no connection',inventory:'excluded'}
    x?.traverse(o=>{if(o.userData.intakeParcel)remove.push(o)})
    remove.forEach(o=>o.removeFromParent())
    const original=late.freight.lineRig.fixed.clone()
    original.name='B1 / LC-01 接收间与原座'
    copy.add(original)
    copy.userData.hades={variant:'B revised',unit:'X02',service:'HAD-01',shell:[316,-16,-60,40,22,36],
     wells:late.transit.xport.cars.map(q=>({x:q.x,y:q.y,z:-22,id:q.id})),branch:'hades',capacity:{industrial:6,quarantine:6},
     reserve:['HAD-02','HAD-03','HAD-04','HAD-05','26x26x7 m','Poseidon capped'],inventory:'excluded'}
    copy.add(command.exportModel())
    copy.userData.flagship={revision:'D++',posts:16,viewports:windows.snapshot(),locks:flag.snapshot()}
    copy.userData.prometheus={...grid.snapshot(),equipment,datum:'centre x,y,z then length,height,width (m)'}
    copy.userData.hangars={plan:'B',standard:late.transit.boat.desk.online.map(b=>b.id),service:['HL','HR'],
     vehicle:'EX-01',berth:late.transit.boat.desk.s.home.id,cargo:'LC-01',levels:[...levels],k1:[...systems.slots]}
    copy.userData.personnel={units:'m',axes:['aft','dorsal','port'],points:late.stations.guide.current().places.map(p=>({id:p.id,name:p.name,type:p.type,plane:p.plane,x:p.x,z:p.z}))}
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
   button.textContent=title;screenState.exportView=null;wake()
  }
 }
 $('pcExport').onclick=()=>exportAssembly(true)
 $('save').onclick=()=>exportAssembly(false)
}
