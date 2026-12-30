// Active components adopted from reviews/crew-048/scenes.js (e34c121).
import {C,group,box,ball,tube,title,pack,pane,cam,volume} from '../model/primitives.js'
import {roster,palette,alertFrame,meal,powerFrame,ease} from './roster.js'
import {ant,crew,tag,textFloor,bench,handoff,floor,pad,fleet,P} from './equipment.js'
import {emergency} from './transfer.js'
import {make as original} from './habitatView.js'
const {ink,steel,edge,white,mint:m,lab:a,clean:b,violet:v,drain:d}=C
function platform(g,wide=false){
 floor(g,0,0,wide?11.4:6.55,3.6,b)
 const parts=group(g)
 for(const sign of [-1,1]){
  box(parts,ink,0,.012,sign*.82,wide?11.34:6.4,.014,.12)
  for(let j=wide?-6:-3;j<=(wide?6:3);j++)box(parts,m,j*.83,.021,sign*.82,.42,.006,.028,true)
 }
 const width=wide?11.35:6.4
 for(let j=-1;j<=1;j+=2){
  const w=width*.5-.798
  box(parts,steel,j*(w/2+.799),.149,1.855,w,.31,.11)
  box(parts,edge,j*(w/2+.799),.333,1.855,w,.063,.11)
 }
 for(let i=-2;i<=2;i++){
  const x=i*1.24
  if(!i)continue
  for(const sign of [-1,1])box(parts,0x293e51,x,.018,sign*1.51,.59,.008,.062)
 }
 textFloor(parts,'R01',-2.47,.51,.65,.28)
 textFloor(parts,'R01',2.47,.51,.65,.28)
 pack(parts)
}
function pocket(p){
 floor(p,0,2.55,1.6,1.5,v)
 const frame=group(p)
 for(const side of [-1,1]){
  const x=side*.758
  box(frame,ink,x,.31,2.586,.085,.62,1.4)
  box(frame,v,x,.623,2.58,.079,.019,1.43,true)
  box(frame,edge,x,.32,2.02,.091,.64,.077)
  for(let j=0;j<3;j++)box(frame,a,x,.146+.149*j,1.866,.091,.072,.043,true)
  box(frame,ink,side*.34,.032,2.66,.077,.064,.71)
  box(frame,b,side*.34,.067,2.66,.032,.009,.681,true)
 }
 box(frame,ink,0,.472,3.223,1.56,.961,.119)
 box(frame,white,0,.379,3.123,1.22,.546,.11)
 box(frame,steel,0,.379,3.057,.824,.403,.077)
 for(let i=-3;i<=3;i++)box(frame,ink,i*.086,.415,3.012,.037,.229,.033)
 box(frame,a,0,.33,2.966,.395,.097,.105)
 title(frame,'R01     /     01',[0,.842,3.295],.756,.189)
 title(frame,'B01   ·   R01',[0,.818,3.155],.756,.186,'#122738','#ecd9ff',[0,P,0])
 const lamp=box(p,a,0,.708,3.13,.774,.044,.034,true)
 pack(frame)
 lamp.material=lamp.material.clone()
 return c=>lamp.material.color.setHex(c)
}
function chair(g,x,z,rot=0){
 const c=group(g,x,0,z);c.rotation.y=rot
 box(c,ink,0,.424,0,.504,.077,.484);box(c,edge,0,.69,-.228,.517,.485,.068)
 box(c,0x29435e,0,.719,-.182,.455,.37,.039)
 box(c,steel,0,.195,0,.083,.4,.083);box(c,ink,0,.026,0,.38,.052,.358)
}
function mess(g,mode){
 platform(g)
 const x=-.24
 const furniture=group(g)
 floor(g,0,-3.6,6.54,3.6,v)
 for(let i=-3;i<=3;i++){
  const u=i*.943
  box(furniture,ink,u,1.14,-5.38,.058,2.28,.117)
  box(furniture,steel,u,.209,-5.381,.959,.418,.15)
  box(furniture,b,u,.438,-5.31,.918,.024,.03,true)
  box(furniture,edge,u,2.236,-5.381,.959,.114,.152)
 }
 title(furniture,'R01   /   餐厅    01 – 04',[1.69,1.85,-5.25],1.98,.304)
 box(furniture,white,x,.781,-3.584,2.34,.106,1.08)
 box(furniture,ink,x,.728,-3.584,2.343,.045,1.086)
 for(const s of [-1,1]){
  box(furniture,steel,x+s*.83,.366,-3.58,.134,.729,.58)
  for(const k of [-1,1]){
   const q=x+s*.565,r=-3.584+k*.308
   chair(furniture,q,-3.584+k*.997,k>0?P:0)
   tube(furniture,edge,[q,.834,r],[q,.863,r],.161)
   tube(furniture,white,[q,.863,r],[q,.874,r],.14)
   for(let j=0;j<5;j++)ball(furniture,j%2?0x65a96f:0xf6bc63,[q+.066*Math.sin(j*1.31),.895,r+.058*Math.cos(j*1.31)],.041)
   tube(furniture,k>0?b:a,[q+.255,.838,r],[q+.255,.983,r],.057)
  }
 }
 pack(furniture)
 const diners=[crew(g,0,x-.565,-4.581,0,3),crew(g,1,x+.565,-4.581,0,3)]
 diners.forEach(f=>{f.pose('sit');f.root.position.y+=.062})
 const h=crew(g,2,-1.165,-.872,.695,3)
 const r=ant(g,'B01',0,2.57,P)
 const set=pocket(g)
 const marks=group(g)
 volume(marks,[0,.47,2.55,1.6,.94,1.5],v,.095,true)
 for(const j of [-1,1])box(marks,m,j*.476,.027,1.296,.031,.017,2.57,true)
 const close=mode===1
 const view=close?cam([-.615,.856,-.249],[1.4,.386,-.523],3.38,2.42,[
  tag('美咲 · 回应',[-1.158,1.356,-.889],-44,-65,b),tag('CORE-01 · 面屏',[0,.616,.191],61,-53,a)]):
 cam([-.015,.656,-1.264],[.65,.782,1.18],7.58,6.15,[
  tag('陆遥 · 卢卡斯',[-.24,1.037,-4.58],37,-64,b),tag('美咲 · 休班',[-1.18,1.316,-.872],-48,-61,a),
  tag('墙侧泊位',[0,.414,2.77],55,49,v),tag('球轮 · 会面点',[0,.63,.19],51,-39,m)])
 return {view,frame:s=>{
  const q=meal(s.time)
  marks.visible=s.extra
  const push=mode===2?Math.min(4,Math.max(0,s.time-3)):4
  r.set(s.time,false,q.home?5:mode===2?0:q.hello>0&&q.hello<4?2:1,mode===2?5:q.hello,push)
  r.retreat(q.z)
  if(!q.home&&mode!==2){
   r.bot.head.rotation.y=.56*ease((s.time-2)/1.3)
   r.bot.head.rotation.x=-.41*ease((s.time-2)/1.3)
  }
  h.pose('stand');h.head.rotation.y=.15;h.head.rotation.x=.44
  h.greet(mode===2?0:q.hello-.18);h.head.rotation.x=.38
  diners.forEach((f,i)=>{f.head.rotation.y=(i?-1:1)*(.385+.128*Math.sin(s.time*1.82))})
  set(q.home?m:a)
 }}
}
function carrier(g){
 const cart=group(g)
 box(cart,steel,0,.684,0,1.998,.095,.63)
 box(cart,white,0,.766,0,1.951,.099,.578)
 for(const s of [-1,1]){
  box(cart,ink,0,.865,s*.303,2,.043,.044)
  for(const t of [-1,1]){
   tube(cart,edge,[s*.744,.109,t*.217],[s*.744,.689,t*.217],.035)
   tube(cart,ink,[s*.744,.105,t*.217-.036],[s*.744,.105,t*.217+.036],.104)
   box(cart,a,s*.836,.781,t*.304,.037,.191,.038)
  }
 }
 const body=group(cart)
 box(body,0x446280,-.129,.926,0,1.404,.213,.476)
 ball(body,0xdda378,[.73,.954,0],.13)
 box(body,0xd7ebf6,.737,.86,0,.353,.107,.47)
 for(let j=0;j<3;j++)box(body,ink,.403-j*.48,1.04,0,.057,.033,.482)
 for(const s of [-1,1])box(body,white,.158,1.045,0,s>0?.167:.043,.017,s>0?.043:.167)
 return cart
}
function alert(g,mode){
 platform(g,true)
 const set=pocket(g)
 const r=ant(g,'B01',0,.04,P),cart=carrier(g)
 const people=[crew(g,3,-5.38,0,P/2,1),crew(g,7,-2.62,0,-P/2,1)]
 const fx=group(g)
 volume(fx,[0,.64,0,10.74,1.28,1.4],m,.096,true)
 volume(fx,[0,.54,2.55,1.6,1.08,1.5],v,.096,true)
 const bar=box(g,pane(d,.42),-1.918,.58,0,.038,1.16,1.37)
 const signs=[]
 for(let j=0;j<7;j++){
  const x=(j-3)*1.42
  for(const s of [-1,1]){
   const n=box(g,a,x,.024,s*.636,.32,.022,.052,true)
   n.rotation.y=s*.42;n.material=n.material.clone();signs.push(n)
  }
 }
 for(const x of [-4.7,4.7])textFloor(g,'急救   →',x,-1.287,1.13,.342)
 const view=cam([-.22,.53,.452],[.113,1.083,1.09],12.68,5.18,[
  tag('担架等待区',[-3.88,.682,0],-44,-65,a),tag('保护带 · 1.40 m',[2.292,.057,-.69],69,-55,m),
  tag(mode?'未放行':'停车回执',[-1.918,.41,.409],-42,64,mode?d:m),tag('侧退位 · 1.60 m',[0,.626,2.843],51,48,v)])
 return {view,frame:s=>{
  const q=alertFrame(s.time,mode)
  r.set(s.time,false,mode?4:q.permit?5:3)
  r.retreat(q.z)
  cart.position.x=q.x
  people.forEach((h,i)=>{
   h.root.position.x=h.shade.position.x=q.x+(i?1.354:-1.354)
   h.pose(q.permit&&q.x<4?'walk':'stand',q.x*4.885*(i?-1:1))
   h.joints.forEach(j=>{j.shoulder.rotation.x=-.476;j.elbow.rotation.x=-.328})
  })
  bar.visible=!q.permit;fx.visible=s.extra
  const c=q.permit?m:mode?d:a
  signs.forEach(n=>n.material.color.setHex(c));set(c)
 }}
}
function station(g,mode){
 if(mode===1)return bench(g)
 platform(g)
 const set=pocket(g)
 const bot=ant(g,'B01',0,0,P)
 const fx=group(g)
 volume(fx,[0,.48,2.55,1.6,.96,1.5],v,.098,true)
 const tech=crew(g,8,1.364,.875,-.865,1)
 const view=cam([.316,.606,1.97],[-1.37,1.17,-.99],4.96,3.18,[
  tag('安娜 · 交接',[1.35,1.446,.894],34,-58,b),tag('独立泊位',[0,.33,2.683],-51,-62,v),tag('净宽 3.60 m',[-.87,.02,-.5],-28,46,m)])
 return {view,frame:s=>{
  const q=powerFrame(s.time,mode)
  bot.set(s.time,false,q.charging?5:mode===2?4:3)
  bot.retreat(.06+2.51*ease(s.time/5))
  set(q.charging?m:mode===2?d:a)
  tech.pose('stand');tech.head.rotation.x=.51;fx.visible=s.extra
 }}
}
function rollcall(g,mode){
 floor(g,0,0,5.254,1.987)
 const tags=[],actors=[]
 for(let i=0;i<4;i++){
  const x=i*1.248-1.872,j=4*mode+i,r=roster[j],c=palette[r.dept]
  pad(g,x,0,.496,c)
  const member=crew(g,j,x,0,0,0,.03)
  actors.push(member)
  title(g,r.id+'  '+r.name,[x,.057,.699],1.155,.195,'#112536','#e8f8ff',[-.351,0,0])
  tags.push(tag(r.country+' · '+['舰桥','动力','机务','物流','生态','损管'][r.dept],[x,1.462,0],i%2?43:-43,i%2?-46:-83,c))
 }
 return {view:cam([0,.925,0],[.041,.298,1],5.797,2.93,tags),frame:s=>{
  actors.forEach((f,i)=>{f.pose('stand');f.head.rotation.y=.143*Math.sin(s.time+i);f.head.rotation.x=.028*Math.cos(s.time+i)})
 }}
}
export function make(world,id){
 const root=group(world),saved=[]
 let active
 return {root,set(s){
  let k=s.mode
  if(!saved[k]){
   const p=group(root)
   let data
   if(id==='map'){
    const old=original(p,k===2?'home':k===1?'route':'map')
    data={view:old.set({...s,mode:0}),frame:s=>old.frame({...s,mode:0})}
   }else if(id==='joint'){
    data=emergency(p,k===1?3:0,false,k===2)
    if(k===2)volume(p,[335.35,4.5,-16.5,3.2,3.7,4.8],d,.59,true)
   }else data=({work:handoff,life:mess,alert,fleet,crew:rollcall,station})[id](p,k)
   saved[k]={p,...data}
  }
  active=saved[k];saved.forEach(part=>part.p.visible=part===active)
  return active.view
 },frame:s=>active?.frame(s)}
}
