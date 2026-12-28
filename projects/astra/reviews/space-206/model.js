import {T,C,group,box,tube,ball,line,ann,hoop,pack,volume,cam,pane,title} from '../flow-045/kit.js'
import {label,tech,stencil} from '../zeus-050/model.js'
import {bridge} from '../../olympus/bridge.js'
import {full} from '../apollo-205/model.js'
import {fitted} from '../expansion-046/section.js'
import {points} from '../../olympus/crossLine.js'
import {fore} from '../../olympus/foreStructure.js'
import {category,allocation,fit} from './design.js'
export {T,C,group,box,tube,ball,line,ann,hoop,pack,volume,cam,pane,title,label,tech,stencil}
export const {ink,navy,steel,edge,white,light,orange,clean:blue,mint,lab:gold,violet,drain:red,dark}=C
export const pi=Math.PI,rad=pi/24,sg=[-1,1],cream=0xe6daca,brass=0xac7353
export function floor(g,w,d,col=steel){
 box(g,ink,0,-.18,0,w+.18,.26,d+.18)
 const a=Math.ceil(w/2),b=Math.ceil(d/2)
 for(let j=0;j<a;j++)for(let k=0;k<b;k++)box(g,col,w*((j+.5)/a-.5),-.03,d*((k+.5)/b-.5),w/a-.032,.06,d/b-.032)
 for(const s of sg)box(g,orange,0,-.14,s*(d/2+.11),w+.2,.08,.08)
}
export function lamp(g,x,y,z,l,night=false){
 box(g,ink,x,y,z,l+.15,.14,.31)
 box(g,steel,x,y-.06,z,l,.10,.25)
 box(g,night?0x58718b:0xfff0ca,x,y-.12,z,l-.1,.035,.18,true)
 for(const s of sg)box(g,navy,x+s*(l*.4),y+.09,z,.08,.1,.34)
}
export function seat(g,x,z,yaw=0,c=navy){
 const f=group(g,x,0,z);f.rotation.y=yaw
 box(f,dark,0,.06,0,.52,.09,.53)
 box(f,steel,0,.27,0,.22,.4,.24)
 box(f,c,0,.5,0,.65,.15,.6)
 box(f,c,0,.82,.26,.63,.68,.12).rotation.x=.09
 box(f,brass,0,1.13,.29,.53,.076,.085)
 for(const d of sg)box(f,ink,.33*d,.66,.016,.08,.11,.5)
}
export function input(g,x,z,d=1){
 const a=group(g,x,0,z);if(d<0)a.rotation.y=pi
 for(const k of sg)box(a,ink,k*.69,.46,0,.18,.86,.65)
 box(a,edge,0,.88,0,1.88,.12,.9)
 box(a,ink,0,.96,.15,1.51,.055,.39)
 const f=group(a,0,1.27,-.26);f.rotation.x=-.28
 box(f,navy,0,0,0,1.78,.72,.12)
 box(f,0x041520,0,0,.068,1.64,.61,.04)
 for(let j=0;j<3;j++){
  box(f,mint,-.50,.19-j*.11,.092,.48-.09*j,.028,.016,true)
  box(f,j===1?gold:blue,.61,.19-j*.11,.092,.19,.032,.016,true)
 }
 for(let j=0;j<12;j++){
  const h=.09+.28*(1+Math.sin(j*1.53+x))*.5
  box(f,j%5?blue:gold,-.15+j*.052,-.22+h/2,.097,.029,h,.01,true)
  box(a,j===10?red:edge,-.64+j*.11,1,.16,.084,.016,.11,true)
 }
 box(a,red,.79,1.01,.2,.12,.12,.14,true)
 seat(a,0,1.0)
}
function hologram(g,x,z){
 const a=group(g,x,0,z)
 for(const [r,y,h,c] of [[1.3,.17,.32,ink],[.95,.53,.56,steel],[1.56,.88,.19,navy],[1.46,.99,.04,blue],[1.36,1.02,.04,ink]])tube(a,c,[0,y-h/2,0],[0,y+h/2,0],r,c===blue,48)
 const gl=group(a,0,1.85,0)
 gl.rotation.y=-.28
 tube(gl,mint,[-1.64,0,0],[1.59,0,0],.068,true)
 for(const s of sg){
  hoop(gl,blue,s*.57,.53,.032,true)
  for(let j=0;j<4;j++)tube(gl,blue,[s*.57,0,0],[s*.57,.52*Math.cos(j*pi/2),.52*Math.sin(j*pi/2)],.013,true)
  box(gl,mint,s*1.13,0,0,.5,.20,.26,true)
 }
 for(const d of sg)box(gl,orange,0,-.28,.32*d,.54,.04,.18,true)
}
export function deck(g,k){
 if(k===2){
  const q=bridge(g)
  q.update({y:30,open:0},false,[{rotation:{x:0}},{rotation:{x:0}}],[false,false],'待机','待机')
  q.room.traverse(o=>{if(o.isMesh&&((o.scale.x>10&&o.position.y>1.72)||(o.scale.x>10&&o.position.z>8.6)))o.visible=false})
  return
 }
 const big=k===0,w=big?23:13,d=big?18:16
 floor(g,w,d)
 const xf=-w/2
 for(const s of sg){
  box(g,steel,0,.56,s*(d/2-.1),w,1.12,.16)
  box(g,navy,0,1.13,s*(d/2-.1),w,.1,.2)
  box(g,blue,0,.22,s*(d/2-.22),w,.045,.035,true)
  for(let j=0;j<(big?6:4);j++){
   const x=xf+1.5+j*(big?3.85:3.24)
   box(g,ink,x,1.5,s*(d/2-.12),.25,3,.38)
   box(g,edge,x,2.95,s*(d/2-.92),.22,.2,1.8)
   lamp(g,x,2.78,s*(d/2-1.62),2.2)
   box(g,white,x,.83,s*(d/2-.32),.16,.97,.06)
  }
  for(const x of (big?[-6.8,-4.54,.8,3.06]:[-4.4,-2.22,.26,2.44]))input(g,x,s*(big?5.7:4.75),-s)
  for(const k of sg)box(g,k<0?edge:mint,0,.018,s*((big?3.05:2.34)+k*.64),w-1.4,.026,.055,true)
  if(big){
   const z=s>0?4.5:-4.55
   box(g,navy,9.5,1.68,z,3.98,3.36,4)
   box(g,ink,9.5,3.37,z,3.45,.09,3.53)
   box(g,edge,9.5,1.29,z-s*2.04,2.2,2.58,.15)
   for(const j of sg){
    box(g,steel,9.5+j*.45,1.17,z-s*2.14,.87,2.32,.12)
    box(g,j<0?mint:gold,9.5+j*.98,1.26,z-s*2.15,.055,2.31,.06,true)
   }
   lamp(g,9.5,2.7,z-s*2.29,2)
   stencil(g,s>0?'L01':'L01-B',9.5,3.44,z,2.11,.72,s>0?mint:gold)
   for(const j of sg)box(g,orange,9.5+j*1.83,3.41,z,.11,.045,3.66)
   continue
  }
  const end=w/2-.19
  for(const k of sg)box(g,edge,end,1.38,s*(3.2+k*1.05),.38,2.76,.29)
  box(g,ink,end,2.62,s*3.2,.4,.4,2.24)
  box(g,mint,end-.23,2.57,s*3.2,.04,.07,1.74,true)
  for(const k of sg)box(g,steel,end,1.2,s*(3.2+k*.47),.24,2.4,.9)
 }
 if(big){
  for(const s of sg)box(g,edge,xf,s*1.48+1.61,0,.34,.26,d)
  box(g,pane(0x72cafd,.095),xf,1.55,0,.08,2.97,d)
  for(let k=-3;k<=3;k++)box(g,navy,xf,1.55,k*2.96,.29,3.1,.15)
  hologram(g,-4.5,0)
  stencil(g,'PM-E',-3.5,.029,2.65,.76,.32,gold)
  box(g,ink,-3.5,.79,4.17,.69,1.58,.43)
  box(g,orange,-3.5,1.26,3.93,.57,.45,.053,true)
  for(let i=0;i<3;i++)box(g,light,-3.66+i*.16,1.22,3.88,.075,.18,.04,true)
  for(const d of sg){
   box(g,ink,-8.8,.44,d*6,1.31,.88,3.58)
   box(g,steel,-8.8,.92,d*6,1.41,.12,3.74)
   for(let j=0;j<8;j++)box(g,j===1?gold:blue,-8.8,1.02,d*(4.56+j*.4),.92,.06,.13,true)
  }
  for(const s of sg){
   box(g,navy,1.4,.09,.99*s,3.4,.18,1.55)
   seat(g,1.82,s*.97,pi/2,s<0?brass:steel)
   const c=group(g,.92,0,s*.97);c.rotation.y=pi/2
   box(c,ink,0,.56,0,1.37,1.05,.34)
   box(c,blue,0,1.11,0,1.16,.035,.26,true)
   for(const x of [-8.8,6.2])box(g,orange,x,.012,s*3.05,.22,.02,1.5)
  }
  stencil(g,'OLYMPUS   /   02',5.23,.03,0,3.44,.62,white,-pi/2)
 }else{
  hologram(g,-1,0)
  for(const s of sg)seat(g,-1+s*2.1,0,s*pi/2)
  box(g,navy,xf,1.44,0,.22,2.88,d)
  for(let j=-2;j<=2;j++){
   box(g,steel,xf+.18,1.35,2.6*j,.44,2.65,2.2)
   box(g,ink,xf+.44,1.56,2.6*j,.11,1.67,1.88)
   for(let n=0;n<5;n++)box(g,n%2?mint:blue,xf+.505,1.01+n*.26,2.6*j,.05,.044,1.25-n*.16,true)
  }
  stencil(g,'OPS   /   01',3.25,.032,0,2.16,.46,mint,-pi/2)
 }
 pack(g)
 tech(g,0,big?-1.1:2.65,.015,big?-3.04:-2.3,.42)
 tech(g,4,big?-5.22:-2.2,.015,big?3.06:2.3,-1)
}
export function house(g,k){
 const n=k===1?3:4,w=12/n,night=k===2
 floor(g,12,16,night?ink:steel)
 for(const d of sg){
  box(g,navy,0,.1,d*7.58,12,.2,.77)
  for(let j=0;j<12;j++){
   box(g,j%3?steel:edge,-5.5+j,.59,d*7.67,.93,.97,.52)
   box(g,j%2?orange:blue,-5.5+j,1.02,d*7.38,.54,.05,.05,true)
  }
  box(g,night?navy:white,0,1.1,7.19*d,12,2.2,.14)
  for(let j=0;j<=n;j++)box(g,night?navy:0x889aaa,-6+j*w,1.05,d*4.73,.15,2.1,4.93)
  for(let j=0;j<n;j++){
   const x=-6+(j+.5)*w
   for(const s of sg){
    box(g,navy,x+s*(w+1.2)/4,.77,d*2.33,(w-1.2)/2,1.54,.15)
    box(g,night?blue:gold,x+s*.65,.37,d*2.24,.054,.61,.05,true)
   }
   box(g,edge,x,2.42,d*2.33,1.48,.2,.2)
   box(g,steel,x-w*.5+.76,.25,d*5.43,1.12,.44,2.35)
   box(g,night?steel:cream,x-w*.5+.76,.54,d*5.43,1.08,.16,2.30)
   box(g,j%2?0x297e89:0x3a5e88,x-w*.5+.76,.66,d*5.13,1.06,.09,1.55)
   box(g,white,x-w*.5+.76,.69,d*6.25,.79,.12,.37)
   box(g,brass,x+w*.5-.54,.42,d*6.53,.78,.81,1)
   box(g,cream,x+w*.5-.6,.87,d*6.52,1,.09,1.1)
   box(g,ink,x+w*.5-.58,1.14,d*6.9,.65,.44,.09)
   box(g,night?ink:blue,x+w*.5-.58,1.14,d*6.84,.54,.32,.02,true)
   box(g,steel,x+w*.5-.49,1.11,d*3.31,.69,2.2,1.18)
   box(g,navy,x+w*.5-.49,1.3,d*2.69,.41,.075,.036)
   lamp(g,x,2.85,d*6.81,1.8,night)
   box(g,ink,x-w*.5+.31,1.38,d*6.9,.24,.23,.28)
   box(g,night&&j===1?gold:cream,x-w*.5+.31,1.34,d*6.74,.18,.11,.09,true)
  }
  box(g,mint,0,.03,d*2.13,12,.033,.052,true)
 }
 stencil(g,'A   /   08',-4.6,.024,0,1.88,.56,white)
 pack(g);tech(g,0,1,0,.1,.9);tech(g,6,2,0,-.59,-1)
}
export function commons(g,k){
 floor(g,12,16)
 for(const d of sg){
  box(g,edge,0,.63,d*7.62,12,1.26,.45)
  for(const s of sg){
   lamp(g,s*3,2.82,d*6.65,4.5)
   for(const x of [s*1.43,s*4.41]){
    if(k===1){input(g,x,d*5.78,-d);continue}
    box(g,ink,x,.41,d*4.9,.57,.82,.59)
    box(g,cream,x,.87,d*4.9,1.93,.12,1.16)
    for(const i of sg)for(const j of sg){
     seat(g,x+i*.52,d*4.9+j*1.1,j<0?pi:0)
     tube(g,white,[x+i*.48,.94,d*4.9+j*.32],[x+i*.48,.97,d*4.9+j*.32],.174)
     box(g,orange,x+i*.76,1.03,d*4.9+j*.31,.12,.2,.12)
    }
   }
   box(g,navy,s*5.81,1.4,d*6.6,.19,2.8,2.16)
   box(g,steel,s*4.89,.51,d*6.98,1.91,1,.67)
  }
  box(g,mint,0,.015,d*2.25,12,.022,.077,true)
 }
 stencil(g,k===1?'SHIFT   /   B':'R01   /   A',3.91,.03,0,2.36,.6)
 pack(g)
 for(const [j,x,z]of [[0,-3,1.08],[5,-2.2,1.72],[8,1,-1.1]])tech(g,j,x,0,z,x)
 if(k===2)for(let i=0;i<6;i++)tech(g,i,-4+i*1.6,0,-2.73,.07)
}
