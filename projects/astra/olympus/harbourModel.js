import * as T from 'three'
import {group,childHull,bayModel,messenger} from './fleetModel.js'
import {batch,armour} from './hadesModel.js'
import {bridges} from './fleetPlan.js'
import {plant,bays,sequence} from './fleet.js'
import {vessels,upper,fore,jointPose,berthSection} from './harbour.js'
const ink=0x182633,blue=0x354b60,iron=0x657784,silver=0xa2b3ba,ivory=0xd2d6ce,rust=0xd65920,ice=0x7ee5ff,hot=0xff9c38
const vec=p=>new T.Vector3(...p),axis=new T.Vector3(0,1,0)
const pivot=(b,x,y,z,r)=>{
 for(const [color,ratio,w] of [[ink,1,5.3],[silver,.84,5.55],[rust,.64,5.75],[blue,.47,5.92],[ice,.23,6]]){
  b.put(color,new T.CylinderGeometry(r*ratio,r*ratio,w,24).rotateZ(Math.PI/2),x,y,z)
 }
}
// An extruded transverse rib follows the actual curved corridor in the yz plane.
const rise=z=>-24-17*(z/34)**2
function arch(b,x,w,dy,h,c,start=-34,end=34){
 const shape=new T.Shape(),n=48
 for(const side of [1,-1])for(let i=0;i<=n;i++){
  const z=start+(end-start)*(side>0?i:n-i)/n
  if(side===1&&!i)shape.moveTo(-z,rise(z)+dy+side*h/2)
  else shape.lineTo(-z,rise(z)+dy+side*h/2)
 }
 shape.closePath()
 b.put(c,new T.ExtrudeGeometry(shape,{depth:w,bevelSize:.1,bevelThickness:.1,bevelSegments:1}).rotateY(Math.PI/2),x-w/2,0,0)
}
function station(parent,mode){
 const g=group(parent),b=batch(g)
 // The lift core, axial concourse and its fore/aft sliding berth.
 b.slab(blue,316,-17,0,17,15,14,2)
 for(const x of [294,338])for(const s of [-1,1]){
  b.beam(iron,[x,-10,12*s],[x,-25,5*s],4)
  b.beam(blue,[x,-10,10*s],[316,-23,s*6],3.5)
 }
 b.slab(blue,316,-24,0,60,9,17,4)
 b.slab(silver,316,-21,0,58,2,18,3)
 b.slab(ink,316,-27.8,0,55,1.8,17.8,3)
 for(const s of [-1,1]){
  b.box(ice,316,-24,s*8.6,49,.6,.25)
  b.box(iron,316,-29,s*3,54,2,2)
 }
 // Project the transfer hall beyond both ribs. Its gallery looks down the docking axis.
 for(const end of [-1,1]){
  const x=316+30*end
  b.slab(iron,x,-24,0,10,9,17,2.8)
  b.slab(ivory,x,-22,0,11,2.2,18,2.6)
  b.slab(rust,x,-27.6,0,10.5,1.1,16,2.4)
  b.box(ink,x+5*end,-24.9,0,.28,3.4,11.2)
  for(let i=-3;i<=3;i++)b.box(ice,x+5.17*end,-24.6,i*1.48,.18,1.27,1.12)
  b.box(blue,x,-31,0,7,6,9)
  b.slab(silver,x,-34,0,7.5,1.05,9.5,1.8)
  for(const s of [-1,1]){
   b.beam(iron,[x,-32,4*s],[x-6*end,-25,12*s],2)
   b.box(hot,x+3.54*end,-31,3*s,.24,3.4,.44)
  }
 }
 for(const x of [294,338,316]){
  const main=x===316
  if(mode==='C'){
   arch(b,x,main?10:6,0,main?7:6,main?blue:iron)
   arch(b,x,main?10.4:6.4,-2.9,1.25,rust)
   arch(b,x,main?10.5:6.5,2.8,1.45,ivory)
   arch(b,x,main?10.6:6.6,0,main?2.8:2,ink)
   for(let i=-8;i<8;i++){
    const a=i*4.2
    arch(b,x,main?10.85:6.88,0,main?1.38:.46,main?ice:hot,a+.42,a+3.8)
   }
   for(const s of [-1,1]){
    if(main)for(const k of [17,32]){
     b.slab(iron,316,rise(k),k*s,50,3,4,.75)
     b.box(ice,316,rise(k)-1.6,k*s,41,.26,.7)
    }
    pivot(b,x,-41,34*s,main?3.8:3.5)
   }
   continue
  }
  for(const s of [-1,1]){
   const [z,y]=anchors[mode]
   if(mode==='D'&&!main){
    const rail=316+Math.sign(x-316)*vessels[s===1?1:2][1]*.17
    b.beam(iron,[x,-24,0],[rail,y,z*s],4)
    b.beam(blue,[x,-12,s*12],[rail,y,z*s],2.6)
    continue
   }
   b.beam(main?blue:iron,[x,-24,0],[x,y,z*s],main?7:4.2,main?7:4)
   b.beam(main?ice:rust,[x+(main?3.55:2.2),-24,0],[x+(main?3.55:2.2),y,z*s],.52)
   if(mode==='B'||mode==='D'){
    b.beam(blue,[x,-12,s*12],[x,y,z*s],2.6)
    if(main)b.slab(iron,316,y,s*z,mode==='D'?35:52,4,6,1)
   }
   pivot(b,x,y,z*s,mode==='D'?4:2.8)
  }
 }
 b.finish()
 return g
}
const anchors={A:[16,-31],B:[38,-36],C:[34,-41],D:[21,-36]}
function telescopic(p,main){
 const g=group(p),b=batch(g),w=main?4.8:3.4
 b.box(main?blue:iron,0,.5,0,w,.99,w)
 b.box(main?ice:hot,w/2+.04,.51,0,.14,.72,.42)
 b.box(main?ice:hot,-w/2-.04,.51,0,.14,.72,.42)
 for(const j of [.08,.22,.54,.84,.96])b.box(j===.84?rust:silver,0,j,0,w+.5,.045,w+.5)
 b.finish()
 return (a,end)=>{
  const d=vec(end).sub(vec(a))
  g.position.set(...a);g.scale.y=d.length()
  if(d.lengthSq()>.0001)g.quaternion.setFromUnitVectors(axis,d.normalize())
 }
}
function ship(parent,[,l,s,color]){
 const shell=childHull(l);parent.add(shell)
 const b=batch(shell),L=l/2
 // Removable mission pallets, service spine and paired thruster cowls.
 for(const k of [-1,1]){
  // Aft recognition stripe and an inset service port on each drive nacelle.
  b.box(ink,L-4,.15,k*6.2,1.6,4.8,3.4)
  b.box(color,L-3.1,.15,k*6.2,.32,.5,2.8)
  b.slab(blue,-L*.08,-5.02,11.9*k,L*.43,.85,4.7,1)
  for(let j=0;j<3;j++)b.slab(j===1?color:silver,(-.22+j*.14)*L,-5.5,11.9*k,L*.12,.34,4,.6)
  b.box(ink,L*.34,0,k*14.92,L*.9,2.8,.15)
  for(let j=0;j<10;j++)b.box(j%4===0?hot:ice,L*(j*.075-.05),.1,k*14.99,1.5,.4,.015)
  b.slab(blue,L*.71,-4.35,k*12,L*.3,.64,5.3,1)
  b.box(color,L*.8,-4.78,k*12,1,.23,4)
  for(let j=0;j<6;j++)b.box(iron,L*.61+j*1.2,-4.72,k*12,.61,.2,3.9)
  b.slab(iron,-.47*L,-5.22,4.9*k,.32*L,.5,2.8,1)
  b.box(color,-.53*L,-5.54,4.9*k,4,.2,2)
  b.box(color,.24*L,5,k*12,1.6,.75,5)
 }
 b.box(blue,L-3.86,0,0,1,7,8)
 b.box(ink,L-3.24,.12,0,.45,5.6,6.8)
 for(let j=-2;j<=2;j++)b.box(j===2?color:iron,L-2.93,j,0,.21,.54,5)
 b.slab(ink,-4,-7.24,0,L*.56,.52,4,1)
 for(let j=0;j<7;j++)b.box(j===0?color:iron,-14+j*3.6,-7.6,0,2.6,.25,3.3)
 b.finish()
}
// A dock is fixed to its cradle, not the visiting ship. The sweep starts
// above the dorsal lock and extends six degrees below the beam on both sides.
function halfDock(carrier,length){
 const shell=group(carrier),b=batch(shell),L=length>115?38:33
 const {inside:r,outside:R,halfAngle:edge}=berthSection
 const rad=Math.PI/180
 function band(c,x,w,a,z,ri,ro){
  const shape=new T.Shape()
  shape.absarc(0,0,ro,(a+90)*rad,(z+90)*rad,false)
  shape.absarc(0,0,ri,(z+90)*rad,(a+90)*rad,true)
  shape.closePath()
  const geo=new T.ExtrudeGeometry(shape,{depth:w,bevelEnabled:false,curveSegments:Math.max(3,Math.ceil((z-a)/7))})
  b.put(c,geo.rotateY(Math.PI/2),x-w*.5,0,0)
 }
 band(blue,0,L*2,-edge,edge,r,r+1.25)
 for(const s of [-1,1]){
  // Paired transverse frames carry the gallery and two service rails.
  const strip=(c,x,w,a,z,u,v)=>band(c,x,w,s<0?-z:a,s<0?-a:z,u,v)
  for(const x of [-L,-L*.52,0,L*.52,L]){
   strip(iron,x,1.8,0,edge,r,R)
   strip(ink,x,1.97,5,95,r+.36,R-.37)
   strip(x===0?hot:ice,x,2.08,9,91,r+1,r+1.26)
  }
  for(let i=0;i<4;i++){
   const x=(i-1.5)*L*.5,w=L*.5-2
   strip(silver,x,w,2,37,r+1.23,R-.7)
   strip(i===0||i===3?ivory:silver,x,w,38,69,r+1.24,R-.48)
   strip(iron,x,w,70,edge-2,r+1.24,R-.5)
   strip(ink,x,w,73,84,R-.49,R-.28)
   for(let j=-2;j<=2;j++)strip(ice,x+j*w/5,w*.145,76,80,R-.27,R-.18)
   strip(rust,x,w,58,64,R-.48,R-.27)
   // A recessed light line and longitudinal tracks along the inside face.
   strip(ink,x,w,28,43,r-.18,r+.02)
   strip(ice,x,w*.75,32,34,r-.23,r-.17)
  }
  for(const k of [-1,1]){
   strip(ivory,k*(L+1.15),.92,3,edge,r,R)
   strip(rust,k*(L+1.67),.21,4,edge,r+.58,R-.57)
   strip(hot,k*(L+1.81),.11,84,edge,r+.66,R-.62)
  }
  b.slab(ink,0,-1,s*20,L*2+2,2.85,3.35,.78)
  b.box(rust,0,-2.45,s*20,L*2,.35,2.15)
  for(const x of [-.84,-.57,-.28,0,.28,.57,.84])b.box(ice,x*L,-2.68,s*20,4,.18,.44)
  for(const x of [-.54,.54])b.slab(iron,L*x,-1.7,s*20,6.2,2.8,4,1)
 }
 b.finish()
 return shell
}

