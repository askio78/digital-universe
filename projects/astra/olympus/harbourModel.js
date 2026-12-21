import * as T from 'three'
import {group,childHull,bayModel,messenger} from './fleetModel.js'
import {batch,armour} from './hadesModel.js'
import {bridges} from './fleetPlan.js'
import {plant,bays,sequence} from './fleet.js'
import {vessels,upper,fore,jointPose,flank,shoulder} from './harbour.js'
const ink=0x182633,blue=0x354b60,iron=0x657784,silver=0xa2b3ba,ivory=0xd2d6ce,rust=0xd65920,ice=0x7ee5ff,hot=0xff9c38
const vec=p=>new T.Vector3(...p),axis=new T.Vector3(0,1,0)
const pivot=(b,x,y,z,r)=>{
 for(const [color,ratio,w] of [[ink,1,5.3],[silver,.84,5.55],[rust,.64,5.75],[blue,.47,5.92],[ice,.23,6]]){
  b.put(color,new T.CylinderGeometry(r*ratio,r*ratio,w,24).rotateZ(Math.PI/2),x,y,z)
 }
}
// The port is hollow through its axis. The upper and lower legs meet at
// each shoulder even when all three ships, locks and sleeves are absent.
export function loopAxis(){
 return new T.CatmullRomCurve3([...flank,...flank.slice(1,-1).reverse().map(([z,y])=>[-z,y])].map(([z,y])=>new T.Vector3(0,y,z)),true)
}
function loopFrame(parent){
 const g=group(parent),skin=group(g),b=batch(g),p=batch(skin)
 const line=loopAxis()
 const ring=Array.from({length:201},(_,i)=>{
  const pt=line.getPointAt(i/200),t=line.getTangentAt(i/200)
  return d=>[-pt.z+t.y*d,pt.y+t.z*d]
 })
 // Shared curved ribbon for the pressure passage, armour, rails and glazing.
 function ribbon(builder,c,x,w,start,end,lo,hi){
  const shape=new T.Shape()
  for(let i=start;i<=end;i++)shape[i===start?'moveTo':'lineTo'](...ring[i](lo))
  for(let i=end;i>=start;i--)shape.lineTo(...ring[i](hi))
  shape.closePath()
  const geo=new T.ExtrudeGeometry(shape,{depth:w,bevelEnabled:false}).rotateY(Math.PI/2)
  builder.put(c,geo,x-w/2,0,0)
 }
 for(const start of [0,100]){
  ribbon(b,blue,316,11,start,start+100,-2.9,2.9)
  ribbon(b,silver,316,11.3,start,start+100,1.45,2.15)
  ribbon(b,ice,316,11.4,start,start+100,-.25,.25)
  for(const k of [-1,1]){
   const x=316+19*k
   ribbon(b,iron,x,4.8,start,start+100,-3.3,3.3)
   ribbon(b,ink,x+2.35*k,.44,start,start+100,-1.38,1.38)
   ribbon(b,ice,x+2.6*k,.2,start,start+100,-.28,.28)
   ribbon(p,rust,x,5.1,start,start+100,-3.53,-2.35)
   ribbon(p,ivory,x,5.1,start,start+100,2.28,3.48)
   for(let i=start;i<start+100;i+=5){
    ribbon(p,blue,316+11*k,11.4,i,i+5,-2,2)
    ribbon(p,(i%25===0?iron:silver),316+10.95*k,10.35,i,i+5,2,2.46)
    ribbon(p,ink,316+11*k,11.1,i,i+5,-2.1,-2)
    ribbon(p,silver,x+2.64*k,.24,i,i+1,-1.36,1.36)
    ribbon(p,hot,x+2.78*k,.18,i,i+1,-.42,.42)
   }
  }
 }
 // Full-depth cross ties join the front and aft hoops to the walkway.
 for(const s of [-1,1])for(const i of [2,5,shoulder,10,12]){
  const [z,y]=flank[i],r=i===shoulder?4.1:2.6
  b.put(blue,new T.CylinderGeometry(r,r,43.5,16).rotateZ(Math.PI/2),316,y,s*z)
  for(const k of [-1,1])pivot(b,316+k*20.1,y,s*z,r)
 }
 b.slab(iron,316,-28,0,49,7.8,16,3.5)
 b.slab(ink,316,-28,0,49.5,3.3,16.3,3)
 for(const k of [-1,1])for(let j=-3;j<=3;j++)b.box(ice,316+24.83*k,-28,j*1.47,.21,1.14,1.05)
 // The centre dock travels fore/aft on rails carried by the bottom bridge.
 b.slab(blue,316,-93,0,59,6.4,16,3)
 for(const s of [-1,1]){
  b.slab(iron,316,-93,s*4.8,96,4,3.3,1)
  b.box(rust,316,-93,s*6.48,92,.9,.16)
  b.box(ice,316,-95.06,s*4.8,85,.16,.5)
 }
 b.finish();p.finish()
 return {g,skin}
}
function station(parent,mode){
 const g=group(parent),b=batch(g)
 if(mode==='C'){
  const frame=loopFrame(g)
  // Sliding neck below the keel. No support crosses the open centre.
  b.slab(iron,316,-15,0,31,12,14,2.5)
  b.slab(blue,316,-17,0,32,3,15,2)
  for(const s of [-1,1])b.box(hot,316+s*16.1,-17,0,.3,.5,10)
  const stays=[-1,0,1].map(k=>telescopic(g,k===0))
  g.userData.sync=(lower,open)=>{
   frame.g.position.y=-lower;frame.skin.visible=!open
   stays.forEach((set,i)=>set([316+12*(i-1),-18,0],[316+17*(i-1),-28-lower,0]))
  }
  b.finish();return g
 }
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
const anchors={A:[16,-31],B:[38,-36],C:flank[shoulder],D:[21,-36]}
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
 const rack=v[2]?rotaryRack(parent,v):null
 const struts=group(parent)
 const standard=group(struts)
 const arms=[-1,0,1].map(k=>telescopic(k?standard:struts,!k))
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
 return (m,mode,pos,transfer)=>{
  const {s,point,roll,at}=m
  const geared=mode==='D'&&s
  struts.visible=mode!=='C'||!!s
  standard.visible=!geared
  if(rack)rack(m,geared)
  carrier.position.set(...at);carrier.rotation.x=roll
  const [z,y]=anchors[mode],top=point(19)
  arms.forEach((set,j)=>{
   const k=j-1
   set(s?[316+(mode==="C"?19:22)*k,mode==="C"?y-m.lower:y,z*s]:[316+21*k,-26,0],[at[0]+k*d,top[1],top[2]])
  })
  const {drop,sleeve:reach,lock}=sequence(pos)
  shell.position.y=-drop;sleeve.scale.y=.05+.95*reach*(s?transfer:1);crown.scale.y=.22+.78*lock
 }
}
export function harbourModel(root,craft){
 const world=group(root),ports={},fill=new T.DirectionalLight(0xe4efff,1.64)
 fill.position.set(24,-90,20);world.add(fill)
 const outskirts=group(world)
 const industrial=group(outskirts);armour(industrial);industrial.position.set(...plant('B').slice(0,3))
 bridges(outskirts,'B',0)
 const ex=messenger(craft)
 for(const bay of bays('B',24))bayModel(outskirts,bay,ex)
 const units=vessels.map(v=>cradle(world,v))
 function update(plan,mode,pos,open=false,transfer=1){
  if(!ports[mode]){
   ports[mode]=station(world,mode)
   world.traverse(o=>o.layers.set(12))
  }
  for(const [key,g] of Object.entries(ports))g.visible=key===mode
  ports[mode].userData.sync?.(plan[0].lower,open)
  plan.forEach((m,i)=>units[i](m,mode,pos[i],transfer))
 }
 return {world,update,outskirts}
}
