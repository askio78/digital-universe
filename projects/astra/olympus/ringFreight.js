import {alignLoads} from './receiving.js'
import {warehouse,shelves} from './warehouse.js'
import * as T from 'three'
import {speed} from './rotation.js'
import {radius} from './loop.js'
import {ease} from './terrain.js'

export const outerStop=102,acceptedAt=106
const pitch=Math.PI/4,hub=7.5,axis=new T.Vector3(0,0,1)
const V=(...p)=>new T.Vector3(...p)

// Latch one physical spoke. Before lock, the remaining phase correction is
// driven by ride time. The rotor clock itself never follows the time slider.
export function coupling(){
 let spoke=null,initial=0
 return (t,rotor,k,rows=[])=>{
  const sector=n=>((k<0?4:0)-n%8+8)%8+1
  const r=(a,b)=>ease((t-a)/(b-a))
  if(t<=84)spoke=null
  else if(spoke===null){
   const start=rotor+speed*(t-84)
   spoke=Math.round((start-.4)/pitch)
   // Select only at engagement. Never switch tracks on a moving cabin.
   const alternative=[0,1,-1,2,-2,3,-3,4].find(offset=>!shelves(rows,sector(spoke+offset),k).full)
   spoke+=alternative??0
   initial=start-spoke*pitch
  }
  const sync=r(84,89)
  const angle=spoke===null?0:rotor-spoke*pitch-(1-sync)*(initial-speed*Math.min(5,t-84))
  const shift=r(79.65,81.65),depth=r(82.7,83.6)
  const run=r(90,102),unload=r(102.9,105.2)
  const radial=hub+(radius-1.8-hub)*run
  const cargo=4.81+(hub-4.81)*shift+radial-hub+1.8*unload
  const phase=t<79.65?'释放站台锁':t<81.65?'双盘入舱':t<82.7?'闭合防护闸':t<84?'移入同步轨':t<89?'追踪辐条':t<90?'接合导轨':t<102?'沿辐条外送':t===102?'外环站待接收':t<102.9?'打开外闸':t<105.2?'双盘出舱':t<106?'固定货盘':'后环站已签收'
  return {angle,k,radial,cargo,depth,phase,sync,run,unload,
   inner:1-r(81.65,82.7),outer:r(102,102.9),pin:r(105.2,106)-r(106,106.55),lock:r(89,90),
   spoke:spoke===null?0:sector(spoke),
   world:(x,y,z)=>V(k*x,y,z-2.18*depth).applyAxisAngle(axis,angle)}
 }
}

