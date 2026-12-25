import {C,P,group,box,shaft,tube,line,disc,hoop,ann,pack,pane,volume,title} from '../flow-045/kit.js'
import {industrial as I,ports} from './plan.js'
const U=[0,1,0],Z=[0,0,1],amber=0xff9c3a
const beams=(p,a,b,r=.18)=>tube(p,C.steel,a,b,r)
function vessel(p,x,c){
 const g=group(p,x,-.83,-1.5)
 shaft(g,C.navy,[0,0,0],U,8.6,2.38,false,32)
 for(let i=0;i<14;i++){
  const q=group(g);q.rotation.y=i*2*P/14
  box(q,i%7===0?c:C.steel,0,0,2.36,.88,7.5,.22)
  box(q,C.edge,0,.68,2.51,.6,4.8,.14)
 }
 for(const y of [-4.2,-2.8,2.95,4.22])shaft(g,y>3?C.white:C.ink,[0,y,0],U,.42,2.82,false,32)
 for(const y of [-2.4,2.58])shaft(g,c,[0,y,0],U,.16,2.72,true,32)
 shaft(g,C.navy,[0,4.67,0],U,.55,2.19,false,32)
 shaft(g,c,[0,5,0],U,.15,1.48,true,32)
 shaft(g,C.ink,[0,5.16,0],U,.24,1.24,false,32)
 for(const s of [-1,1]){
  line(g,[[s*.73,5.24,0],[s*.73,5.82,0],[s*.73,5.82,-4.9],[s*.73,-4,-4.9]],C.edge,.25)
  box(g,C.orange,s*2.94,-3.84,0,.56,1.83,1.2)
 }
}
function machinery(g){
 for(const x of [-10,0,10])vessel(g,x,x?C.lab:C.clean)
 box(g,C.steel,0,-5.52,-1.4,32,.76,11.5)
 for(const x of [-14,-5,5,14])for(let j=-1;j<=1;j++){
  box(g,C.navy,x,-4.18,j*2.36,1.8,2.15,2.02)
  box(g,C.orange,x,-3.99,1+j*2.36,1.12,.19,.064)
 }
 // Sealed transfer line and independent control gallery.
 for(const z of [-9,-8])line(g,[[-15,-4,z],[15,-4,z]],C.lab,.2)
 for(let i=-8;i<=8;i++)box(g,C.steel,i*1.84,-3.66,-8.5,.36,.14,2.17)
 box(g,C.ink,0,1.68,7.45,32.4,.57,4.8)
 box(g,C.navy,0,3.85,5.23,32.4,4.2,.26)
 for(let i=-6;i<=6;i++){
  const x=2.46*i
  box(g,C.steel,x,2.7,5.94,2.22,1.32,.97)
  box(g,C.mint,x,3.28,6.41,1.88,.39,.14,true).rotation.x=-.4
  box(g,C.steel,x,2.76,9.68,.10,1.62,.10)
 }
 for(const y of [2.66,3.55])box(g,C.mint,0,y,9.68,32,.088,.087)
 box(g,C.mint,0,2,8.56,32,.06,.12,true)
 title(g,'CONTROL     /     01',[0,4.7,5.41],8,1.08,'#102332','#89f1d0')
}
function hull(g){
 for(const s of [-1,1]){
  for(const x of [-12,0,12]){
   const p=group(g,x,0,12.39*s);if(s<0)p.rotation.y=P
   box(p,C.navy,0,-.15,0,11.22,12.88,1.01)
   for(const k of [-1,1]){
    box(p,C.white,0,4.61*k,.13,10.63,3.05,.76)
    box(p,amber,0,3.59*k,.545,10.56,.58,.088)
    box(p,C.steel,k*4.69,0,.29,1.16,5.78,.48)
    for(let j=-2;j<=2;j++)box(p,C.edge,k*4.69,j*.81,.57,.69,.23,.06)
   }
   if(x){
    for(let j=-4;j<=4;j++)box(p,C.steel,j*.83,-.15,.53,.49,4.63,.087).rotation.y=.26
    box(p,C.clean,0,2.64,.56,7.5,.107,.056,true)
   }else{
    title(p,'DEMETER',[0,.72,.60],7.95,1.32,'#142538','#fff3da')
    title(p,'RESERVED    /    01',[0,-.71,.60],7.74,.95,'#142538','#ffb458')
   }
  }
  for(let j=-4;j<=4;j++){
   const z=j*2.63
   box(g,C.steel,s*17.4,0,z,.64,11.89,2.37)
   for(let k=-1;k<=1;k++)box(g,k?C.white:amber,s*17.76,k*3.67,z,.23,3.35,2.24)
  }
 }
 for(let i=-3;i<=3;i++)for(let j=-2;j<=2;j++){
  const x=i*4.86,z=4.78*j
  box(g,C.navy,x,7.21,z,4.78,.64,4.68)
  box(g,(i+j)%5?C.white:C.steel,x,7.58,z,4.46,.31,4.45)
  if(j===0)box(g,amber,x,7.75,z,4.51,.04,.48)
  else if(i%2===0)for(let k=-2;k<=2;k++)box(g,C.steel,x+k*.62,7.76,z,.37,.055,2.73)
 }
 for(const x of [-12.6,8.65]){
  const ap=group(g,x,7.69,-8)
  for(const [y,c,r,d] of [[0,C.ink,1.81,.26],[.16,C.lab,1.53,.09],[.222,C.navy,1.34,.055]])shaft(ap,c,[0,y,0],U,d,r)
 }
}
function brace(p,b){
 const [x,y,z,w,h,l]=b,g=group(p,x,y,z)
 for(const s of [-1,1])for(const t of [-1,1])
  box(g,C.steel,s*(w/2-.26),t*(h/2-.265),0,.445,.43,l)
 for(let i=0;i<9;i++){
  const z1=-l/2+i*4,k=i%2?1:-1
  for(const t of [-1,1]){
   tube(g,C.edge,[t*.88,-k*1.22,z1],[t*.88,k*1.22,z1+4],.169)
   tube(g,C.navy,[t*.88,k*1.22,z1],[-t*.88,k*1.22,z1+4],.16)
  }
  box(g,i%3===0?C.orange:C.ink,0,0,z1+.28,2.35,2.88,.5)
 }
 box(g,C.orange,0,0,l/2-.3,2.39,3,.6)
}
export function moduleStudy(parent){
 const root=group(parent),body=group(root,...I.plant.slice(0,3)),shell=group(body),frame=group(body),inside=group(body),bridge=group(root),guide=group(root)
 box(frame,C.navy,0,-7.14,0,35.7,1.48,25.42)
 for(const x of [-17.4,-5.97,5.97,17.4]){
  for(const s of [-1,1]){
   box(frame,C.ink,x,0,12.34*s,.92,14.38,1.03)
   box(frame,C.orange,x,-1.67,12.78*s,.41,6.4,.19)
   for(const y of [-6.32,6.32])box(frame,C.edge,x,y,12.43*s,1.07,.89,.98)
  }
 }
 for(const s of [-1,1]){
  box(frame,C.edge,17.2*s,-6.29,0,.91,.91,24.44)
  for(const x of [-11,11])box(frame,C.steel,x,-7.29,s*11.99,4.08,1.4,2.01)
 }
 brace(bridge,I.fore);brace(bridge,I.aft)
 hull(shell);machinery(inside)
 for(const q of [frame,shell,bridge,inside])pack(q)
 volume(guide,I.plant,C.lab,.047,true)
 volume(guide,I.service,C.violet,.15,true)
 for(const key of ['fore','aft'])volume(guide,I[key],C.violet,.081,true)
 return {root,body,bridge,guide,shell,frame,inside,show(mode=0,extra=false){
  shell.visible=mode===0;inside.visible=mode===1;bridge.visible=mode!==1
  guide.visible=extra||mode===2
 }}
}
export function passages(p,keys=['crew','exit','cargo']){
 const colors={crew:C.clean,exit:C.violet,cargo:C.lab},g=group(p)
 for(const k of keys){
  const path=ports[k],r=k==='cargo'?.71:1.39,c=colors[k]
  for(let j=1;j<path.length;j++){
   const a=path[j-1],b=path[j],delta=b.map((v,i)=>v-a[i])
   tube(g,C.steel,a,b,r,false,12)
   const u=new Array(3).fill(0),n=delta.findIndex(v=>v!==0)
   u[n]=1
   const len=Math.abs(delta[n])
   for(let i=0;i<=Math.ceil(len/3);i++){
    const t=(i+.12)/(Math.ceil(len/3)+.24)
    shaft(g,i===0||i===Math.ceil(len/3)?c:C.ink,a.map((v,n)=>v+delta[n]*t),u,.23,r*1.07,false,12)
   }
   line(g,[a,b],c,.12,true)
  }
 }
 return pack(g)
}
