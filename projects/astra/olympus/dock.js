import {logisticsHull} from './logisticsHull.js'
import {cargoTrunk} from './hangarCargo.js'
import {crewModel} from './hangarCabin.js'
import {processWing} from './processWing.js'
import {yard} from './yard.js'
import {freight} from './freight.js'
import {airframe} from './airframe.js'
import * as T from 'three'
import {mergeGeometries} from 'three/addons/utils/BufferGeometryUtils.js'
import {cabinLighting} from './lighting.js'
import {belly} from './belly.js'
import {jets} from './jets.js'
import {cabin} from './cabin.js'
import {DOCK} from './sortie.js'
import {hangarModel,group} from './hangarModel.js'
import {mainBay} from './hangars.js'
export function dock(ship){
 const base=new T.Group(),craft=new T.Group()
 base.name='LC-01 / 舰内物流与检疫';craft.name='EX-01 / 信使'
 base.position.x=DOCK;ship.add(base,craft)
 const charcoal=0x172532,steel=0x526475,white=0xcbd1cc,gold=0xf27532,ice=0x89ebff,mint=0x80ffc8
 const batches=new Map()
 function add(g,color,geo,x,y,z,roll=0){
  if(!batches.has(g))batches.set(g,new Map())
  const m=batches.get(g)
  if(!m.has(color))m.set(color,[])
  const v=geo.index?geo.toNonIndexed():geo
  v.deleteAttribute('uv');v.rotateZ(roll);v.translate(x,y,z);m.get(color).push(v)
 }
 const box=(g,c,x,y,z,w,h,l,r=0)=>add(g,c,new T.BoxGeometry(w,h,l),x,y,z,r)
 function sign(g,t,x,y,z,w,angle=Math.PI){
  const cv=document.createElement('canvas');cv.width=768;cv.height=128
  const c=cv.getContext('2d');c.fillStyle='#142739';c.fillRect(0,0,768,128)
  c.font='bold 78px sans-serif';c.textAlign='center';c.fillStyle='#ebf6ff';c.fillText(t,384,94,725)
  const tex=new T.CanvasTexture(cv);tex.colorSpace=T.SRGBColorSpace
  const mesh=new T.Mesh(new T.PlaneGeometry(w,w/6),new T.MeshBasicMaterial({map:tex}))
  mesh.position.set(x,y,z);mesh.rotation.y=angle;g.add(mesh)
 }
 // The retained LC-01 facility and the single mobile boarding assembly.
 const facility=new T.Group()
 facility.name='LC-01 / 低温接收、加工与回箱'
 base.add(facility)
 const logistics=logisticsHull(base)
 const hangars=hangarModel(ship),access=crewModel(hangars.world)
 const trunk=cargoTrunk(hangars.world)
 const rack=group(hangars.world,'EX-01 / 活动接驳与锁具')
 const passage=new T.Group()
 passage.name='EX-01 / 密封连廊';rack.add(passage)
 const shipBase=facility
 const cores=new T.Group();craft.add(cores);cores.name='EX-01 / 推进器内芯'
 const doors=[],locks=[]
 const sleeve=new T.Group(),clamps=[]
 sleeve.name='EX-01 / 伸缩登艇廊';rack.add(sleeve)
 // The flexible section collapses between two fixed-size doorframes.
 const bellows=group(sleeve,'折叠密封段'),end=group(sleeve,'接艇框与密封圈')
 const hinge=36.5,head=38.26,stroke=1.46
 for(const k of [-1,1]){
  const jaw=group(rack,'EX-01 / 分体锁臂');clamps.push(jaw)
  for(const z of [42.97,49.03]){
   box(jaw,charcoal,k*4.9,-4.2,z,1.33,1.4,1.26)
   box(jaw,steel,k*4.9,-3.18,z,.86,1.4,1)
   box(jaw,gold,k*4.51,-2.37,z,1.57,.47,1.09)
   box(jaw,ice,k*4.52,-2.35,z-.56,.62,.13,.05)
   box(jaw,steel,k*3.77,-2.05,z,.32,.45,.74)
   box(jaw,charcoal,k*3.72,-1.7925,z,.19,.065,.68)
  }
  box(end,steel,k*1.61,-.19,39.384,.92,3.24,.39)
  box(end,gold,k*2.07,-.19,39.394,.1,3.24,.39)
  box(end,ice,k*2.135,0,39.39,.04,2.5,.13)
  box(end,charcoal,k*1.33,-.16,39.7,.22,3.04,.24)
  for(let j=0;j<8;j++){
   const z=hinge+.11+.22*j
   box(bellows,j%2?charcoal:steel,k*1.93,0,z,.43,3.83,.105)
   box(bellows,charcoal,0,1.894*k,z,4.14,.25,.105)
  }
 }
 // The top lip stops at the aft fairing. The floor and side seals seat
 // against the lower sill and the jambs, each at its own offset.
 box(end,charcoal,0,1.69,39.42,3.85,.34,.08)
 box(end,steel,0,1.355,39.666,2.67,.23,.172)
 box(end,steel,0,-1.82,39.585,3.85,.24,.41)
 for(const [a,b,w] of [[1.5,14,2],[14,22,4],[22,30,1.94],[30,35.9,1.94],[34,hinge,1.94],[hinge,head,1.94],[head,39.38,1.94]]){
  const z=(a+b)/2,base=a===head?end:a===hinge?bellows:a===34?passage:shipBase
  box(base,steel,0,-1.82,z,2*w,.24,b-a)
  box(base,charcoal,0,1.84,z,2*w,.28,b-a)
  for(const k of [-1,1]){
   if(a===30&&k===1)continue
   if(a===14&&k===-1){
    box(base,steel,-4,0,15.15,.16,3.6,2.3)
    box(base,steel,-4,0,20.8,.16,3.6,2.4)
    continue
   }
   box(base,steel,k*w,0,z,.16,3.6,b-a)
   box(base,ice,k*.91,1.64,z,.105,.05,b-a-.1)
   box(base,gold,k*1.1,-1.68,z,.05,.02,b-a)
   for(let j=a+.2;j<b;j+=3)box(base,charcoal,k*(w-.12),0,j,.22,3.5,.14)
  }
 }
 for(const k of [-1,1]){
  box(base,steel,k*2.55,0,1.96,3.1,3.6,.35)
  box(base,gold,k*1.02,-.42,1.68,.1,2.6,.18)
  for(const z of [14,22])box(base,charcoal,k*3,0,z,2.12,3.65,.24)
  if(k<0){
   sign(base,'资源处理翼   ←',-3.87,.2,20.8,2.16,Math.PI/2)
   continue
  }
  for(let i=0;i<3;i++){
   box(base,charcoal,3.77,-.24,16.34+i*1.65,.37,2.72,1.46)
   box(base,steel,3.61,-.62,16.34+i*1.65,.15,1.68,1.31)
   for(let n=0;n<4;n++)box(base,n===i?gold:ice,3.516,-.19-n*.17,16.12+i*1.65,.043,.078,.47+n*.14)
  }
  sign(base,'LC-01   /   物资调度',k*3.56,.55,18,4,-k*Math.PI/2)
 }
 for(const [z,t] of [[1.67,'LC-01   /   物流'],[21.8,'货运与检疫   /   01'],[39.05,'EX-01   /   信使']]){
  const base=z>39?end:shipBase
  box(base,charcoal,0,1.28,z,4,.85,.2)
  sign(base,t,0,1.26,z-.12,2.92)
 }
 // Sealed viewing bay off the fixed gangway, clear of the sliding sleeve.
 const glass=new T.Mesh(new T.BoxGeometry(5.32,2.65,.065),
  new T.MeshStandardMaterial({color:0x72cbe4,transparent:true,opacity:.085,depthWrite:false}))
 glass.position.set(4.64,.04,35);base.add(glass)
 for(const k of [-1,1]){
  box(base,steel,4.64,k*1.82,32.5,5.42,.24,5.14)
  box(base,charcoal,4.64,k*1.52,35,5.42,.42,.21)
  box(base,ice,4.64,k*1.32,34.88,5.17,.035,.027)
  box(base,gold,4.64+k*2.58,0,34.95,.12,2.62,.16)
  box(base,ice,4.64,1.67,32.5+k*1.49,4.67,.044,.12)
  box(base,gold,4.4,-1.68,32.5+k*1.12,5.02,.014,.044)
 }
 // Fixed observation pane beside the sealed receiving well.
 box(base,charcoal,9.98,0,42,.16,3.6,16)
 box(base,charcoal,9.98,0,30.5,.16,3.6,1)
 box(base,steel,8.64,0,30,2.74,3.6,.14)
 const sideGlass=new T.Mesh(new T.BoxGeometry(.064,2.8,15),glass.material)
 sideGlass.position.set(7.36,0,42.5);base.add(sideGlass)
 const endGlass=new T.Mesh(new T.BoxGeometry(2.65,2.8,.064),glass.material)
 endGlass.position.set(8.66,0,50);base.add(endGlass)
 for(const k of [-1,1]){
  box(base,steel,8.64,1.82*k,40,2.74,.24,20.14)
  box(base,charcoal,7.36,1.55*k,42.5,.2,.33,15)
  box(base,steel,8.66,1.55*k,50,2.68,.33,.2)
  box(base,ice,7.5,1.39*k,42.5,.04,.04,15)
  box(base,gold,8.68+k*.91,-1.68,40,.044,.01,19.82)
 }
 for(const z of [35,40,45,50]){
  box(base,steel,7.36,0,z,.13,3.43,.135)
  box(base,gold,7.44,.93,z,.04,.28,.106)
  box(base,ice,8.74,1.68,z-2.43,.15,.035,4.27)
  box(base,steel,9.8,0,z,.21,3.4,.22)
 }
 sign(base,'LC-01    /    货运梯',8.67,.13,30.1,2.18,0)
 box(base,steel,7.49,-1.12,42.5,.27,.07,14.95)
 box(base,steel,4.64,0,30,5.42,3.6,.14)
 box(base,steel,4.64,-1.06,34.78,5.32,.09,.38)
 box(base,ice,4.64,-1,34.59,4.72,.02,.035)
 sign(base,'LC-01    /    转接井',4.64,1.51,34.87,2.35)
 sign(base,'调度厅   /   LC-01',4.64,.12,30.09,3.14,0)
 sign(base,'‹    密封货运梯',-1.82,.19,32.5,2.84,Math.PI/2)
 // Forward pressure wall terminates the former single-bay corridor.
 box(base,charcoal,0,.05,35.97,3.98,3.8,.31)
 box(base,steel,0,-.31,35.76,3.41,1.8,.21)
 sign(base,'LC-01   /   货运梯   ←',0,.74,35.67,3.21)
 for(let i=0;i<6;i++)box(base,i%2?gold:ice,-1.28+i*.52,-.18,35.621,.37,.082,.08)
 for(const k of [-1,1]){
  const door=new T.Group();craft.add(door);doors.push(door)
  const lock=new T.Group();end.add(lock);locks.push(lock)
  box(lock,steel,0,-.27,39.72,1.16,2.86,.14)
  box(lock,gold,0,.2,39.63,.99,.11,.05)
  sign(lock,k<0?"01  /  登艇":"EX  /  01",0,-.12,39.638,.94)
  sign(door,k<0?"01  /  离艇":"返回机库",0,-.12,-5.888,.94,0)
  box(door,steel,0,-.27,-6,1.16,2.86,.17)
  box(door,charcoal,0,-.14,-6.1,.97,2.23,.07)
  box(door,gold,0,.81,-6.15,.98,.12,.06)
  for(let j=0;j<4;j++)box(door,steel,0,-.79+j*.18,-6.16,.83,.08,.07)
  box(door,ice,0,.1,-5.89,.82,.055,.02)
 }
 // Faceted external canopy. Front faces only so the pilot retains an unobstructed view.
 const canopy=new T.Mesh(new T.BoxGeometry(4.8,2.92,4.1),new T.MeshStandardMaterial({color:0x102839,metalness:.55,roughness:.23,emissive:0x072038}))
 // Omit the aft face so the canopy never partitions the cabin.
 canopy.geometry.setIndex(Array.from(canopy.geometry.index.array.slice(0,30)))
 canopy.geometry.clearGroups()
 canopy.geometry.applyMatrix4(new T.Matrix4().makeShear(0,0,0,-.92,0,0))
 canopy.position.set(0,.18,2.91);craft.add(canopy)
 box(craft,white,0,1.7,-1.41,5.12,.39,10.26)
 box(craft,steel,0,-1.55,6.16,4.78,.79,.55)
 box(craft,gold,0,-1.25,6.45,3.52,.13,.04)
 for(const k of [-1,1]){
  const brace=new T.BoxGeometry(.105,4.0,.14).rotateX(-.745)
  add(craft,white,brace,k*2.39,.18,4.97)

  for(const [r,z,c] of [[1.06,-6.73,charcoal],[.83,-6.82,steel],[.68,-6.9,ice],[.41,-6.95,mint]])
   add(c===mint||c===ice?cores:craft,c,new T.CylinderGeometry(r,r,.16,24).rotateX(Math.PI/2),k*3.32,-.4,z)
 }
 // Fixed lintel meets the sliding leaves at Y=1.16 and overlaps the roof and jambs.
 // The inner seal covers the joint without entering the 170 mm door track.
 box(craft,white,0,1.39,-6,2.36,.46,.356)
 box(craft,charcoal,0,1.15,-5.88,2.32,.12,.07)
 sign(craft,'EX   /   01',0,1.47,-6.22,1.84)
 const depot=freight(facility,box,sign)
 const bay=belly(craft,box,sign)
 box(craft,steel,0,1.69,-1.4,5,.32,9.4)
 box(craft,white,0,-1.48,4.96,4.96,.74,2.45)
 box(craft,charcoal,0,-.99,4.32,3.38,.44,.91)
 const exhaust=jets(craft,box)
 const instruments=cabin(craft,end,box,sign)
 sign(craft,'信使   /   EX-01',0,-.94,3.84,2)
 for(const k of [-1,1]){
  box(craft,white,k*1.78,-.1,-6,1.28,3.6,.36)
  box(craft,steel,k*2.43,0,-2,.26,3.54,8)
  box(craft,white,k*2.42,-.12,3.24,.22,3.4,.26)
  box(craft,ice,k*1.74,1.47,-1.48,.085,.08,8)
  for(const [r,z,c] of [[1.14,-5.95,charcoal],[.98,-6.24,steel],[.76,-6.46,ice]])
   add(c===mint||c===ice?cores:craft,c,new T.CylinderGeometry(r,r,.55,24).rotateX(Math.PI/2),k*3.32,-.4,z)
 }
 processWing(facility,box,sign)
 const works=yard(facility,box,sign,add)
 const frame=airframe(craft,box,add,sign)
 for(const [g,pool] of batches)for(const [color,geos] of pool){
  const lit=color===ice||color===mint
  const m=new T.Mesh(mergeGeometries(geos),new T.MeshStandardMaterial({color,side:T.DoubleSide,metalness:.28,roughness:.53,emissive:lit?color:color===charcoal?0x09101b:0x151b20,emissiveIntensity:lit?1.3:.55}))
  g.add(m)
 }
 for(const g of [base,craft,rack])g.traverse(o=>o.layers.enable(1))
 // Exterior cargo cutaway uses the live equipment and sample, independent of the cabin camera.
 for(const g of [depot.root,trunk.root,bay.capsule])g.traverse(o=>o.layers.enable(20))
 let dispatcher
 const illuminate=cabinLighting(craft)
 return {trunk,access,works,base,logistics,facility,craft,hangars,rack,bay,depot,kits:instruments.kits,frame,passage,sleeve,controls:instruments.controls,update(s,desk){
  const b=s.berth||mainBay
  if(desk)dispatcher=desk
  hangars.update(s,dispatcher);access.sync(dispatcher,s)
  rack.position.set(b.x,b.y,b.z-46*b.d)
  rack.rotation.y=b.d<0?Math.PI:0
  rack.visible=true
  frame.docked(s)
  end.position.z=-stroke*s.retract
  bellows.scale.z=1+end.position.z/(head-hinge)
  bellows.position.z=hinge*(1-bellows.scale.z)
  clamps.forEach((jaw,i)=>jaw.position.x=(i?1:-1)*1.96*s.release)
  craft.position.set(s.x,s.r*Math.sin(s.a),s.r*Math.cos(s.a))
  craft.rotation.set(-s.bank,s.yaw??Math.PI*T.MathUtils.smoothstep(s.r,76,145),0)
  const glow=s.power==='就绪'?1:s.power==='预热'?Math.min(1,s.timer/3):s.power==='停机'?Math.max(0,s.coolFrom*(1-s.timer/1.8)):0
  const heat=glow*(.16+.84*Math.min(1,s.output[0]*2))
  cores.children.forEach(m=>{
   m.material.emissiveIntensity=.62*heat
   m.material.color.copy(m.material.emissive).multiplyScalar(.012+.23*heat)
  })
  exhaust(s,heat)
  illuminate(s.light)
  instruments(s)
  // Each roll-up leaf packs toward the side frame, clear of the boarding path.
  for(const [pair,travel] of [[locks,s.link],[doors,s.hatch]])pair.forEach((g,i)=>{
   g.scale.x=1-.94*travel
   g.position.x=(i?1:-1)*(1.16-.58*g.scale.x)
  })
 }}
}
