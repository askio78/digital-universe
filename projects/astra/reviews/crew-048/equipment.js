// MYR-01 factory, kinematic rigs and controllers are read directly from the ship.
import {C,T,group,box,ball,tube,title,pack,pane,pin,cam,volume} from '../flow-045/kit.js'
import {myrmidon} from '../../olympus/myrmidon.js'
import {expression} from '../../olympus/face.js'
import {consoleRig} from '../../olympus/biped.js'
import {course} from '../../olympus/legDrive.js'
import {inspection} from '../../olympus/jetDrive.js'
import {workshop} from '../../olympus/workshop.js'
import {cargoCell} from '../../olympus/cargoCell.js'
import {freightTime,roster,chassis,types,clamp} from './design.js'
import {person} from './people.js'
const {ink,steel,edge,white,mint:m,lab:a,clean:b,violet:v,drain:d}=C
export const P=Math.PI
export const tag=(s,q,x,y,c=m)=>pin(s,q,x,y,c,true)
export const textFloor=(p,str,x,z,w,h,fg='#8beede')=>title(p,str,[x,.024,z],w,h,'#0b2334',fg,[-P/2,0,0])
export function floor(g,x,z,w,l,c=b){
 const p=group(g,x,0,z)
 box(p,ink,0,-.118,0,w,.2,l)
 const nx=Math.ceil(w/1.28),nz=Math.ceil(l/1.32)
 for(let i=0;i<nx;i++)for(let j=0;j<nz;j++){
  const u=(i+.5)*w/nx-w/2,z=(j+.5)*l/nz-l/2
  box(p,(i+j)%2?0x344c63:0x31485d,u,-.019,z,w/nx-.015,.038,l/nz-.015)
  for(const s of [-1,1])box(p,edge,u+.32*w/nx,.001,z+s*(l/nz/2-.06),.116,.003,.013)
 }
 for(const i of [-1,1]){
  box(p,c,0,.005,i*(l/2-.047),w,.009,.025,true)
  box(p,ink,i*(w/2-.025),.003,0,.048,.008,l)
 }
 return pack(p)
}
export function shadow(p,x,z,r=.35){
 const n=ball(p,0x142334,[x,.009,z],1)
 n.scale.set(r,.006,r*.77);return n
}
export function pad(p,x,z,r=.38,c=m){
 tube(p,ink,[x,0,z],[x,.016,z],r)
 tube(p,c,[x,.016,z],[x,.022,z],r*.96,true)
 tube(p,0x1b3142,[x,.022,z],[x,.024,z],r*.927)
}
export function crew(p,i,x,z,yaw=0,style=0,y=0){
 const r=person(p,i,style,true)
 r.root.position.set(x,y,z);r.root.rotation.y=yaw
 r.shade=shadow(p,x,z)
 return r
}
export function ant(p,id,x=0,z=0,yaw=0,base=0){
 const bot=myrmidon()
 bot.configure(id);p.add(bot.root)
 bot.root.rotation.y=yaw
 const spot=shadow(p,x,z,.256)
 const offset=new T.Vector3()
 // Rigs are authored in +Z. Rotate the chassis and its displacement together.
 function set(t,run=false,choice=0,waveTime=5,push=4){
  const q=bot.exhibit(t,run,0,push,{waveTime})
  bot.face(expression(t,{choice,run,push}))
  offset.copy(q.offset).applyQuaternion(bot.root.quaternion)
  if(!run)offset.set(0,0,0)
  bot.root.position.set(x,base,z).add(offset)
  spot.position.set(bot.root.position.x,.01,bot.root.position.z)
  return q
 }
 set(0)
 const tyre=bot.root.getObjectByName('全向球轮')
 function retreat(at){
  bot.root.position.z=spot.position.z=at
  if(tyre)tyre.rotateX((z-at)/.12)
 }
 return {bot,root:bot.root,spot,set,retreat}
}
function tablet(g,x,y,z,yaw){
 const p=group(g,x,0,z);p.rotation.y=yaw
 box(p,ink,0,y*.5,0,.093,y,.115)
 box(p,edge,0,.039,0,.4,.078,.36)
 const r=group(p,0,y,0);r.rotation.x=-.72
 box(r,ink,0,0,0,.49,.308,.042)
 box(r,0x163545,0,0,.023,.456,.269,.008,true)
 for(let j=0;j<6;j++)box(r,j===4?a:b,-.18+.033*j,0,.034,.014,.078+.13*(.5+.5*Math.sin(j)),.009,true)
 for(let j=0;j<6;j++)box(r,j===2?m:edge,.127,.082-j*.03,.033,.137-.034*(j%3),.012,.006,true)
}
let cell
export function handoff(p,mode){
 // Reuse a single physical cell. Hide downstream assemblies at their original cut planes.
 if(!cell)cell=cargoCell()
 const f=cell
 p.add(f.root)
 for(const o of f.root.children)o.visible=/^(C01|交接区甲板|A01 |MYR-01|Q01)/.test(o.name)
 floor(p,-.1,1.4,3.74,1.76,b)
 const wall=group(p)
 for(const x of [-1.84,-.14,1.66]){
  box(wall,steel,x,.62,.563,.058,1.24,.072)
  box(wall,a,x,1.23,.563,.062,.081,.08,true)
 }
 box(wall,pane(b,.105),-.09,.62,.563,3.54,1.21,.025)
 for(const y of [.12,1.21])box(wall,edge,-.09,y,.563,3.58,.036,.063)
 for(let i=0;i<18;i++)box(wall,a,-1.75+i*.19,.98,.598,.115,.029,.009,true)
 textFloor(p,'LC–01   /   核签',.782,1.985,1.15,.292)
 const h=crew(p,6,-.909,1.503,2.45,1)
 const stand=group(p)
 tablet(stand,-.58,1.025,1.151,-.61)
 if(mode===1)h.root.visible=h.shade.visible=wall.visible=stand.visible=false
 const extra=group(p)
 volume(extra,[.14,.556,-.76,1.74,1.13,2.29],v,.088,true)
 volume(extra,[-.89,.564,1.458,.86,1.15,.846],m,.123,true)
 const light=ball(p,mode===2?d:m,[-.14,1.331,.563],.063,true)
 light.visible=mode!==1
 const view=mode===1?cam([.21,.52,-.56],[-1,.61,1.45],2.81,1.79,[
  tag('H02 · 侧夹',[.22,.58,0],-62,-68,a),tag('接收座',[0,.41,-1.5],46,-56,b)
 ]):cam([-.26,.67,-.17],[1.32,.94,1.04],5.18,3.32,[
  tag('阿琼 · 清洁侧',[-.88,1.558,1.47],-47,-61,b),tag('A01 · 卸货臂',[-.62,.8,-.62],-31,-82,a),
  tag('W01 · 交接带',[.62,.43,-.67],48,57,m),tag(mode===2?'核签未通过':'Q01 · 待检',[0,.49,-1.77],60,-59,mode===2?d:v)])
 return {view,frame:s=>{
  extra.visible=s.extra
  if(f.root.parent!==p)p.add(f.root)
  const t=freightTime(s.time,mode===2),q=f.pose(t)
  light.scale.setScalar(.063*(1+.14*Math.sin(4*t)))
  h.pose('use',t*1.5);h.head.rotation.y=t>=8?-.19:.09
  h.head.rotation.x=t<8?.39:.17
  f.bot.face(expression(t,{choice:mode===2&&t>=8?4:q.owner==='待检位'?2:3}))
 }}
}
export function fleet(p,mode){
 const fx=group(p)
 if(mode===0){
  floor(p,0,0,6.46,1.93)
  const h=crew(p,5,-2.52,0,0,1,.03)
  pad(p,-2.52,0,.498,a)
  const tags=[tag('格蕾丝 · 170 cm',[-2.53,1.55,0],42,-45,a)]
  const team=chassis.map((id,i)=>{
   const x=-1.319+i*.941
   pad(p,x,0,.419,i===4?v:m)
   const b=ant(p,id,x,0,0,.025)
   textFloor(p,id,x,.719,.61,.224)
   tags.push(tag(id+' · '+types[i],[x,.546,0],i%2?11:0,i%2?-137:-64,i===4?v:m))
   volume(fx,[x,.51,0,.9,1,.9],m,.065,true)
   return b
  })
  return {view:cam([0,.874,0],[.066,.345,1],7.46,3.08,tags),frame:s=>{
   fx.visible=s.extra;h.pose('stand');h.head.rotation.y=.28
   team.forEach((r,i)=>r.set(s.time+i*.21,false,[3,2,1,3,1][i],i===1?Math.min(5,s.time):5))
  }}
 }
 const id=chassis[mode+1],jet=mode===3,legs=mode===2
 const mech=ant(p,id,.45,0,-P/2)
 const rig=jet?inspection():legs?{rig:course()}:consoleRig()
 const fixture=rig.rig||rig.panel
 p.add(fixture);fixture.position.x=.45
 const worker=crew(p,jet?1:legs?3:8,-.435,-.942,.54,jet?2:1)
 const x=legs?.04:0
 if(!jet)floor(p,x,-.415,2.88,2.33,b)
 else{
  floor(p,0,-.961,2.6,.907,v)
  box(p,pane(b,.145),0,.996,-.464,2.5,2.017,.025)
  for(const y of [.012,1.99])box(p,steel,0,y,-.464,2.5,.042,.055)
  for(const j of [-1,1])box(p,white,j*1.232,.99,-.464,.044,2,.055)
  box(p,ink,.45,-.081,0,.607,.151,.52)
  box(p,v,.45,-.004,0,.53,.007,.43,true)
 }
 const labels=jet?['卢卡斯 · 防护演练','T01 · 舱外测点']:legs?['奥马尔 · 后方监护','L04 · 越障']:['安娜 · 监护','L02 · 复位']
 volume(fx,[0,.56,.04,2.36,1.134,.84],jet?v:m,.092,true)
 return {view:cam([-.02,.741,-.302],[-.76,.728,1.68],3.72,2.79,[
  tag(labels[0],[-.439,1.42,-.926],-54,-54,a),tag(labels[1],[.13,.534,.18],65,-45,m),
  tag(jet?'模拟检修架':legs?'预置梯级':'双键台',[-.51,.29,.18],-41,54,b)]),
  frame:s=>{fx.visible=s.extra;const q=mech.set(s.time,true,3)
   rig.update?.(q)
   worker.pose('stand');worker.head.rotation.x=.523;worker.head.rotation.y=.16*Math.sin(s.time*.56)
  }}
}
export function bench(p){
 const w=workshop();p.add(w.root)
 const fx=group(p)
 const h=crew(p,1,-1.38,.43,1.69,1)
 floor(p,-1.45,.43,1.14,1.616,b)
 volume(fx,[0,.71,0,1.71,1.43,1.71],v,.085,true)
 return {view:cam([-.39,.83,0],[.64,.62,1.66],3.68,2.48,[tag('卢卡斯 · 监护',[-1.4,1.41,.43],-45,-52,b),tag('腰锁 · 换装',[0,.69,.427],43,-58,a),tag('底盘转盘',[.44,.15,.21],57,35,v)]),frame:s=>{
  w.pose('B01','L02',s.time);h.pose('stand');h.head.rotation.x=.445
  fx.visible=s.extra
 }}
}
