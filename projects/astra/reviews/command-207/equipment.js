import {T,C,group,box,tube,ball,line,pack,css,pane,mat} from '../flow-045/kit.js'
import {person} from '../../olympus/gaiaPerson.js'
import {prefix} from './design.js'
export {T,C,group,box,tube,ball,line,pack,css,pane,mat}
export const {ink,navy,steel,edge,white,orange,clean,mint,lab:gold,light,violet,dark}=C
export const pi=Math.PI,both=[-1,1],coal=0x111923,slate=0x334654,alu=0x96a7ae,paper=0xdee2d8
const cache=new Map()
export function texture(key,w,h,draw){
 if(cache.has(key))return cache.get(key)
 const can=document.createElement('canvas');can.width=w;can.height=h
 const ctx=can.getContext('2d');draw(ctx,w,h)
 const t=new T.CanvasTexture(can);t.colorSpace=T.SRGBColorSpace;t.anisotropy=4
 const m=new T.MeshBasicMaterial({map:t,side:T.DoubleSide});cache.set(key,m);return m
}
const plane=new T.PlaneGeometry()
export function face(g,m,x,y,z,w,h,rx=0,ry=0){
 const f=new T.Mesh(plane,m);f.position.set(x,y,z);f.scale.set(w,h,1);f.rotation.set(rx,ry,0,'YXZ');g.add(f);return f
}
export function nameplate(g,s,x,y,z,w,h,c,rx=0,ry=0){
 const m=texture(s+c,640,96,(a,b,d)=>{
  a.fillStyle='#0b1723';a.fillRect(0,0,b,d)
  a.fillStyle=css(c);a.fillRect(0,0,10,96);a.font='bold 60px monospace';a.textAlign='center';a.fillText(s,b/2,70,b-30)
 })
 return face(g,m,x,y,z,w,h,rx,ry)
}
export const cyl=(p,c,x,y,z,r,h,lit=false,n=20)=>tube(p,c,[x,y-h/2,z],[x,y+h/2,z],r,lit,n)
export function ring(p,c,x,y,z,r,w=.01,pitch=0){
 const m=new T.Mesh(new T.TorusGeometry(r,w,6,48),mat(c,true))
 m.position.set(x,y,z);m.rotation.x=pitch;p.add(m);return m
}
function display(r){
 return texture('display'+r.i,640,272,(a,w,h)=>{
  const c=css(r.color),id=r.i
  const grad=a.createLinearGradient(0,0,0,h);grad.addColorStop(0,'#0c2639');grad.addColorStop(1,'#02111b')
  a.fillStyle=grad;a.fillRect(0,0,w,h)
  const f=(x,y,w,h,b=c)=>{a.fillStyle=b;a.fillRect(x,y,w,h)}
  const path=(pts,b=c,l=3)=>{a.strokeStyle=b;a.lineWidth=l;a.beginPath();pts.forEach(([x,y],i)=>i?a.lineTo(x,y):a.moveTo(x,y));a.stroke()}
  const circle=(x,y,r,b=c,start=0,end=2*pi,l=2)=>{a.strokeStyle=b;a.lineWidth=l;a.beginPath();a.arc(x,y,r,start,end);a.stroke()}
  for(let i=0;i<32;i++)f(i*20,42,1,206,'#193847')
  for(let i=0;i<11;i++)f(0,42+i*20,w,1,'#193847')
  f(0,0,w,5);f(0,39,w,2);f(0,252,w,2)
  a.font='bold 21px monospace';a.fillStyle='#e9f7ff';a.fillText('OLY  /  '+prefix(r.i)+'    '+r.code,14,29)
  a.font='16px monospace';a.fillStyle=c;a.fillText('SIM     ◇     207',451,27)
  for(let i=0;i<8;i++){
   let y=61+i*23
   f(480,y,137,9,'#28495c');f(480,y,30+Math.sin(id+i*2)*30+55,9,i===4?'#ffbf78':c)
   for(let k=0;k<3;k++)f(438+k*10,y,6,8,k===i%3?c:'#33536b')
  }
  const drawDial=(x,y,R)=>{
   for(let i=0;i<4;i++)circle(x,y,R*(1-i*.22),i===0?c:'#457287')
   for(let j=0;j<32;j++){
    let t=j*pi/16
    path([R-3,R+5+(j%4?0:8)].map(b=>[x+b*Math.sin(t),y+b*Math.cos(t)]),c,2)
   }
   circle(x,y,R-8,c,id*.7,id*.7+1.46,7)
   path([[x-R,y],[x+R,y]],'#618293',2);path([[x,y-R],[x,y+R]],'#618293',2)
  }
  if([0,3,4,14].includes(id)){
   drawDial(194,144,89)
   for(let u=0;u<6;u++){f(20,71+u*27,u%2?29:53,3);f(363,71+u*27,34,3)}
   if(id===0||id===3)path([[109,121],[163,133],[190,157],[215,138],[283,159]],'#ffc582',5)
   else for(let j=1;j<8;j++)f(191+Math.sin(j*7)*j*10,143+Math.cos(j*2)*j*10,6,6,'#ffd096')
  }else if([1,5,15].includes(id)){
   for(let i=0;i<5;i++){a.beginPath();a.ellipse(206,146,50+i*35,18+i*12,-.27,0,2*pi);a.strokeStyle=i===2?c:'#5286a2';a.lineWidth=i===2?4:2;a.stroke()}
   path([[21,225],[96,170],[195,160],[282,83],[402,80]],'#ffb452',3)
   for(let [x,y]of [[96,170],[195,160],[282,83],[402,80]])circle(x,y,8,c)
  }else if([2,8,11].includes(id)){
   for(let j=0;j<3;j++){drawDial(85+j*133,124,46);f(36+j*133,200,96,10);f(36+j*133,222,58+j*14,4)}
  }else if([9,7,10,13].includes(id)){
   for(let j=0;j<5;j++)for(let k=0;k<3;k++){f(24+78*j,65+58*k,65,41,'#25516b');f(24+78*j,65+58*k,6,41,j===2&&k===1?'#ff9143':c);f(36+78*j,76+58*k,40-j*4,7,c)}
   if(id===7)path([[34,119],[300,119],[300,190],[387,190]],'#ffcc71',5)
  }else{
   for(let i=0;i<74;i++){const t=Math.abs(Math.cos(i/11)*Math.sin(14*i+id));f(18+i*5.37,222-t*159,3.6,6+t*159,id===12?'hsl('+i*3.8+',90%,64%)':c)}
   path(Array.from({length:120},(_,j)=>[20+j*3.3,130+Math.sin(j*.24)*29+Math.cos(j*.7)*11]),'#ffd88f')
  }
  for(let j=0;j<16;j++)f(8+j*39,261,j%4?14:32,4)
 })
}
function stick(g,x,z,c){
 cyl(g,coal,x,.842,z,.085,.044)
 tube(g,ink,[x,.851,z],[x,.99,z-.041],.033)
 tube(g,steel,[x,.98,z-.04],[x,1.08,z-.043],.047)
 ball(g,c,[x,1.087,z-.039],.032,true)
}
function wheel(g,x,z,c,r=.12){
 cyl(g,coal,x,.86,z,r+.026,.074)
 cyl(g,steel,x,.91,z,r,.044)
 ring(g,c,x,.94,z,r*.8,.009,-pi/2);box(g,white,x,.95,z-r*.8,.022,.014,.056,true)
}
function controls(g,r){
 const c=r.color,y=.849
 switch(r.type){
 case 'stick':
  for(const d of both)stick(g,d*.38,.225,c)
  box(g,edge,0,y,.15,.25,.035,.16);break
 case 'chart':
  box(g,slate,-.15,.868,.06,.65,.066,.42);face(g,display(r),-.15,.904,.06,.59,.35,-pi/2);wheel(g,.375,.11,c);break
 case 'lever':
  for(let i=-1;i<=1;i++){
   const x=.20*i
   box(g,coal,x,.86,.025,.15,.04,.44)
   tube(g,edge,[x,.875,.045],[x,1.06,.034*i-.055],.022)
   tube(g,i?orange:gold,[x-.071,1.06,.034*i-.055],[x+.071,1.06,.034*i-.055],.043)
  }break
 case 'gyro':
  cyl(g,ink,0,.86,0,.22,.09)
  ball(g,0x175d86,[0,1.02,0],.16)
  for(const [j,d]of [0,1.17,1.84].entries())ring(g,j?c:light,0,1.02,0,.2+j*.013,.011,d).rotation.y=j*.94
  wheel(g,.443,.07,c,.075);break
 case 'scan':
  wheel(g,-.11,.041,c,.222)
  for(let j=0;j<3;j++)ring(g,c,-.11,.953+j*.002,.041,.041+j*.05,.005,pi/2)
  line(g,[[-.11,.97,.041],[.05,.97,-.064]],white,.009,true);wheel(g,.386,.04,c,.069);break
 case 'track':
  for(let d of both){box(g,steel,d*.255,.89,0,.48,.06,.34);face(g,display(r),d*.255,.928,0,.44,.29,-pi/2)}
  tube(g,orange,[-.2,.88,.255],[.2,.88,.255],.038);break
 case 'com':
  line(g,[[-.48,.84,.047],[-.54,1.21,.087],[-.39,1.34,.29],[-.29,1.28,.33]],edge,.019)
  tube(g,coal,[-.33,1.3,.32],[-.25,1.26,.36],.036)
  for(let i=0;i<6;i++)box(g,i===3?orange:mint,-.22+i*.131,.88,.08,.085,.05,.25,true)
  break
 case 'bus':
  for(let i=0;i<4;i++){
   const x=-.34+i*.225
   box(g,navy,x,.87,.04,.19,.077,.32)
   box(g,i%2?orange:mint,x,.926,.012,.085,.04,.15,true)
   box(g,pane(0xffb368,.43),x,.969,.05,.156,.064,.27)
  }break
 case 'cool':
  for(const s of both){wheel(g,.248*s,.093,s<0?blueColor:c,.143);tube(g,s>0?orange:blueColor,[s*.35,.883,-.135],[s*.04,.883,-.135],.021,true)}
  break
 case 'hull':
  for(let i=0;i<6;i++)for(let j=0;j<3;j++)box(g,i===3&&j===1?orange:i%2?clean:mint,-.414+i*.158,.87,-.1+j*.121,.136,.039,.093,true)
  break
 case 'dock':
  for(const s of both){
   box(g,navy,.26*s,.861,.034,.3,.058,.44)
   for(let n=0;n<6;n++)for(const a of both)box(g,n===3?gold:violet,.26*s+.12*a,.9,-.12+.059*n,.022,.02,.036,true)
  }break
 case 'berth':
  for(let j=0;j<3;j++)wheel(g,-.4+.22*j,.002,j===1?c:edge,.062)
  stick(g,.33,.15,c);break
 case 'spectrum':
  wheel(g,.27,.061,c,.16)
  for(let i=0;i<10;i++)box(g,new T.Color().setHSL(i*.069,.83,.62).getHex(),-.45+i*.05,.877,.06,.031,.06,.27,true)
  break
 case 'ants':
  for(let i=0;i<5;i++)box(g,[c,orange,gold,clean,violet][i],-.47+i*.126,.871,.06,.091,.057,.25,true)
  cyl(g,coal,.34,.88,.05,.136,.08);ball(g,mint,[.34,.94,.05],.10,true);break
 case 'exec':
  for(let i=-1;i<=1;i++){
   box(g,coal,i*.297,.875,.054,.283,.055,.355)
   for(let j=0;j<5;j++)box(g,j===0?c:j===4?mint:edge,i*.297-.022,.91,.062*j-.06,.19-(j%2)*.056,.019,.025,true)
  }
  wheel(g,.55,.17,c,.08);break
 default:
  box(g,slate,0,.86,.05,.92,.065,.36)
  face(g,display(r),0,.9,.05,.85,.332,-pi/2)
  for(const s of both)cyl(g,s<0?mint:orange,s*.54,.865,.18,.045,.048,true)
 }
}
const blueColor=0x37c6ff
export function station(parent,r){
 const pod=group(parent,r.x,r.y,r.z);pod.rotation.y=r.yaw;pod.userData.role=r.i
 const g=group(pod,0,0,-.868),c=r.color,chair=group(pod)
 const command=r.i>=14
 box(g,navy,0,.07,-.05,1.22,.14,.64)
 box(g,steel,0,.44,-.16,1.16,.66,.28).rotation.x=-.164
 box(g,ink,0,.776,0,1.42,.11,.81)
 box(g,edge,0,.834,0,1.39,.024,.77)
 box(g,coal,0,.853,0,1.29,.021,.716)
 for(const s of both){
  box(g,alu,s*.665,.478,-.16,.09,.67,.445).rotation.x=-.164
  box(g,c,s*.67,.54,.037,.064,.07,.021,true)
  box(g,c,s*.692,.802,.21,.053,.044,.31,true)
  box(g,steel,s*.668,command?.94:1.063,-.25,.063,command?.254:.49,.082)
  for(let j=0;j<6;j++)box(g,j===0?0xea4d36:j===2?gold:navy,s*(.11+j*.088),.865,.331,.064,.035,.044,j<3)
 }
 const scr=group(g,0,command?.966:1.084,-.255)
 scr.rotation.x=command?-.55:-.19
 const h=command?.222:.388
 box(scr,ink,0,0,0,1.41,h+.085,.12)
 face(scr,display(r),0,.0,.064,1.319,h)
 box(scr,c,-.66,0,.071,.012,h,.015,true)
 box(scr,edge,0,h/2+.039,0,1.39,.014,.113)
 box(scr,c,0,.014,-.065,1.025,.055,.018,true)
 controls(g,r)
 cyl(chair,ink,0,.053,0,.366,.105)
 cyl(chair,steel,0,.261,0,.137,.34)
 box(chair,navy,0,.41,0,.588,.14,.552)
 box(chair,command?0x916345:0x36495a,0,.48,0,.54,.056,.49)
 box(chair,ink,0,.855,.279,.61,.96,.124).rotation.x=.113
 box(chair,command?0xb06b3f:steel,0,.873,.207,.50,.77,.088).rotation.x=.113
 box(chair,navy,0,1.245,.288,.425,.207,.175)
 box(chair,c,0,1.18,.40,.441,.039,.022,true)
 for(const s of both){
  box(chair,alu,s*.298,.58,.035,.044,.386,.28)
  box(chair,ink,s*.31,.754,-.019,.124,.099,.459)
  box(chair,c,s*.31,.809,-.111,.098,.018,.145,true)
  if(command){
   box(chair,edge,s*.395,.823,-.114,.16,.062,.287)
   box(chair,s>0?orange:mint,s*.394,.873,-.12,.096,.044,.16,true)
  }
  box(chair,steel,s*.111,.072,-.36,.184,.079,.29).rotation.x=-.21
 }
 nameplate(chair,prefix(r.i)+'   '+r.code,0,.958,.38,.525,.093,c)
 pack(pod)
 return pod
}
export function staff(parent,r,j){
 const p=person(parent,j%12,0,false)
 p.root.position.set(r.x,r.y+.015,r.z)
 p.root.rotation.y=r.yaw+pi
 p.pose('sit',0)
 return p.root
}
