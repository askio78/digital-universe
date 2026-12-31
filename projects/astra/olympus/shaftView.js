import * as T from 'three'
import {group,box,tube,pack,pane,title} from './parts/model/primitives.js'

import {person} from './gaiaPerson.js'
import {ant} from './parts/crew/equipment.js'
import {N,Z,boxes} from './escape.js'
import {profile as f,doors07 as gates} from './shaftLimits.js'
const mid=(gates[0]+gates[1])/2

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
 const p=group(g,0,0,z)
 const frame=lit(color),slab=box(p,pane(color,.30),0,1.49,0,1.36,3.18,.12)
 const lip=box(p,frame,0,.02,0,1.36,.036,.125)
 for(const sign of [-1,1]){
  box(p,ink,.761*sign,1.49,0,.135,2.98,.22)
  box(p,frame,.686*sign,1.49,0,.012,2.98,.138)
  for(let i=0;i<5;i++)box(p,steel,.757*sign,i*.58+.27,0,.147,.035,.234)
 }
 box(p,steel,0,3,0,1.68,.18,.26)
 for(const sign of [-1,1])title(p,id,[0,3.01,sign*.132],1.22,.196,'#0d2233','#edffff',[0,sign<0?pi:0,0])
 return (progress,stop)=>{
  const height=3.18*(1-progress)+.001
  slab.scale.y=height;slab.position.y=3.15-height/2;lip.position.y=3.15-height
  frame.color.set(stop?red:progress===1?cyan:progress?amber:0x90acbe)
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
  measures.visible=true;bed.visible=on&&s.visible;ghost.visible=on||s.bad;hot.visible=s.bad
  ghost.position.x=-s.offset/1000
  tone.color.set(s.bad?red:amber);fill.color.copy(tone.color)
  bed.position.set(...xyz(s.positions[1]));bed.rotation.y=-s.angle
  reach.visible=on;caution.visible=true
 }
}
const xyz=([x,z])=>[x,0,z]
export function shaftView(scene,party,place){
 const root=group(scene),base=group(root),kit=group(root)
 const {elbow:e,land:l,exit:d}=boxes
 deck(base,0,Z,e[3],e[5]);deck(base,l[0]-N,Z,l[3],l[5]);deck(base,13.9,Z,3.2,3.2)
 deck(base,0,d[2],d[3],d[5]);deck(base,-1.5,0,12.5,4.6)
 rail(base,0,Z-1.56,3.2);rail(base,-1.56,Z,3.2,pi/2)
 for(let sign of [-1,1]){
  rail(base,l[0]-N,Z+sign*1.24,l[3])
  rail(base,sign*.819,d[2],d[5],pi/2)
  rail(base,sign*2.46,-2.25,3.14)
  rail(base,sign*2.02,2.24,4.04)
  for(let i=0;i<9;i++)box(base,0x7eafc3,1.86+i*.49,.01,Z+sign*.69,.33,.012,.024,true)
  for(let i=0;i<16;i++)box(base,0x7eafc3,-3.8+i*.50,.01,sign*1.75,.29,.012,.024,true)
  box(base,0x5ca2b9,sign*.441,.008,-4.975,.022,.012,5.35,true)
  for(let x of [-2.85,2.85]){
   const dz=x<0?1.10:.80
   box(base,amber,x+.56*sign,.013,dz,.023,.018,.98,true)
   box(base,amber,x,.013,dz+.49*sign,1.12,.018,.023,true)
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
 const portals=gates.map((z,i)=>portal(root,z,i?'B    /    主轴':'A    /    短井',i?amber:cyan))
 const measure=corner(root),medical=party(kit)
 const sh=medical.team.map(()=>shadows(kit,0,0,.50,.37)),under=shadows(kit,0,0,1.34,.55)
 const robot=ant(root,'B01',1.24,.80,-pi/2),extras=new Map()
 const warn=group(root,0,0,mid)
 for(let h of [-1,1])box(warn,red,.6*h,.038,0,.05,.018,2.62,true)
 const view={target:[.35,.65,-4.83],eye:[-1,1.22,-.38],width:16.8,height:9.9}
 function frame(m,clock,on){
  const run=m.run,order=m.s.order07,traffic=m.traffic.s,gate=m.dc.escape.state
  const q=run?.pose(),t=m.clock(),stopped=!!run?.s.stopped
  const rev=!!(order?.reverse??q?.reverse)
  const visible=!!(q&&run.folded&&q.plane==='axis'&&q.x>=N-7&&q.x<N+15.5&&q.z>=Z-1.4&&q.z<2.3)
  kit.visible=visible
  dirs[0].visible=!rev;dirs[1].visible=rev
  portals.forEach((fn,i)=>fn(gate.doors[i],stopped||!gate.span))
  warn.visible=stopped||!gate.span
  const x=visible?q.x-N:0,z=visible?q.z:Z,offset=m.s.offset07
  measure({positions:[null,[x,z]],angle:q?.angle||pi,bad:!m.clearance07().ok,offset:offset*1000,visible},on)
  if(visible){
   place(medical,q,t,!(stopped||run.s.hold),N)
   under.position.set(x,.019,z);under.rotation.z=-q.angle
   for(let i=0;i<2;i++){
    const h=medical.team[i].root.getWorldPosition(new T.Vector3())
    sh[i].position.set(h.x,.018,h.z)
   }
  }
  robot.root.visible=robot.spot.visible=!!traffic.unit
  if(traffic.unit){
   robot.set(t,!traffic.frozen&&(traffic.returning||traffic.ant<2.85))
   robot.root.rotation.y=traffic.returning?-pi/2:pi/2
   robot.root.position.set(traffic.ant,.012,.80);robot.spot.position.set(traffic.ant,.013,.80)
  }
  for(const a of extras.values())a.root.visible=false
  for(const slot of traffic.slots){
   if(!extras.has(slot.i))extras.set(slot.i,person(root,slot.i,1))
   const h=extras.get(slot.i),pos=m.traffic.at(slot)
   h.root.visible=true;h.root.position.set(pos.x-N,.012,pos.z);h.root.rotation.y=pos.angle
   h.pose(!traffic.frozen&&slot.t>0&&slot.t<1?'walk':'stand',t*5)
  }
 }
 return {root,view,frame}
}
