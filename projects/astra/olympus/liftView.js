// Clinical cutaway, derived from the approved 06 mock-up. Deck coordinates
// and human anchors come exclusively from the running transfer.
import * as T from 'three'
import {batch} from './hadesModel.js'
import {endGrip} from './shaftLimits.js'
import {person} from './gaiaPerson.js'
import {ant} from './parts/crew/equipment.js'
import {site06} from './liftLimits.js'
const pi=Math.PI,cy=0x65e9ff,gold=0xffae54,red=0xff4359,mint=0x55ffbe,white=0xbaced9,metal=0x42637a,blue=0x315474,ink=0x10293c,dark=0x0a192a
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
function circle(p,r,c,w=.025,opacity=.8){
 const a=raw(p,new T.RingGeometry(r-w,r,64),paint(c,opacity));a.rotation.x=-pi/2;return a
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
 const z=inside?m.inside:m.outside,w=inside?m.throat:m.outer,clr=inside?gold:cy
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
 const near=m.center-m.depth/2,far=m.center+m.depth/2
 deck(floor,11,2.52,0,0,true);deck(floor,2.5,near-1.26,0,(near+1.26)/2)
 deck(upper,3.68,44.9-far,0,(44.9+far)/2)
 deck(upper,21,2.8,-12.34,43.5);deck(upper,21,2.8,12.34,43.5)
 for(const k of [-1,1]){
  tile(upper,metal,1.78*k,.83,28,.12,.12,28)
  tile(upper,cy,1.78*k,.899,28,.12,.008,28)
  for(let z=16;z<41;z+=3)tile(upper,metal,k*1.78,.415,z,.13,.83,.17)
 }
 plate(upper,42.1,3.28,gold);label(upper,'CLEAR  /  06',0,.023,41.4,2.42,.44)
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

 return {g,show(yCar,gate,level,lock,dims,compare){
   car.position.y=yCar;bars.visible=yCar>.015&&yCar<y-.015
   rail.visible=level<.03
   floor.visible=level<5;upper.visible=level>y-5
   on(yCar===0?gate:0);off(yCar===y?gate:0)
   for(const l of lights)l.material.color.set(lock?mint:gold)
   old.visible=former.visible=compare
   risk.visible=dims||compare
   shade.visible=dims||bars.visible;marks.visible=lock
  }}
}
export function place06(p,q,t,moving,origin=0,floor=0){
 p.root.position.set(q.x-origin,q.y+floor,q.z)
 p.root.rotation.y=-q.angle;p.cart.position.y=0;p.cart.rotation.z=0
 const c=Math.cos(q.angle),s=Math.sin(q.angle)
 for(const [i,h] of p.team.entries()){
  const dx=q.team[i][0]-q.x,dz=q.team[i][1]-q.z
  h.root.visible=true
  h.root.position.set(dx*c+dz*s,.01,dz*c-dx*s)
  h.root.rotation.y=Math.atan2(-dx,-dz)+q.angle
  h.pose(moving&&q.walking.includes(i)?'walk':'stand',t*5+i*pi)
  for(const j of h.joints){
   j.leg.rotation.x*=.37;j.knee.rotation.x*=.37
   j.shoulder.rotation.x*=.3;j.shoulder.rotation.z=.065*j.s;j.elbow.rotation.x*=.36
  }
  if(q.grip06)endGrip(h,q.grip06==='side')
 }
}
export function liftView(scene,party){
 const root=group(scene),local=group(root),p=party(root),set=new Map()
 const frame=cage(root,mint,0,0,0,2.16,1.39,.81,.036)
 const crew=person(root,7),bot=ant(root,'B01')
 const alert=group(root)
 const rim=circle(alert,.54,red,.06);rim.position.y=.04
 tile(alert,red,0,1.79,0,.13,.39,.13)
 tile(alert,red,0,1.48,0,.13,.13,.13)
 const view={eye:[1.21,.95,-.87],target:[0,.8,0],width:8.7,height:5.7}
 return {root,view,frame(state,t,dims){
  const {run,lift06:l,s}=state,q=run?.pose(),a=l.s
  const m=run?.transfer?.m||s.last06?.site||s.preview06||site06(1,0,28.5)
  const car=l.cars.find(k=>k.d===m.d&&k.x===m.x)
  const key=m.key+'-'+m.y
  if(!set.has(key))set.set(key,chamber(local,m,m.y))
  for(const [id,g] of set)g.g.visible=id===key
  local.scale.z=m.d
  const show=!!q?.spec06,focus=show?q.y:car.y,z=show?Math.abs(q.z):m.center
  const compare=!!s.fit06
  root.position.set(0,-focus,-m.d*(compare?m.inside+.45:Math.max(1.4,z>m.center+2?z-1:z)))
  set.get(key).show(car.y,car.gate,focus,show&&q.locked,dims,compare)
  p.root.visible=show
  alert.visible=!!a.phase||s.waiting||!!run?.s.stopped
  alert.position.set(1.05,focus,m.center*m.d)
  frame.visible=show&&dims
  if(show){
   place06(p,q,state.clock(),!(run.s.stopped||run.s.hold),m.x)
   frame.position.set(0,q.y+.7,q.z);frame.rotation.y=-q.angle
  }
  const student=state.crew.list[7],at=student&&state.crew.location(student)
  crew.root.visible=!!(at&&at.plane===m.plane&&Math.abs(at.x-m.x)<4&&focus===m.y)
  if(crew.root.visible){
   crew.root.position.set(at.x-m.x,m.y,at.z);crew.root.rotation.y=at.angle
   crew.pose(student.leg?'walk':'stand',state.clock()*5)
  }
  const visible=show&&s.yield06&&focus===m.y&&z>31
  bot.root.visible=bot.spot.visible=!!visible
  if(visible){
   bot.set(state.clock(),a.robot>0)
   bot.root.position.set(1.03,m.y+.012,m.d*(43.16-.75*a.robot))
   bot.spot.position.copy(bot.root.position)
  }
 }}
}
