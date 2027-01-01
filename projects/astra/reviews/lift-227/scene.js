import * as T from 'three'
import {crewModel} from '../../olympus/hangarCabin.js'
import {hangarModel} from '../../olympus/hangarModel.js'
import {medicalParty} from '../../olympus/medicalScenes.js'
import {endGrip} from '../../olympus/shaftLimits.js'
import {person} from '../../olympus/gaiaPerson.js'
import {ant} from '../../olympus/parts/crew/equipment.js'
import {batch} from '../../olympus/hadesModel.js'
import {clamp,line,yielding} from './motion.js'
const pi=Math.PI,cy=0x65e9ff,gold=0xffae54,red=0xff4359,mint=0x55ffbe,white=0xbaced9,metal=0x42637a,blue=0x315474,ink=0x10293c,dark=0x0a192a
const v=(x,y,z)=>new T.Vector3(x,y,z)
const group=(p,x=0,y=0,z=0)=>{const g=new T.Group();p.add(g);g.position.set(x,y,z);return g}
const block=new T.BoxGeometry(),edges=new T.EdgesGeometry(block)
function raw(p,geo,material,x=0,y=0,z=0){
 const obj=new T.Mesh(geo,material);obj.position.set(x,y,z);p.add(obj);return obj
}
const paint=(color,a=1,through=false)=>new T.MeshBasicMaterial({color,transparent:through||a<1,opacity:a,side:T.DoubleSide,depthWrite:!through&&a===1,depthTest:!through})
function tile(p,c,x,y,z,w,h,d,a=1,over=false){
 const o=raw(p,block,paint(c,a,over),x,y,z);o.scale.set(w,h,d);if(over)o.renderOrder=6;return o
}
function cage(p,c,x,y,z,w,h,d,a=.1){
 const g=group(p,x,y,z)
 const l=new T.LineSegments(edges,new T.LineBasicMaterial({color:c,transparent:true,opacity:.85,depthWrite:false,depthTest:false}))
 l.renderOrder=14;l.scale.set(w,h,d);g.add(l)
 if(a)tile(g,c,0,0,0,w,h,d,a,true)
 return g
}
function stroke(p,pts,color,w,alpha=1,through=false){
 const g=group(p)
 for(let i=1;i<pts.length;i++){
  const a=v(...pts[i-1]),b=v(...pts[i]),len=a.distanceTo(b)
  if(len<1e-6)continue
  const l=tile(g,color,...a.clone().lerp(b,.5).toArray(),w,w,len,alpha,through)
  l.quaternion.setFromUnitVectors(v(0,0,1),b.sub(a).normalize())
 }
 return g
}
function circle(p,r,c,w=.025,opacity=.8){
 const a=raw(p,new T.RingGeometry(r-w,r,64),paint(c,opacity));a.rotation.x=-pi/2;return a
}
function patch(p){
 const a=raw(p,new T.CircleGeometry(1,48),paint(0x020b12,.54));a.rotation.x=-pi/2;return a
}
function label(p,txt,x,y,z,w,d,color='#a7d9e9'){
 const can=document.createElement('canvas');can.width=512;can.height=96
 const c=can.getContext('2d');c.font='bold 70px monospace';c.fillStyle=color;c.textAlign='center';c.textBaseline='middle'
 c.fillText(txt,256,50,495)
 const tx=new T.CanvasTexture(can);tx.colorSpace=T.SRGBColorSpace;tx.anisotropy=4
 const m=raw(p,new T.PlaneGeometry(w,d),new T.MeshBasicMaterial({map:tx,transparent:true,depthWrite:false}),x,y,z)
 m.rotation.x=-pi/2;return m
}
function deck(p,w,d,x,z,axis=false){
 const g=group(p,x,0,z),b=batch(g)
 b.box(ink,0,-.164,0,w+.12,.26,d+.12)
 let nx=axis?12:4,ny=axis?3:Math.ceil(d/.91)
 for(let i=0;i<nx;i++)for(let j=0;j<ny;j++){
  const a=w*((i+.5)/nx-.5),t=d*((j+.5)/ny-.5)
  b.box((i+j)%2?0x355166:0x3d596e,a,-.032,t,w/nx-.011,.062,d/ny-.012)
  b.box(0x68829a,a+w/nx*.36,.002,t+d/ny*.35,.026,.006,.026)
 }
 for(const k of [-1,1]){
  const x=k*(w/2-.13)
  b.box(0x7495a4,x,-.054,0,.16,.11,d)
  b.box(0x111d2b,x,.001,0,.082,.01,d)
  b.box(0x7ee5ff,x,.009,0,.029,.014,d*.93)
  for(let j=0;j<ny;j++)b.box(0x0a1d2d,x,-.15,(j+.5)*d/ny-d/2,.33,.22,.105)
 }
 b.finish()
}
function plate(p,z,w,c){
 const g=group(p,0,0,z)
 for(let j=-5;j<=5;j++){
  const t=tile(g,c,j*w/12,.017,0,.077,.012,.135,.82);t.rotation.y=.48
 }
 return g
}
function gateUnit(p,m,inside){
 const z=inside?m.inside:m.outside,w=inside?m.throat:m.outer[0],clr=inside?gold:cy
 const g=group(p,0,0,z),b=batch(g)
 for(const k of [-1,1]){
  const x=k*(w/2+.13)
  b.box(0x587587,x,.47,0,.26,.94,.26)
  b.box(ink,x,.47,0,.22,.94,.28)
  b.box(0x99abb1,x,.03,0,.26,.06,.32)
  b.box(0x7d95a0,x,.97,0,.235,.055,.26)
  tile(g,clr,x,.735,0,.227,.108,.294)
  tile(g,clr,x,.435,0,.025,.65,.295)
  cage(g,clr,x,1.72,0,.24,3.44,.25,.042)
 }
 b.finish()
 cage(g,clr,0,3.415,0,w+.51,.075,.25,.06)
 const leaf=group(g)
 tile(leaf,metal,0,1.71,0,2.5,3.42,.105,.72)
 for(const a of [-1,1])tile(leaf,clr,1.02*a,1.71,0,.019,3.42,.12)
 tile(leaf,clr,0,.055,0,2.5,.055,.135)
 for(let j=0;j<6;j++)tile(leaf,ink,0,.5+j*.415,0,2.49,.021,.12,.62)
 plate(g,0,w,clr)
 return t=>{leaf.visible=t<.999;leaf.position.y=3.42*t;leaf.scale.y=Math.max(.001,1-t)}
}
function chamber(root,m,y){
 const g=group(root),floor=group(g),upper=group(g,0,y),car=group(g,0,0,m.center)
 deck(floor,11,2.52,0,0,true);deck(floor,2.5,1.26,0,1.875)
 deck(upper,3.68,8.3,0,m.outside+4.14)
 const on=gateUnit(floor,m,true),off=gateUnit(upper,m,false)
 label(upper,'HANGAR   '+y.toFixed(1),0,.02,m.outside+7.1,2.8,.5)
 label(floor,'AX  /  06',-3.7,.02,-.64,1.88,.38)
 for(const k of [-1,1]){
  const x=k*1.78
  tile(upper,cy,k*1.09,.012,m.outside+4.18,.026,.018,7.9,.8)
  tile(upper,metal,x,.112,m.outside+4.18,.09,.235,8.2)
  for(let n=0;n<6;n++){
   const z=m.outside+.6+n*1.39
   tile(upper,white,x,.325,z,.056,.64,.056)
   tile(upper,gold,x,.636,z,.062,.072,.062)
  }
  tile(upper,metal,x,.83,m.outside+4.03,.12,.12,7)
  tile(upper,cy,x,.899,m.outside+4.03,.124,.008,7,.45)
  tile(floor,cy,k*3.51,.01,.94,3.44,.012,.025,.68)
  tile(floor,white,k*3.51,.011,-.94,3.44,.012,.024,.39)
  for(let n=0;n<4;n++)for(const q of [-1,1]){
   const ar=tile(floor,cy,k*(2.58+n*.7),.011,q*.09,.025,.016,.24,.82);ar.rotation.y=k*q*.79
  }
 }
 const pivot=circle(floor,1.19,gold,.023,.88);pivot.position.y=.02
 for(let n=0;n<16;n++){
  const r=group(floor);r.rotation.y=n*pi/8;tile(r,gold,0,.022,1.19,.022,.014,.105,.92)
 }
 const rail=group(g)
 for(const k of [-1,1]){
  tile(rail,cy,k*.225,.019,m.center*.5,.025,.021,m.center,.85)
  for(let j=0;j<9;j++)tile(rail,white,k*.225,.02,.15+j*m.center/9,.075,.011,.067,.8)
 }
 deck(car,2.64,m.depth,0,0)
 const shade=cage(car,cy,0,1.58,0,2.66,3.16,m.depth,.022)
 const bars=group(g),lights=[]
 for(const k of [-1,1]){
  for(const j of [-1,1]){
   const z=m.center+j*(m.depth/2-.15)
   tile(bars,blue,k*1.72,y*.5+1.38,z,.095,y+3.64,.12)
   tile(bars,cy,k*1.69,y*.5+1.38,z,.034,y+3.64,.127,.5)
   tile(car,0x6e8ba1,k*1.28,.31,j*(m.depth/2-.18),.091,.62,.098)
   lights.push(tile(car,mint,k*.365,.028,j*.75,.115,.046,.26))
  }
  tile(car,metal,k*1.28,.184,0,.12,.39,m.depth-.14)
  tile(car,cy,k*1.28,.39,0,.07,.028,m.depth-.14)
  tile(car,gold,k*1.17,.014,0,.024,.012,m.depth-.115,.94)
  tile(car,0x172535,k*1.26,.8,0,.13,.82,.53)
  for(let n=0;n<3;n++)tile(car,n===1?gold:cy,k*1.19,.7+n*.13,0,.025,.038,.27)
  tile(car,cy,0,.012,k*(m.depth/2-.052),2.34,.016,.032)
  for(let n=0;n<=Math.floor(y);n++)tile(bars,n%5?0x6c8293:gold,1.71,n+1,m.center+k*(m.depth/2-.15),n%5?.13:.3,.035,.15)
 }
 const risk=group(floor,0,0,2.31)
 for(const k of [-1,1]){
  tile(risk,red,k*1.045,.074,0,.11,.115,.65,.87)
  tile(risk,red,k*1.045,.6,0,.11,1.2,.32,.18)
 }
 const old=cage(floor,red,0,.88,2.335,2.20,1.76,.69,.16)
 const former=cage(car,red,0,.5,0,.84,1,3.60,.052)
 const marks=group(car)
 for(const z of [-.75,.75])tile(marks,mint,0,.014,z,1.29,.012,.024)
 const offset=cage(car,red,0,.91,0,2.2,1.82,2.16,.11)
 return {g,show(f,p){
   car.position.y=f.y;bars.visible=f.y>.015&&f.y<y-.015
   rail.visible=f.y<.03
   floor.visible=f.y<5;upper.visible=f.y>y-5
   on(f.inner);off(f.outer)
   for(const l of lights)l.material.color.set(f.locked?mint:gold)
   old.visible=f.blocked==='fit';former.visible=old.visible
   risk.visible=p.o.dims||old.visible
   offset.visible=!!p.o.offset;offset.position.x=p.o.offset/1000
   for(const o of offset.children)o.material.color.set(p.slack<=.00001?red:gold)
   shade.visible=p.o.dims||bars.visible;marks.visible=f.locked
  }}
}
function shell(scene,model){
 const h=group(scene),colors={ring:0x4684a1,drive:0x7691ad,truss:0x9ac3d4,skin:0x6996ad,inside:0x527388,bay:0xffa55c,port:0x80acb8}
 function decode(data){
  const arr=Uint8Array.from(atob(data),x=>x.charCodeAt(0)),g=new T.BufferGeometry()
  g.setAttribute('position',new T.BufferAttribute(Float32Array.from(new Int16Array(arr.buffer),a=>a/40),3));return g
 }
 for(const [k,[t,e]] of Object.entries(model)){
  const geo=decode(t);geo.computeVertexNormals()
  raw(h,geo,new T.MeshPhongMaterial({color:colors[k],transparent:true,depthWrite:false,opacity:k==='bay'?.74:.23,side:T.DoubleSide,flatShading:true}))
  h.add(new T.LineSegments(decode(e),new T.LineBasicMaterial({color:k==='bay'?gold:0x96d4f4,transparent:true,opacity:k==='bay'?.6:.22,depthWrite:false})))
 }
 h.visible=false;return h
}
function release(g){
 g.traverse(o=>{if(o.material){if(o.material.map)o.material.map.dispose();o.material.dispose()}
  if(o.geometry&&o.geometry!==block&&o.geometry!==edges)o.geometry.dispose()})
 g.removeFromParent()
}
export function assemble(scene,data,hull){
 const hullView=shell(scene,hull)
 const bay=group(scene),axes=group(bay,0,1.7),engine=crewModel(axes)
 const exterior=hangarModel(bay)
 for(const k of exterior.structures)k.top.visible=false
 const cars=data.measures.map(m=>({x:m.x,d:m.d,y:0,gate:0}))
 const local=group(scene),actors=group(local),med=medicalParty(actors)
 const h=person(actors,7,1),bot=ant(actors,'B01')
 const handHalo=med.team.map(()=>circle(actors,.327,cy,.031))
 const shadows=[...handHalo,0,0].map(()=>patch(actors))
 const envelope=cage(actors,mint,0,.68,0,.81,1.36,2.16,.045)
 const marker=raw(scene,new T.SphereGeometry(1,20,14),paint(gold,1,true));marker.renderOrder=12
 const helpers=group(scene),beacon=group(local)
 const beaconLight=raw(beacon,new T.SphereGeometry(.09,16,12),paint(red))
 const halo=circle(beacon,.39,red,.05)
 let detail,key,routeKey,paths,localRoute
 function update(p,s,view){
  const {m,o,r,track}=p
  const zoom=view==='ship'||view==='bay',ship=view==='ship'
  hullView.visible=ship;bay.visible=view==='bay'
  local.visible=!zoom
  local.position.x=m.x;local.scale.z=m.d
  const sig=[m.x,r.y].join('/')
  if(sig!==key){
   if(detail)release(detail.g)
   detail=chamber(local,m,r.y);key=sig
  }
  if(routeKey!==p){
   if(paths)release(paths)
   paths=group(helpers);routeKey=p
   const pts=track.points.map(a=>[...a])
   for(const i of [track.axis-1,track.axis])pts[i][2]=m.center*m.d
   const target=[m.x,r.y,m.d*(m.center+5.55)]
   localRoute=[...pts.slice(0,track.axis-1),target]
   const large=group(paths),small=group(paths)
   paths.userData={large,small,pts}
   for(const [g,width] of [[large,2.25],[small,.46]]){
    if(!s.blocked)stroke(g,pts,cy,width,1,true)
    if(o.mode==='backup'||s.blocked==='dual'){
     for(const x of s.blocked==='dual'?[303.4,324.5]:[324.5]){
      const z=(x===303.4?4.08:4.4)*m.d
      stroke(g,[[x,0,z],[x,r.y,z],[x,r.y,37*m.d]],red,width*1.5,.86,true)
     }
    }
    if(o.mode==='backup'&&!s.blocked)stroke(g,localRoute,gold,width*1.3,.94,true)
    if(s.blocked&&s.blocked!=='dual')stroke(g,pts,red,width,.64,true)
    for(const point of [pts[0],pts.at(-1),pts[track.axis]]){
     const dot=raw(g,new T.SphereGeometry(width*2.7,12,8),paint(s.blocked?red:mint,.95,true))
     dot.position.set(...point);dot.renderOrder=10
    }
   }
  }
  helpers.visible=zoom;paths.userData.large.visible=ship;paths.userData.small.visible=!ship
  marker.visible=zoom
  const liftPos=[m.x,s.y,s.z*m.d]
  const at=s.detour?line(localRoute,o.rev?1-(s.t-p.end)/8:s.t/8):liftPos
  marker.position.set(...at);marker.scale.setScalar(ship?6.1:1.43)
  if(zoom){
   const car=cars.find(c=>c.d===m.d&&c.x===m.x)
   car.y=s.y;car.gate=Math.max(s.outer,s.inner);engine.move(cars)
   return at
  }
  detail.show(s,p)
  actors.position.y=s.y;med.cart.position.set(0,.014,s.z);med.cart.rotation.y=pi/2+s.angle
  const seq=s.rt<5||s.q>28
  const end=seq&&(s.rt<.005||s.q>=33.99)
  const side=s.rt>=5&&s.q<=0
  const moving=s.rt>5&&s.rt<17
  const phase=s.t*6.7
  for(let i=0;i<2;i++){
   const k=i?1:-1,[x,z]=s.hands[i],a=med.team[i]
   const walking=!s.blocked&&(s.rt>0&&s.rt<5||s.q>i*19&&s.q<i*19+9||s.q>32&&s.q<33.99||moving)
   a.root.position.set(x,.012,z)
   a.root.rotation.y=Math.atan2(-x,s.z-z)
   a.pose(walking?'walk':'stand',phase+k)
   if(end||side)endGrip(a,side)
   const mark=handHalo[i];mark.position.set(x,.031,z);mark.visible=o.dims
   shadows[i].position.set(x,.022,z);shadows[i].scale.set(.345,.293,1)
  }
  const under=shadows[2];under.position.set(0,.021,s.z);under.scale.set(.4,1.024,1);under.rotation.set(-pi/2,0,s.angle)
  envelope.position.z=s.z;envelope.rotation.y=s.angle;envelope.visible=o.dims&&!s.blocked
  const go=clamp(s.t/4),show=o.mode==='yield'&&s.y===(o.rev?0:r.y)
  for(const a of [h.root,bot.root,bot.spot,shadows[3]])a.visible=show
  if(show){
   h.pose(go<1?'walk':'stand',phase);h.root.rotation.y=go<1?-pi/2:pi/2
   const [dx,dz]=yielding(p,s.t)
   h.root.position.set(-dx,0,dz)
   shadows[3].position.set(h.root.position.x,.012,h.root.position.z);shadows[3].scale.set(.34,.27,1)
   bot.set(s.t,go<1);bot.root.position.set(dx,.016,dz)
   bot.spot.position.set(bot.root.position.x,.014,bot.root.position.z)
  }
  beacon.visible=!!s.hold;beacon.position.set(1,s.y+1.37,m.center)
  halo.scale.setScalar(.92+.13*Math.sin(s.t*4));beaconLight.material.color.set(s.hold==='level'?gold:red)
  return at
 }
 return update
}
