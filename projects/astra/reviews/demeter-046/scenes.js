import {T,C,V,group,box,cam,pin,volume,mark,line,pack,title} from '../flow-045/kit.js'
import {trace,fitted} from '../flow-045/overview.js'
import {drawCrew} from '../flow-045/deck.js'
import {cargoCell,finish} from '../../olympus/cargoCell.js'
import {samples} from '../../olympus/quarantine.js'
import {origin,haul} from '../../olympus/keel.js'
import {points} from '../../olympus/crossLine.js'
import {pilot,takeoff} from '../../olympus/pilotSpec.js'
import {layout} from '../../olympus/shipPlan.js'
import {site,rejected,walks,mid,returnPort} from './plan.js'
import {drawRack,drawSafety,drawCell} from './equipment.js'

function location(scene){
 const root=group(scene),parts=['body','ring','port','rail','plate','hades','lab']
 const all=group(root),central=group(root),detail=group(root)
 fitted(all,null,parts)
 fitted(central,[327,-4,5,88,84,110],parts,.25)
 fitted(detail,[319,-10,2,30,16,27],['rail','plate','port','lab'])
 const run=[[311.66,-5.03,9.65],[316,-5.03,12.7],[431,-5.03,12.7],[431,0,7.5],[431,0,100]]
 const dock=[[317.92,23.46,-38.8],[317.92,19.35,-38.8],[317.92,19.35,41.04],[317.92,-4.9,41.04],[316,-4.9,41.04],[316,-4.9,18],[315,-4.9,18]]
 const layers=[]
 for(const [g,r] of [[all,1.42],[central,.47],[detail,.125]]){
  const a=group(g);layers.push(a)
  if(g!==detail){
   trace(g,g===all?run:[run[0],run[1],[365,-5.03,12.7]],C.lab,r)
   trace(g,dock,C.lab,r*.73)
   for(const walk of g===all?walks:mid)trace(a,walk.pts,C.pass,r*.54)
  }
  if(g===detail){
   volume(g,rejected,C.violet,.19,true)
   for(const q of layout().filter(q=>['后承力架','前承力架','K01','LC-01 废水待验'].includes(q.id))){
    const b=q.id==='K01'?[324,-5.61,9.65,16,1.9,7.95]:q.box
    volume(a,b,C.edge,.08)
   }
  }

  trace(g,g===detail?[[312,-9,-11],points.at(-1)]:points,C.track,r*.91)
  if(g!==detail){trace(g,pilot,C.clean,r*.51);trace(g,takeoff,C.violet,r*.49,20,.9,true)}
  if(g!==all){
   for(const [k,b] of Object.entries({returnPort,...site})){
    volume(k==='spare'||k==='access'?a:g,b,k==='frame'?C.lab:k==='spare'||k==='access'?C.violet:C.drain,.26,true)
   }
   box(g,C.lab,323.55,-8.9,5.8,3.21,2.2,1.92)
   if(g===central)trace(g,[[315,-4.9,18],[314.62,-4.81,15],[310.16,-4.81,15],[310.16,-4.81,9.65]],C.lab,.19,16,.96,true)
  }
 }
 return {root,set(s){
  ;[all,central,detail].forEach((g,i)=>g.visible=i===s.mode)
  layers.forEach(g=>g.visible=s.extra)
  if(s.mode===2)return cam([319,-9.6,3.5],[.39,.84,1],35,22,[
   pin('直列位侵入承力架',rejected,-53,-108,C.violet,1),
   pin('向左舷转接',site.frame,55,71,C.lab,1),pin('B1 原线',[312,-9,6],-79,41,C.track),
   pin('后承力架',[328,-14,2],56,45,C.white)])
  if(s.mode===1)return cam([326,4,2],[.38,.49,1],126,94,[
   pin('双舷卸料轨',dock[0],-76,-58,C.lab,1),pin('LC-01 · 卸料窗',dock[3],-62,54,C.white),
   pin('固体复秤位',site.frame,67,95,C.lab,1),pin('K01 至后环',[359,-5,12.7],39,-69,C.lab),
   pin('B1 · 保留',points[2],-59,-33,C.track)])
  return cam([337,0,0],[.39,.48,1],725,345,[
   pin('R02 · 八区总仓',run.at(-1),93,-85,C.lab,1),
   pin('双舷机库 B',[317,40,44],-50,-108,C.white),
   pin('R01 · 生活区',[201,21,96],-93,47,C.mint),
   pin('LC-01 → K01',[367,-5,12.7],74,58,C.lab,1),
   pin('舰腹母港 C',[316,-61,0],-35,105,C.white)])
 }}
}

