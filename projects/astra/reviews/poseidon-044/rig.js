// A dry exhibit. No actuators, fluid simulation, or ship commands.
import * as T from 'three'
import {group,part,ink,navy,steel,silver,white,rust,ice,jade} from '../hades-043/structure.js'
import {pilot,takeoff,pilotEnd,join,volumes,stroke,swept,service} from './plan.js'
import {volume,V} from '../hades-043/illustration.js'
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
   b.box(c,a,y+h/2-.089,front+k*.04,.052,.08,.001)
   b.box(steel,a,y+h/2-.032,z,.105,.055,d-.05)
  }
  for(let i=0;i<6;i++)b.box(silver,x+w*((i-2.5)*.03+.359),bottom+.17,front+k*.038,.018,.071,.006)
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
export function rig(scene){
 const g=group(scene,'POSEIDON / 固定试验管 / 评审')
 const pipe=part(g,'主线 · 原九折段',b=>{
  pilot.slice(1).forEach((p,i)=>{
   const a=pilot[i]
   if(i===3){
    duct(b,a,[343.72,-6.9,-23.6]);duct(b,[339.54,-6.9,-23.6],p)
   }else if(i===8){
    duct(b,a,[317.4,-8.9,2.37]);duct(b,[317.4,-8.9,3.23],p)
   }else duct(b,a,p)
   bend(b,p)
  })
  between(b,amber,pilotEnd,[317.84,-8.9,4.8],.099)
  collar(b,silver,[317.625,-8.9,4.8],cross,.157,true)
  // These marks locate the sleeve. They are not an opening in M02.
  for(const y of [-.76,-1.898,-2.23])collar(b,white,[344.18,y,-26.51],up,.174,true)
 })
 const branch=part(g,'X02 / 干式预留',b=>{
  const [,a,end]=takeoff
  duct(b,[322.50,-8.67,-23.60],a,violet,.159)
  bend(b,a,violet,.176)
  duct(b,a,[322.50,-10.3,-41.80],violet,.162,1.56)
  for(const z of [-24.68,-28.30,-32.0,-36.0,-39.5,-41.535])collar(b,steel,[322.50,-10.3,z],V(0,0,1),.238,true)
  cyl(b,navy,[end[0],end[1],-41.81],V(0,0,1),.251,.21)
  cyl(b,violet,[end[0],end[1],-41.946],V(0,0,1),.27,.091)
 })
 const feed=emitter(g),receiver=storage(g),blind=handoff(g)
 const drain=part(g,'V2 / 末端隔离阀',b=>{
  const a=volumes.drain.slice(0,3)
  between(b,amber,[317.4,-8.9,2.37],[317.4,-8.9,3.23],.104)
  ringValve(b,a,V(0,0,1),.156,.94)
  block(b,317.4,-9.126,2.8,.395,.195,.427,jade)
 })
 const kit={feed,receiver,drain},shell=group(g,'抽换余量')
 for(const k of Object.keys(kit)) volume(shell,swept(k),'#59e3c0',.084)
 const ref=group(g,'原规划对比'),future=group(g,'其他介质接口')
 volume(ref,volumes.old,'#ff797e',.19,true)
 volume(future,volumes.grey,'#9bd4ff',.12)
 volume(future,volumes.clean,'#7de8bb',.12)
 const keep=group(g,'1.30 m 检修参考')
 for(const [i,a] of pilot.slice(0,-1).entries()){
  const b=pilot[i+1]
  volume(keep,[...a.map((v,k)=>(v+b[k])/2),...a.map((v,k)=>Math.abs(v-b[k])+service)],'#ffbf76',.049)
 }
 return {g,keep,ref,future,shell,pipe,branch,blind,...kit,
  adjust(amount){for(const [k,obj] of Object.entries(kit))obj.position.y=-stroke[k]*amount}}
}
