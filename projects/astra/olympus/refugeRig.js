import * as T from 'three'
import {cleanRoom,personnel} from './hadesInterior.js'
import {person} from './gaiaPerson.js'
import {buildWay} from './crewWay.js'
import {pose08} from './gaiaPeople.js'
import {lifts,lockLevels,floor} from './hadesSpec.js'
import {limits,van} from './bypassLimits.js'
import {path08} from './refugeRoute.js'

const w=limits.person,g=limits.gap,pair=w+2*van.half+g*3
export const gaps08=[
 {name:'避难入口',point:[329.85,-9,-47.43],w:1.84,need:w*2+3*g},
 {name:'清洁主廊',point:[319.88,-9,-49.22],w:floor.aisle[3],need:pair},
 {name:'共用支闸',point:[313,0,-14.2],w:limits.clear,need:pair}
].map(q=>({...q,mm:Math.round((q.w-q.need)*1000)}))

const amber=0xffb13b,cyan=0x60e7ff,green=0x58ffbf,red=0xff405d,ink=0x0d2536
const v=p=>new T.Vector3(...p)
function group(p){const g=new T.Group();p.add(g);return g}
function mat(color,opacity=1,through=false){
 return new T.MeshBasicMaterial({color,opacity,transparent:opacity<1||through,depthWrite:opacity===1&&!through,depthTest:!through,side:T.DoubleSide})
}
const unit=new T.BoxGeometry()
function add(root,geometry,material,x,y,z){
 const m=new T.Mesh(geometry,material);root.add(m);m.position.set(x,y,z);return m
}
function slab(g,c,x,y,z,w,h,d,a=1,over=false){
 const b=add(g,unit,mat(c,a,over),x,y,z);b.scale.set(w,h,d);if(over)b.renderOrder=10;return b
}
function poly(root,pts,c,a=1,top=false){
 const m=new T.Line(new T.BufferGeometry().setFromPoints(pts.map(v)),new T.LineBasicMaterial({color:c,transparent:true,opacity:a,depthTest:!top,depthWrite:false}))
 root.add(m);m.renderOrder=top?14:1;return m
}
function loop(root,x,y,z,w,d,c,o=1,top=false){
 return poly(root,[[x-w/2,y,z-d/2],[x+w/2,y,z-d/2],[x+w/2,y,z+d/2],[x-w/2,y,z+d/2],[x-w/2,y,z-d/2]],c,o,top)
}
function circle(root,x,y,z,r,c,alpha=1){
 const m=add(root,new T.RingGeometry(r-.062,r,56),mat(c,alpha,true),x,y,z)
 m.rotation.x=-Math.PI/2;m.renderOrder=14;return m
}
function lightTrail(g,line,c,r,alpha,over){
 const pts=line.map(([x,y,z])=>[x,y-1.38,z])
 const path=new T.CurvePath()
 for(let j=1;j<pts.length;j++)path.add(new T.LineCurve3(v(pts[j-1]),v(pts[j])))
 const m=add(g,new T.TubeGeometry(path,Math.max(8,Math.round(path.getLength()*6)),r,7,false),mat(c,alpha,over),0,0,0)
 m.renderOrder=over?8:3
 return path
}
// Section cut of the actual production G01 instancing. Do not bridge the lift gaps.
function upper(g){
 const way=buildWay(true,false,true)
 g.add(way.root)
 const m=new T.Matrix4()
 for(const b of way.root.children){
  if(!b.isInstancedMesh){
   b.visible=!b.isMesh&&b.position.x>300&&b.position.x<320&&b.position.z< -13
   continue
  }
  let count=0
  for(let i=0;i<b.count;i++){
   b.getMatrixAt(i,m)
   const a=m.elements,portal=Math.abs(a[14]+14.2)<.001&&a[0]<1
   for(const [j,lo,hi] of [[0,294,337],[1,-3,portal?2:-.82],[2,-21,-13.1]]){
    const h=a[j*5]/2,l=Math.max(lo,a[12+j]-h),r=Math.min(hi,a[12+j]+h)
    a[12+j]=(r+l)/2;a[j*5]=r-l
   }
   if(a[0]>.001&&a[5]>.001&&a[10]>.001)b.setMatrixAt(count++,m)
  }
  b.count=count;b.instanceMatrix.needsUpdate=true
 }
 return way
}
function arrows(root,x,y,z,dir,c){
 const plate=slab(root,c,x,y,z,.46,.032,.094)
 plate.rotation.y=dir;return plate
}
function blockedGate(root,x,z,y){
 const g=group(root);g.position.set(x,y,z)
 slab(g,red,0,0,0,2.88,2.92,.07,.28,true)
 for(const k of [-1,1]){
  const a=slab(g,red,0,0,0,3.25,.15,.13,.95,true)
  a.rotation.z=k*.8;a.renderOrder=12
  slab(g,red,0,1.42*k,0,2.9,.1,.18,1,true)
 }
 return g
}
function hazard(root,row,i){
 const g=group(root),[x,y,z]=row.point
 const h=y-1.33
 const d=[1.12,.98,.89][i]
 const floor=slab(g,red,x,h,z,row.w,.03,d,.22,true)
 loop(g,x,h,z,row.w,d,red,1,true)
 for(let k=-3;k<=3;k++)arrows(g,x+k*.22,h+.032,z,.84,red)
 for(const s of [-1,1]){
  const dx=s*row.w*.5
  const b=slab(g,red,x+dx,h+.5,z,.06,1.04,d,.62,true)
  b.renderOrder=13
 }
 return {g,floor}
}
export function refugeRig(scene){
 const deck=group(scene)
 const carState={cars:[{y:0,gate:1},{y:0,gate:1}]},dc={s:{id:'',shelter:{}}}
 const room=cleanRoom(deck),rig=personnel(deck,carState,dc),way=upper(deck)
 const hot=[],opaque=[]
 // Section across the observation partition. Preserve the full room mesh
 // underneath and avoid altering the original model or its collision data.
 const wall=new T.Plane(new T.Vector3(0,0,1),53.52)
 function cut(root,mode){
  root.traverse(o=>{
   o.layers.set(0)
   if(!o.isMesh)return
   const m=o.material=o.material.clone()
   if(mode==='room')m.clippingPlanes=[wall]
   if(m.color&&[0x7ee5ff,0x52debc,0xff9c38].includes(m.color.getHex())&&m.emissive)m.emissive.copy(m.color).multiplyScalar(.74)
   if(m.metalness!=null){m.metalness=.16;m.roughness=.64}
   if(!m.map)opaque.push([o,m])
   if(mode==='well'&&!m.map)hot.push([o,m])
  })
 }
 room.roof.visible=false
 cut(room.room,'room')
 rig.root.traverse(o=>{if(o.name.includes('廊顶'))o.visible=false})
 cut(rig.root,'well')
 // Omit only roofs in section, use original wells and dynamic landing doors.
 const lane=group(deck),crit=group(deck),routeLayer=group(deck)
 let travel=[],token,owner
 const locks=[]
 for(const [i,x] of lifts.entries()){
  const accent=i?green:cyan
  for(const z of lockLevels){
   for(const side of [-1,1])slab(lane,0x648699,x+side*1.32,-9,z,.16,3,.18)
   slab(lane,accent,x,-7.6,z,2.74,.075,.14)
   slab(lane,accent,x,-10.43,z,2.5,.026,.12)
  }
  for(const side of [-1,1]){
   slab(lane,accent,x+side*1.67,-4.5,-23.48,.067,12.58,.067)
   for(let n=0;n<6;n++)slab(lane,accent,x+side*1.67,-9.77+n*1.87,-23.49,.28,.044,.065)
   slab(lane,accent,x+side*1.276,-8.95,-33,.032,.045,18.4,.52)
  }
  const upper=blockedGate(lane,x,-20.46,0),bottom=blockedGate(lane,x,-23.56,-9)
  const col=slab(lane,accent,x,-4.5,-22,2.71,9,2.57,.07,true)
  const plat=loop(lane,x,-1.58,-22,3.2,3.2,accent,.87,true)
  locks.push({upper,bottom,col,plat,accent})
 }
 // Visible cut edge and illuminated floor guides, in ship coordinates.
 for(const [z,w] of [[-53.50,37.3],[-42.13,28.7]]){
  slab(lane,0x243a51,316,-11.12,z,w,.77,.07)
  slab(lane,0x8ab2cb,316,-10.73,z,w,.048,.08)
  for(let j=-8;j<=8;j++)slab(lane,0x86c7d4,316+j*1.51,-11,z-.04,.72,.08,.024)
 }
 for(const x of lifts)loop(lane,x,-10.475,-51.34,2.4,1.7,cyan,.69)
 const beacon=circle(lane,329.85,-9.99,-45.76,1.96,green)
 const seatLamps=[-1,1,-1,1].map((k,i)=>slab(lane,green,329.85+k*1.36,-9.91,-45.76+(i<2?.61:-.61),.71,.04,.93,.55))
 const zones=gaps08.map((q,i)=>hazard(crit,q,i))
 const crew=new Map()
 function doll(id){
  if(!crew.has(id)){
   const f=person(deck,id,0,false)
   crew.set(id,{f,marker:circle(deck,0,0,0,.56,amber)})
  }
  return crew.get(id)
 }
 function select(plant){
  const {s,dc}=plant
  const signature=[s.phase,s.serial,dc.s.id,dc.failed('HAD'),dc.bypass.locked,plant.actors().map(r=>r.state)].join('/')
  if(token===signature&&owner===plant)return
  token=signature;owner=plant
  for(const a of [...routeLayer.children]){routeLayer.remove(a);a.geometry.dispose();a.material.dispose()}
  travel=[]
  const row=plant.actors().find(r=>['down','up','flee','pending'].includes(r.state))
  const safe=dc.s.id==='G01'||['evac','hold'].includes(s.phase)
  const path=safe?path08(plant.chart(),dc,'had1','shelter',3):row?.path||
   path08(plant.chart(),dc,dc.failed('HAD')?'HX-B':'HX-A',row?.post||'had1',0)
  if(!path||dc.bypass.locked)return
  const l=path.map(q=>[q.x,q.y,q.z]),color=safe?green:amber
  if(plant.drill&&dc.failed('HAD')&&row?.state!=='up'&&!safe)l.unshift([lifts[0],0,-18.5])
  lightTrail(routeLayer,l,color,.135,.14,true)
  const track=lightTrail(routeLayer,l,color,.058,.94,true)
  const dots=Array.from({length:Math.ceil(track.getLength()/4)},()=>{
   const q=add(routeLayer,new T.SphereGeometry(.105,8,6),mat(0xfff6c8,1,true),0,0,0)
   q.renderOrder=9;return q
  })
  travel.push({dots,path:track})
 }
 function section(transparent){
  for(const [o,m] of opaque){
   const a=transparent?.22:hot.some(q=>q[0]===o)?.63:1
   m.transparent=a<1;m.opacity=a;m.depthWrite=a===1;m.needsUpdate=true
  }
 }
 const info={demo:true,industrial:0,quarantine:0,held:0,received:0}
 function render(p,heat){
  select(p)
  const t=p.s.clock,res=p.dc.s.shelter,lock=p.dc.bypass.locked
  dc.s.id=p.dc.s.id;dc.s.shelter=res
  room.sync(info,dc)
  for(const [i,l]of locks.entries()){
   const actual=p.xport.cars[i],off=lock||dc.s.id==='G01'||!i&&p.dc.failed('HAD')
   const c=off||actual.trip?.held?red:l.accent
   l.upper.visible=l.bottom.visible=off
   l.col.material.color.setHex(c);l.col.material.opacity=off?.13:.042
   l.plat.position.y=actual.y;l.plat.material.color.setHex(c)
   const car=rig.units[i].car
   car.y=actual.y;car.gate=off?0:actual.gate
  }
  rig.sync()
  way.sync(p.bypass.way.open,p.bypass.way.bulk)
  for(const o of crew.values())o.f.root.visible=o.marker.visible=false
  for(const [i,m] of seatLamps.entries())m.material.color.setHex(p.actors()[i]?.state==='seat'?green:0x67b9cc)
  for(const r of p.actors()){
   if(r.received)continue
   const a=p.place(r)
   if(a.x<294||a.x>337||a.z> -15||a.z< -53.5||!['axis','hades','shaft'].includes(a.plane))continue
   const {f,marker}=doll(r.actor.i)
   f.root.visible=true
   const q=r.actor.route08||{...a,y:0,moving:!!r.actor.leg,s:r.actor.metres+(r.actor.leg?.t||0)}
   pose08(f,q)
   marker.position.set(q.x,q.y-1.445,q.z);marker.visible=!q.sit
  }
  beacon.visible=res.beacon
  beacon.scale.setScalar(.83+.27*((t*.66)%1));beacon.material.opacity=1-(t*.66)%1
  crit.visible=heat
  zones.forEach(({g,floor},i)=>{
   g.visible=gaps08[i].mm<0;floor.material.opacity=.23+.08*Math.sin(t*3)
  })
  for(const {dots,path}of travel){
   dots.forEach((b,i)=>b.position.copy(path.getPoint((i/dots.length+t*1.25/path.getLength())%1)))
  }
 }
 section(false)
 return {render,section}
}
