import * as T from 'three'
import {fittings} from '../../olympus/portTransit.js'
import {links,sweeps} from '../../olympus/hades.js'
import {slot} from '../../olympus/crossLine.js'
import {surface} from './surface.js'
import {baseline} from './baseline.js'
import {sites,points,pilot,spool,rail,takeoff,walk,internal,lifts,floor,spaces} from './plan.js'
import {group,housing,former,extension,truss,bridges,transfer} from './structure.js'
import {layers,habitat,tint} from './workshop.js'
import {V,colors as C,volume,mark,route} from './illustration.js'

const cut=(x,y,z,d)=>new T.Plane(V(x,y,z),d)
const look=(target,eye,width,height)=>({target,eye,width,height})

export function assemble(scene){
 const ship=baseline()
 scene.add(ship.root)
 ship.ship.add(surface([ship.crewHall.root,ship.berth.base,ship.berth.hangars.world,ship.berth.craft]))
 const deep=surface([...ship.stages[2],...ship.stages[3],...ship.stages[1].slice(0,2)])
 ship.ship.add(deep)
 const candidates=Object.fromEntries(Object.keys(sites).map(k=>[k,{
  body:housing(scene,k),rack:extension(scene,k),old:k==='R'?null:former(scene,k),
  bound:volume(scene,[...sites[k].at,40.6,22.5,36.6],k==='R'?C.orange:C.danger,.054,true)
 }]))
 const frame=truss(scene),walkways=bridges(scene),tracks=transfer(scene)
 const decks=layers(scene),home=habitat(scene)
 const highlights=group(scene,'分色工作区')
 tint(highlights,0x2dcfff,316,-10.585,-48.7,34,.02,10.2,.24)
 tint(highlights,0xff984c,316,-10.585,-65,34,.02,21,.23)
 const rescue=group(scene,'HAD-01 · 离岗与检修预留')
 for(const [dims,color] of [[floor.refuge,C.alt],[floor.pull,C.orange],[floor.equipment,C.orange],[floor.hand,C.arm],...floor.wait.map(q=>[q,C.alt]),...floor.turn.map(q=>[q,C.main])]){
  const [x,z,w,d]=dims
  volume(rescue,[x,-10.4,z,w,.25,d],color,.33,true)
 }
 for(const x of lifts){
  const o=new T.Mesh(new T.RingGeometry(1.23,1.3,48),new T.MeshBasicMaterial({color:C.main,side:T.DoubleSide}))
  o.position.set(x,-10.27,-49.15);o.rotation.x=-Math.PI/2;rescue.add(o)
 }
 const escape=[[304.5,-10.15,-51.1],[304.5,-10.15,-49.15],[317.12,-10.15,-49.15],[317.12,-10.15,-42.85]]
 route(rescue,escape,C.main,.108,{period:7})
 route(rescue,[escape[1],[304.5,-10.15,-42.85]],C.alt,.095,{dashed:true,spacing:.75})
 volume(rescue,[310.1,-10.02,-49.15,2.15,.28,.68],C.light,.81)
 const hold=group(scene,'停机 · 交接关闭')
 volume(hold,[308.9,-9.18,6.91,1.06,1.19,.17],C.danger,.54,true)
 mark(hold,C.danger,[308.9,-8.62,6.91],.091)
 const travel=group(scene,'冷移范围'),arcs=group(scene,'双环扫掠预留')
 const lanes=[18,24,30].map(rise=>{
  const g=group(travel,'弧高 '+rise)
  for(const f of fittings(rise).fleet){
   volume(g,f.lane,C.alt,.078)
   route(g,[f.at,[f.at[0],f.at[1]-46,f.at[2]]],C.alt,.51,{dashed:true,spacing:4,period:24})
  }
  return g
 })
 sweeps.forEach(dim=>volume(arcs,dim,C.arm,.054))
 const orient=group(scene,'路线参照')
 for(const [box,hue,k] of [
  [[316,0,0,62,5.4,5.4],C.arm,.115],[[313,0,-10,3.5,4,17.8],C.arm,.11],
  [[320,0,-18.5,50.8,4.3,4.1],C.main,.1],[[340.2,0,-26,10.4,4.1,11],C.arm,.096],
  [[312,-9,9.65,8,2.8,6],C.B1,.146],[[318,-8.325,-4.4,4.8,16.65,4.8],C.muted,.1],
  [[316,-16.65,0,28,4.4,5.8],C.muted,.095],
  [[316,-9.3,-48,39.5,7.4,12],C.orange,.144]
 ])volume(orient,box,hue,k)
 const near=group(scene,'接收间及侧壁开口')
 volume(near,[308.9,-9.18,6.65,1.04,1.04,.31],C.orange,.18,true)
 for(let i=0;i<4;i++){
  const [x,y,z]=slot(i);volume(near,[x,y-.195,z,.85,.087,.92],C.alt,.12,true)
 }
 const clean=group(scene,'人员井与母港检修层')
 volume(clean,[318,-8.325,-4.4,4.8,16.65,4.8],C.arm,.11)
 for(const x of [303.75,328])volume(clean,[x,-20,0,3.54,13.4,12.5],C.muted,.155)
 volume(clean,[316,-16.65,0,28,4.4,5.8],C.muted,.15)
 const paths={}
 const add=(key,...args)=>{paths[key]=route(scene,...args)}
 add('B1',points,C.B1,.274)
 add('main',walk(lifts[0]),C.main,.31)
 add('alt',walk(lifts[1]).slice(1),C.alt,.31)
 add('box',[...spool,...rail.slice(1)],C.orange,.261)
 add('pilot',pilot,C.tube,.187,{dashed:true})
 add('cap',takeoff,C.tube,.226,{dashed:true})
 add('inlet',internal,C.orange,.144,{spacing:1.15,period:9})
 add('cross',points,C.B1,.103,{period:7})
 add('exit',rail,C.orange,.102,{period:7})
 add('seat',spool,C.orange,.065)
 add('below',internal,C.orange,.117,{period:8})
 add('aisle',[[12,.39,0],[60,.39,0]],C.main,.103,{period:12})
 add('tour',[[201,0,96],[201,0,0],[313,0,0],...walk(lifts[0]).slice(1),[304.5,-9,-60]],C.main,1.29,{period:57})
 for(const [key,group] of Object.entries(candidates)){
  if(!group.old)continue
  for(const [kind,path] of Object.entries(links(key)))add(key+kind,path,{crew:C.main,pipe:C.tube,cargo:C.danger}[kind],.63)
 }
 let rise=24
 return s=>{
  const {id,extra}=s,install=id==='fit'||id==='stern',shipView=id==='ship',full=shipView||id==='fit'&&s.full
  const key=install?s.site:'R',at=sites[key].at,rev=key==='R',handover=id==='handover',flow=id==='routes',work=id==='work'
  const cover=id==='decks'&&s.closed,exploded=id==='decks'&&!s.closed
  const under=work&&s.work==='under',span=handover&&s.detail==='span'
  let camera,planes=[],swatches=[],tags=[]
  const pin=(...a)=>tags.push(a)
  const show=(...names)=>names.forEach(k=>{paths[k].g.visible=true})
  if(s.rise!==rise){rise=s.rise;ship.arch(rise)}
  const fleet=fittings(rise).fleet
  deep.visible=full
  ship.ship.visible=install||shipView
  ship.dc.visible=ship.emergency.visible=full||install
  for(const i of [2,3])for(const obj of ship.stages[i])obj.visible=full
  ship.stages[1][0].visible=full
  ship.line.visible=install||shipView||handover||flow
  for(const [k,h] of Object.entries(candidates)){
   h.body.visible=(install||shipView||cover)&&key===k
   h.rack.visible=h.body.visible&&extra
   if(h.old)h.old.visible=h.body.visible&&s.lines
   h.bound.visible=h.body.visible&&!cover
  }
  frame.visible=(install&&rev)||shipView||flow&&s.frame
  walkways.visible=(install&&rev)||shipView||flow&&s.corridors
  for(const obj of Object.values(tracks))obj.visible=(install&&rev)||shipView||flow
  tracks.outlet.visible=tracks.guide.visible=tracks.guide.visible||handover
  tracks.under.visible=false
  for(const path of Object.values(paths)){
   path.g.visible=false;path.arrows.visible=!flow||s.arrows
  }
  near.visible=handover&&!span
  clean.visible=span
  orient.visible=flow
  hold.visible=handover&&s.detail==='lock'
  travel.visible=id==='stern'&&s.lanes
  lanes.forEach((o,i)=>o.visible=rise===18+6*i)
  arcs.visible=shipView&&s.rotors
  decks.g.visible=exploded||work
  decks.all.forEach((obj,i)=>{
   obj.visible=i===0||exploded&&(i!==3||extra)
   obj.position.y=i===0?0:-9-20*i
  })
  rescue.visible=work&&s.work==='escape'
  highlights.visible=work&&s.zones
  home.visible=id==='habitat'
  if(install){
   const aft=id==='stern'
   if(!full)planes=[cut(-1,0,0,394),cut(1,0,0,-238)]
   if(aft)camera=look([316,s.lanes?-46:-23,0],[1,0,0],215,s.lanes?237:189)
   else camera=look([316,-21,-4],[1,-.153,-.49],246,207)
   pin((rev?'B 改':key)+' · 哈迪斯 X02',at,rev||key==='B'?93:key==='A'?-82:65,aft?-32:-42,rev?C.orange:C.danger,true)
   pin('舰腹母港 C',[316,-40,31],-129,-18,C.main)
   pin('HR · 右舷机库',[324,33,-65],66,-60)
   pin('01 · 远征探索舰',fleet[0].at,75,14,C.light)
   pin('HL · 左舷机库',[316,33,65],-66,-54)
   if(aft){
    pin('02 · 登陆舰',fleet[1].at,-60,38)
    pin('03 · 资源舰',fleet[2].at,58,38)
    pin('主龙骨',[316,0,0],-63,-39,C.light)
   }else{pin('03 · 工程资源舰',fleet[2].at,75,39,C.light);pin('02 · 行星登陆舰',fleet[1].at,-82,40,C.light)}
   swatches=[[rev?C.orange:C.danger,rev?'拟装位置':'原案占位'],[C.main,'母港 C'+rise],[C.light,aft?'左舷 ←　→ 右舷':'从右舷后下方看']]
   if(aft&&s.lanes)swatches.push([C.alt,'冷移 46 m'])
   if(s.lines){
    if(rev){
     show('B1','main','alt','box','cap');swatches=[[C.B1,'原 B1'],[C.orange,'新箱轨'],[C.main,'主通道'],[C.alt,'备用'],[C.tube,'封帽管位']]
    }else{
     show(key+'crew',key+'pipe',key+'cargo')
     swatches=[[C.main,'旧人行支路'],[C.danger,'旧货道'],[C.tube,'旧管路']]
    }
   }
  }else if(flow){
   camera=look([318,-6,-19],[-.64,1.35,1.05],90,76)
   planes=[cut(1,0,0,-290)]
   const all=s.trace==='all',worker=all||s.trace==='crew',cargo=all||s.trace==='box',pipe=all||s.trace==='pipe'
   show('B1')
   if(worker)show('main','alt')
   if(cargo)show('box')
   if(pipe)show('pilot','cap')
   if(!cargo){tracks.outlet.visible=tracks.guide.visible=false}
   if(!pipe)tracks.pipe.visible=false
   pin('LC-01 · 先签收',points.at(-1),-67,55,C.B1,true)
   pin('M02 · 浓液起点',points[0],67,33,C.B1)
   pin('HAD-01 · 接收层',[311,-9,-48],-76,-55,C.orange,true)
   if(worker){
    pin('G01 · 双井下降 9 m',[304.5,0,-22],-71,-35,C.main)
    pin('主轴入口',[313,0,0],72,53,C.light)
    if(!all)pin('独立备用井',[317.12,-4,-22],69,-51,C.alt)
   }
   if(pipe)pin('封帽 · 不通液',takeoff.at(-1),58,-40,C.tube)
   if(!all&&cargo)pin('新轨避开短颈',rail[4],-96,-34,C.orange)
   swatches=[[C.B1,'现役 B1']]
   if(cargo)swatches.push([C.orange,'密封箱'])
   if(worker)swatches.push([C.main,'主通道'],[C.alt,'备用'])
   if(pipe)swatches.push([C.tube,'预留管'])
  }else if(handover){
   if(span){
    camera=look([312,-10,-5],[-1,.78,.31],40,29)
    planes=[cut(0,0,1,21),cut(-1,0,0,332)]
    if(!s.cellSkin)planes.push(cut(0,0,-1,6.64))
    show('cross','exit')
    pin('原轨 · 继续到 LC-01',[312,-9,1.5],-65,-90,C.B1,true)
    pin('新轨 · 低位绕行',rail[4],75,88,C.orange,true)
    pin('母港检修层',[316,-16.65,0],-75,74,C.light)
    pin('L03 · 保留',[318,-4.6,-4.4],76,-67,C.arm)
    swatches=[[C.B1,'B1'],[C.orange,'拟设密封轨'],[C.muted,'短颈位置示意']]
   }else{
    const wait=s.detail==='lock'
    camera=wait?look([309.9,-9.22,7.64],[-.85,1.64,-1],6.9,5.95):look([311.7,-9.18,8.64],[-.7,1.37,-1.03],13.5,11.5)
    planes=[cut(0,0,1,-3.4)]
    if(!s.cellSkin)planes.push(cut(0,-1,0,-8.32))
    show('cross')
    if(!wait)show('seat','exit')
    pin(wait?'已签收 · 留座等待':'01 · 已签收示例',slot(0),-70,-51,C.alt,true)
    pin(wait?'输出闭锁':'拟开口 · 密封输出盒',spool.at(-1),71,58,wait?C.danger:C.orange,true)
    if(!wait)pin('原 B1 · 不改线',[312,-9,5.52],-85,52,C.B1)
    if(!wait)pin('保留四个接收座',slot(3),-66,-48,C.light)
    pin('观察窗',[308,-9,9.65],68,-38,C.main)
    swatches=wait?[[C.alt,'原座保管'],[C.danger,'禁止新转交'],[C.B1,'满四座后 B1 等待']]:[[C.B1,'原 B1'],[C.alt,'原接收座'],[C.orange,'签收后转交']]
   }
  }else if(work){
   camera=look([316,-9.1,-60],[.35,1.32,1.02],58,45)
   if(s.work==='escape'){
    camera=look([316,-9.66,-48.54],[.10,2.5,1],49,23.7)
    planes=[cut(0,0,1,54.35)]
    pin('备用井 · 退路',[317.12,-10.15,-43.4],41,69,C.main,true)
    pin('检修抽换面',[311.56,-10.4,-45.35],-35,99,C.orange,true)
    pin('2.6 m 转身位',[304.5,-10.25,-49.15],-48,-92,C.main)
    pin('四人避难预留',[329.85,-10,-45.76],43,64,C.alt)
    pin('候梯让行',[301.88,-10.4,-45.68],-54,64,C.alt)
    pin('工具取放',[331.88,-10.4,-51.29],-45,-73,C.orange)
    pin('担架占位',[310.1,-10.02,-49.15],62,-103,C.light)
   }else if(s.work==='desk'){
    camera=look([312,-9.12,-51],[.2,.29,1],28,15)
    planes=[cut(0,0,-1,-46)]
    pin('值班位 A · 接收',[304.5,-9.1,-51.43],-65,-61,C.main,true)
    pin('值班位 B · 复核',[317.12,-9.1,-51.43],58,-63,C.main,true)
    pin('隔离观察窗',[311,-8.85,-54],-34,-105,C.orange)
    pin('清洁走道',[313,-10.55,-49],-59,68,C.light)
   }else if(under){
    camera=look([308.8,-10,-51.8],[-1,.24,-.18],27,17)
    planes=[cut(1,0,0,-308.27),cut(0,0,1,62),cut(-1,0,0,317.9)]
    show('below')
    pin('入口下送',[308.82,-10,-44.8],-64,-70,C.orange)
    pin('接收双闸',[308.82,-9.76,-59],67,-65,C.orange,true)
    pin('清洁通道',[308.82,-10.59,-49],-48,-102,C.main)
    pin('廊下密封段',[308.82,-12,-52.6],73,56,C.orange,true)
   }else{
    pin('清洁侧 · 双岗',[317.12,-9.14,-51.46],70,67,C.main,true)
    pin('箱轨下穿',[308.82,-8.64,-44.8],-72,60,C.orange)
    pin('接收双闸',[308.82,-9.03,-58.65],-72,-36,C.orange,true)
    pin('分流暂存',[316,-8.06,-69.4],55,-61,C.light)
    pin('交班 · 换装',[325.5,-9.8,-45.59],62,39,C.light)
    pin('封帽管位',[322.5,-9.25,-44],58,78,C.tube)
   }
   swatches=s.work==='escape'?[[C.main,'绕至备用井'],[C.alt,'主井与候梯'],[C.orange,'检修净空'],[C.arm,'交班']]:[[C.main,'清洁侧'],[C.orange,'隔离侧'],[C.alt,'有机'],[C.tube,'样本隔离']]
  }else if(id==='decks'){
   if(cover){
    camera=look([316,extra?-19.5:-16,-60],[.74,-.43,-1],72,55)
    pin('X02 · 主体',[316,-16,-78],71,-58,C.orange,true)
    if(extra)pin('HAD-05 · 扩容架',[316,-30.5,-73],86,60,C.orange,true)
    swatches=[[C.orange,'等比例装配外形']]
   }else{
    camera=look([316,extra?-39:-29,-60],[.62,.54,1],73,extra?107:86)
    pin('01 · 接收分类',[333,-9,-59],133,-52,C.main,true)
    pin('02—04 · 分区处理',[333,-29,-59],133,-31,C.alt)
    pin('05 · 塔尔塔罗斯',[333,-49,-59],133,-4,C.danger)
    if(extra)pin('05 · 加装 12 位',[327,-69,-59],133,2,C.orange,true)
    swatches=[[C.main,'首期'],[C.alt,'有机'],[C.orange,'拆解'],[C.tube,'隔离'],[C.danger,'封存']]
   }
  }else if(id==='habitat'){
   camera=look([36,.52,0],[.44,.96,1],59,35)
   const colors=[C.arm,C.alt,'#ffc373',C.tube]
   for(const [j,[code,x,title,count]] of spaces.entries()){
    pin(j<2?code+' · '+title+' '+count:title,[-x,.95,j%2?5:-5],j<2?-39:36,j%2?64:-66,colors[j],j===1)
   }
   if(s.aisle){show('aisle');pin('3.6 m 连续走道',[36,.34,0],-25,102,C.main)}
   swatches=[[C.arm,'A01 已有'],[C.alt,'A02 预留'],[C.light,'沿 R01 环向展开']]
  }else{
   camera=look([340,-3,0],[.64,-.27,-1],716,389)
   pin('B 改 · 哈迪斯 X02',at,-69,95,C.orange,true)
   pin('R01 · 生活与居住',[201,54,-81],58,-66,C.main)
   pin('舰腹母港 C',fleet[0].at,58,75,C.light)
   pin('R02 · 后环',[431,64,-72],-55,-65,C.arm)
   pin('舰首',[35,0,0],26,77,C.light)
   pin('普罗米修斯',[537,16,-26],-52,-66,C.light)
   if(s.tour)show('tour')
   swatches=[[C.orange,'拟装 X02'],[C.light,'680 m 全舰']];if(s.tour)swatches.push([C.main,'前环到岗示意'])
  }
  return {camera,planes,swatches,tags}
 }
}
