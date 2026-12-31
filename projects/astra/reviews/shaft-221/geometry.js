import * as T from 'three'
import {group,box,tube,pack,pane,title} from '../../olympus/parts/model/primitives.js'
import {party,door} from '../../olympus/medicalScenes.js'
import {person} from '../../olympus/gaiaPerson.js'
import {ant} from '../../olympus/parts/crew/equipment.js'
import {N,Z,f,gates,boxes,mid,way,heads,margins} from './model.js'

const pi=Math.PI,cyan=0x53e7e1,amber=0xffbc55,red=0xff4355,steel=0x47637a,ink=0x102231,white=0xc8dae4
const lit=c=>new T.MeshBasicMaterial({color:c})
const rim=(p,x,y,z,r,w,c,arc=pi*2,start=0)=>{
 const m=new T.Mesh(new T.RingGeometry(r-w,r,128,1,start,arc),c.isMaterial?c:lit(c))
 m.position.set(x,y,z);m.rotation.x=-pi/2;p.add(m);return m
}
function trace(g,pts,col,width=.014,glow=true){
 for(let i=1;i<pts.length;i++)tube(g,col,pts[i-1],pts[i],width,glow,8)
}
function deck(g,x,z,w,d){
 // Review-only cut planes. Panel seams are on the deck, never an extra step.
 box(g,ink,x,-.26,z,w,.43,d)
 box(g,steel,x,-.36,z,w+.018,.058,d+.018)
 const nx=Math.max(1,Math.round(w/1.1)),nz=Math.max(1,Math.round(d/1.1)),a=w/nx,b=d/nz
 for(let i=0;i<nx;i++)for(let j=0;j<nz;j++){
  const u=x+(i+.5)*a-w/2,v=z+(j+.5)*b-d/2
  box(g,(i+j)%2?0x395269:0x3b556b,u,-.035,v,a-.014,.067,b-.014)
  for(const h of [-1,1])for(const k of [-1,1])
   box(g,0x203646,u+h*(a/2-.064),.002,v+k*(b/2-.064),.033,.006,.033)
 }
}
function rail(g,x,z,len,spin=0){
 const p=group(g,x,0,z);p.rotation.y=spin
 box(p,ink,0,.075,0,len,.15,.096)
 box(p,steel,0,.166,0,len,.038,.112)
 box(p,pane(0x62c3ea,.11),0,.375,0,len,.4,.031)
 box(p,steel,0,.594,0,len,.052,.062)
 const n=Math.ceil(len/1.2)
 for(let i=0;i<n;i++){
  const xx=-len/2+i*len/n
  box(p,0x7892a4,xx,.32,0,.062,.62,.09)
  box(p,cyan,xx+len/n*.5,.627,0,len/n*.72,.015,.04,true)
  for(let j=0;j<4;j++)box(p,0x506881,xx+.07+j*.07,.093,0,.036,.059,.102)
 }
}
function shadows(p,x,z,w,d){
 const pl=new T.Mesh(new T.PlaneGeometry(w*2,d*2),new T.MeshBasicMaterial({map:blur(),transparent:true,opacity:.72,depthWrite:false}))
 pl.rotation.x=-pi/2;pl.position.set(x,.022,z);p.add(pl);return pl
}
let tex
function blur(){
 if(tex)return tex
 const a=document.createElement('canvas');a.width=a.height=96
 const ctx=a.getContext('2d'),grad=ctx.createRadialGradient(48,48,0,48,48,48)
 grad.addColorStop(0,'#000916');grad.addColorStop(.56,'#000916ac');grad.addColorStop(1,'#00091600')
 ctx.fillStyle=grad;ctx.fillRect(0,0,96,96);tex=new T.CanvasTexture(a);return tex
}
function arrows(road,x,z,n,step){
 for(let i=0;i<n;i++)for(let h of [-1,1])
  trace(road,[[x,.023,z+i*step+.10],[x+.146*h,.023,z+i*step-.035]],0x66fff1,.016)
}
function portal(g,z,id,color){
 // Original sliding leaves. Keep the 1.36 m protected throat inside the frame.
 const p=group(g,0,0,z);p.rotation.y=-pi/2
 const slide=door(p,0,color,id)
 const arch=p.children[0];arch.position.z=0
 const style=[]
 arch.traverse(o=>{
  if(!o.isMesh||o.material.map)return
  const m=o.material=o.material.clone()
  m.transparent=true
  style.push([m,o.parent===arch?.19:.39])
 })
 const led=lit(cyan)
 for(let s of [-1,1]){
  box(p,led,0,1.2,s*.805,.101,2.36,.025)
  box(p,ink,0,.126,s*.91,.39,.252,.308)
  box(p,color,0,.233,s*.91,.402,.06,.32,true)
 }
 box(p,led,0,2.397,0,.089,.023,1.61)
 return (progress,cut,stop)=>{
  slide(progress)
  for(const [m,alpha] of style){m.opacity=cut?alpha:1;m.depthWrite=!cut}
  led.color.set(stop?red:progress>.98?cyan:progress>0?amber:0x97b6c9)
 }
}
function corner(g){
 const measures=group(g),a=group(measures,0,0,Z)
 rim(a,0,.015,0,f.turn/2,.026,cyan)
 for(let i=0;i<48;i++){
  const k=i*pi/24
  trace(a,[[Math.sin(k)*1.215,.019,Math.cos(k)*1.215],[Math.sin(k)*(i%4?1.24:1.29),.019,Math.cos(k)*(i%4?1.24:1.29)]],i%4?steel:white,.009)
 }
 for(let s of [-1,1]){
  trace(a,[[0,.024,0],[s*.245,.024,0]],white,.009)
  trace(a,[[0,.024,0],[0,.024,s*.245]],white,.009)
 }
 const ghost=group(measures,0,0,Z),tone=lit(amber),fill=pane(amber,.1)
 rim(ghost,0,.014,0,f.swing/2,f.swing/2,fill)
 for(let j=0;j<60;j++)rim(ghost,0,.03,0,f.swing/2,.022,tone,pi/47,j*pi/30)
 const hot=group(measures,0,0,Z)
 rim(hot,0,.046,0,f.turn/2+.048,.12,red,.58,pi-.29)
 box(hot,pane(red,.26),-f.turn/2,.48,0,.062,.96,.62)
 const caution=group(measures)
 for(const sign of [-1,1]){
  box(caution,red,.69*sign,.028,-4.975,.020,.025,5.35,true)
  for(let i=0;i<22;i++)box(caution,red,.729*sign,.204,-7.52+i*.24,.084,.035,.102,true)
  for(let z of [-6.64,-3.75]){
   box(caution,red,.690*sign,.343,z,.02,.666,.05,true)
   box(caution,pane(red,.17),.69*sign,.332,z,.04,.56,.78)
  }
 }
 const bed=group(measures)
 // Rounded 80 mm buffer around the 2 × 0.65 m cart, consistent with swing.
 const round=new T.Shape()
 round.moveTo(-1,.405);round.lineTo(1,.405);round.absarc(1,.325,.08,pi/2,0,true)
 round.lineTo(1.08,-.325);round.absarc(1,-.325,.08,0,-pi/2,true)
 round.lineTo(-1,-.405);round.absarc(-1,-.325,.08,-pi/2,-pi,true)
 round.lineTo(-1.08,.325);round.absarc(-1,.325,.08,pi,pi/2,true)
 const pts=round.getPoints(8).map(p=>[p.x,.041,p.y])
 trace(bed,[...pts,pts[0]],amber,.014)
 const area=new T.Mesh(new T.ShapeGeometry(round),pane(amber,.18));area.rotation.x=-pi/2;area.position.y=.026;bed.add(area)
 const reach=group(measures)
 for(let d of [-1,1]){
  trace(reach,[[d*.68,.26,-6.15],[d*.405,.26,-6.15]],cyan,.013)
  for(let w of [.405,.68])trace(reach,[[d*w,.16,-6.15],[d*w,.35,-6.15]],cyan,.013)
 }
 return (s,on)=>{
  measures.visible=on||s.bad;hot.visible=s.bad
  ghost.position.x=-s.offset/1000
  tone.color.set(s.bad?red:amber);fill.color.copy(tone.color)
  bed.position.set(...xyz(s.positions[1]));bed.rotation.y=-s.angle
  reach.visible=caution.visible=on
 }
}
const xyz=([x,z])=>[x,0,z]
export function local(scene){
 const root=group(scene),base=group(root),kit=group(root)
 const {elbow:e,land:l,exit:d}=boxes
 deck(base,0,Z,e[3],e[5]);deck(base,3.85,Z,4.5,l[5])
 deck(base,0,d[2],d[3],d[5]);deck(base,0,0,8.08,4.6)
 rail(base,0,Z-1.56,3.2);rail(base,-1.56,Z,3.2,pi/2)
 for(let sign of [-1,1]){
  rail(base,3.85,Z+sign*1.24,4.5)
  rail(base,sign*.819,d[2],d[5],pi/2)
  rail(base,sign*2.46,-2.25,3.14)
  rail(base,sign*2.02,2.24,4.04)
  for(let i=0;i<9;i++)box(base,0x7eafc3,1.86+i*.49,.01,Z+sign*.69,.33,.012,.024,true)
  for(let i=0;i<16;i++)box(base,0x7eafc3,-3.8+i*.50,.01,sign*1.75,.29,.012,.024,true)
  box(base,0x5ca2b9,sign*.441,.008,-4.975,.022,.012,5.35,true)
  for(let x of [-2.85,2.85]){
   box(base,amber,x+.56*sign,.013,0,.023,.018,1.6,true)
   box(base,amber,x,.013,.8*sign,1.12,.018,.023,true)
  }
 }
 for(let z of gates){
  box(base,ink,0,.004,z,1.5,.008,.25)
  for(let i=-5;i<=5;i++)box(base,amber,i*.12,.013,z,.065,.014,.16,true).rotation.y=.41
 }
 for(let z of [-5.7,-1.82])for(let i of [-1,1])box(base,white,.49*i,.014,z,.31,.009,.064,true)
 title(base,'07    /    X 321.45',[4.16,.016,Z],2.37,.38,'#16304a','#c6e4ee',[-pi/2,0,-pi/2])
 title(base,'AXIS    /    321.45',[0,.016,1.92],2,.32,'#193245','#c8e4ec',[-pi/2,0,0])
 pack(base)
 const dirs=[group(root),group(root)]
 arrows(dirs[0],0,-7.15,7,.84);arrows(dirs[1],0,2.36,7,.84);dirs[1].rotation.y=pi
 const portals=gates.map((z,i)=>portal(root,z,i?'B    /    02':'A    /    01',i?amber:cyan))
 const measure=corner(root),medical=party(kit)
 const sh=medical.team.map(()=>shadows(kit,0,0,.52,.43)),under=shadows(kit,0,0,1.33,.57)
 const extras=group(root),crew=person(extras,7,1),robot=ant(extras,'B01',0,0,-pi/2),shade=shadows(extras,0,0,.45,.40)
 const rings=[0,1,2].map(i=>rim(kit,0,.034,0,i===1?.54:.385,.024,lit(cyan)))
 const warn=group(kit,0,0,mid)
 for(let h of [-1,1])box(warn,red,.6*h,.038,0,.05,.018,2.62,true)
 function update(s,opt){
  const [front,cart,rear]=s.positions
  dirs[0].visible=!s.rev;dirs[1].visible=s.rev
  portals.forEach((fn,i)=>fn(s.doors[i],opt.cut,s.fail))
  measure(s,opt.dims)
  medical.cart.position.set(...xyz(cart));medical.cart.rotation.y=-s.angle
  under.position.set(cart[0],.019,cart[1]);under.rotation.z=-s.angle
  for(const i of [0,1]){
   const h=medical.team[s.rev?1-i:i]
   const [x,z]=i?rear:front
   const moving=!s.hold&&s.time>=s.delay&&((s.j===i*2&&(s.k===1||s.k===4))||s.j<0&&!s.turning&&!s.end)
   h.pose(moving?'walk':'stand',s.t*5.4+i)
   h.root.position.set(x,.012,z)
   const face=Math.atan2(cart[0]-x,cart[1]-z)
   const towardsX=Math.atan2(1,0)
   h.root.rotation.y=moving?(x>.02?(s.rev?1:-1)*towardsX:s.rev?pi:0):face
   sh[i].position.set(x,.018,z)
  }
  for(const [i,o] of rings.entries()){
   const [x,z]=s.positions[i];o.position.set(x,.035,z);o.visible=i!==1&&opt.dims
   o.material.color.set(s.j===i?amber:cyan)
  }
  warn.visible=s.fail
  extras.visible=s.yielding
  if(extras.visible){
   const go=s.time<3.5||s.release>0&&s.release<1
   crew.root.position.set(-s.spacing,.01,0);shade.position.x=-s.spacing
   crew.root.rotation.y=s.time<3.5?-pi/2:pi/2
   crew.pose(go?'walk':'stand',s.time*5)
   robot.set(s.time,go);robot.root.position.set(s.spacing,.012,0)
   robot.spot.position.set(s.spacing,.013,0)
  }
 }
 return {root,update}
}