export function freightLift({root,rotor,node,box,disc,label,grey,white,metal,ink,orange,cyan,end}){
 const link=coupling()
 const store=warehouse({root,node,box,disc,label,grey,white,metal,ink,orange,cyan})
 const rack=node(rotor,'R02 / 旋转货运轨')
 function hoop(r,thickness,color,z){
  const m=new T.Mesh(new T.TorusGeometry(r,thickness,8,256),new T.MeshStandardMaterial({color}))
  m.position.z=z;rack.add(m)
 }
 hoop(hub,.17,metal,.17)
 hoop(hub-.45,.057,orange,.24)
 hoop(hub+.45,.057,white,.24)
 hoop(radius,.65,grey,-.53)
 hoop(radius+1.16,.14,orange,0)
 hoop(radius-1,.14,white,0)
 // Navigation overlay is isolated from the exported equipment.
 const stops=[]
 for(let i=0;i<8;i++){
  const arm=node(rack,'R02 / 辐条 '+(i+1))
  arm.rotation.z=i*pitch
  box(arm,grey,5.62,0,0,3.24,.47,.29)
  for(const s of [-1,1]){
   box(arm,metal,53.15,s*.439,.18,91.47,.095,.201)
   box(arm,cyan,53.15,s*.439,.284,91.47,.018,.009)
  }
  const braces=new T.InstancedMesh(new T.BoxGeometry(.14,.98,.138),new T.MeshStandardMaterial({color:grey}),30)
  for(let j=0;j<30;j++)braces.setMatrixAt(j,new T.Matrix4().makeTranslation(9+j*3,0,.028))
  arm.add(braces)
  const signs=[]
  for(let j=1;j<5;j++){
   box(arm,ink,j*20,.66,.17,.91,.39,.12)
   const marker=node(arm,'半径标',V(j*20,.66,.234))
   signs.push(marker)
   label(marker,j*20+' M',0,0,0,.81,.19)
  }
  const station=node(arm,'外环收货位 '+(i+1),V(radius,0,.75))
  box(station,ink,0,0,-.457,2.02,1.71,.16)
  box(station,white,.888,0,-.016,.157,1.801,.866)
  for(const s of [-1,1]){
   box(station,grey,0,.618*s,-.03,1.77,.216,.813)
   box(station,orange,.89,.61*s,.421,.162,.207,.034)
  }
  const face=node(station,"收货位指示")
  signs.push(face)
  label(face,'R02  /  0'+(i+1),0,.617,.382,1.13,.211)
  const bed=node(station,'自调平接收座')
  box(bed,metal,-.177,-.108,0,1.931,.182,.47)
  const pins=[-1,1].map(s=>box(bed,orange,s*.602,0,0,.048,.19,.32))
  const led=box(face,cyan,0,-.618,.391,1.05,.052,.012)
  stops.push({pins,led,bed,signs})
 }
 const cabin=node(root,'R02 / 同步货运舱')
 const glass=new T.MeshStandardMaterial({color:0x77ddff,transparent:true,opacity:.155,depthWrite:false})
 const clamp=[]
 for(const j of [-1,1]){
  const latch=box(cabin,orange,j*.596,.023,0,.052,.118,.309)
  clamp.push(latch)
  box(cabin,metal,j*.46,-.119,.409,.205,.077,.048)
  box(cabin,cyan,j*.46,-.119,.435,.158,.027,.006)
 }
 box(cabin,grey,0,-.126,0,1.59,.218,.79)
 box(cabin,ink,0,.24,-.365,1.546,.625,.093)
 box(cabin,white,0,.555,0,1.615,.128,.803,.022)
 box(cabin,ink,0,.551,.406,.807,.116,.015)
 label(cabin,'R02  CARGO',0,.553,.416,.697,.103)
 box(cabin,ink,0,.235,.358,1.42,.489,.012).material=glass
 const couplers=[],doors=[]
 for(const s of [-1,1]){
  box(cabin,orange,s*.715,.235,.36,.073,.509,.071)
  box(cabin,metal,s*.63,.236,-.39,.189,.641,.089)
  const slide=node(cabin,'侧卷闸')
  box(slide,metal,s*.762,.25,0,.039,.50,.652)
  box(slide,orange,s*.762,.053,0,.048,.057,.66)
  doors.push(slide)
  const roller=box(cabin,grey,0,s*.439,-.388,.834,.142,.152)
  couplers.push(roller)
 }
 const guide=node(root,'固定台伸缩桥')
 box(guide,grey,0,-.093,0,1,.152,.443)
 box(guide,orange,0,-.074,.225,1,.042,.016)
 const track=node(root,'入轨导向座')
 box(track,metal,0,-.34,-1.055,1.523,.21,2.87)
 for(const s of [-1,1])box(track,orange,s*.563,-.229,-1.055,.064,.018,2.82)
 return (t,k,loads,rows=[],joined=false)=>{
  const q=link(t,rotor.rotation.z,k,rows)
  q.rotor=rotor.rotation.z
  rack.visible=t>=70
  cabin.visible=guide.visible=track.visible=t>=79&&!!k
  const pivot=V(0,.36,end)
  const center=q.world(100,0,0).add(pivot)
  q.plan=t>=106?shelves(rows,q.spoke,k):null
  q.stock=store(q,t,center,q.plan,joined)
  if(joined&&q.stock)alignLoads(t,q)
  if(!cabin.visible)return q
  track.position.set(k*hub,.36,end+ease((t-83.6)/.4)*1.31)
  guide.scale.x=1.34*Math.max(.001,q.inner)
  guide.position.set(k*(5.39+guide.scale.x/2),.36,end)
  cabin.position.copy(q.world(q.radial,0,0)).add(pivot)
  cabin.rotation.z=q.angle
  doors.forEach((door,i)=>{
   const opening=(2*i-1)===k?q.outer:q.inner
   door.scale.y=1-.99*opening;door.position.y=.495*opening
  })
  for(const latch of clamp)latch.position.y=-.081+.109*(1-q.inner)*(1-q.outer)
  couplers.forEach(m=>m.position.z=-.395-.056*q.lock)
  for(const [i,{pins,led,bed,signs}] of stops.entries()){
   const active=i+1===q.spoke
   led.visible=active&&q.pin===1
   bed.rotation.x=active&&k<0?Math.PI:0
   for(const sign of signs)sign.rotation.z=k<0?Math.PI:0
   for(const pin of pins)pin.position.y=-.14+.142*(active?q.pin:0)
  }
  // Preserve the original meshes and their local transforms across both handoffs.
  for(const [index,part] of loads.entries()){
   // Product and residue are children of the rear-facing mill, trays face forward.
   const p=part.getWorldPosition(V()).sub(pivot)
   p.x+=k*(q.cargo-4.81);p.z-=2.18*q.depth
   if(q.stock){
    const j=index%2
    p.sub(V(k*(100+(j?-.33:.33)),.16,-2.18))
    const offset=q.stock.positions[j].clone().applyAxisAngle(axis,k*Math.PI/2)
    p.applyAxisAngle(axis,q.stock.turn).add(offset).add(V(k*100,.16,-2.18))
   }
   p.applyAxisAngle(axis,q.angle).add(pivot)
   part.position.copy(part.parent.worldToLocal(p))
   part.rotation.z=(index<2?-1:1)*(q.angle+(q.stock?.turn||0))
  }
  return q
 }
}
