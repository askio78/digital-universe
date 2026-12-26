import {C,V,P,group,box,shaft,pack,pane,line,title,ann} from './flowKit.js'
import {follow} from './flowRig.js'
import {envelopes,gateY,orePath,u,axial} from './oreSpec.js'
import {transit} from './oreCycle.js'
import {socket} from './receiving.js'
const up=[0,1,0],zAxis=[0,0,1]
const gold=0xf2ad53
function block(p,x,y,z,ore){
 const g=group(p,x,y,z),c=ore?gold:C.drain
 box(g,C.ink,0,0,0,.378,.305,.32)
 for(const k of [-1,1]){
  box(g,C.steel,0,k*.143,0,.4,.037,.36)
  box(g,c,0,0,.16*k,.355,.231,.015)
  box(g,C.white,.145*k,0,0,.03,.303,.347)
  box(g,C.edge,k*.198,0,0,.026,.242,.23)
  box(g,C.dark,0,-.031,.174*k,.194,.061,.009)
  box(g,ore?C.lab:C.orange,0,.14,.182*k,.3,.02,.004,true)
 }
 for(let i=-2;i<=2;i++)box(g,C.edge,i*.064,.165,0,.032,.009,.32)
 return g
}
function filter(p){
 const g=group(p),stroke=0,heads=[],shells=[]
 for(const s of [-1,1]){
  const y=s*.395,head=group(g);heads.push(head)
  for(const [off,c,r,h] of [[0,C.navy,.345,.09],[.05,C.edge,.322,.046],[.088,C.dark,.22,.042],[.15,C.steel,.09,.104],[.219,C.orange,.121,.04]])
   shaft(head,c,[0,y+s*off,0],up,h,r,false,48)
  for(let j=0;j<12;j++){
   const a=j*P/6
   shaft(head,C.light,[.286*Math.sin(a),y+s*.082,.286*Math.cos(a)],up,.036,.022,false,6)
  }
 }
 for(const s of [-1,1]){
  const h=group(g,s*stroke*1.53,0,0);h.rotation.z=P/2;shells.push(h)
  ann(h,C.steel,0,.268,.319,.684,s>0?P/2:-P/2,P)
  for(let k=-2;k<=2;k++)ann(h,k?C.edge:C.orange,k*.146,.319,.341,.032,s>0?P/2:-P/2,P)
 }
 const core=group(g,0,0,stroke*.55)
 shaft(core,C.dark,[0,0,0],up,.661,.165)
 for(let i=0;i<38;i++){
  const p=group(core);p.rotation.y=i*P/19
  box(p,i%3?0xe9b871:0xffda9d,0,0,.192,.019,.593,.078)
 }
 for(const i of [-1,1])shaft(core,C.orange,[0,i*.315,0],up,.055,.232)
 for(const m of [...heads,...shells,core])pack(m)
 g.scale.setScalar(.58)
 return {g,open(d){
  heads.forEach((v,i)=>v.position.y=(i?1:-1)*d*.35)
  shells.forEach((v,i)=>v.position.x=(i?1:-1)*d*.307)
  core.position.z=d*.58
 }}
}
function carcass(p,halt){
 const color=halt?C.warning:C.mint
 for(const s of [-1,1]){
  if(s<0)box(p,C.navy,0,s*1.05,0,3.35,.24,1.97)
  else{
   for(const z of [-.65,.65])box(p,C.white,0,1.055,z,3.35,.25,.70)
   for(const [x,l] of [[-1.3825,.585],[0,.98],[1.3825,.585]])box(p,C.navy,x,1.05,0,l,.24,.60)
  }
  if(s<0)box(p,C.white,0,s*1.094,0,3.28,.123,2)
  box(p,C.steel,0,s*.984,.981,3.34,.069,.033)
  box(p,C.orange,0,s*1.087,.999,3.33,.024,.002)
  box(p,C.steel,s*1.595,0,0,.157,2.09,1.99)
  for(let j=0;j<5;j++)box(p,C.white,s*1.651,0,-.766+j*.384,.048,1.63,.352)
  box(p,C.dark,s*1.609,0,.958,.122,1.96,.072)
  for(let j=-6;j<=6;j++)box(p,j%2?C.orange:C.edge,s*1.604,j*.123,.995,.073,.052,.008).rotation.z=.35
  for(const k of [-1,1]){
   box(p,C.ink,s*.818,0,k*.8,.053,1.81,.09)
   box(p,C.steel,s*.814,.91,k*.76,1.38,.056,.088)
  }
  for(let k=-1;k<=1;k+=2){
   box(p,C.ink,k*.79,s*.877,.93,1.446,.136,.126)
   for(let j=0;j<5;j++)box(p,j?C.edge:color,k*.79+(j-2)*.19,s*.878,.997,.127,.042,.005,true)
  }
 }
 box(p,C.navy,0,0,-.892,3.14,1.94,.211)
 box(p,C.ink,0,0,0,.128,2.01,1.98)
 box(p,C.white,0,0,.94,.07,1.82,.109)
 for(let j=0;j<15;j++)box(p,C.steel,-1.42+j*.202,0,-.74,.069,1.78,.13)
 for(const s of [-1,1]){
  const x=s*.79
  for(const k of [-1,1]){
   const a=x+k*.608
   shaft(p,C.edge,[a,0,.244],up,1.72,.052)
   for(const y of [-.723,-.32,.32,.7])shaft(p,C.navy,[a,y,.244],up,.098,.085)
   line(p,[[a,.68,.239],[a,.68,.48],[a-.18*k,.68,.48]],s<0?C.lab:C.drain,.024)
  }
  box(p,C.steel,x,-.665,.09,1.21,.11,1.38)
  for(let j=-4;j<=4;j++)shaft(p,C.ink,[x+j*.128,-.576,.23],zAxis,.95,.053)
  for(let j=-1;j<=1;j+=2){
   box(p,C.white,x+j*.604,-.09,.58,.092,.28,.32)
   box(p,C.orange,x+j*.59,-.095,.565,.038,.212,.276)
  }
  box(p,pane(halt?C.warning:C.clean,halt?.18:.067),x,0,.904,1.414,1.567,.027)
  for(let j=0;j<(halt?14:1);j++)box(p,halt?C.steel:color,x,.75-j*.113,.924,1.4,halt?.099:.017,.028,!halt)
 }
 title(p,'D  /  01     MASS',[-.785,1.083,.999],1.26,.155,'#152736','#ffce80')
 title(p,'D  /  02     FILTER',[.785,1.083,.999],1.26,.155,'#152736','#ff9883')
 for(const [y,c,r,h] of [[-.482,C.steel,.311,.074],[-.389,C.orange,.318,.096],[-.353,C.lab,.321,.024]])
  shaft(p,c,[-.79,y,0],up,h,r,false,36)
 for(const s of [-1,1]){
  if(s<0)for(const d of [-1,1]){
   box(p,C.steel,-.79+d*.33,1.5525,0,.06,.745,.72)
   box(p,C.edge,-.79,1.5525,d*.33,.6,.745,.06)
   for(const y of gateY)box(p,C.orange,-.79,y,d*.354,.7,.057,.012)
  }
  for(let i=-2;i<=2;i++)box(p,C.steel,s*.79+i*.176,-.796,.977,.114,.034,.04)
  box(p,C.ink,s*.79,-1.01,.989,1.24,.124,.018)
 }
 pack(p)
}
function slim(p,x,y,z,metal){
 const g=group(p,x,y,z)
 block(g,0,0,0,metal)
 for(const d of [-1,1]){
  box(g,C.edge,.22*d,0,0,.02,.30,.32)
  box(g,C.mint,0,-.178,.19*d,.4,.022,.02,true)
  box(g,C.steel,0,-.178,0,.46,.034,.36)
 }
 return pack(g)
}
export function buildOre(parent,inspection=false){
 const root=group(parent,...envelopes.frame.slice(0,3)),body=group(root),dynamic=group(root)
 if(!inspection)root.layers.enable(31)
 root.name='DEMETER / LC-01 下接双腔'
 dynamic.userData.indicator=true
 carcass(body,false)
 if(inspection){
  box(body,pane(C.clean,.17),-.79,2.6,0,1.6,1.35,1.65)
  for(const d of [-1,1]){
   box(body,C.steel,-.79+d*.696,2.6,0,.174,1.35,1.63)
   box(body,C.navy,-.79,3.204,0,1.6,.14,1.65)
   box(body,C.clean,-.79,2.911,d*.824,1.26,.064,.014,true)
  }
  title(body,'W05    /    LOCK',[-.79,3.178,.829],1.16,.15)
 }
 const levels=gateY.map(y=>[-1,1].map(d=>box(dynamic,C.brass,-.79,y,.15*d,.6,.038,.3)))
 const loads=['metal','tail'].map((k,i)=>slim(dynamic,0,0,0,!i))
 const sample=filter(dynamic),alarm=group(dynamic)
 for(const x of [-.79,.79]){
  box(alarm,C.warning,x,.75,.95,1.4,.07,.019,true)
  for(let i=0;i<8;i++)box(alarm,C.steel,x,.636-i*.18,.928,1.4,.129,.018)
 }
 const cell=group(dynamic)
 // Right-hand sealed sample drawer. The sample enters only through this cassette.
 for(const d of [-1,1]){
  box(cell,C.white,.79+d*.278,.03,-.481,.036,.91,.4)
  box(cell,C.drain,.79+d*.278,.03,-.27,.028,.66,.013,true)
 }
 box(cell,C.navy,.79,.03,-.689,.55,.94,.041)
 title(body,'01   /   REWEIGH',[-.79,-1.018,.999],1.13,.131,'#152736','#ffcd75')
 title(body,'02   /   SAMPLE',[.79,-1.018,.999],1.13,.131,'#152736','#ff987d')
 const inbound=slim(dynamic,0,0,0,true)
 function update(q={}){
  const {k,m={},o,t}=q
  alarm.visible=!!q.j?.hold
  levels.forEach((pair,i)=>pair.forEach((v,j)=>{
   const d=i?m.gate:m.lid,open=transit(k)?d:0
   v.scale.z=.3*(1-open);v.position.z=(j?1:-1)*(.15+open*.15);v.visible=open<1
  }))
  inbound.visible=k==='accept'&&m.v< -3
  if(inbound.visible)inbound.position.fromArray(m.h.at).sub(root.position)
  loads.forEach((obj,i)=>{
   const kind=i?'tail':'metal'
   obj.visible=!!o?.[kind]||k===kind&&t>=19
   if(!obj.visible)return
   const put=d=>obj.position.set(-.79+(i?-.298:.298)*d,-.146,.525*d)
   if(o[kind])put(1)
   else if(t>=64){put(m.store);obj.position.y=m.y}
   else{
    const {radial,angle}=m
    if(t<38)obj.position.set(431,-Math.sin(angle)*radial,Math.cos(angle)*radial)
    else if(t<40)obj.position.copy(follow([[431,0,7.5],axial[0].map((x,i)=>i?x:431)],(t-38)/2))
    else if(t<58)obj.position.set(431-m.distance,-5.61,9.65)
    else obj.position.copy(follow(axial,(t-58)/3))
    obj.position.sub(root.position)
   }
  })
  sample.g.visible=k==='filter'&&t>=46||!!o?.filter
  if(sample.g.visible){
   const d=o?.filter?1:m.drop
   sample.g.position.set(.79,.036,-.46+.518*d)
   sample.open(o?.filter?1:m.split)
  }
 }
 update()
 if(!inspection)root.traverse(o=>o.layers.enable(31))
 return {root,body,loads,levels,sample,update}
}
export function buildOreTray(parent,showStock=false){
 const g=group(parent)
 const pairs=['metal','tail'].map((k,i)=>{
  const tray=slim(g,0,0,0,!i),bin=showStock?pack(block(g,0,0,0,!i)):null
  return {k,tray,bin}
 })
 function update(q){
  for(const {k,tray,bin} of pairs){
   tray.visible=q?.k===k&&q.t<19
   if(tray.visible){
    tray.position.copy(follow(orePath(q.slot,k),q.m.lift))
    tray.position.z+=u(q.t,16,19)*4.1
   }
   if(bin){
    bin.visible=!!q?.o?.stock&&q.slot.sector===4&&!q.o[k]&&q.k!==k
    if(bin.visible)bin.position.copy(socket(4,k==='metal'?1:2,k==='metal'?q.slot.m:q.slot.r))
   }
  }
 }
 update()
 return {g,update,pairs}
}