function rig(scene,cargo){
 const root=group(scene),model=cargoCell(),g=model.root
 root.add(g)
 const rotor=g.getObjectByName('R02 / 后环旋转轴承')
 const extra=group(root)
 // Sweep time deterministically from the same locked spoke on every seek.
 const front=cam([-.26,.66,-.72],[.21,.51,1],4.04,2.71,[
  pin('固定卸货臂',[-.62,.68,-.62],-64,-72,C.lab,1),pin('20 kg 标准箱',[0,.56,0],-33,99,C.white,1),
  pin('W01 · 工蚁',[.62,.42,0],89,67,C.mint,1),pin('待检座',[0,.36,-1.5],65,-64,C.lab)])
 const views=cargo?[
  cam([1.8,.65,-5.51],[-.37,.59,-1],5.6,3.24,[pin('B · 压制',[1.46,.89,-4.62],40,-80,C.lab,1),pin('精矿座',[3.38,.39,-5.84],-67,56,C.lab,1),pin('尾料座',[2.72,.4,-5.84],24,88,C.drain),pin('空箱座',[2.06,.4,-5.84],62,53,C.white)]),
  cam([3.05,.39,0],[1,.55,.32],5.3,3.22,[pin('双座夹紧',[3.05,.47,0],-67,-78,C.lab,1),pin('K01 · 车载视角',[3.43,.02,1.1],66,70,C.white)]),
  cam([4.83,.4,-121.7],[.25,.51,1],13,8,[pin('R02 · 同步舱',[7.5,.36,-123],64,-69,C.lab,1),pin('固定接收台',[2.5,.31,-121],-61,59,C.white)]),
  cam([0,0,0],[.32,.43,1],9.5,6.3,[pin('M · 精矿架',[-2,-.64,1.53],-47,72,C.lab,1),pin('R · 残料架',[2,.74,1.53],52,-58,C.drain,1),pin('双盘转台',[0,0,3],60,58,C.white)])
 ]:[front,cam([0,.74,-2.5],[.67,.74,1],4.19,2.8,[pin('Q01 · 扫描环',[0,.87,-2.5],42,-89,C.mint,1),pin('入口闸',[0,.46,-1.83],-64,60,C.white),pin('B · 矿料',[.67,.03,-3.55],58,-37,C.lab,1)]),
  cam([.9,.75,-4.62],[-.72,.5,-1],3.95,2.75,[pin('密闭接料',[.67,1.08,-4.62],53,-67,C.white,1),pin('对辊破碎',[1.46,.9,-4.62],-60,-72,C.lab,1),pin('尾料匣',[1.23,.12,-4.62],-54,75,C.drain)]),
  cam([-1.25,.6,-2.5],[-.4,.82,1],5,3.15,[pin('C · 隔离座',[-1.57,.49,-2.5],-76,-78,C.drain,1),pin('主闸闭锁',[0,.57,-2.5],71,63,C.warning,1)])]
 function frame(s){
  const i=s.mode,t=s.time,hold=!cargo&&i===3
  rotor.rotation.z=cargo&&i===2?-.16*(t-84):0
  const q=model.pose(cargo||i?finish:t,cargo||i?t:0,samples[hold?2:1],hold?'hold':'shelve')
  if(cargo&&i===1)g.position.z=haul(t).distance-origin
  if(cargo&&i===3){
   const h=q.qc.lift,center=h.world(100,0,0).add(V(0,.36,-120.84))
   g.rotation.z=-h.angle-Math.PI/2
   g.position.copy(center.applyEuler(g.rotation)).negate()
  }
 }
 return {root,frame,set(s){
  const i=s.mode
  g.position.set(0,0,0);g.rotation.set(0,0,0);rotor.rotation.z=0;model.pose(0)
  extra.clear();extra.visible=s.extra
  const f=views[i]
  const show=cargo?[['双线加工','出料交接','标准货箱'],['K01','双线加工','出料交接'],['K01','双线加工','出料交接','同步货运','伸缩桥','导向座'],['后环总仓','双盘回转台','进料导轨','双线加工','出料交接','同步货运']]:
   [['标准货箱','交接区甲板','固定卸货臂','MYR'],['标准货箱','Q01','MYR'],['双线加工','标准货箱'],['Q01','隔离处理','标准货箱']]
  frame(s)
  for(const child of g.children)child.visible=show[i].some(name=>child.name.includes(name))
  volume(extra,[...f.target,f.width*.64,f.height*.68,f.height*.58],C.violet,.048,true)
  return f
 }}
}
export function make(world,id){
 return ({mill:g=>rig(g,false),map:location,cargo:g=>rig(g,true),rack:drawRack,cell:drawCell,crew:drawCrew,safety:drawSafety})[id](world)
}
