import * as T from 'three'
import {baseline} from '../hades-043/baseline.js'
import {surface} from '../hades-043/surface.js'
import {group} from '../hades-043/structure.js'
import {habitat} from '../hades-043/workshop.js'
import {V,colors as C,mark,route,volume} from '../hades-043/illustration.js'
import {buildHades} from '../../olympus/hadesRig.js'
import {hadesTransit} from '../../olympus/hadesTransit.js'
import {fittings} from '../../olympus/portTransit.js'
import {layout} from '../../olympus/shipPlan.js'
import {pilot,points,takeoff,join,rail,spool,walks,spaces,auxiliary,floor,stroke} from './plan.js'
import {rig} from './rig.js'

const purple='#cf9aff',hot='#ffac50',mint='#67e5c2',blue='#96ceff'
const at=(target,eye,width,height)=>({target,eye,width,height})
const xyz=(x,y,z,d)=>new T.Plane(V(x,y,z),d)
const crop=([x,y,z,l,h,w])=>[xyz(1,0,0,-x+l/2),xyz(-1,0,0,x+l/2),
 xyz(0,1,0,-y+h/2),xyz(0,-1,0,y+h/2),xyz(0,0,1,-z+w/2),xyz(0,0,-1,z+w/2)]
function homeCopy(scene){
 const b=baseline(true)
 for(const e of b.controls.entries)if(!e.parent.parent)b.dc.add(e.parent)
 const x=buildHades(null,b.transport,hadesTransit({x:100,y:0,z:0},b.lock),b.lock,b.controls)
 // The gallery and room below are visual shells, frozen at a single inspection pose.
 x.active.visible=false;for(const box of x.boxes)box.visible=false
 x.gallery.sync()
 const mid=surface([b.crewHall.root,b.berth.base,b.berth.hangars.world,b.berth.craft])
 const deep=surface([...b.stages[2],...b.stages[3],...b.stages[1].slice(0,2)])
 b.ship.add(deep,mid)
 scene.add(b.root,x.root)
 return {b,x,mid,deep}
}
export function assemble(scene){
 const {b,x,mid,deep}=homeCopy(scene),kit=rig(scene)
 const chart=habitat(scene)
 const layers={}
 const mount=(name,o)=>{layers[name]=o;return o}
 const layer=name=>mount(name,group(scene,'图层 '+name))
 const ribbon=(name,pts,c,w,s={})=>mount(name,route(scene,pts,c,w,s).g)
 const shells=layer('shells'),neck=layer('neck'),area=layer('area'),reserve=layer('reserve')
 const surround=layer('surround'),work=layer('work')
 const led=layer('led'),anchors=layer('anchors')
 for(const o of layout()){
  if(['G01','主轴','M02','密封接收间','B1 观察窗','B1 巡检梯','检疫加工','HAD-01 清洁侧','HX-A','HX-B','LC-01 转接井'].includes(o.id)){
   const box=o.box.slice()
   if(o.id==='主轴'){box[0]=322;box[3]=57}
   if(o.id==='G01'&&box[3]>50){box[0]=319;box[3]=52}
   volume(shells,box,o.id==='M02'?mint:o.id.includes('B1')?C.B1:blue,.085)
  }
  if(['L03','短颈检修层'].includes(o.id))volume(neck,o.box,C.main,.107,true)
  if(['W06 维修回运','M02 清洗回收','净水干管'].includes(o.id))volume(work,o.box,blue,.16)
 }
 for(const [box,c] of [[floor.aisle,blue],[floor.pull,hot],[floor.hand,mint],[floor.refuge,C.alt],[floor.equipment,hot],
    ...floor.wait.map(d=>[d,mint]),...floor.jobs.map(d=>[d,C.main]),...floor.turn.map(d=>[d,C.main])]){
  const [cx,cz,w,d]=box
  volume(area,[cx,-10.31,cz,w,.19,d],c,.36,true)
 }
 for(const [box,c] of [[[312,-9,9.65,8,2.6,6],C.B1],[[312,-6.6,-26.2,1.6,4.75,1.6],C.B1],
   [[344.18,-.83,-26.51,1.16,2.35,1.05],mint]])volume(surround,box,c,.078)
 volume(reserve,auxiliary,blue,.13)
 ribbon('main',pilot,hot,.145,{spacing:1.8,period:17})
 ribbon('B1',points,C.B1,.138,{period:15})
 ribbon('branch',[[322.5,-8.08,-23.6],...takeoff.slice(1)],purple,.134,{dashed:true,spacing:1.16,opacity:.78}).getObjectByName('方向').visible=false
 ribbon('cargo',[...spool,...rail.slice(1)],'#ffd880',.099,{period:20})
 ribbon('aisle',[[12,.38,0],[60,.38,0]],C.main,.115,{period:12})
 for(const [k,{pts}] of Object.entries(walks)){
  const routeColor=k==='alternate'?mint:k==='wait'?hot:C.main
  ribbon(k,pts,routeColor,k==='home'||k==='air'?1.4:k==='wait'?.094:.183,{period:k==='home'?48:15})
 }
 for(const [p,c] of [[join,purple],[takeoff.at(-1),purple],[pilot[0],hot],[pilot.at(-1),hot],[points.at(-1),C.B1]])mark(anchors,c,p,.371)
 for(const [p,c] of [[pilot[0],hot],[pilot.at(-1),hot],[points.at(-1),C.B1]])mark(led,c,p,1.4)
 const lane=[18,24,30].map(h=>{
  const g=layer('lanes'+h)
  for(const v of fittings(h).fleet)volume(g,v.lane,C.alt,.074)
  return g
 })
 const grid=new T.GridHelper(120,60,0x4386a1,0x35648a)
 grid.material.transparent=true;grid.material.opacity=.13;grid.material.depthWrite=false
 grid.position.set(320,-13.2,-20);scene.add(grid)
 const inspect=layer('inspectPoint')
 const locator=mark(inspect,hot,[0,0,0],.98,'工况位置',.42)
 const wear=layer('wear')
 for(const [x,y,z] of [[322.5,-8.9,-3.146],[322.5,-7,-6.52]]){
  const other=z< -5?320.4:324.5
  route(wear,[[x+(other>x?.18:-.18),y,z],[other,y,z]],hot,.034)
  mark(wear,hot,[other,y,z],.106)
 }
 let rise=24
 return s=>{
  const {id,shot,cap,position,routeMode,space}=s
  let camera,planes=[],tags=[],swatches=[]
  const show=(...keys)=>keys.forEach(k=>layers[k].visible=true)
  const pin=(...args)=>tags.push(args)
  const branch=id==='branch',line=id==='line',ship=id==='ship',station=id==='station',neckView=id==='neck'
  const logic=id==='safety',walk=id==='walk',home=id==='crew'&&space==='home',jobs=id==='crew'&&!home
  const main=ship&&s.view==='ship'
  const whole=branch&&cap==='branch',near=branch&&cap==='root',face=branch&&cap==='face'
  const flow=line||logic,room=station&&shot==='receive',feed=station&&shot==='feed'
  const through=walk&&(routeMode==='inspect'||routeMode==='return')
  const closeStation=station&&shot!=='sleeve'
  if(rise!==s.rise){rise=s.rise;b.arch(rise)}
  const amount=closeStation&&position==='out'?1:0
  kit.adjust(amount)
  for(const obj of Object.values(layers))obj.visible=false
  kit.g.visible=!(ship||home||jobs||walk)
  kit.feed.visible=feed||flow
  kit.blind.visible=near||whole||flow
  kit.branch.visible=branch||flow
  kit.pipe.visible=!face
  kit.keep.visible=(line||neckView)&&s.spaceClaim
  kit.shell.visible=closeStation&&position!=='in'
  kit.ref.visible=room&&s.compare
  kit.future.visible=room&&s.spare
  kit.receiver.visible=flow||neckView||room&&!s.compare
  kit.drain.visible=flow||neckView||room
  chart.visible=home
  grid.visible=flow||whole||walk
  grid.position.y=walk?-13:-13.2
  b.ship.visible=ship||neckView||station&&shot==='sleeve'||line&&s.back
  mid.visible=ship||station&&shot==='sleeve'||line&&s.back
  deep.visible=main
  for(const i of [2,3])for(const obj of b.stages[i])obj.visible=main
  b.stages[1][0].visible=main
  for(const obj of b.stages[0])obj.visible=ship
  for(const obj of b.mounts)obj.visible=ship
  b.homePort.world.visible=ship||neckView||line&&s.back
  b.dc.visible=b.emergency.visible=ship
  b.line.visible=ship||(flow&&s.track)||walk||room||neckView||station&&shot==='sleeve'
  x.root.visible=ship||whole||face||flow||jobs||walk
  x.shell.visible=ship||whole
  x.hall.room.visible=jobs||walk&&!through||face
  x.hall.roof.visible=ship||whole
  x.route.visible=ship||jobs||flow&&s.track||walk&&!through
  x.frame.visible=ship||flow&&s.back
  x.gallery.root.visible=ship||whole||walk&&!through||jobs||flow&&s.back
  if(branch){
   if(whole){
    camera=at([322.5,-9.18,-32.56],[1,.71,.54],28.5,20)
    planes=crop([323,-9.75,-33,22,10.7,25.5])
    pin('X02 · 现役封帽',takeoff.at(-1),-53,-68,purple,true)
    pin('T 点 · 盲板断开',join,37,-74,hot,true)
    pin('HX-B 人员通道',[317.12,-9,-32.3],-55,-87,C.main)
    pin('21.8 m · 干式预留',[322.5,-10.3,-32.4],-33,100,purple,true)
    if(s.showCap)show('branch')
    if(s.branchPath)show('alternate')
    swatches=[[purple,'预留支段'],[hot,'主线接口'],[C.main,'人员井廊']]
   }else if(near){
    camera=at([322.5,-7.968,-23.45],[.82,.385,.89],4.94,3.81)
    planes=crop([322.82,-8.01,-23.51,3.45,3.70,3.38])
    pin('主线弯头',join,56,-60,hot)
    pin('拟设盲板',[322.5,-7.43,-23.6],-66,-20,hot,true)
    pin('物理断口',[322.5,-7.68,-23.6],92,16,C.main,true)
    pin('预留段封堵',[322.5,-7.98,-23.6],-89,62,purple)
    swatches=[[hot,'试验段'],[purple,'不接通 X02']]
   }else{
    camera=at([322.25,-9.45,-42.13],[.52,.62,1],10.4,7.1)
    planes=crop([322.5,-9.4,-42.1,9,6.5,7.9])
    pin('现役封帽',[322.5,-10.3,-42.03],-88,47,purple,true)
    pin('预留管位',[322.5,-10.3,-40.03],64,48,purple)
    pin('交班区留空',[325.5,-9,-45.59],-64,-29,mint)
    show('area')
    swatches=[[purple,'对位示意'],[mint,'清洁侧预留']]
   }
  }else if(flow){
   camera=at([325.5,-6.8,-15.4],[.55,1.36,.72],66,64)
   planes=crop([325,-6,-14.4,48,22,61])
   if(line&&s.back)planes[3]=xyz(0,-1,0,1.34)
   if(logic||s.trace)show('main','branch')
   if(s.track)show('B1','cargo')
   if(s.crewLine&&line)show('inspect')
   if(s.guide||logic)show('shells')
   else show('surround')
   show('anchors')
   if(logic){
    const d=[
     [pilot[0],'源端验批',blue],[pilot[3],'同批锁定',hot],[[322.5,-6.9,-15.8],'堵塞示例',C.danger],
     [[341.6,-6.9,-23.6],'失电保位',C.danger],[[318.6,-8.9,4.8],'高液位停泵',C.danger],
     [[319.13,-8.9,4.8],'闭式收残',mint],[[318.6,-8.9,4.8],'原批号核收',mint]][s.phase]
    locator.position.set(...d[0]);locator.material.color.set(d[2])
    show('inspectPoint')
    pin(d[1],d[0],s.phase<2?33:75,-81,d[2],true)
   }
   pin('M02 · 发送端',pilot[0],31,53,hot,true)
   pin('LC-01 · 独立接收',pilot.at(-1),78,61,hot,true)
   pin('X02 · 封帽',takeoff.at(-1),-72,-48,purple)
   if(s.track)pin('B1 · 四座签收',points.at(-1),-53,56,C.B1)
   pin('T 点 · 干式隔离',join,109,30,purple)
   if(s.track&&line)pin('B1 · 原箱轨',[331,-4.25,-26.2],66,-86,C.B1)
   if(s.track&&line)pin('HAD-01 侧取',rail[7],-49,45,'#ffdb8d')
   swatches=[[hot,'拟建主线'],[purple,'封帽']]
   if(s.track)swatches.push([C.B1,'B1 现役'],['#ffdb8d','已签收箱'])
   if(line&&s.crewLine)swatches.push([C.main,'人员'])
  }else if(station){
   if(feed){
    const y=-6.9-amount*stroke.feed
    camera=at([341.62,position==='in'?-6.88:-7.71,-23.6],[-.46,.54,1],6.05,position==='in'?3.88:5.22)
    planes=crop([341.7,-7.6,-23.6,5.55,5.0,3.45])
    pin('V1 · 隔离阀',[343,y+.32,-23.6],40,-53,hot,true)
    pin('P1 · 泵组',[341.5,y,-23.52],4,-94,C.main,true)
    pin('密闭取样',[339.99,y+.34,-23.60],-42,-67,mint)
    pin('冲洗接口',[340.41,y+.24,-23.65],-30,89,C.main)
    pin('止回与监测',[342.99,y,-23.16],42,65,blue)
   }else if(room){
    const y=-8.9-amount*stroke.receiver
    camera=at([s.spare?319.12:317.88,-9.50,4.72],[.64,.612,1],s.spare?13.6:8.82,s.spare?9.42:6.82)
    planes=crop([318.38,-9.52,4.81,s.spare?11.94:8.18,5.4,6.96])
    if(!s.compare){
     pin('接收盒 · 不占箱座',[318.50,y,4.80],55,-71,hot,true)
     pin('V2 · 关断与排残',[317.40,-8.9-amount*stroke.drain,2.8],-71,-51,mint)
     pin('余液回收',[319.16,y,4.82],57,74,C.main)
    }else pin('原宽架 · 1.01 m',pilot.at(-1),-63,-67,C.danger,true)
    pin('B1 · 接收间外壁',[315.82,-8.8,6.63],-43,-63,C.B1)
    if(s.spare){
     pin(s.compare?'废水预留':'废水预留 · 0.31 m',[320.6,-8.9,4.1],15,-99,blue)
     pin(s.compare?'再生水预留':'再生水 · 0.695 m',[322.6,-8.9,3.1],-76,-36,mint)
    }
    show('surround')
   }else{
    camera=at([344.15,-1.56,-25.48],[1,.47,.69],9.07,7.24)
    planes=crop([344.18,-1.67,-25.62,5.56,5.62,5.52])
    show('work')
    pin('拟穿舱位',[344.18,-1.82,-26.51],57,52,hot,true)
    pin('M02 · 工具水站',pilot[0],64,-65,mint)
    pin('W06 回运',[343.56,-1.34,-25.09],-71,-50,blue)
    pin('设备净隙 0.72 m',[344.18,-2.8,-24.28],-35,61,hot)
   }
   swatches=room&&s.compare?[[C.danger,'原规划占位'],[C.B1,'现役 B1']]:[[hot,'拟建设备']]
   if(closeStation&&position!=='in')swatches.push([mint,'抽换范围'])
   if(room&&!s.compare)swatches.push([C.B1,'现役 B1'])
  }else if(neckView){
   const end=s.angle==='aft'
   camera=end?at([318,-9.2,-1.94],[0,.04,1],25.6,20):at([319,-8.78,-2.37],[.46,.77,1],29.6,23.5)
   planes=crop([318.7,-10.1,-3.9,24.2,18.8,end?10.1:21])
   show('neck','wear','main','B1')
   pin('L03 · 人员井',[318,-7.45,-4.4],-45,-88,C.main,true)
   pin('后承力架',[327.68,-10.2,-1.7],-55,-73,blue)
   pin('原 B1',[312,-9,-3],-64,55,C.B1,true)
   pin('主线 · 不设人行道',[322.5,-8.9,-3.14],56,73,hot,true)
   pin('短颈检修层',[316,-16.65,0],-83,16,blue)
   swatches=[[hot,'拟建主线'],[C.B1,'箱轨'],[C.main,'人员井']]
  }else if(walk){
   show('shells',routeMode)
   if(s.showDry)show('main','branch','B1')
   if(through){
    camera=at([324.55,-5,-1],[-.62,1.34,1],74,64)
    planes=crop([324.7,-4,-2,57,23,65])
    pin('M02 · 工具水站',walks.inspect.pts[0],-81,-33,mint,true)
    pin('LC-01 · 密封窗',walks.inspect.pts.at(-1),-60,56,C.main,true)
    pin('G01 · 中段',[313,0,-18.5],-54,-60,blue)
    pin('主轴',[316,0,0],80,-25,blue)
    pin('折返楼梯',[304.5,-3.9,26.35],49,54,C.main)
   }else{
    camera=at([316.8,-5.8,-34],[.48,1,.78],53,44)
    planes=crop([317,-6,-34,41,20,42])
    pin('共用 G01 · 中段',[313,0,-18.5],-57,49,blue)
    pin('HX-A · 主井',[304.5,-5,-22],-40,-69,C.main)
    pin('HX-B · 备用井',[317.12,-5,-22],81,25,mint)
    pin('清洁侧 · 交班',[325.5,-9,-47.72],32,-56,C.main)
    pin('HX-S · 待援',[329.85,-9,-45.76],-26,60,hot)
    show('wait')
   }
   swatches=[[routeMode==='alternate'?mint:C.main,'人员路网'],[blue,'通道范围']]
   if(!through)swatches.push([hot,'退避'])
   if(s.showDry)swatches.push([hot,'管位'],[C.B1,'B1'])
  }else if(jobs){
   camera=at([317,-9.5,-47.4],[.07,1,.38],48,25.4)
   planes=crop([316,-8.3,-47.4,44,10,16.7])
   show('area','wait')
   pin('交班、换装 4 × 3 m',[325.5,-9.9,-45.59],30,65,mint)
   pin('清洁侧双岗',[317.12,-9.9,-51.72],-55,-78,C.main,true)
   pin('抽换区',[311.56,-10.3,-45.35],-32,80,hot)
   pin('HX-S · 待援',[329.85,-9.5,-45.76],45,-70,mint)
   pin('封帽',[322.5,-10.3,-42.03],-39,48,purple)
   pin('2.4 m 横向通行带',[304.5,-10.3,-49.22],-27,-77,blue)
   swatches=[[mint,'交班与应急'],[C.main,'岗位与转身'],[hot,'检修']]
  }else if(home){
   camera=at([36,.52,0],[.36,.96,1],61,36)
   for(const [j,[code,x,title,count]] of spaces.entries())pin(j<2?code+' · '+title+' '+count:title,[-x,.95,j%2?5:-5],j<2?-39:36,j%2?64:-66,[blue,mint,hot,purple][j],j===1)
   show('aisle')
   pin('环向通道 · 3.6 m',[36,.38,0],-26,106,C.main)
   swatches=[[blue,'A01 样舱'],[mint,'A02 预留'],[C.light,'环向展开示意']]
  }else{
   const front=s.view==='aft'
   const center=fittings(s.rise).fleet[0].at
   if(main){
    camera=at([340,-3,0],[.64,-.27,-1],716,382)
    pin('R01 · 生活与居住',[201,54,-81],58,-66,C.main)
    pin('R02 · 后环',[431,64,-72],-55,-65,blue)
    pin('舰首',[35,0,0],26,77,C.light)
    pin('普罗米修斯',[537,16,-26],-52,-66,C.light)
    if(s.voyage!=='off')show(s.voyage)
   }else{
    camera=front?at([316,s.cold?-48:-23,0],[1,0,0],215,s.cold?233:189):at([316,-21,-4],[1,-.153,-.49],246,205)
    planes=[xyz(-1,0,0,394),xyz(1,0,0,-238)]
    pin('HL · 左舷机库',[324,33,65],-45,-41,blue)
    pin('HR · 右舷机库',[324,33,-65],40,-57,blue)
    if(s.cold)lane[(s.rise-18)/6].visible=true
    if(s.expand)show('reserve')
   }
   pin('波塞冬 · 试验管',join,65,-47,hot,true)
   pin('X02 · 哈迪斯',[316,-16,-60],main?-83:62,65,purple)
   pin('母港 C · 中央 01',center,-60,65,C.light)
   show('main','branch','B1','led')
   swatches=[[hot,'主线'],[purple,'支段'],[C.B1,'B1']]
   if(s.cold&&!main)swatches.push([mint,'冷移'])
   if(s.voyage!=='off'&&main)swatches.push([C.main,'到岗路线'])
  }
  return {camera,planes,tags,swatches}
 }
}