// Retain the ship's own 2.19 survey mesh for orientation. Measurements above
// use the source coordinates, never the quantised visualisation.
export function context(scene){
 const root=group(scene),hull=group(root),cross=group(root),posts=group(root)
 const colors={ring:0x62869c,drive:0x879aaa,truss:0x86b1c4,skin:0x6391ac,inside:0x7090aa,bay:0x638094,port:0xa2baca}
 function geometry(bytes){
  const arr=Uint8Array.from(atob(bytes),s=>s.charCodeAt(0))
  const g=new T.BufferGeometry()
  g.setAttribute('position',new T.BufferAttribute(Float32Array.from(new Int16Array(arr.buffer),n=>n/40),3))
  return g
 }
 for(const [key,[tri,line]] of Object.entries(MODEL)){
  const geo=geometry(tri);geo.computeVertexNormals()
  const body=new T.Mesh(geo,new T.MeshPhongMaterial({color:colors[key],flatShading:true,side:T.DoubleSide,shininess:12}))
  const edges=new T.LineSegments(geometry(line),new T.LineBasicMaterial({color:0xb5d8f3,transparent:true,opacity:.18,depthWrite:false}))
  hull.add(body,edges)
 }
 const dot=new T.Mesh(new T.SphereGeometry(5,20,12),new T.MeshBasicMaterial({color:amber,depthTest:false}))
 dot.position.set(N,0,Z);dot.renderOrder=9;hull.add(dot)
 const path=group(cross)
 for(const pts of [way,heads.O2,heads.M02]){trace(cross,pts,steel,.81,false);trace(path,pts,cyan,.142)}
 for(const h of path.children){h.material=h.material.clone();h.material.depthTest=false;h.renderOrder=5}
 for(const [x,y,z,w,b,d] of Object.values(boxes))box(cross,pane(0x70bedb,.22),x,y,z,w,b,d)
 for(const [x,y,z] of [way[3],way[0],[339.5,0,-20.5],[347,0,-27.5]]){
  for(const a of [-1,1])trace(posts,[[x-.8,y+.97,z-.8*a],[x+.8,y+.97,z+.8*a]],red,.145)
 }
 const lamps=[]
 for(const {x,z} of POSTS){
  tube(posts,amber,[x,0,z],[x,1.7,z],.22,true)
  rim(posts,x,.036,z,.73,.12,amber)
  const l=rim(posts,x,.038,z,1,.06,amber);lamps.push(l)
 }
 const cb=rim(cross,N,1,Z,1.94,.21,amber)
 return {root,update(s,opt){
  hull.visible=opt.view==='ship'
  cross.visible=!hull.visible;posts.visible=cross.visible&&s.lost
  for(const o of path.children)o.material.color.set(s.lost?0xce6973:cyan)
  cb.material.color.set(s.lost?red:amber)
  for(const m of lamps)m.scale.setScalar(1+.18*Math.sin(s.time*3))
 }}
}
