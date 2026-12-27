import {C,T,group,box,line,tube,ball,pack,title,cam,mark,volume,pane,css} from '../flow-045/kit.js'
import {fitted} from '../expansion-046/section.js'
import {ward} from '../../olympus/medicalSpec.js'
import {plate} from '../../olympus/forgeSpec.js'
import {points} from '../../olympus/crossLine.js'
import {pilot} from '../../olympus/pilotSpec.js'
import {decks,gates,study,cycle,lerp,factor,power} from './design.js'
import {axis,command,deck,path,tech,stencil,color,label,pi,zc,ac,m,b,r,o,v,a,pale,white,green,steel,ink,navy,dark} from './model.js'
import data from './survey.json' with {type:'json'}
const all=['body','ring','rail','plate','lab','port','hades']
const dot=(q,p,c,size)=>mark(q,c,p,size)
function dual(g,k){
 if(k===1){
  const q=command(g),risk=group(g)
  volume(risk,[90.5,30,0,23,3.7,18],r,.095)
  for(const d of [1,-1]){
   volume(g,[86,29.62,d*6.96,5.6,2.5,1.45],d>0?zc:ac,.33)
   line(g,[[86,30.18,d*6.96],[91,30.18,d*6.96],[95,30.18,d*4.2],[95,30.18,0]],d>0?zc:ac,.047,true)
  }
  volume(g,data.chart.gate,r,.23)
  return {view:cam([90,30,0],[.33,1.28,1],29,21,[
   label('同区 · 同一压损',[88,30.76,-6.96],-65,-45,ac),label('BR 共用闸',[96.03,30,1],72,-34,r),
   label('压缩检修走道',[85,30,6.96],18,59,zc)]),frame:s=>risk.visible=s.extra}
 }
 if(k===2){
  const shell=group(g)
  fitted(shell,[122,0,0,111,112,143],['body','rail'],.61)
  for(const [i,h] of decks.entries()){
   const x=h.x,d=h.d,c=color(i)
   volume(g,[x,0,d*36.5,14,4,6],c,.48,true)
   for(const j of gates(h)){
    tube(g,c,[j,0,d*2],[j,0,d*33.5],1.05)
    volume(g,[j,0,d*31,2.2,3.3,2.36],r,.44,true)
   }
  }
  return {view:cam([124,1,0],[.28,2.35,1],121,88,[
   label('新增外舱',[118,0,37],-55,-32,zc),label('穿越装甲',[142,0,-31],70,-32,r),
   label('P01 / S01',[161,0,30],46,-39,m)]),frame:s=>shell.visible=!s.extra}
 }
 const z=deck(g,0),ath=deck(g,1),inside=group(g)
 axis(g,105,159)
 for(const h of decks){
  for(const x of gates(h))volume(inside,[x,-.49,h.d*1.91,2,2.38,.95],r,.47)
 }
 // A separate local stop and direct report face on the opposite wall of the forward zone.
 box(g,dark,118,.05,-1.68,1.88,.85,.14)
 title(g,'LOCAL   /   就地接管',[118,.07,-1.604],1.7,.443,'#0d2232','#97ffdd')
 for(let i=0;i<3;i++)box(g,i===0?o:m,117.41+i*.28,-.192,-1.602,.22,.052,.032,true)
 const left=path(g,[[118,.19,8],[114,.19,6.5],[114,.19,.75],[106,.19,.75]],zc,.058)
 const right=path(g,[[146,.19,-8],[142,.19,-6.5],[142,.19,-.72],[106,.19,-.72]],ac,.058)
 const view=cam([132,0,0],[.61,1.25,1],55,37.4,[
  label('Z · 宙斯  X118',[118,1.11,9.5],-43,67,zc),label('A · 雅典娜  X146',[146,1.05,-9.5],50,-56,ac),
  label('主轴 · 2.40 m',[133,-1.45,0],68,54,m),label('人工接管位',[118,.13,-1.64],-38,-59,v)])
 return {view,frame:s=>{
  inside.visible=s.extra;z.hint.visible=ath.hint.visible=s.extra
  left(s.time/100);right(s.time/100)
 }}
}
function cockpit(g,k){
 command(g)
 const zone=group(g),sig=group(g)
 volume(zone,data.chart.gate,r,.16)
 const lines=[]
 for(const d of [1,-1]){
  const c=d===1?zc:ac
  const pts=[[92,30.64,d*4.83],[93.94,30.64,d*4.83],[93.94,30.64,d*1.29],[91.55,30.36,d*.41]]
  lines.push(path(sig,pts,c,.036))
 }
 const base=group(g)
 for(const [x,z,t] of [[91.7,0,'CAPTAIN'],[87,2.65,'PM-E']]){
  const pts=[]
  for(let j=0;j<=48;j++)pts.push([x+.87*Math.cos(j*pi/24),28.355,z+.87*Math.sin(j*pi/24)])
  line(base,pts,t==='CAPTAIN'?m:v,.034,true)
 }
 const views=[
  cam([90.2,30.1,0],[.53,1.62,1],31,24.5,[label('舰长席 · 最高指挥',[91,30.25,0],-30,-94,m),
   label('雅典娜 · 独立直报',[92,30.63,-5],35,-66,ac),label('宙斯 · 任务调度',[92,30.63,5],54,63,zc),
   label('PM-E · 保留',[87,29.97,4.5],-76,47,v)]),
  cam([91.45,30,0],[1,.59,.26],15.5,8.9,[label('独立监督',[92,30.63,-5],57,-59,ac),label('授权派工',[92,30.63,5],-55,-46,zc),label('舰长保留接管权',[91.1,30,0],34,59,m)]),
  cam([96.2,30,0],[.42,1.64,1],24,20,[label('BR 闸 · 共用段',[96.03,29.84,-2],-76,-42,r),
   label('L01',[100,29,4.5],48,58,b),label('L01-B',[100,29,-4.55],34,-63,m)])
 ]
 return {view:views[k],frame:s=>{zone.visible=k===2||s.extra;sig.visible=k!==2;lines.forEach(f=>f(s.time/100))}}
}
function core(g,k,powerPage=false){
 const i=k%2,h=decks[i],d=h.d,x=h.x,c=color(i),room=deck(g,i,{detail:true,people:!powerPage})
 const view=cam([x,-.49,d*8.15],[-d*.38,.77,-d],16.72,9.82,[
  label('独立冷却',[x-d*5.5,.27,9.4*d],36,-51,b),
  label(powerPage?'应急电源':'独立保安电池',[x+d*5.5,.11,d*9.4],-41,-46,m),
  label(powerPage?'液冷排管':'抽换行程 1.10 m',[x-.562*d,-.56,d*8.31],25,77,c),
  label('扩建预留',[x+3.94*d,.1,d*9.51],-5,-89,v)])
 const packer=group(room.root)
 const bars=[]
 if(powerPage){
  for(let j=0;j<12;j++){
   const x=3.52+.222*j
   const u=box(packer,m,x,2.49,9.43,.16,.24,.38,true);bars.push(u)
  }
  line(packer,[[5.4,2.35,9.24],[5.4,2.94,9.24],[.1,2.94,9.24],[.1,2.52,9.24]],m,.044,true)
  line(packer,[[-5.4,2.37,9.33],[-5.4,3,9.33],[-.36,3,9.33],[-.36,2.58,9.33]],ac,.045,true)
 }
 return {view,frame:s=>{
  room.hint.visible=s.extra;room.top.visible=!powerPage&&k===2
  if(powerPage)bars.forEach((q,j)=>q.visible=j<Math.ceil(12*(1-s.time/power(h).minutes)))
  else {room.draw.position.z=-study.stroke*s.time/100;room.draw.userData.rail.position.z=room.draw.position.z*.5}
 }}
}
function isolation(g,k){
 const which=k===2?1:0,{d,x}=decks[which],room=deck(g,which,{people:false}),test=group(g)
 axis(g,x-8,x+8)
 const person=tech(room.root,which?4:1,0,0,6.5)
 const way=k===1?1:0,sgn=way?1:-1
 const block=group(g)
 for(const h of [0,1]){
  if(k!==3&&(k!==1||h!==0))continue
  volume(block,[x+(h?4:-4)*d,-.12,3.64*d,2.19,3.18,2.26],r,.45)
 }
 for(const j of gates(decks[which]))volume(test,[j,-.49,1.91*d,2,2.38,.95],r,.37)
 if(k!==3)line(g,[[x,-1.642,6.5*d],[x+d*sgn*4,-1.642,d*6.5],[x+d*sgn*4,-1.642,0]],green,.053,true)
 if(k===3)volume(g,[x,-.12,0,17.8,3.34,2.86],r,.24)
 const view=cam([x,-.54,d*4.9],[-.27*d,1.7,-d],20.35,15.1,[
  label(k===3?'前后门禁闭':(k===1?'改走 Z2':which?'A2 · 后室':'Z1 · 前室'),[x+d*sgn*4,.48,d*3.59],sgn===1?-63:63,48,k===3?r:m),
  label(k===3?'隔离守候':'检修通道',[x,-.4,d*6.5],-26,-81,color(which)),
  label(k===3?'主轴失压':'主轴',[x+1.3*d,-1.3,0],-47,47,k===3?r:white)])
 return {view,frame:s=>{
  test.visible=s.extra
  const {inner,outer,offset,z}=cycle(k===3?0:s.time)
  room.locks[way](outer,inner)
  person.root.position.set(sgn*offset,.032,z)
  person.root.rotation.y=s.time<3?sgn*pi/2:pi
  const moving=s.time<3||inner===1||outer===1||s.time>13&&s.time<14
  person.pose(moving&&k!==3?'walk':'stand',s.time*6)
 }}
}
// A tabletop exercise on the existing projection pedestal. Coloured lanes are
// message directions, not live connections or claims of cable clearance.
function authority(g,k){
 const stop=k>=2,c=stop?r:green
 const overlay=group(g)
 const p=group(g,86,30,0)
 const base=group(p)
 for(const [x,y,w,d,col] of [[0,-.71,8.8,5.8,dark],[0,-.576,8.59,5.6,steel],[0,-.512,8.41,5.42,ink]])
  box(base,col,x,y,0,w,.136,d)
 for(let n=-8;n<=8;n++)box(base,navy,n*.5,-.439,0,.012,.01,5.25)
 for(let n=-5;n<=5;n++)box(base,navy,0,-.439,n*.5,8.3,.01,.012)
 function station(x,z,c,key,num){
  for(const [lo,hi,r,col] of [[-.43,-.26,.681,steel],[-.26,-.205,.62,c],[-.205,-.01,.55,navy]]){
   tube(base,col,[x,lo,z],[x,hi,z],r,col===c,36)
  }
  for(let j=0;j<num;j++){
   const h=(num-j)*.127,px=x+(.24*j-.12*(num-1))
   box(base,pale,px,h/2,z,.18,h,.579)
   box(base,c,px,h+.026,z,.178,.039,.55,true)
  }
  stencil(base,key,x,-.424,z+.86,1.68,.366,c)
 }
 station(0,-1.36,v,'CAPTAIN',3)
 station(-3,.08,zc,'ZEUS',4)
 station(3,.08,ac,'ATHENA',4)
 station(0,1.27,c,stop?'HOLD':'LOCAL',2)
 const data=path(p,[[-3,.59,.08],[-3,.94,.08],[-1.2,.94,.08],[0,.9,-1.36]],zc,.038)
 const answer=path(p,[[3,.59,.08],[3,.94,.08],[1.2,.94,.08],[0,.9,-1.36]],ac,.038)
 const send=path(p,[[0,.9,-1.36],[0,.94,.49],[0,stop?.91:.57,stop?.49:1.27]],c,.041)
 if(stop)box(p,r,0,.906,.583,1.41,.84,.05,true)
 for(const [x,z,col] of [[-3,.08,zc],[3,.08,ac],[0,1.27,c],[0,-1.36,v]])volume(overlay,[86+x,30.04,z,1.53,1.1,1.42],col,.12)
 pack(base)
 return {view:cam([86,30,0],[.38,.98,1],10.8,6.72,[
  label('舰长 · 最终裁决',[86,30.5,-1.36],-27,-65,v),label('宙斯',[83,30.61,.08],-42,50,zc),
  label('雅典娜',[89,30.61,.08],37,-54,ac),label(stop?'锁定 · 不执行':'现场签收',[86,30.34,1.27],40,64,c)]),
  frame:s=>{overlay.visible=s.extra;data(s.time/58);answer(s.time/58);send((s.time-58)/42)}}
}
function globalShip(g,k,work=false){
 if(!work&&(k===1||k===2)){
  const j=k-1,view=data.cases[j?'A':'Z'][j?'backup':'normal']
  const body=group(g)
  fitted(body,[123,16,0,100,69,78],['body'],.13)
  volume(g,[90.5,30,0,23,3.7,18],v,.28)
  for(const d of [1,-1])volume(g,[100,15,d>0?4.5:-4.55,4,33.6,4.1],d>0?b:m,.149)
  for(const h of decks){
   volume(g,[h.x,0,h.d*8,14,3.6,6],h.d===1?zc:ac,.35)
   for(const x of gates(h))volume(g,[x,0,h.d*3.7,2.2,3.6,2.6],h.d===1?zc:ac,.42)
  }
  volume(g,[130,0,0,61,3.6,3.5],white,.132)
  const move=path(g,view.points,j?ac:zc,.34)
  const stop=group(g);volume(stop,data.chart.gate,r,.48,true)
  return {view:cam([117,14,0],[.26,.53,1],87,52,[
   label('舰桥 BR',[91,30,0],-56,-49,v),label(j?'L01-B 应急井':'L01 主井',[100,16,j?-4.55:4.5],62,-25,m),
   label('Z · 左舷',[118,0,8],-41,69,zc),label('A · 右舷',[146,0,-8],27,-62,ac)]),frame:s=>{
    stop.visible=s.extra;move(s.extra?0:s.time/100)
   }}
 }
 const body=group(g),cargo=group(g)
 fitted(body,null,all,work?.49:.86)
 line(cargo,points,C.track,work?1.4:1.74,true)
 line(cargo,pilot,b,work?.94:1.51,true)
 for(const [p,c] of [[[90,30,0],v],[[118,0,8],zc],[[146,0,-8],ac]])dot(g,p,c,work?3.98:5.2)
 const tags=[label('舰桥',[91,30,0],-32,-73,v),label('Z · 宙斯',[118,0,8],-29,64,zc),label('A · 雅典娜',[146,0,-8],48,-81,ac)]
 let request,reply
 if(work){
  const dest=[plate,[201-ward.z,-100*Math.sin(ward.triage/100),100*Math.cos(ward.triage/100)],points.at(-1)][k]
  dot(g,dest,k===1?r:m,5.22)
  request=path(g,[[118,0,8],[118,17,0],[dest[0],17,0],dest],zc,1.081)
  reply=path(g,[dest,[dest[0],-16,0],[146,-16,0],[146,0,-8],[90,30,0]],ac,1.04)
  tags.push(label(['O2 · 护盖','R01 · 医疗','B1 · 回执'][k],dest,64,60,k===1?r:m))
 }else{
  tags.push(label('B1 · 保留',[319,-18,-5],-54,69,C.track),label('母港 C',[337,-64,0],62,62,a),label('R02',[431,0,97],68,-57,m))
 }
 const view=work?cam([231,-8,0],[.31,.64,1],419,252,tags):cam([330,0,0],[.302,.594,1],754,358,tags)
 return {view,frame:s=>{
  cargo.visible=work?s.extra||k===2:!s.extra
  if(work){request(s.time/52);reply((s.time-52)/48)}
 }}
}
export function make(world,id){
 const root=group(world),cache=[]
 let active
 return {root,set(s){
  const k=s.mode
  if(!cache[k]){
   const g=group(root)
   const result=({split:()=>dual(g,k),bridge:()=>cockpit(g,k),core:()=>core(g,k),lock:()=>isolation(g,k),
    energy:()=>core(g,k,true),rights:()=>authority(g,k),jobs:()=>globalShip(g,k,true),map:()=>globalShip(g,k)})[id]()
   cache[k]={g,...result}
  }
  active=cache[k];cache.forEach(q=>q.g.visible=q===active)
  return active.view
 },frame:s=>active.frame(s)}
}
