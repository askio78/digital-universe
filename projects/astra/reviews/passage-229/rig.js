import * as T from 'three'
import {person} from '../../olympus/gaiaPerson.js'
import {ant} from '../../olympus/parts/crew/equipment.js'
import {medicalDeck} from '../../olympus/medicalDeck.js'
import {medicalParty} from '../../olympus/medicalScenes.js'
import {quarters} from '../../olympus/quarters.js'
import {publicDeck} from '../../olympus/gaiaDeck.js'
import {depotHall} from '../../olympus/depotHall.js'
import {profile} from '../../olympus/shaftLimits.js'
export const colors={red:0xff475e,yellow:0xffd354,green:0x5ef3ba,teal:0x3cf6db,ice:0x9d9bff,gold:0xffae55,blue:0x74ceff,white:0xeaf6ff,base:0x0a1725}
const ink=0x0d2336,sea=0x197b80,steel=0x648396,dark=0x132d40,light=0xacc6ce,blue=0x406079,orange=0xf19a41,teal=0x53efd0,yellow=0xffd354
const pi=Math.PI
export function group(p,x=0,y=0,z=0){
 const g=new T.Group();p.add(g);g.position.set(x,y,z);return g
}
const cube=new T.BoxGeometry(),frame=new T.EdgesGeometry(cube),circle=new T.CircleGeometry(1,36)
function mat(c,alpha=1,glow=false){
 const opts={color:c,transparent:alpha<1,opacity:alpha,depthWrite:alpha===1,side:T.DoubleSide}
 return glow?new T.MeshBasicMaterial(opts):new T.MeshLambertMaterial(opts)
}
function mesh(p,geo,m,x,y,z){const a=new T.Mesh(geo,m);a.position.set(x,y,z);p.add(a);return a}
export function box(p,c,x,y,z,w,h,d,a=1,light=false){
 const m=mesh(p,cube,mat(c,a,light),x,y,z);m.scale.set(w,h,d);return m
}
export function outline(p,c,x,y,z,w,h,d,alpha=.085){
 const g=group(p,x,y,z)
 const m=new T.LineSegments(frame,new T.LineBasicMaterial({color:c,transparent:true,opacity:.93,depthTest:false,depthWrite:false}))
 g.add(m);m.scale.set(w,h,d);m.renderOrder=24
 if(alpha){const b=box(g,c,0,0,0,w,h,d,alpha,true);b.material.depthTest=false;b.renderOrder=20}
 return g
}
export function ring(p,x,y,z,r,w,c,a=1){
 const g=mesh(p,new T.RingGeometry(r-w,r,80),mat(c,a,true),x,y,z);g.rotation.x=-pi/2;return g
}
function shadow(p,x,z,w,d){const m=mesh(p,circle,mat(0x041020,.52,true),x,.027,z);m.scale.set(w,d,1);m.rotation.x=-pi/2;return m}
function type(p,text,x,z,w,h,c='#caf5fb',y=.035){
 const el=document.createElement('canvas');el.width=560;el.height=96
 const a=el.getContext('2d');a.font='bold 70px sans-serif';a.textBaseline='middle';a.textAlign='center';a.fillStyle=c;a.fillText(text,280,50,535)
 const tx=new T.CanvasTexture(el);tx.colorSpace=T.SRGBColorSpace;tx.anisotropy=4
 const o=mesh(p,new T.PlaneGeometry(w,h),new T.MeshBasicMaterial({map:tx,transparent:true,depthWrite:false}),x,y,z);o.rotation.x=-pi/2
 return o
}
function batch(p){
 const parts=[]
 const add=(c,x,y,z,w,h,d)=>parts.push([c,new T.Matrix4().makeScale(w,h,d).setPosition(x,y,z)])
 function finish(){
  if(!parts.length)return
  const m=new T.InstancedMesh(cube,new T.MeshLambertMaterial(),parts.length)
  for(const [j,[c,v]]of parts.entries()){m.setColorAt(j,new T.Color(c));m.setMatrixAt(j,v)}
  p.add(m)
 }
 return {add,finish}
}
function platform(p,x,z,w,d,c=blue){
 const b=batch(p)
 b.add(ink,x,-.165,z,w+.075,.26,d+.075)
 const cols=Math.ceil(w/1.3),rows=Math.ceil(d/1.25)
 for(let a=0;a<cols;a++)for(let i=0;i<rows;i++){
  const u=x+((a+.5)/cols-.5)*w,v=z+((i+.5)/rows-.5)*d
  b.add((a+i)%2?c:0x405c70,u,-.032,v,w/cols-.014,.062,d/rows-.014)
  b.add(0x6d8897,u+w/cols*.407,.002,v+d/rows*.39,.024,.006,.024)
 }
 for(const k of [-1,1]){
  b.add(ink,x,-.012,z+k*(d/2-.1),w,.045,.143)
  b.add(teal,x,.012,z+k*(d/2-.1),w,.012,.025)
 }
 b.finish()
}
function rail(p,x,z,w,d,h=.69){
 const b=batch(p);b.add(dark,x,h/2,z,w,h,d);b.add(steel,x,h,z,w,.042,d);b.add(0x58d9dc,x,h+.023,z,w*.95,.018,d*.8)
 b.finish()
}
function tick(p,x,z,w=1.6){
 for(let j=-4;j<=4;j++){const s=box(p,orange,x,.025,z+j*w/10,.128,.014,.07);s.rotation.y=.28}
}
function levelDeck(p){
 // Use the same constructors and anchors as R01. A cut height is display-only.
 const native=group(p,0,1.70,100);native.rotation.y=pi
 const pieces=new Map()
 function add(parent,c,x,y,z,w,h,d){
  if(y>1.04||x>1||x< -60)return
  if(parent.position.z===100){
   if(h>1.7){
    const lo=y-h*.5;h=Math.min(h,Math.max(.07,-.96-lo));y=lo+h*.5
   }
   if(y>-.12)return
   if(!pieces.has(parent))pieces.set(parent,batch(parent))
   pieces.get(parent).add(c,x,y,z,w,h,d)
  }else if(parent.name!=='AS-I / 锁床'&&y<.98){
   const a=box(parent,c,x,y,z,w,h,d,h>1.75?.29:1)
   if(h>1.75)box(parent,orange,x,.10,z,w,.038,d)
   return a
  }
 }
 const cb=medicalDeck(native,add,()=>{})
 quarters(native,add,()=>{});publicDeck(native,add,()=>{})
 for(const b of pieces.values())b.finish()
 platform(p,1.65,0,12.7,6.2);platform(p,0,4.35,3.55,2.61)
 platform(p,0,5.55,3.48,3.77,steel)
 for(let d of [-1,1])rail(p,d*1.72,5.66,.12,3.58)
 type(p,'R01   /   TRANSFER',0,2.85,2.71,.36);type(p,'A01   /   07',19.5,-1.33,1.96,.32)
 type(p,'AS – R    /    RECEPTION',44.64,2.24,2.67,.35)
 type(p,'AS – S     CLEAN',44.05,-2.39,2.43,.35)
 type(p,'AS – I',54.7,2.22,1.48,.33)
 type(p,'ISO    /    4.40 m',50.2,2.45,2.32,.34)
 type(p,'AS – E',58.5,1.35,1.96,.36,'#ffca72')
 for(let i=0;i<60;i++){
  box(p,i%5===0?teal:steel,i,.021,1.18,.035,.009,i%5===0?.23:.09)
  if(i%5===0)type(p,String(i),i,.84,.4,.21)
 }
 for(let i=0;i<7;i++)box(p,teal,42.6,.037,.38+i*.5,.04,.02,.28)
 for(let i=0;i<32;i++)box(p,0x61d5ff,42.78+i*.42,.04,3.65,.215,.008,.033)
 for(const x of [48,52.4]){tick(p,x,3.65);for(const d of [-1,1])box(p,orange,x,.67,3.65+.88*d,.25,1.34,.09)}
 const dock=group(p);outline(dock,yellow,56.4,.123,4.36,2.16,.24,.81)
 for(let k of [-1,1])box(dock,yellow,56.4+.74*k,.076,4.36,.104,.15,.79)
 const cart=medicalParty(p);shadow(cart.root,0,0,1.14,.52)
 const bed=group(p);ring(bed,55.1,.035,3.4,profile.swing/2,.026,yellow)
 outline(bed,0x76cfff,56.4,.11,3.65,2.16,.20,.81,.026)
 box(bed,orange,56.4,.05,4.005,.056,.035,.71)
 const test=outline(p,colors.red,48,1.03,3.65,.32,2.06,2.2)
 const room=group(p)
 outline(room,colors.red,19.5,.149,-3.1,.81,.25,2.16,.09)
 outline(room,yellow,19.34,.205,-3.1,.81,.34,2.16,.048)
 outline(room,colors.red,19.8675,.34,-4.0825,.075,.65,.195,.32)
 const buffer=outline(p,yellow,50.2,.52,3.65,4.22,1.02,1.6,.036)
 const area=outline(p,0xff4358,50.2,.9,3.65,4.28,1.8,2)
 return f=>{
  cb({clinic:{state:{A:f.A,B:f.B,inner:f.inner,outer:f.outer,mobile:true}}})
  const q=f.cart
  cart.root.visible=!!q;bed.visible=!!q&&f.medT>=58;room.visible=f.danger==='room';test.visible=f.danger==='gate'
  area.visible=f.danger==='buffer';buffer.visible=!area.visible&&f.medT>=48&&f.medT<52
  if(!q)return
  cart.root.position.set(q.x,.01,q.z);cart.root.rotation.y=-q.yaw
  cart.pose(f.t,q.side??0,q.moving&&q.grips)
  if(q.ret&&q.grips)for(const h of cart.team){h.root.position.x*=-1;h.root.rotation.y+=pi}
  if(!q.grips){
   const c=Math.cos(q.yaw),s=Math.sin(q.yaw)
   for(const [i,h]of cart.team.entries()){
    const [x,z]=q.team[i],a=x-q.x,b=z-q.z
    h.root.position.set(c*a+s*b,.008,-s*a+c*b)
    h.root.rotation.y=q.yaw+Math.atan2(-a,-b)
    h.pose((f.medT>=23&&f.medT<=36.5||f.medT>59&&f.medT<62||q.ret&&q.x<21&&q.z===0)?'walk':'stand',f.t*3)
   }
  }
 }
}
function rearDeck(p){
 const d=group(p,0,1.70,-100)
 const step=depotHall(d,()=>{})
 // Open the viewing shell while preserving native racks and the door pair.
 const o=new T.Matrix4(),xyz=new T.Vector3(),q=new T.Quaternion(),v=new T.Vector3()
 d.traverse(m=>{
  if(m.isInstancedMesh){
   for(let i=0;i<m.count;i++){
    m.getMatrixAt(i,o);o.decompose(xyz,q,v)
    if(xyz.y>1.05&&xyz.z>90)v.setScalar(.00001)
    if(xyz.z>102&&xyz.z<103.4&&v.y>2.6&&v.x>2){v.y=.56;xyz.y=-1.42}
    m.setMatrixAt(i,o.compose(xyz,q,v))
   }
   m.instanceMatrix.needsUpdate=true
  }
 })
 platform(p,0,.15,13.45,5.66)
 for(let i=1;i<=8;i++)type(p,'S0'+i,(4.5-i)*3.75,7.36,1.74,.46)
 type(p,'R02    /    08 BAYS',-2.86,-1.34,3.04,.38)
 return f=>step({hub:431,offset:90,inDepot:false,gate:f.gate??0},0)
}
function lockBay(p){
 platform(p,96.1,0,8.48,4.52)
 for(const d of [-1,1]){
  platform(p,96.03,4.16*d,2.74,3.77)
  rail(p,96.03,6.02*d,2.74,.125);rail(p,94.69,4.21*d,.116,3.5);rail(p,97.37,4.21*d,.116,3.5)
  for(let x of [94.68,97.38]){tick(p,x,.62*d,1.04);rail(p,x,1.64*d,.18,.94,1.13)}
  type(p,d===1?'P  /  01':'S  /  02',96.03,d*1.52,1.39,.32)
 }
 rail(p,96.03,0,2.69,.133,.56)
}
function eva(p){
 for(const d of [1,-1]){
  platform(p,d*29.74,0,13.5,3.05)
  for(const k of [-1,1])rail(p,30.3*d,1.46*k,8.7,.135,.89)
  type(p,d===1?'P01  /  EVA':'S01  /  EVA',d*30.45,1.02,2.93,.47)
  for(const x of [26,34.6]){
   tick(p,x*d,0,1.75);for(const k of [-1,1])rail(p,x*d,1.22*k,.28,.78,1.99)
  }
  for(let i=0;i<8;i++)for(const k of [-1,1])box(p,0x466f80,(26.74+i)*d,.024,1.12*k,.75,.016,.053)
 }
 platform(p,0,0,46,2.61)
}
function theater(p,id,data,env){
 if(id===4)return levelDeck(p)
 if(id===11)return rearDeck(p)
 if(id===1)lockBay(group(p,0,30,0))
 if(id===3)eva(p)
 if(id===2)for(const [i,r]of data.edges.filter(e=>e.k==='pod').entries()){
  const [x]=r.p.at(-1)
  platform(p,x,0,3.34,4.74);ring(p,x,.04,0,1.21,.055,teal)
  for(const a of r.p)box(p,blue,...a,.62,.62,.62)
 }
 if(id===9){
  const pt=['LC-01','landing','turn','aisle','Q01','junction','ramp','B1'].map(n=>data.nodes[n].p)
  const b=batch(p);for(let j=1;j<pt.length;j++){
   const [x,y,z]=pt[j-1],[a,h,c]=pt[j]
   const n=Math.ceil(Math.hypot(a-x,c-z)/.36)
   for(let i=0;i<n;i++)b.add(i%2?blue:steel,x+(a-x)*(i+.5)/n,y+(h-y)*i/n-.116,z+(c-z)*(i+.5)/n,(a===x?1.57:Math.abs(a-x)/n+.02),.18,c===z?1.55:Math.abs(c-z)/n+.02)
  }
  b.finish();box(p,teal,304.5,-7.8,8.65,1.41,1.34,.057,.39)
 }
 if(id===12){
  platform(p,568,8,88,2.7);platform(p,523.8,8,5,4)
  for(let i=0;i<11;i++){
   const x=527+8*i
   for(const k of [-1,1]){rail(p,x,8+k*1.33,7.93,.083,.81);box(p,steel,x,1.2,8+k*1.34,.21,2.4,.19)}
   type(p,'X'+x,x,8.81,1.85,.29)
  }
 }
}
export function assets(scene,data){
 const memo=new Map(),movers=new Map()

 function actor(q,i,t,id){
  const key=[id,q.kind,q.n,i].join('-')
  let a=movers.get(key)
  if(!a){
   const g=group(scene);a={g};movers.set(key,a)
   if(q.kind==='person'){
    a.h=person(g,q.n,id===3?2:0,false)
    shadow(g,0,0,.29,.27)
    ring(g,0,.04,0,.35,.022,q.n===3?orange:teal,.93)
   }else if(q.kind==='ant'){
    a.ant=ant(g,'B01');ring(g,0,.04,0,.51,.032,orange)
   }else if(['crate','pack'].includes(q.kind)){
    const s=q.kind==='crate'?1:.41
    box(g,orange,0,0,0,s,s*.75,s*.75)
    for(const k of [-1,1])box(g,dark,s*k*.32,0,0,.076*s,s*.78,s*.77)
    box(g,teal,0,s*.38,0,.38*s,.029*s,.41*s)
   }else if(['pod','lift','capsule'].includes(q.kind)){
    const w=q.kind==='pod'?1.38:q.kind==='lift'?2.38:3.5
    const h=q.kind==='capsule'?3.8:2.12
    box(g,steel,0,.02,0,w,.14,w)
    for(const k of [-1,1])for(const m of [-1,1])box(g,teal,k*(w/2-.06),h/2,m*(w/2-.06),.09,h,.09)
    outline(g,0x74ffdf,0,h/2,0,w,h,w,.22)
    a.h=person(g,6,0,false);a.h.root.position.y=.09
   }
  }
  a.g.visible=true;a.g.position.set(...q.p);a.g.rotation.y=pi/2-q.yaw
  if(a.h)a.h.pose(q.walk?'walk':'stand',t*3.7)
  if(a.ant){a.ant.set(t,false);a.ant.root.position.set(0,0,0)}
 }
 const gates=[]
 function leafpair(){
  const g=group(scene),panels=[]
  for(const k of [-1,1]){
   const u=group(g)
   box(u,0x5d92a1,0,.97,0,.143,1.94,.5,.56)
   box(u,0xd3e6eb,0,.34,0,.153,.65,.495)
   box(u,orange,0,.66,0,.161,.047,.5)
   box(u,teal,0,1.3,-k*.214,.158,1.27,.028)
   panels.push(u)
  }
  return {g,panels}
 }
 return f=>{
  for(const a of movers.values())a.g.visible=false
  for(const {g}of gates)g.visible=false
  for(const m of memo.values())m.root.visible=false
  if(!f)return
  if(f.type==='local'){
   let d=memo.get(f.id)
   if(!d){const root=group(scene);d={root,step:theater(root,f.id,data)};memo.set(f.id,d)}
   d.root.visible=true;d.step?.(f)
   f.doors.forEach((q,i)=>{
    const {g,panels}=gates[i]??=leafpair();g.visible=true;g.position.set(...q.p)
    g.rotation.y=q.axis==='x'?0:pi/2;g.scale.z=q.w
    for(let j=0;j<2;j++)panels[j].position.z=(j?1:-1)*(.25+q.open*.525)
   })
  }
  f.actors.forEach((q,i)=>actor(q,i,f.t,f.id))
 }
}
