import * as AP from './armourPlates.js'
import {berthRig} from './berthRig.js'
import {seatOffset,travel01} from './berthSpec.js'
import * as T from 'three'
import {buildNeck} from './portStructure.js'
import {group,childHull,bayModel,messenger} from './fleetModel.js'
import {batch,armour} from './hadesModel.js'
import {bridges} from './fleetPlan.js'
import {plant,bays,sequence} from './fleet.js'
import {ease,vessels,upper,fore,jointPose,arcProfile,shoulder,railDepth,designs} from './harbour.js'
const ink=0x182633,blue=0x354b60,iron=0x657784,silver=0xa2b3ba,ivory=0xd2d6ce,rust=0xd65920,ice=0x7ee5ff,hot=0xff9c38
const vec=p=>new T.Vector3(...p),axis=new T.Vector3(0,1,0)
const pivot=(b,x,y,z,r)=>{
 for(const [color,ratio,w] of [[ink,1,5.3],[silver,.84,5.55],[rust,.64,5.75],[blue,.47,5.92],[ice,.23,6]]){
  b.put(color,new T.CylinderGeometry(r*ratio,r*ratio,w,24).rotateZ(Math.PI/2),x,y,z)
 }
}
// The port is hollow through its axis. The upper and lower legs meet at
// each shoulder even when all three ships, locks and sleeves are absent.
export function loopAxis(rise){
 const flank=arcProfile(rise)
 return new T.CatmullRomCurve3([...flank,...flank.slice(1,-1).reverse().map(([z,y])=>[-z,y])].map(([z,y])=>new T.Vector3(0,y,z)),true)
}
// Two cantilevers run from the fore/aft hoops to the two lock stations.
// The gallery has a separate pressure shell, not a third load-bearing link.
function shoulderBridge(b,p,profile,[,length,side]){
 const [start,y]=profile[shoulder],end=designs.C[2],span=end-start
 const z=d=>side*d,mid=z((start+end)/2),offset=length*.17
 for(const k of [-1,1]){
  const rootX=316+19*k,x=316+offset*k
  const chord=(c,y1,y2,width,depth)=>b.beam(c,[rootX,y1,z(start)],[x,y2,z(end)],width,depth)
  chord(blue,y,y,4.35,4.7)
  chord(iron,y-2,y-2,4.8,1.3)
  chord(silver,y+2,y+2,4.8,1.45)
  // Lower triangulation transfers the lock loads into the descending arc.
  const [foot,h]=profile[shoulder+2]
  b.beam(iron,[rootX,h,z(foot)],[x,y-.25,z(end-2)],3.45,2.55)
  b.beam(ink,[rootX+1.73*k,h,z(foot)],[x+1.73*k,y-.25,z(end-2)],.22,1.04)
  b.slab(blue,rootX,h,z(foot),5.4,4.1,6,1)
  pivot(b,rootX,h,z(foot),2.25)
  for(const t of [.22,.44]){
   const station=start+t*span,along=(station-foot)/(end-2-foot)
   const braceY=h+(y-.25-h)*along
   b.box(iron,rootX+(x-rootX)*along,(y+braceY)/2,z(station),2.9,y-braceY,1.35)
  }
  // A beveled saddle sits directly over the retracting lock.
  b.slab(iron,x,y,z(end),7.35,6.7,9.8,1.55)
  b.slab(ink,x,y-3.5,z(end),6.8,1.6,8.9,1.25)
  b.slab(rust,x,y-4.2,z(end),6.95,.44,8.93,1.3)
  b.slab(silver,x,y+3.43,z(end),7,1.1,9.35,1.45)
  pivot(b,x+1.28*k,y,z(end),2.58)
  for(let i=0;i<3;i++){
   const t=(i+.5)/3,u=rootX+(x-rootX)*t,w=z(start+span*t)
   p.slab(i===0?iron:ivory,u,y+2.28,w,5.2,1.62,span/3-.24,.65)
   p.box(i===1?rust:blue,u+2.21*k,y,w,.46,2.5,span/3-.6)
   p.box(i===1?hot:ice,u+2.48*k,y+.15,w,.09,.32,span/3-1.5)
  }
  for(let i=-2;i<=2;i++)p.box(ink,x+i*.88,y+4.02,z(end),.38,.15,4.3)
 }
 // Transverse pressurised gallery and its landing on the docking spine.
 b.slab(blue,316,y,mid,6.6,5.35,span+1,1)
 b.slab(iron,316,y-2.35,mid,7,1.25,span,1)
 b.slab(silver,316,y+2.46,mid,7,1.12,span,1)
 for(const k of [-1,1])for(let i=0;i<7;i++){
  const w=z(start+4.5+i*2.66)
  b.box(ink,316+3.32*k,y+.2,w,.2,2.6,2.55)
  b.box(ice,316+3.46*k,y+.25,w,.12,1.31,2.01)
 }
 for(const w of [start+2,start+span/2,end-3]){
  b.slab(ink,316,y,z(w),7.7,6.45,.93,.3)
  b.box(hot,316,y+3.28,z(w),5.45,.17,.48)
 }
 b.slab(iron,316,y,z(end),8,6.5,8,1.4)
 b.slab(blue,316,y+2.86,z(end),7.1,1.65,7.2,1.2)
 for(const k of [-1,1]){
  b.slab(ink,316+k*9.6,y,z(end),13.2,4.5,6.22,1.35)
  b.slab(iron,316+k*9.6,y+2.16,z(end),11.95,1.02,6.3,.84)
  b.box(ice,316+k*9.6,y+.16,z(end+3.15),9.2,.39,.12)
  p.box(rust,316+k*9.6,y+2.79,z(end),8.7,.28,1.45)
 }
}
function loopFrame(parent,rise){
 const g=group(parent),skin=group(g),b=batch(g),p=batch(skin)
 const line=loopAxis(rise),flank=arcProfile(rise),bottom=-railDepth(rise)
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
  if(builder===p&&end-start===5&&(hi===2.46||lo===-2.1))AP.arc(skin,rise,ring,x,w,start,end,lo,hi)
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
 b.slab(iron,316,-28,0,44,7.8,16,3.5)
 b.slab(ink,316,-28,0,44.5,3.3,16.3,3)
 for(const k of [-1,1])for(let j=-3;j<=3;j++)b.box(ice,316+22.33*k,-28,j*1.47,.21,1.14,1.05)
 // Keep each shoulder, the central guide and the outer skin separately
 // addressable in GLB. The two load hoops remain one continuous assembly.
 for(const v of vessels.slice(1)){
  const attachment=group(g),side=batch(attachment)
  attachment.name=(v[2]>0?'左':'右')+'舷双梁与登舰廊'
  shoulderBridge(side,p,flank,v)
  side.finish()
 }
 const keel=group(g),base=batch(keel)
 keel.name='中央泊位导轨'
 base.slab(blue,316,bottom,0,59,6.4,16,3)
 for(const s of [-1,1]){
  base.slab(iron,316,bottom,s*4.8,61,4,3.3,1)
  base.box(rust,316,bottom,s*6.48,57,.9,.16)
  base.box(ice,316,bottom-2.06,s*4.8,51,.16,.5)
 }
 base.finish()
 b.finish();p.finish()
 return {g,skin}
}
function station(parent,mode,rise,sharedNeck){
 const g=group(parent),b=batch(g)
 if(mode==='C'){
  const frame=loopFrame(g,rise)
  frame.g.name='双肩弧形框架'
  frame.skin.name='可拆外甲'
  if(sharedNeck)g.add(sharedNeck)
  else buildNeck(g)
  g.userData.sync=open=>{frame.skin.visible=!open}
  return g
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
const anchors={A:[16,-31],B:[38,-36],D:[21,-36]}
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
// The pads travel with each ship. Both feet retract into their saddles as
// rigid units, with sliding pistons. The central passenger sleeve is separate.
function sideLocks(carrier,shell,d){
 const pads=group(shell),feet=group(carrier),a=batch(pads),b=batch(feet)
 pads.name='舰背承接板';feet.name='前后锁脚'
 for(const k of [-1,1]){
  const x=d*k
  a.slab(blue,x,7.34,0,7.6,.82,8.8,1.3)
  a.box(ice,x+3.81*k,7.35,0,.08,.24,3.1)
  b.slab(ink,x,8.1,0,6.65,.7,8.55,1.15)
  b.slab(rust,x,8.84,0,6.56,.82,8.15,1)
  b.slab(iron,x,9.57,0,5.75,.7,7.28,1.1)
  b.box(ice,x+3.3*k,8.8,0,.11,.27,4.7)
  b.box(blue,x,12.52,0,2.6,5.5,2.15)
  for(const j of [-1,1]){
   b.put(silver,new T.CylinderGeometry(.84,.84,5.56,12),x,12.53,2.31*j)
   b.put(ink,new T.CylinderGeometry(1.21,1.21,.56,12),x,10.11,2.31*j)
   b.put(hot,new T.CylinderGeometry(1.23,1.23,.15,12),x,10.4,2.31*j)
  }
 }
 a.finish();b.finish()
 return (on,lock)=>{
  pads.visible=feet.visible=on
  feet.position.y=4.1*(1-lock)
 }
}
function cradle(parent,v,installed=false){
 const carrier=group(parent),shell=group(carrier),crown=group(carrier)
 carrier.name=v[0]+'泊位';shell.name=v[0];crown.name='中央锁座'
 ship(shell,v)
 const rack=v[2]&&!installed?rotaryRack(parent,v):null
 const struts=group(parent)
 const standard=group(struts)
 const arms=installed?[]:[-1,0,1].map(k=>telescopic(k?standard:struts,!k))
 const stage=group(carrier),b=batch(stage)
 stage.name='中央承接座'
 const d=seatOffset(v[1])
 const locks=v[2]?sideLocks(carrier,shell,d):null
 const central=installed&&!v[2]?berthRig(carrier,shell,d):null
 if(installed)shell.traverse(o=>o.layers.enable(18))
 b.slab(ink,0,18.5,0,d*2+8,3,7,1.5)
 b.box(silver,0,19.9,0,d*2+6,.8,6.2)
 const sleeve=group(carrier),t=batch(sleeve)
 sleeve.name='伸缩登舰廊'
 if(!central){
  t.box(blue,0,-4.85,0,4.8,9.7,4.8)
  for(let j=1;j<=6;j++)t.box(j===6?rust:silver,0,-j*1.5,0,5.2,.55,5.2)
 }
 t.finish()
 const q=batch(crown)
 crown.position.y=17.5
 for(const k of [-1,1]){
  b.box(ice,0,18.45,k*3.56,d*2,.36,.18)
  if(!v[2])pivot(b,k*d,18.6,0,3.4)
  if(central)continue
  q.box(iron,d*k,-4.6,0,4.6,9.4,5.4)
  q.box(rust,d*k,-8,0,5.1,3.4,7.6)
  q.box(ink,d*k,-9.7,0,5.5,1,8.2)
  q.box(ice,d*k,-7.8,0,5.3,.34,7.9)
 }
 b.finish();q.finish()
 if(central)carrier.traverse(o=>o.layers.enable(21))
 return (m,mode,pos,transfer,unit)=>{
  const {s,point,roll,at}=m
  const geared=mode==='D'&&s
  struts.visible=mode!=='C'
  standard.visible=!geared
  if(rack)rack(m,geared)
  carrier.position.set(...at);carrier.rotation.x=roll
  if(struts.visible){
   const [z,y]=anchors[mode],top=point(19)
   arms.forEach((set,j)=>{
    const k=j-1
    set(s?[316+22*k,y,z*s]:[316+21*k,-26,0],[at[0]+k*d,top[1],top[2]])
   })
  }
  const old=sequence(pos)
  if(central){
   crown.visible=sleeve.visible=false
   shell.position.y=unit?-travel01*ease(unit.rail):-old.drop
   central(unit,old)
   return
  }
  const {drop,sleeve:reach,lock}=old
  const useFeet=mode==='C'&&!!s
  stage.visible=crown.visible=!useFeet
  if(locks)locks(useFeet,lock)
  sleeve.position.y=mode==='C'?17.2:17
  shell.position.y=-drop;sleeve.scale.y=.05+.95*reach*(s?transfer:1);crown.scale.y=.22+.78*lock
 }
}
// Operational hardware lives on the actual ship. The alternatives use a separate
// planning world and cannot reset locks, the current lift or the service deck.
export function installedHarbour(ship){
 const world=group(ship),frames=new Map()
 world.name='舰腹母港 C'
 const units=vessels.map(v=>cradle(world,v,true))
 const support=buildNeck(world)
 let active
 function sync(fleet,pos,unit){
  const rise=fleet[0].rise
  if(!frames.has(rise)){
   const frame=station(world,'C',rise,support)
   frame.name='母港 C'+rise
   frame.traverse(o=>o.layers.enable(21))
   frames.set(rise,frame)
   world.traverse(o=>o.layers.enable(15))
   support.traverse(o=>o.layers.enable(16))
  }
  if(active!==frames.get(rise)){
   if(active)active.visible=false
   active=frames.get(rise);active.visible=true
   if(support.parent!==active)active.add(support)
  }
  fleet.forEach((m,i)=>units[i](m,'C',pos[i],1,unit))
 }
 return {world,sync}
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
  const id=mode==='C'?'C'+plan[0].rise:mode
  if(!ports[id]){
   ports[id]=station(world,mode,plan[0].rise)
   ports[id].name='母港 '+id
   world.traverse(o=>o.layers.set(12))
  }
  for(const [key,g] of Object.entries(ports))g.visible=key===id
  ports[id].userData.sync?.(open)
  plan.forEach((m,i)=>units[i](m,mode,pos[i],transfer))
 }
 return {world,update,outskirts}
}
