import {T,C,V,group,box,cam,pin,volume,mark,line,title,pack,disc,shaft} from '../flow-045/kit.js'
import {fitted} from './section.js'
import {trace} from '../flow-045/overview.js'
import {drawCrew} from '../flow-045/deck.js'
import {drawCell} from '../demeter-046/equipment.js'
import {pilot} from '../../olympus/pilotSpec.js'
import {industrial as D,adjacent as A,original,points,ports,paths,groups,trays,travel,traySize,returnPort,
  chart,sweeps,fleetAt,planes} from './plan.js'
import {moduleStudy,passages} from './plant.js'
import {drawGrid} from './thermal.js'
const pieces=['body','ring','rail','plate','lab','port','hades']
function mask(p,mode=0){
 if(mode!==2)for(const b of sweeps)volume(p,b,C.violet,.062,true)
 if(mode!==1)for(const b of fleetAt(24))volume(p,b,C.violet,.08,true)
}
function atlas(scene){
 const root=group(scene),full=group(root),mid=group(root),zones=group(root),all=[full,mid,zones]
 const extra=all.map(p=>group(p))
 fitted(full,null,pieces)
 fitted(mid,[316,-4,0,155,125,181],pieces,.82)
 fitted(zones,[316,-7,0,244,143,205],pieces,.19)
 for(const [i,g] of all.entries()){
  mask(extra[i],i===1?2:0)
  const plant=moduleStudy(g);plant.show(0,false)
  volume(g,D.plant,C.lab,.24,true)
  if(i===0){
   trace(g,paths.depot.pts,C.pass,1.07,20,.94)
   trace(g,points,C.track,.9)
  }else{
   passages(g)
   trace(g,points,C.track,.58)
   trace(g,pilot,C.clean,.37)
   volume(g,A.frame,C.lab,.37,true)
  }
 }
 for(const q of chart()){
  if(['K01','主轴','M01','M02','LC-01','HAD-01 清洁侧','HAD-01 密封分流','HAD-03 预留'].includes(q.id))
   volume(zones,q.box,q.planned?C.violet:q.id==='主轴'?C.mint:C.clean,.23,true)
 }
 for(const x of [268,364]){
  volume(zones,[x,24,0,46,14,27],C.edge,.11,true)
  volume(zones,[x,-18,0,42,2,29],C.violet,.15,true)
 }
 return {root,set(s){
  all.forEach((o,i)=>{o.visible=s.mode===i;extra[i].visible=s.extra})
  if(s.mode===0)return cam([337,0,0],[.38,.37,1],726,324,[
   pin('R01 · 生活扩展',[201,30,95],-70,-93,C.mint,1),pin('上置机库 B',[316,41,56],50,-122,C.white),
   pin('左舷工业舱 · 候选',D.plant,-84,93,C.lab,1),pin('R02 · 总仓',[431,22,98],69,-90,C.clean,1),
   pin('母港 C',[316,-68,0],62,90,C.white),pin('PM-X · 两座共用',[593,-9,11],35,-75,C.violet)])
  if(s.mode===1)return cam([316,-4,8],[.54,.41,1],200,149,[
   pin('上置双舷机库',[300,47,47],-45,-70,C.white),pin('左舷预留',D.plant,-100,33,C.lab,1),
   pin('回送座下方',A.frame,46,70,C.lab),pin('右舷 · 哈迪斯',[328,-13,-62],44,26,C.clean),
   pin('中空母港 C',[316,-49,7],37,90,C.violet)])
  return cam([316,0,0],[.43,1,.15],262,235,[
   pin('K1 · 任务选装',[268,18,1],-60,67,C.violet,1),pin('主轴',[379,0,0],40,-37,C.mint),
   pin('新工业舱',D.plant,-59,52,C.lab,1),pin('HAD-03 · 保留',[316,-14,-60],75,-54,C.violet,1),
   pin('B1 · 独立',points[2],-48,-76,C.track)])
 }}
}
function docking(scene){
 const root=group(scene),old=group(root),next=group(root),envelopes=group(root),service=group(root)
 const copies=[old,next].map((g,i)=>{
  const o=drawCell(g)
  o.root.position.set(...(i?A.frame:original.frame).slice(0,3))
  o.set({mode:0,extra:false})
  return o
 })
 const extent=(g,b,c,a)=>volume(g,b,c,a,true)
 extent(old,original.frame,C.warning,.145)
 extent(old,original.neck,C.warning,.18)
 extent(next,A.port,C.lab,.22)
 const [x,y,z,w,h,d]=returnPort
 box(root,C.navy,x,y,z,w,h,d)
 for(const on of [-1,1]){
  box(root,C.edge,x+.67*on,y,z,.12,1.38,1.64)
  box(root,on>0?C.drain:C.clean,x+.48*on,y+.32,z+.836,.52,.065,.03,true)
 }
 title(root,'LC-01  /  W05',[x,y+.1,z+.827],1.11,.186)
 box(next,C.steel,...A.port)
 for(const h of [-9.69,-10.21])box(next,C.lab,x,h,z,.78,.069,.78)
 for(const key of ['service','spare'])extent(service,A[key],C.violet,.15)
 const active=[]
 for(const [i,path] of trays.entries()){
  const col=i?C.drain:C.clean
  const thing=group(root)
  box(thing,C.ink,0,0,0,.58,.49,.58)
  for(let s of [-1,1])box(thing,col,0,s*.13,0,.58,.08,.58,true)
  const track=new T.CurvePath()
  for(let j=1;j<path.length;j++)track.add(new T.LineCurve3(V(...path[j-1]),V(...path[j])))
  const rail=trace(root,path,col,.036,7,.84)
  active.push({thing,track,rail})
  for(const b of travel[i])extent(envelopes,b,col,.084)
 }
 const supports=group(root)
 for(const q of chart().filter(q=>q.id==='LC-01 废水待验'||q.id==='后承力架')){
  const b=q.box.slice()
  if(q.id==='后承力架'){b[1]=-10.5;b[4]=6}
  volume(supports,b,C.edge,.075)
 }
 const frame=s=>active.forEach(({thing,track,rail},i)=>{
  thing.visible=i===(s.mode===1?0:1)&&s.mode!==3
  thing.position.copy(track.getPoint(Math.max(0,Math.min(1,(s.time-58)/3))))
  rail.visible=s.extra||s.mode===0||thing.visible
 })
 return {root,frame,set(s){
  old.visible=s.mode===0;next.visible=!old.visible;service.visible=s.mode===3||s.extra;supports.visible=s.extra
  envelopes.visible=s.extra
  if(old.visible)return cam([322.46,-8.9,5.68],[.65,.97,1],10.48,7.53,[
   pin('旧框 · 与两趟相交',original.frame,-78,64,C.warning,1),pin('原回送座',returnPort,31,-77,C.white),
   pin('空罐与残料错峰',[323.16,-8.9,8.1],78,53,C.drain,1)])
  const inspect=s.mode===3
  return cam([322.96,-10.55,4.42],inspect?[.71,.8,1]:s.mode===1?[-.62,.31,1]:[.76,.32,1],inspect?9.8:8.4,6.17,[
   pin('W05 · 原座',returnPort,-59,-77,C.white,1),pin('下接段',A.port,66,-36,C.lab),
   pin('双腔 · 隔壁分开',A.frame,62,68,C.lab,1),
   ...(inspect?[pin('抽换带',A.service,-56,86,C.violet,1),pin('扩建留空',A.spare,-81,21,C.violet)]:[pin(s.mode===1?'空罐返程':'残料回送',trays[+(s.mode===2)][2].map((v,i)=>i===2?6.8:v),s.mode===1?47:-67,-62,s.mode===1?C.clean:C.drain)])])
 }}
}
function works(scene){
 const root=group(scene),m=moduleStudy(root),extra=group(root)
 for(const key of ['main','lift','high','escape','secondary','shaft','cargo'])volume(extra,D[key],C.violet,.11,true)
 const bolts=group(root)
 for(const x of [305,327]){
  line(bolts,[[x,-15,15],[x,-15,64]],C.lab,.145,true)
  mark(bolts,C.drain,[x,-15,15],.57)
 }
 return {root,set(s){
  m.show(s.mode,s.extra);extra.visible=s.extra;bolts.visible=s.mode===2
  if(s.mode===2)return cam([316,-15,47],[.51,.85,-1],83,63,[
   pin('前支承 · X 305',D.fore,59,69,C.lab,1),pin('后支承 · X 327',D.aft,-70,52,C.lab,1),
   pin('根部待设计',[305,-15,15],62,18,C.drain),pin('重心假设',D.plant,61,-53,C.white)])
  return cam([316,-15.5,64],s.mode?[.47,1.04,1]:[.61,.51,1],57,42,[
   ...(s.mode?[
    pin('密闭预处理',[306,-16,62],-53,-74,C.lab,1),pin('精炼留位',[316,-15,62],34,-86,C.clean,1),
    pin('交接区',[326,-15,62],62,-35,C.lab),pin('上层观察廊',[316,-13,72],30,83,C.mint,1)
   ]:[
    pin('备用接口 · 预留',[303.4,-8,56],-32,-60,C.violet,1),pin('主接口 · 预留',[324.65,-8,56],67,-53,C.clean,1),
    pin('36 m 长向框架',[315,-19,77],50,68,C.white),pin('抽换面',[304,-16,77],-38,75,C.violet)
   ])])
 }}
}
function links(scene){
 const root=group(scene),m=moduleStudy(root)
 m.show(0,false)
 fitted(root,[316,8,23,82,66,59],['lab','body'],.24)
 const keys=['crew','exit','cargo'],all=keys.map((key,i)=>{
  const g=group(root),b=group(g)
  passages(g,[key])
  const route=paths[key].pts,c=[C.clean,C.violet,C.lab][i]
  trace(b,route,C.mint,.3,17,.96)
  mark(b,C.pass,route.at(-1),.71)
  trace(g,[route.at(-1),ports[key][0]],c,.29,6,.82,true)
  mark(g,c,ports[key][0],.61)
  const zone=group(g)
  for(const k of groups[key])volume(zone,D[k],c,.1,true)
  return {g,b,zone}
 })
 return {root,set(s){
  all.forEach(({g,b,zone},i)=>{g.visible=s.extra||i===s.mode;b.visible=i===s.mode;zone.visible=i===s.mode})
  const k=keys[s.mode],c=[C.clean,C.violet,C.lab][s.mode]
  return cam([316,2,40],[[1,.7,-.63],[-1,.6,.32],[.53,-.5,-1]][s.mode],110,76,[
   pin(['LC-01 观察窗','HL 下层备用梯侧','货运观察岗'][s.mode],paths[k].pts.at(-1),-72,-56,C.pass,1),
   pin('未接通',ports[k][0],72,-49,c,1),pin(['主入口候选','备用入口候选','独立货口'][s.mode],ports[k].at(-1),50,58,c,1),
   pin('现役主轴',[316,0,0],-29,49,C.white)])
 }}
}
function protect(scene){
 const root=group(scene),m=moduleStudy(root);m.show(0)
 const a=group(root),b=group(root),c=group(root)
 fitted(a,[316,-62,0,196,146,177],['port','rail','plate','hades'])
 mask(a,2);trace(a,points,C.track,.42)
 fitted(b,[316,32,0,129,38,155],['body'])
 for(const q of planes)volume(b,q,C.violet,.094)
 fitted(c,[316,-4,0,189,68,38],['body','port','rail'],.41)
 for(const x of [268,364])volume(c,[x,-34.976,0,66,35.952,43],C.violet,.156,true)
 const extra=group(root)
 for(const [key,q] of Object.entries(D))volume(extra,q,key==='plant'?C.lab:C.mint,.08,true)
 return {root,set(s){
  ;[a,b,c].forEach((g,i)=>g.visible=i===s.mode)
  extra.visible=s.extra
  if(a.visible)return cam([316,-52,0],[-1,-.15,.24],211,173,[
   pin('B1 · 原轨',points[3],-63,-59,C.track,1),pin('左舷工业舱',D.plant,37,-47,C.lab,1),pin('三舰冷移',[316,-108,62],43,52,C.violet),pin('中孔留空',[316,-44,0],47,28,C.white)])
  if(b.visible)return cam([316,16,0],[-.78,.73,.33],380,236,[
   pin('HL · 左舷',[316,36,58],58,-52,C.white),pin('HR · 右舷',[316,36,-58],-51,-40,C.white),
   pin('工业舱候选',D.plant,42,61,C.lab,1),pin('出航区',[341,28,-150],-57,62,C.violet,1)])
  return cam([316,-18,18],[.22,.95,.83],223,132,[
   pin('K1 · 前腹挂',[268,-35,0],-57,-81,C.violet,1),pin('K1 · 后腹挂',[364,-35,0],56,-70,C.violet,1),
   pin('支承内收',D.fore,-46,62,C.lab),pin('左舷工业舱',D.plant,62,46,C.lab)])
 }}
}
export function make(world,id){
 return ({atlas,retrofit:docking,works,links,protect,power:drawGrid,crew:drawCrew})[id](world)
}