// X-axis gearboxes sit on the two planes of the front and rear load rails.
// Each rigid link rotates around its own input shaft and keeps its length.
function rotaryRack(parent,f){
 const root=group(parent),slide=group(root)
 const runners=group(root),shoe=batch(slide),struts=batch(runners),d=f[1]*.17,s=f[2]
 runners.position.y=-36
 const links=[]
 const gearbox=(g,r)=>{
  const b=batch(g)
  pivot(b,0,0,0,r)
  for(const face of [-1,1]){
   for(const [dx,rad,color] of [[3.57,.92,ink],[4.16,.76,rust],[4.38,.6,iron],[4.55,.42,blue]]){
    b.put(color,new T.CylinderGeometry(r*rad,r*rad,dx<4?1.34:.38,24).rotateZ(Math.PI/2),face*dx,0,0)
   }
   b.box(hot,face*4.86,r*.42,0,.22,r*.76,.54)
   b.put(ice,new T.CylinderGeometry(.74,.74,.24,20).rotateZ(Math.PI/2),face*4.92,0,0)
   for(let j=0;j<8;j++){
    const a=j*Math.PI/4
    b.put(silver,new T.CylinderGeometry(.18,.18,.12,8).rotateZ(Math.PI/2),face*4.4,r*.72*Math.sin(a),r*.72*Math.cos(a))
   }
  }
  b.finish()
 }
 function limb(k,l,upperLink){
  const g=group(root),b=batch(g)
  const offset=k*(upperLink?-1.32:1.32)
  b.box(blue,offset,l*.5,0,2.5,l,4.6)
  b.box(upperLink?ivory:rust,offset+k*1.23,l*.5,0,.22,l-5,4.1)
  b.box(ink,offset+k*1.38,l*.5,0,.15,l-8,2.5)
  b.box(upperLink?hot:ice,offset+k*1.5,l*.5,0,.18,l-10,.38)
  for(const side of [-1,1]){
   b.put(silver,new T.CylinderGeometry(.38,.38,l-6,12),offset,l*.5,side*2.48)
   for(const y of [4,l-4])b.box(iron,offset,y,side*2.42,2.42,1.34,1.23)
  }
  b.finish()
  return g
 }
 for(const k of [-1,1]){
  const x=316+d*k
  struts.box(blue,x,-.5,s*21,4.6,1,4.4)
  for(const a of [-1,1])struts.box(silver,x,-.5,21*s+a*2.3,4.9,1,.54)
  const a=limb(k,upper,true),b=limb(k,fore,false)
  const base=group(root),elbow=group(root),tip=group(root)
  gearbox(base,4.2);gearbox(elbow,3.8);gearbox(tip,4.2)
  shoe.box(iron,x,0,s*21,5.5,6,6)
  links.push((m,j)=>{
   const move=(obj,at,angle)=>{
    obj.position.set(x,at[1],at[2]);obj.rotation.x=angle
   }
   move(base,j.base,j.a);move(a,j.base,j.a)
   move(elbow,j.elbow,j.b);move(b,j.elbow,j.b)
   move(tip,j.tip,m.roll)
  })
 }
 shoe.box(blue,316,0,21*s,2*d+4,3.6,4.7)
 shoe.box(rust,316,-1.4,21*s,2*d,.77,5)
 shoe.finish();struts.finish()
 return (m,on)=>{
  root.visible=on
  if(!on)return
  const j=jointPose(m)
  runners.visible=m.lower>0;runners.scale.y=m.lower||1
  slide.position.y=j.base[1]
  for(const link of links)link(m,j)
 }
}
function cradle(parent,v){
 const carrier=group(parent),shell=group(carrier),crown=group(carrier)
 ship(shell,v)
 const cover=halfDock(carrier,v[1]),rack=v[2]?rotaryRack(parent,v):null
 const saddle=group(parent),braces=[]
 if(!v[2])for(const s of [-1,1])for(const k of [-1,1]){
  const start=[316+k*22,rise(28),28*s],set=telescopic(saddle,true)
  braces.push(m=>set(start,[m.at[0]+k*22,m.at[1]+16,12*s]))
 }
 const standard=group(parent)
 const arms=[-1,0,1].map(k=>telescopic(k?standard:parent,!k))
 const stage=group(carrier),b=batch(stage)
 const d=v[1]*.17
 b.slab(ink,0,18.5,0,d*2+8,3,7,1.5)
 b.box(silver,0,19.9,0,d*2+6,.8,6.2)
 const sleeve=group(carrier),t=batch(sleeve)
 sleeve.position.y=17
 t.box(blue,0,-4.85,0,4.8,9.7,4.8)
 for(let j=1;j<=6;j++)t.box(j===6?rust:silver,0,-j*1.5,0,5.2,.55,5.2)
 t.finish()
 const q=batch(crown)
 crown.position.y=17.5
 for(const k of [-1,1]){
  b.box(ice,0,18.45,k*3.56,d*2,.36,.18)
  if(!v[2])pivot(b,k*d,18.6,0,3.4)
  q.box(iron,d*k,-4.6,0,4.6,9.4,5.4)
  q.box(rust,d*k,-8,0,5.1,3.4,7.6)
  q.box(ink,d*k,-9.7,0,5.5,1,8.2)
  q.box(ice,d*k,-7.8,0,5.3,.34,7.9)
 }
 b.finish();q.finish()
 return (m,mode,pos,open,transfer)=>{
  const {s,point,roll,at}=m
  const geared=mode==='D'&&s
  saddle.visible=cover.visible=mode==='C'&&!open
  if(saddle.visible)for(const brace of braces)brace(m)
  standard.visible=!geared
  if(rack)rack(m,geared)
  carrier.position.set(...at);carrier.rotation.x=roll
  const [z,y]=anchors[mode],top=point(19)
  arms.forEach((set,j)=>{
   const k=j-1
   set(s?[316+22*k,y,z*s]:[316+21*k,-26,0],[at[0]+k*d,top[1],top[2]])
  })
  const {drop,sleeve:reach,lock}=sequence(pos)
  shell.position.y=-drop;sleeve.scale.y=.05+.95*reach*(s?transfer:1);crown.scale.y=.22+.78*lock
 }
}
export function harbourModel(root,craft){
 const world=group(root),ports={},fill=new T.DirectionalLight(0xe4efff,1.64)
 fill.position.set(24,-90,20);world.add(fill)
 const industrial=group(world);armour(industrial);industrial.position.set(...plant('B').slice(0,3))
 bridges(world,'B',0)
 const ex=messenger(craft)
 for(const bay of bays('B',24))bayModel(world,bay,ex)
 const units=vessels.map(v=>cradle(world,v))
 function update(plan,mode,pos,open=false,transfer=1){
  if(!ports[mode]){
   ports[mode]=station(world,mode)
   world.traverse(o=>o.layers.set(12))
  }
  for(const [key,g] of Object.entries(ports))g.visible=key===mode
  plan.forEach((m,i)=>units[i](m,mode,pos[i],open,transfer))
 }
 return {world,update}
}
