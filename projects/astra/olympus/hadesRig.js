import * as T from 'three'
import {ink,navy,steel,white,ice,gold,rust,jade,silver,group,part,housing,truss} from '../reviews/hades-043/structure.js'
import {cleanRoom,personnel,sign,layer,deckLayer,wellLayer,trackLayer,outerLayer} from './hadesInterior.js'
import {rail,internal,pointFor,lockDoors,legs,serviceOrigin,serviceStroke} from './hadesSpec.js'
import {releaseAt} from './hadesLedger.js'
import {slot} from './crossLine.js'

const grow=(a,b,t)=>a+(b-a)*t
const xyz=v=>new T.Vector3(...v)
const alert=0xff5638
function solid(g,c,x,y,z,w,h,d){
 const paint=[ice,gold,jade,alert].includes(c)?new T.MeshBasicMaterial({color:c}):new T.MeshStandardMaterial({color:c,roughness:.56,metalness:.29})
 const m=new T.Mesh(new T.BoxGeometry(w,h,d),paint)
 m.position.set(x,y,z);g.add(m);return m
}
// Four longitudinal ribs, bottom skid and spaced external frames.
// Ends are deliberately open at both lift columns and the offset tables.
// Trim straight skins and skid rails where a hoist or lateral transfer
// table turns into them. Retain a continuous bore around the transport
// cage, including both short offsets at the keel.
function pierced(batch,path){
 const bore=path.slice(1).map((p,i)=>new T.Box3().setFromPoints([xyz(path[i]),xyz(p)]).expandByVector(new T.Vector3(.298,.27,.26)))
 function add(c,b,i=0){
  const a=b.min,d=b.max
  if(Math.min(d.x-a.x,d.y-a.y,d.z-a.z)<1e-5)return
  for(;i<bore.length;i++){
   const v=bore[i]
   if(!v.intersectsBox(b))continue
   for(const axis of ['x','y','z']){
    if(a[axis]<v.min[axis]){
     const part=b.clone();part.max[axis]=v.min[axis];add(c,part,i+1);a[axis]=v.min[axis]
    }
    if(d[axis]>v.max[axis]){
     const part=b.clone();part.min[axis]=v.max[axis];add(c,part,i+1);d[axis]=v.max[axis]
    }
   }
   return
  }
  batch.box(c,...b.getCenter(new T.Vector3()).toArray(),...b.getSize(new T.Vector3()).toArray())
 }
 return {box(c,x,y,z,w,h,d){add(c,new T.Box3().setFromCenterAndSize(new T.Vector3(x,y,z),new T.Vector3(w,h,d)))}}
}
function tube(parent,name,path){
 const fixed=part(parent,name,batch=>{
  const b=pierced(batch,path)
  for(let k=1;k<path.length;k++){
   const [x0,y0,z0]=path[k-1],[x1,y1,z1]=path[k]
   const x=(x0+x1)/2,y=(y0+y1)/2,z=(z0+z1)/2
   const h=Math.abs(y1-y0),l=Math.abs(z1-z0),w=Math.abs(x1-x0)
   if(w){
    for(const s of [-1,1])b.box(steel,x,y+s*.335,z,w+.78,.05,.76)
   }else if(h){
    for(const s of [-1,1])for(const d of [-1,1])b.box(s>0?navy:rust,x+s*.343,y,z+d*.325,.09,h+.65,.086)
    for(let i=-1;i<=1;i++)for(const s of [-1,1])b.box(s>0?steel:gold,x+s*.364,y+i*h*.42,z,.05,.048,.733)
   }else if(l){
    for(const s of [-1,1]){
     b.box(steel,x+s*.331,y-.302,z,.11,.113,l)
     b.box(navy,x+s*.33,y+.31,z,.105,.095,l)
     b.box(gold,x+s*.342,y+.25,z,.062,.026,l)
    }
    b.box(ink,x,y-.325,z,.58,.069,l)
    for(let j=.24;j<l-.2;j+=1.7){
     const p=z0+Math.sign(z1-z0)*j
     for(const s of [-1,1])b.box(j<1?rust:steel,x+s*.354,y,p,.07,.66,.083)
     b.box(silver,x,y+.326,p,.75,.06,.091)
     b.box(white,x,y-.289,p,.63,.04,.085)
    }
   }
  }
 })
 // Thin sealed viewing panels. The guide has a clear centre bore.
 const paint=new T.MeshStandardMaterial({color:0x7dbacd,transparent:true,opacity:.16,depthWrite:false,roughness:.28})
 const skin=part(fixed,'可视护套',batch=>{
  const b=pierced(batch,path)
  for(let j=1;j<path.length;j++){
   const [x,y,z]=xyz(path[j]).lerp(xyz(path[j-1]),.5).toArray()
   const [w,h,l]=path[j].map((v,k)=>Math.abs(path[j-1][k]-v))
   if(l)for(const d of [-1,1]){
    b.box(white,x+d*.378,y,z,.012,.63,l)
    b.box(white,x,y+d*.344,z,.68,.012,l)
   }
   if(h)for(const d of [-1,1]){
    b.box(white,x+d*.378,y,z,.012,h,.69)
    b.box(white,x,y,z+d*.368,.672,h,.012)
   }
   if(w)for(const d of [-1,1])b.box(white,x,y,z+d*.37,w+.69,.69,.01)
  }
 })
 for(const m of skin.children)m.material=paint
 return fixed
}
function receiver(p){
 const frame=part(p,'侧取 / 原四座收回导槽',b=>{
  for(const d of [-1,1]){
   if(d<0)b.box(steel,308.9,-9.18+d*.324,9.068,.772,.066,4.83)
   else{
    b.box(steel,308.9,-8.856,6.7465,.772,.066,.187)
    b.box(steel,308.847,-8.856,7.055,.666,.066,.43)
    b.box(steel,308.9,-8.856,9.3765,.772,.066,4.213)
   }
   b.box(navy,308.563,-9.18+d*.286,9.15,.071,.041,4.55)
   b.box(d>0?gold:ice,308.535,-9.18+d*.284,9.16,.04,.026,4.54)
   if(d<0)b.box(rust,308.9+d*.345,-9.18,6.99,.076,.67,.637)
   else{
    b.box(rust,309.245,-9.18,6.755,.076,.67,.17)
    b.box(navy,309.245,-8.01,7.055,.137,.05,.456)
    for(const k of [-1,1]){
     b.box(steel,309.245,-9.18+serviceStroke/2,7.055+k*.216,.092,serviceStroke+.602,.014)
     b.box(gold,309.299,-9.18+serviceStroke/2,7.055+k*.216,.021,serviceStroke+.586,.013)
     if(k<0)b.box(ink,309.245,-9.466,7.055,.079,.009,.422)
    }
   }
   b.box(ink,308.9+d*.377,-9.18,6.706,.026,.697,.099)
  }
  for(let j=0;j<=4;j++){
   const z=7.65+j*.985
   b.box(steel,309.252,-9.18,z,.10,.65,.14)
   b.box(gold,309.3,-8.96,z,.065,.096,.086)
  }
  b.box(ink,308.9,-9.18,11.47,.76,.63,.054)
  for(let j=0;j<4;j++){
   const z=slot(j)[2]
   b.box(navy,309.218,-9.49,z,.194,.072,.73)
   b.box(rust,309.222,-8.867,z,.27,.062,.66)
  }
 })
 const label=sign(frame,'HAD-01     /     04',308.50,-9.50,9.56,1.41,.116,-Math.PI/2,'#ffb453')
 const glass=new T.Mesh(new T.BoxGeometry(.018,.55,4.06),new T.MeshBasicMaterial({color:ice,opacity:.095,transparent:true,depthWrite:false}))
 glass.position.set(308.537,-9.18,9.47);frame.add(glass)
 return {frame,label}
}
function mechanisms(p){
 // Slide only the wall cartridge out of the sealed lock. The independent
 // screw and stops are inside LC-01, out of the B1 hoist and crew paths.
 const pack=part(p,'LC-01 / 可拆密封件',b=>{
  b.box(rust,0,0,0,.076,.56,.414)
  b.box(navy,.044,0,0,.018,.49,.357)
  b.box(silver,.07,0,0,.037,.394,.256)
  for(const d of [-1,1]){
   b.box(ink,d*.027,0,d*.182,.059,.485,.023)
   b.box(gold,.092,d*.137,0,.023,.049,.22)
   b.box(ice,.09,d*.062,0,.018,.014,.13)
  }
 })
 pack.position.set(...serviceOrigin)
 const groupA=group(p,'四座侧取执行器')
 const arms=[0,1,2,3].map(i=>{
  const [x,y,z]=slot(i)
  const root=group(groupA,'B1 原座 '+(i+1))
  const rods=[],tips=[]
  for(const d of [-1,1]){
   rods.push(solid(root,steel,309.244,y,z+d*.26,.142,.089,.056))
   const jaw=part(root,'夹爪',b=>{
    b.box(rust,0,0,0,.29,.26,.059)
    b.box(white,.056,-.024,-d*.037,.16,.13,.026)
    b.box(ice,-.067,.081,d*.034,.088,.033,.018)
   })
   tips.push({jaw,d})
  }
  const panel=solid(root,navy,309.303,y,z,.038,.51,.739)
  const led=solid(root,ice,309.329,y,z,.023,.047,.51)
  return ({job:j,pose})=>{
   const work=j?.seat===i&&j.t<7.5,t=work?j.t:0
   const close=work?pose.jaw:0,zLoad=z
   const u=work?pose.fork:0
   const end=t>=5?Math.max(309.321,pose.box[0]-.029):grow(309.321,x-.029,u)
   const height=t>=3&&t<7?pose.box[1]:y
   const retract=Math.min(1,t,t>6.5?7.5-t:1)
   panel.position.y=led.position.y=y+.255*retract
   panel.scale.y=led.scale.y=Math.max(.001,1-retract)
   panel.visible=led.visible=t<1||t>6.5
   for(const rod of rods){
    rod.position.set((309.238+end)/2,height,rod.position.z)
    rod.scale.x=(end-309.238)/.142
   }
   for(const {jaw,d} of tips){
    jaw.position.set(end,height,zLoad+d*(.259-.035*close))
    jaw.scale.x=.28+.72*Math.min(1,(end-309.321)/.29)
   }
  }
 })
 const leaves=lockDoors.map((z,i)=>{
  const x=i<2?308.9:308.82,y=i<2?-9.18:i===2?-12:-8.86
  const base=group(p,i<2?'输出盒封门 '+(i+1):'接收闸 '+(i-1))
  const panels=[]
  for(const d of [-1,1]){
   solid(base,rust,x+.351*d,y,z,.073,.69,.092)
   solid(base,steel,x,y+.326*d,z,.77,.068,.093)
   const shutter=part(base,'自锁伸缩闸板',b=>{
    b.box(navy,-d*.16,0,0,.329,.595,.038)
    b.box(silver,-d*.166,0,0,.257,.416,.052)
    b.box(gold,-d*.19,.123,0,.22,.048,.064)
   })
   shutter.position.set(x+d*.32,y,z)
   panels.push(shutter)
  }
  return q=>{
   const a=q.pose?.doors[i]||0
   for(const m of panels){m.scale.x=Math.max(.001,1-a);m.visible=a<1}
  }
 })
 const cradle=part(p,'密封转运笼',b=>{
  b.box(steel,0,-.214,0,.51,.09,.41)
  for(const d of [-1,1]){
   b.box(rust,d*.256,-.052,0,.055,.275,.367)
   b.box(ice,d*.286,0,0,.01,.042,.197)
  }
 })
 const gantry=part(p,'分流防跌夹具',b=>{
  for(const d of [-1,1]){
   b.box(navy,d*.284,-.035,0,.09,.27,.386)
   b.box(gold,d*.222,.015,0,.044,.18,.31)
   b.box(ice,d*.29,.119,0,.064,.043,.246)
  }
 })
 const beam=solid(p,steel,316,-8.14,-61.73,.44,1.09,.33)
 const picker=solid(p,rust,316,-8.08,-62.75,.16,1,.16)
 return q=>{
  pack.position.y=serviceOrigin[1]+(q.tool?.dy||0)
  for(const update of arms)update(q)
  for(const update of leaves)update(q)
  const t=q.job?.t??-1
  cradle.visible=t>=6.4&&t<=40.5
  gantry.visible=t>=43&&t<53.4
  beam.visible=picker.visible=t>=43&&t<53.4
  if(!q.pose)return
  const [x,y,z]=q.pose.box
  cradle.position.set(x,y,z)
  gantry.position.set(x,y,z)
  const length=Math.max(.06,Math.abs(z+61.73))
  beam.position.set(x+.353,y-.323,-61.73)
  picker.scale.set(1,.129,length/.16)
  picker.position.set(x+.353,y-.005,(z-61.73)/2)
 }
}
export function buildHades(ship,line,xport,air,rig){
 const root=group(ship,'X02 / HADES · 右舷 B 改')
 const shell=layer(housing(root,'R',true),0,outerLayer)
 const frame=layer(truss(root),0,outerLayer)
 const seat=part(frame,'双剪鞋座与可拆加强肋',b=>{
  for(const [x,y] of legs)for(const d of [-1,1]){
   b.box(steel,x+d*1.24,y,-13.58,.32,2.72,.52)
   b.beam(silver,[x+d*1.24,y+1.11,-13.91],[x+d*.89,y+.12,-16.29],.22)
   b.beam(navy,[x+d*1.24,y-1.11,-13.91],[x+d*.89,y-.26,-16.29],.24)
   for(let i=0;i<4;i++)b.box(gold,x+d*1.43,y-.85+i*.56,-13.66,.125,.17,.17)
  }
 })
 layer(seat,0,outerLayer)
 const route=group(root,'HAD-01 / 密封箱轨')
 const external=tube(route,'LC-01 → X02 / 51.41 m',rail)
 layer(part(external,'隔振密封垫',b=>{
  for(const d of [-1,1])b.box(ink,308.9+d*.377,-9.18,6.625,.026,.697,.081)
 }),0,outerLayer)
 const under=tube(route,'走道下穿',internal)
 const box=receiver(route)
 part(route,'接收锁室及护缘',b=>{
  for(const d of [-1,1]){
   b.box(navy,308.82+d*.64,-10.53,-59,.42,3.95,1.22)
   b.box(steel,308.82+d*.875,-9.74,-59.45,.096,2.15,2.45)
   b.box(ice,308.82+d*.911,-8.76,-59,.053,.069,1.91)
   b.box(gold,308.82+d*.39,-9.01,-60.36,.104,.55,1.51)
   b.box(steel,308.82+d*1.15,-9.75,-58.68,.34,1.83,3.2)
   b.box(rust,308.82+d*1.15,-8.86,-58.68,.36,.081,2.67)
  }
  b.box(ink,308.82,-8.35,-59,2.61,.16,2.73)
  b.box(ice,308.82,-8.451,-58.35,1.81,.03,.095)
  b.box(steel,308.82,-9.19,-60.62,.649,.125,2.44)
  for(let j=0;j<7;j++)b.box(silver,308.82,-9.097,-59.69-j*.24,.67,.059,.075)
 })
 const mechanismsState=mechanisms(route)
 const active=line.parcel(),boxes=Array.from({length:12},()=>line.parcel())
 active.name='HAD-01 / 当前唯一在轨箱'
 route.add(active,...boxes)
 for(const o of [active,...boxes])o.userData={intakeParcel:true}
 layer(route,1,deckLayer,trackLayer,13)
 layer(external,0,1,13,deckLayer,trackLayer,outerLayer)
 const gallery=personnel(root,xport,air),hall=cleanRoom(root)
 for(const e of rig.entries)if(e.id==='HAD')e.parent.traverse(o=>o.layers.enable(wellLayer))
 let lastQ
 function sync(controller,state){
  const j=controller.job(),stored=controller.line()?.had?.store
  const changed=!lastQ||lastQ.inspection!==controller.inspection||lastQ.job!==j||lastQ.line!==controller.line()||(stored&&lastQ.store!==stored)||
   lastQ.accept!==controller.accept||lastQ.demo!==state.demo||lastQ.alarm!==controller.alarm
  const q=changed?controller.snapshot():lastQ
  const hiddenSeat=j&&j.t>=3&&j.t<releaseAt?j.seat:-1
  line.sync(state,hiddenSeat)
  gallery.sync()
  if(q!==lastQ){
   active.visible=!!j&&j.t>=3
   if(active.visible)active.position.set(...q.pose.box)
   boxes.forEach((o,i)=>{
    const unit=q.store[i]
    o.visible=!!unit
    if(unit){o.position.set(...pointFor(unit));o.name='HAD-01 / '+unit.lane+(unit.index+1)+' / B1-'+unit.id}
   })
   mechanismsState(q)
   lastQ=q
  }
  hall.sync(q,air)
 }
 return {root,shell,frame,external,under,outlet:box.frame,hall,gallery,route,active,boxes,sync}
}
