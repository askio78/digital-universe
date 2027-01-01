import * as T from 'three'
import {cleanRoom,personnel} from '../../olympus/hadesInterior.js'
import {person} from '../../olympus/gaiaPerson.js'
import {buildWay} from '../../olympus/crewWay.js'
import {widths} from './motion.js'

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
function exterior(root,model){
 const colors={skin:0x517696,drive:0x8598a8,truss:0x6b8a99,ring:0x6896ad,port:0x8093ab,inside:0x496b89,bay:0x638194}
 const mesh=s=>{
  const a=Uint8Array.from(atob(s),c=>c.charCodeAt(0))
  const g=new T.BufferGeometry()
  g.setAttribute('position',new T.BufferAttribute(Float32Array.from(new Int16Array(a.buffer),x=>x/40),3));return g
 }
 for(const [k,[tri,wire]] of Object.entries(model)){
  const geo=mesh(tri);geo.computeVertexNormals()
  add(root,geo,new T.MeshPhongMaterial({color:colors[k],flatShading:true,side:T.DoubleSide,shininess:24}),0,0,0)
  root.add(new T.LineSegments(mesh(wire),new T.LineBasicMaterial({color:0xa4dbff,transparent:true,opacity:.27})))
 }
 const m=slab(root,amber,316,-9,-40,42,24,52,.2,true)
 const edge=new T.LineSegments(new T.EdgesGeometry(m.geometry),new T.LineBasicMaterial({color:amber,depthTest:false,transparent:true}))
 edge.scale.copy(m.scale);edge.position.copy(m.position);edge.renderOrder=23;root.add(edge)
 circle(root,316,1,-41,42,amber)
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
export function assemble(scene,d,model){
 const deck=group(scene),ship=group(scene)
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
 let built=false,travel=[]
 const locks=[]
 for(const [i,x] of d.lifts.entries()){
  const accent=i?green:cyan
  for(const z of d.lockLevels){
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
 for(const x of d.lifts)loop(lane,x,-10.475,-51.34,2.4,1.7,cyan,.69)
 const beacon=circle(lane,329.85,-9.99,-45.76,1.96,green)
 const seatLamps=[-1,1,-1,1].map((k,i)=>slab(lane,green,329.85+k*1.36,-9.91,-45.76+(i<2?.61:-.61),.71,.04,.93,.55))
 const zones=widths(d).map((q,i)=>hazard(crit,q,i))
 const crew=[6,9,4,10,7].map((id,i)=>{
  const figure=person(deck,id,0,false),g=figure.root
  const marker=circle(deck,0,0,0,.56,amber)
  const ring=slab(deck,amber,0,0,0,.44,.05,.44,1,true);ring.rotation.y=.785
  const hip=figure.body.parent
  figure.pose('stand')
  const rest=figure.joints.map(j=>[j.leg.rotation.x,j.knee.rotation.x,j.shoulder.rotation.x,j.elbow.rotation.x])
  return {figure,g,marker,ring,hip,rest}
 })
 function select(sim){
  for(const a of [...routeLayer.children]){routeLayer.remove(a);a.geometry.dispose();a.material.dispose()}
  travel=[]
  sim.lines.forEach((l,i)=>{
   const color=sim.sample(0).id==='dual'?green:amber
   if(sim.lines.length>1&&i<3)l=l.slice(0,2)
   lightTrail(routeLayer,l,color,.145,.13,true)
   const path=lightTrail(routeLayer,l,color,.055,.98,true)
   const dots=Array.from({length:Math.max(1,Math.round(path.getLength()/4.3))},()=>{
    const q=add(routeLayer,new T.SphereGeometry(.099,8,6),mat(0xfff6c8,1,true),0,0,0)
    q.renderOrder=9;return q
   })
   travel.push({path,dots})
  })
 }
 function setShip(on){
  if(on&&!built){exterior(ship,model);built=true}
  ship.visible=on;deck.visible=!on
 }
 function section(transparent){
  for(const [o,m] of opaque){
   const a=transparent?.22:hot.some(q=>q[0]===o)?.63:1
   m.transparent=a<1;m.opacity=a;m.depthWrite=a===1;m.needsUpdate=true
  }
 }
 const info={demo:true,industrial:0,quarantine:0,held:0,received:0}
 function render(s,options){
  const {t,id}=s
  dc.s.id=s.isolated?'G01':''
  dc.s.shelter={beacon:s.beacon,air:s.air,battery:s.battery}
  room.sync(info,dc)
  for(const [i,l] of locks.entries()){
   const off=!s.enable[i],c=off?red:l.accent
   l.upper.visible=l.bottom.visible=off
   l.col.material.color.setHex(c);l.col.material.opacity=off?.13:.042
   l.plat.position.y=s.cars[i][0];l.plat.material.color.setHex(c)
   const car=rig.units[i].car
   car.y=s.cars[i][0];car.gate=off?0:s.cars[i][1]
  }
  rig.sync()
  way.sync([0,id==='link'&&t<12?1:0,0,0,0,0],[0,0])
  for(const [i,o] of crew.entries()){
   const a=s.people.find(v=>v.i===i)
   o.g.visible=o.marker.visible=o.ring.visible=!!a
   if(!a)continue
   const [x,y,z]=a.p,level=y-1.595+(z< -42.6?.014:0)
   const k=a.sit
   o.g.position.set(x,level+k*(.105+.526*(1-o.g.scale.y)),z)
   o.g.rotation.y=a.yaw
   o.figure.pose(a.walk?'walk':'stand',a.dist*4.9)
   if(k>0){
    o.hip.position.y=.94-.414*k
    o.figure.joints.forEach((j,n)=>{
     for(const [h,part]of [j.leg,j.knee,j.shoulder,j.elbow].entries()){
      const from=o.rest[n][h];part.rotation.x=from+([-1.568,1.568,-.51,-.86][h]-from)*k
     }
    })
   }
   const shade=k>.98?green:i===4&&t>5?red:amber
   o.marker.position.set(x,level+.15,z);o.marker.material.color.setHex(shade)
   o.marker.visible=k<.98;o.ring.visible=false
  }
  for(const [i,m] of seatLamps.entries())m.material.color.setHex(s.people.some(p=>p.i===i&&p.sit>.95)?green:0x67b9cc)
  beacon.visible=s.beacon
  beacon.scale.setScalar(.83+.27*((t*.66)%1));beacon.material.opacity=1-(t*.66)%1
  crit.visible=options.heat
  zones.forEach(({g,floor},i)=>{
   const margin=options.gaps[i].margin
   g.visible=margin<-.00001;floor.material.opacity=.23+.08*Math.sin(t*3)
  })
  routeLayer.visible=options.route
  for(const {dots,path}of travel){
   dots.forEach((b,i)=>b.position.copy(path.getPoint((i/dots.length+t*1.25/path.getLength())%1)))
  }
 }
 section(false);setShip(false)
 return {render,select,setShip,section,deck,ship}
}
