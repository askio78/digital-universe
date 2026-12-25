// Installed hardware from the approved P-01 study. The dry X02 branch,
// comparison boxes, drawings and projected routes are absent from the rig.
import * as T from 'three'
import {group,part,ink,navy,steel,silver,white,rust,ice,jade} from '../reviews/hades-043/structure.js'
import {pilot,join,volumes,stroke,routePoint,spoolLength} from './pilotSpec.js'
import {pilotEnd} from './poseidon.js'
import {spec} from './pilotLedger.js'
const V=(...p)=>new T.Vector3(...p)
const amber=0xff9834,heat=0xf57417,violet=0xb388f2,teal=0x219caa,red=0xf05240,bright=0xffcb78
const up=V(0,1,0),cross=V(1,0,0)
const Q=axis=>new T.Quaternion().setFromUnitVectors(up,axis)
const vector=(a,b)=>V(...b).sub(V(...a))
const plus=(a,d,k)=>V(...a).addScaledVector(d,k).toArray()
function cyl(b,color,pos,axis,r,len,n=24){
 b.put(color,new T.CylinderGeometry(r,r,len,n),...pos,Q(axis))
}
function collar(b,c,pos,dir,r=.158,end=false){
 cyl(b,ink,pos,dir,r*.90,.098)
 for(const s of [-1,1]){
  cyl(b,c,plus(pos,dir,s*.037),dir,r,.038)
  cyl(b,silver,plus(pos,dir,s*.067),dir,r*.84,.024)
 }
 if(!end)return
 const q=Q(dir)
 for(let k=0;k<8;k++){
  const a=k*Math.PI/4,d=V(Math.cos(a),0,Math.sin(a)).applyQuaternion(q)
  cyl(b,white,plus(pos,d,r*.8),dir,.014,.147,6)
 }
}
function between(b,c,a,end,r=.105){
 const d=vector(a,end),len=d.length()
 if(len<.001)return
 cyl(b,c,plus(a,d,.5),d.normalize(),r,len)
}
function duct(b,a,end,c=amber,r=.112,spacing=2.1){
 const d=vector(a,end),len=d.length()
 d.normalize()
 between(b,c,a,end,r)
 for(let i=0,n=Math.max(1,Math.round(len/spacing));i<n;i++){
  const p=plus(a,d,(i+.50)*len/n)
  collar(b,steel,p,d,r*1.405)
  for(const f of [-1,1])cyl(b,white,plus(p,d,f*.138),d,r*1.026,.065)
 }
}
function bend(b,p,c=amber,r=.126){
 b.put(c,new T.SphereGeometry(r,20,14),...p)
}
function plate(p,txt,pos,w,h,mode=0,bg='#142634',fg='#ffe2b1'){
 const cv=document.createElement('canvas');cv.width=768;cv.height=Math.round(768*h/w)
 const ctx=cv.getContext('2d')
 ctx.fillStyle=bg;ctx.fillRect(0,0,cv.width,cv.height)
 ctx.fillStyle=fg;ctx.fillRect(0,0,24,cv.height)
 ctx.font='bold '+Math.floor(cv.height*.66)+'px monospace'
 ctx.textAlign='center';ctx.textBaseline='middle';ctx.fillText(txt,390,cv.height*.53,690)
 const tex=new T.CanvasTexture(cv);tex.colorSpace=T.SRGBColorSpace;tex.anisotropy=4
 const o=new T.Mesh(new T.PlaneGeometry(w,h),new T.MeshBasicMaterial({map:tex}))
 o.position.set(...pos);if(mode===1)o.rotation.x=-Math.PI/2
 if(mode===2)o.rotation.y=Math.PI
 p.add(o)
}
function block(b,x,y,z,w,h,d,accent){
 b.slab(navy,x,y,z,w,h,d,.05)
 for(const k of [-1,1]){
  b.box(silver,x+k*(w/2-.042),y,z,.054,h+.02,d*.89)
  b.box(ink,x,y,z+k*d/2,w*.69,h*.67,.042)
  b.box(accent,x,y+h*.20,z+k*(d/2+.025),w*.57,.04,.015)
 }
 b.box(steel,x,y+h/2,z,w*.71,.035,d*.7)
}
function ringValve(b,p,axis,r=.17,sc=1){
 const [x,y,z]=p
 cyl(b,steel,p,axis,r,.44*sc)
 for(const f of [-1,1])collar(b,amber,plus(p,axis,.22*sc*f),axis,r*1.10,true)
 cyl(b,ink,[x,y+.12*sc,z],up,r*.68,.24*sc)
 cyl(b,silver,[x,y+.22*sc,z],up,r*.36,.18*sc)
 cyl(b,ink,[x,y+.33*sc,z],up,r*.5,.06*sc)
 const r2=.188*sc
 for(const a of [0,Math.PI/3,2*Math.PI/3]){
  const d=V(Math.cos(a),0,Math.sin(a))
  cyl(b,heat,[x,y+.33*sc,z],d,.013*sc,2*r2,10)
 }
 b.put(amber,new T.TorusGeometry(r2,.024*sc,8,36),x,y+.33*sc,z,new T.Quaternion().setFromAxisAngle(cross,Math.PI*.5))
}
function cradle(b,box,c){
 const [x,y,z,w,h,d]=box
 const bottom=y-h/2
 b.slab(ink,x,bottom+.061,z,w-.016,.11,d-.018,.053)
 for(const k of [-1,1]){
  const front=z+k*(d/2-.04)
  b.box(steel,x,bottom+.17,front,w-.07,.135,.072)
  b.box(c,x,bottom+.186,front+k*.034,w*.61,.045,.012)
  for(const f of [-1,1]){
   const a=x+f*(w/2-.073)
   b.box(silver,a,y-.012,front,.094,h-.056,.067)
   b.box(navy,a,y+h/2-.089,front,.112,.14,.078)
   b.box(c,a,y+h/2-.089,front+k*.039,.052,.08,.001)
   b.box(steel,a,y+h/2-.032,z,.105,.055,d-.05)
  }
  for(let i=0;i<6;i++)b.box(silver,x+w*((i-2.5)*.03+.359),bottom+.17,front+k*.036,.018,.071,.006)
 }
 for(let n=-1;n<2;n++)b.box(steel,x+n*w*.30,bottom+.119,z,.058,.064,d-.08)
}
function emitter(p){
 const g=part(p,'M02 / 阀、闭式取样、泵、冲洗口',b=>{
  const [,y,z]=volumes.feed
  cradle(b,volumes.feed,amber)
  between(b,amber,[339.54,y,z],[343.72,y,z],.11)
  ringValve(b,[343,y,z],cross,.189,1.13)
  // Gear motor with fluted housing and a detachable pump head.
  cyl(b,teal,[341.43,y,z],cross,.315,.92)
  for(const [x,r,w,c] of [[340.76,.235,.20,steel],[340.925,.318,.11,ink],[341.92,.345,.11,navy],[342.16,.324,.33,silver],[342.27,.353,.056,amber],[342.43,.21,.15,steel]]){
   cyl(b,c,[x,y,z],cross,r,w)
  }
  for(let i=0;i<22;i++){
   const a=i*Math.PI/11
   cyl(b,0x61c2ce,[341.43,y+.307*Math.cos(a),z+.307*Math.sin(a)],cross,.025,.76,8)
  }
  block(b,341.57,y+.38,z,.56,.23,.33,ice)
  for(const x of [340.91,342.12])b.box(steel,x,y-.32,z,.16,.23,.59)
  for(const [x,c,k] of [[339.99,jade,1],[340.41,ice,-1]]){
   cyl(b,navy,[x,y,z],up,.113,.78)
   cyl(b,white,[x,y+.035,z],up,.139,.48)
   cyl(b,c,[x,y+.06,z],up,.147,.135)
   for(const f of [-1,1])cyl(b,steel,[x,y+.018+f*.29,z],up,.157,.06)
   cyl(b,c,[x,y+.402,z],up,.095,.064)
   between(b,steel,[x,y-.14,z],[x,y-.14,z+.27*k],.033)
   cyl(b,navy,[x,y+.025,z+.273*k],up,.064,.32)
   cyl(b,c,[x,y+.17,z+.273*k],up,.084,.048)
  }
  for(const a of [339.78,340.61,342.55,343.5])collar(b,silver,[a,y,z],cross,.151,true)
  block(b,342.99,y-.017,z+.31,.52,.36,.24,amber)
  for(let i=0;i<5;i++)b.box(ink,342.864+i*.063,y-.036,z+.46,.032,.078,.015)
 })
 plate(g,'P–01   /   M02',[341.55,-6.394,-23.60],.466,.124,1)
 plate(g,'POSEIDON    01',[341.44,-7.378,-23.05],1.026,.099)
 return g
}
function storage(p){
 const g=part(p,'LC-01 / 独立接收、余液回收与液位',b=>{
  const [x,y,z]=volumes.receiver
  cradle(b,volumes.receiver,teal)
  cyl(b,silver,[x-.104,y+.05,z],cross,.297,.81,32)
  for(const k of [-1,1]){
   const a=x-.104+k*.385
   b.put(white,new T.SphereGeometry(.292,26,18).scale(.38,1,1),a,y+.05,z)
   for(const s of [0,.117]){
    cyl(b,s?navy:teal,[a-s*k,y+.05,z],cross,s?.309:.318,s?.062:.04,32)
   }
   b.box(navy,a-k*.114,y-.22,z,.065,.18,.52)
  }
  for(let j=-1;j<=1;j++)b.box(j===0?ice:steel,x-.115,y+.35+j*.001,z+.037*j,.31,.017,.022)
  between(b,amber,[317.84,y,z],[318.08,y,z],.10)
  for(const a of [317.90,318.00])cyl(b,steel,[a,y,z],cross,.139,.048)
  const a=x+.523
  cyl(b,navy,[a,y+.025,z],up,.122,.665)
  cyl(b,teal,[a,y+.02,z],up,.125,.39)
  for(const k of [-1,1])cyl(b,silver,[a,y+.028+k*.256,z],up,.141,.056)
  between(b,silver,[x+.306,y+.04,z],[a,y+.04,z],.043)
  block(b,a,y+.034,z+.238,.294,.333,.123,amber)
  b.box(ink,a,y+.008,z+.334,.22,.225,.023)
  for(let i=0;i<6;i++)b.box(i===5?red:steel,a,y-.077+.036*i,z+.348,.146,.016,.008)
 })
 plate(g,'LC  /  01',[318.545,-8.827,5.101],.403,.115)
 return g
}
function handoff(p){
 const g=part(p,'T / 隔离与可见断口',b=>{
  const [x,y,z]=join
  // A blank and a clear axial break separate the reserved dry segment.
  for(const [level,r,h,c] of [[-.23,.164,.45,amber],[-.35,.21,.12,steel],[-.47,.215,.075,rust],[-.535,.23,.058,bright],
    [-1.04,.24,.06,violet],[-1.12,.21,.105,steel],[-1.45,.161,.6,violet],[-1.797,.21,.07,silver]]){
   cyl(b,c,[x,y+level,z],up,r,h)
  }
  for(const a of [-.41,-1.084])collar(b,silver,[x,y+a,z],up,.208,true)
  b.box(navy,x+.27,y-.403,z,.247,.31,.33)
  b.box(red,x+.391,y-.403,z,.023,.14,.24)
  for(const f of [-1,1]){
   b.box(steel,x+f*.342,y-.78,z-.292,.051,1.70,.076)
   for(const a of [-.106,-1.54]){
    b.box(steel,x,y+a,z-.292,.72,.065,.076)
    b.box(ink,x,y+a,z-.191,.18,.051,.20)
   }
  }
  for(const a of [-1.343,-1.655])cyl(b,navy,[x,y+a,z],up,.165,.049)
  for(const a of [-.32,-.61])collar(b,rust,[x-a,y,z],cross,.169,true)
  for(const a of [.3,.65])collar(b,rust,[x,y,z+a],V(0,0,1),.17,true)
 })
 plate(g,'DRY  /  X02',[322.5,-8.355,-23.434],.237,.092)
 return g
}
export function buildPilot(scene,hall){
 if(hall&&hall.openPilot()!==5)throw Error('M02 穿舱件数量错误')
 const g=group(scene,'POSEIDON / P-01 / 固定试验管')
 const pipe=part(g,'主线 · 原九折段',b=>{
  pilot.slice(1).forEach((p,i)=>{
   const a=pilot[i]
   if(i===0){
    // The upper spigot sits in the sealed water cell. Keep the
    // W06 front plinth and the whole moving trolley on the dry side.
    between(b,silver,a,[344.18,-.88,-26.51],.039)
    between(b,amber,[344.18,-.88,-26.51],p,.096)
    for(const y of [-.83,-1.56,-2.23])collar(b,steel,[344.18,y,-26.51],up,y< -2?.155:.109,true)
   }else if(i===3){
    duct(b,a,[343.72,-6.9,-23.6]);duct(b,[339.54,-6.9,-23.6],p)
   }else if(i===8){
    duct(b,a,[317.4,-8.9,2.37]);duct(b,[317.4,-8.9,3.23],p)
   }else duct(b,a,p)
   bend(b,p)
  })
  between(b,amber,pilotEnd,[317.84,-8.9,4.8],.099)
  collar(b,silver,[317.625,-8.9,4.8],cross,.157,true)
 })
 const feed=emitter(g),receiver=storage(g),blind=handoff(g)
 const drain=part(g,'V2 / 末端隔离阀',b=>{
  const a=volumes.drain.slice(0,3)
  between(b,amber,[317.4,-8.9,2.37],[317.4,-8.9,3.23],.104)
  ringValve(b,a,V(0,0,1),.156,.94)
  block(b,317.4,-9.126,2.8,.395,.195,.427,jade)
 })
 const kit={feed,receiver,drain}
 const sleeve=part(g,'M02 / 穿舱补强、双封和检漏环',b=>{
  const [x,,z]=pilot[0]
  // Through holes, square reinforcing cheeks and separate sealing rings.
  for(const [y,thick,r,w] of [[-.63,.035,.044,.13],[-.702,.116,.046,.43],[-1.8,.205,.104,.42]]){
   const w2=w/2,shape=new T.Shape()
   shape.moveTo(-w2,-w2);shape.lineTo(w2,-w2);shape.lineTo(w2,w2);shape.lineTo(-w2,w2);shape.closePath()
   const hole=new T.Path()
   hole.absarc(0,0,r,0,Math.PI*2,true);shape.holes.push(hole)
   b.put(steel,new T.ExtrudeGeometry(shape,{depth:thick,bevelEnabled:false}).rotateX(-Math.PI/2),x,y-thick/2,z)
  }
  for(const [y,r,c] of [[-1.673,.098,rust],[-1.936,.157,silver],[-1.983,.149,ice],[-2.02,.155,rust]]){
   b.put(c,new T.TorusGeometry(r,.018,10,36).rotateX(Math.PI/2),x,y,z)
  }
  for(const i of [-1,1])for(const j of [-1,1])cyl(b,navy,[x+i*.164,-1.81,z+j*.164],up,.023,.26,6)
 })
 const hangers=part(g,'P-01 / 偏心吊座、横撑与快拆基准',b=>{
  // Inboard from B1. Vertical outriggers at the edges of the pump
  // would cut into the original two-metre inspection allowance.
  for(const x of [339.64,343.62]){
   b.box(steel,x,-4.08,-23.28,.136,4.37,.15)
   for(const y of [-1.95,-6.22]){
    b.box(navy,x,y,-23.28,.294,.108,.35)
    b.box(rust,x,y+(y< -4?.057:-.057),-23.28,.233,.035,.215)
   }
   for(let i=0;i<4;i++)b.box(silver,x,-2.46-.98*i,-23.28,.183,.102,.19)
  }
  b.beam(steel,[339.64,-4.2,-23.28],[343.62,-2.05,-23.28],.11)
  b.beam(steel,[339.64,-2.05,-23.28],[343.62,-4.2,-23.28],.11)
  b.beam(navy,[322.5,-6.18,-23.22],[339.64,-6.18,-23.22],.13)
  b.box(steel,322.50,-1.966,-19.51,.62,.152,.57)
  for(const x of [322.33,322.67])b.beam(steel,[x,-1.93,-19.51],[x,-6.19,-23.22],.105)
  for(const x of [323.28,327.09,330.9,334.71,338.5]){
   b.beam(steel,[x,-6.18,-23.22],[x,-6.86,-23.6],.072)
   collar(b,steel,[x,-6.9,-23.6],cross,.168)
  }
  // LC-01 supports are tied to the fixed deck. V2 has its own shoe.
  b.box(navy,317.84,-6.48,5.37,.2,.13,.23)
  b.box(navy,319.29,-5.81,5.28,.22,.13,.24)
  for(const [x,y,z] of [[317.84,-6.47,5.37],[319.29,-5.81,5.28]]){
   b.beam(steel,[x,y,z],[x,-8.36,4.89],.102)
   b.box(silver,x,-8.408,4.86,.195,.094,.38)
   b.box(teal,x,-8.373,4.86,.202,.031,.39)
  }
  b.beam(steel,[317.84,-8.36,4.89],[317.4,-8.49,2.8],.097)
  b.beam(navy,[317.84,-6.49,5.37],[317.4,-8.49,2.8],.076)
  b.box(steel,317.4,-8.52,2.8,.235,.114,.354)
 })
 // Tool stays within the reviewed horizontal footprint at every stroke.
 const sliders=[]
 for(const [id,[x,y,z,w,h,d]] of Object.entries(volumes)){
  if(!kit[id])continue
  for(const k of [-1,1]){
   const m=new T.Mesh(new T.BoxGeometry(.039,1,.045),new T.MeshStandardMaterial({color:silver}))
   m.position.set(x+k*(w/2-.069),y+h/2,z-.12*d)
   m.name=id+' / 夹具伸杆'
   sliders.push({m,id,y:y+h/2});g.add(m)
  }
 }
 function adjust(t){
  for(const [k,obj] of Object.entries(kit))obj.position.y=-stroke[k]*t
  for(const {m,id,y} of sliders){
   m.scale.y=.019+stroke[id]*t;m.position.y=y-m.scale.y/2
  }
 }
 function lamp(parent,x,y,z,w,h,d){
  const o=new T.Mesh(new T.BoxGeometry(w,h,d),new T.MeshBasicMaterial({color:ice}))
  o.position.set(x,y,z);parent.add(o);return o
 }
 const v1=lamp(feed,343,-6.902,-23.122,.306,.042,.014)
 const v2=lamp(drain,317.4,-9.118,3.02,.225,.066,.014)
 const level=Array.from({length:6},(_,i)=>lamp(receiver,319.163,-8.977+i*.036,5.16,.146,.017,.009))
 const meter=lamp(feed,341.57,-6.508,-23.43,.4,.072,.018)
 const trace=group(g,'流向示踪 / 仅显示');trace.userData.indicator=true
 const beads=Array.from({length:12},()=>{const o=new T.Mesh(new T.SphereGeometry(.173,14,9),new T.MeshBasicMaterial({color:bright}));trace.add(o);return o})
 function sync({b,j,g:q,alarm}){
  adjust(q.stroke)
  const stop=!!j?.hold||alarm
  for(const [o,on] of [[v1,q.v1],[v2,q.v2],[meter,q.pump]])o.material.color.setHex(stop?red:on?jade:amber)
  level.forEach((o,i)=>o.material.color.setHex(alarm==='full'?red:(b.received+b.pending)/spec.tank>i/6?jade:steel))
  trace.visible=!!b.line||!!q.flush
  if(trace.visible)beads.forEach((o,i)=>{
   const front=q.flush?1:Math.min(1,(b.pending+b.line)/spec.fill)
   const back=q.flush?0:front-b.line/spec.fill
   const u=((j.t*spec.rate/spec.fill+i/beads.length)%1)
   o.visible=(u>back&&u<front&&u>.045)
   o.position.set(...routePoint(u*spoolLength))
   o.material.color.setHex(stop?red:q.flush?ice:bright)
  })
 }
 g.traverse(o=>o.layers.enable(31))
 adjust(0);trace.visible=false
 return {root:g,pipe,blind,sleeve,hangers,trace,sliders,...kit,adjust,sync}
}
