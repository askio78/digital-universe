import {mainBay,levels,label,prefix} from './hangars.js'
import * as T from 'three'
import {fittings} from './portTransit.js'

// Section boxes in hull metres. Ring rooms use the walking deck's tangent frame.
// name, centre x/z, horizontal extents, floor, description, optional radial hub
export const sections=[
 ['G01 外廊',316,-10,158,27,-1.7,'156 米外廊 · 三条主轴联络廊 · 分段感应门'],
 ['舰桥',90.5,0,24,19,28.3,'D++ 16 岗 · 三段双层承压窗、双列短闸与待援室'],
 ['主轴',312,0,432,7,-1.7,'96–528 米 · 轴向通道与各段接口'],
 ['双舷气闸',161,0,10,73,-1.7,'P01 / S01 · 内门、气闸室与外门'],
 ['前环居住',201,100,76,15,-1.7,'R01 · A01、A02 共 16 舱，餐厅、侧退座与卫浴',201],
 ['后环总仓',431,105,34,17,-1.7,'R02 · 接驳厅、W05 出库及洗罐、E02 滴灌与 W06 回运线',431],
 ['生态环廊',455,100,28,12,-1.7,'R02 · 环廊与绿植局部展开',431],
 ['物流调度厅',316,27,28,52,-1.7,'LC-01 · 调度厅、货运梯和密封观察窗'],
 ['信使号',mainBay.x,mainBay.z,15,23,mainBay.y-1.7,'EX-01 · 驾驶位、乘客位和储物区'],
 ['货运甲板',320,28,19,31,-5.61,'TK-01 · 升降机、运输轨道和卸货窗'],
 ['B1 接收间',309.5,10,14,9,-10.3,'LC-01 密封接收间、四个接收座与西侧观察窗'],
 ['B1 回运线',326,-9,38,43,-10.3,'M02 → G01 下层 → 下送井 → LC-01 · 仅货物通行'],
 ['处理翼',310,12,15,15,-5.61,'C01 / Q01 · 卸货臂、三线处理与回箱吊机'],
 ['设备间',333.5,40,11,21,-5.61,'H01 静态卷扬机 · H02 预留场地'],
 ['P-01 固定管',331,-10,34,37,-11.3,'M02 到 LC-01 · 固定管、双端快拆和支根盲板。人员走工具水站和密封窗'],
 ['前挂载舱',268,0,11,19,-1.7,'K1 · A1 与 B1 检修接口'],
 ['后挂载舱',364,0,11,19,-1.7,'K1 · A2 与 B2 检修接口'],
 ['动力检修',568,8,96,14,-1.7,'动力间 · 冷却总管与三联主机检修廊'],
 ['前集结站',334,-2.5,12,10,-1.7,'DC-01 · 损管台与 DC-G1 标准气瓶组，DC-X1 预留'],
 ['后集结站',372,2.5,12,10,-1.7,'DC-02 · 损管台与 DC-G2 标准气瓶组，DC-X2 预留'],
 ['主轴隔离段',350,0,24,6,-1.7,'AX · 两端均可撤离，隔离时由 G01 的 313、387 米联络廊绕行'],
 ['机库撤离闸',303.4,-14,6,12,39.8,'HR 上层 · 经 B 闸、缓冲舱、A 闸前往 303.4 米备用梯'],
 ['舰桥应急井',100,-4.55,6,7,-1.7,'L01-B · 右舷独立导轨、应急平台和保安供电'],
 ['舰桥升降井',100,4,6,6,-1.7,'L01 · 主轴至指挥甲板，高差 30 米'],
 ['环舱接驳',201,49,10,99,-1.7,'R01 · 接驳舱与径向导轨',201],
 ['维修工作间',347,-23,21,13,-1.7,'M02 · G01 入口、维修台、清洗站与 W06 隔离柜'],
 ['O2 观景台',347,-33.6,15,15,-1.7,'O2 · 三面观察窗与外甲板巡检臂'],
 ['M01 分析室',285,-23,21,12,-1.7,'任务终端、样管冲洗、W06 回运线与简报席'],
 ['坞顶通道',309.5,28,6,53,13.3,'L02 升降机 · 46 米上层廊道'],
 ['O1 起降台',313,55,13,9,13.3,'LC-01 上方 · 密封观察窗、机库中继和防护板'],
 ...[1,-1].flatMap(d=>levels.map((y,i)=>[prefix(d)+(i?' 上层':' 下层'),316,41*d,110,72,y-5.76,label(d)+'机库 · 4 个标准位、通高机务间、密封候船厅与备用梯'])),
 ['机库双梯',314,0,31,23,-1.7,'主梯 324.5 m · 备用梯 303.4 m · 上下两层各有同层连廊'],
 ['双舷转运',318,0,91,113,-5.61,'样品筒从两侧货梯汇入 LC-01 转接井 · 货物专用'],
 ['X02 接收层',316,-60,41,37,-10.78,'HAD-01 · 查箱、复核、检修、交班、装备与避难，隔窗观察密封分流'],
 ['X02 双井',310.81,-31,21,29,-10.78,'HX-A 与 HX-B 下降 9 米，双闸分区，两井共用 G01'],
 ['HAD-01 侧取',309.6,-21,8,66,-12.74,'原座旁取箱，密封导轨从清洁侧下穿，设备专用'],
 ['AS 医疗段',151,100,22,12,-1.7,'AS · 接收、互锁前室、单床隔离和保护等待',201],
 ['动力配电台',524,8,8.5,14,-1.7,'PM-01 · 普罗米修斯配电、热控与备用支路，机组在密封检修廊下方'],
 ['舰桥应急席',94.1,3.42,7,6,28.3,'PM-E · 独立应急电源监控与黑启动，沿左舷指挥走道抵达']
]
export function portSections(fit=fittings(),drop=()=>0){
 const areas=[
  ['L03 主轴入口',318,-3,9,11,-1.7,'主轴 318 米 · 右舷入口，向下接短颈检修层与弧顶接驳厅'],
  ['短颈检修层',316,-1.8,31,11,fit.sites.service[1]-1.7,'L03 · 前后承力架检修点，B1 密封货道从上方通过'],
  ['弧顶接驳厅',324.4,0,23,11,fit.sites.hall[1]-1.7,'沿左右弧轨到达两舷及中央泊位'],
  ['左舷登舰廊',316,49.5,8,32,fit.sites.port[1]-1.7,'左舷站 · 25 米步行通廊，通往行星登陆舰'],
  ['右舷登舰廊',316,-49.5,8,32,fit.sites.starboard[1]-1.7,'右舷站 · 25 米步行通廊，通往工程资源舰'],
  ['中央泊位',324.4,0,23,11,fit.sites.lower[1]-1.7,'弧底上抬 '+fit.rise+' 米 · 沿中央泊位到 01 安全台，E 操作']
 ]
 for(const f of fit.fleet){
  const [x,y,z]=f.at
  areas.push([['探索舰','登陆舰','资源舰'][f.i]+'接收舱',x+6,z,18,9,y-1.7-drop(f.i),f.name+' · 接收舱随舰移动，后续功能舱预留'])
 }
 return areas
}
export function atlas(camera,orbit,wake,prepare,exit,ops,berth=()=>mainBay){
 const portIndex=sections.length
 const areas=sections.map(a=>a.slice()).concat(portSections())
 const refresh=()=>areas.splice(portIndex,areas.length-portIndex,...portSections(ops?.s.fit,i=>ops?.stroke(i).drop||0))
 const $=id=>document.getElementById(id)
 const panel=$('atlas'),slider=$('slice'),tabs=[]
 let index=0,planes=[],top=false
 function trim(){
  const [,x,z,w,d,y]=areas[index],height=+slider.value
  const plane=(a,b,c,k)=>new T.Plane(new T.Vector3(a,b,c),k)
  planes=[plane(0,-1,0,y+height),plane(0,1,0,.52-y),plane(1,0,0,w/2-x),plane(-1,0,0,w/2+x),plane(0,0,1,d/2-z),plane(0,0,-1,d/2+z)]
  $('level').textContent=height.toFixed(1)+' m'
  wake()
 }
 function aim(){
  const [name,x,z,w,d,y]=areas[index],shaft=['舰桥应急井','舰桥升降井','机库双梯','双舷转运'].includes(name)
  const a=innerWidth/innerHeight,portrait=a<1
  const long=d>w*1.55&&!portrait
  const width=long?d:w,depth=long?w:d
  const bay=/^H[LR] /.test(name)
  const span=bay?Math.max(width*1.29/a,depth*1.47):shaft?Math.max(70,1.43*width/a,1.5*depth):Math.max(width*1.32/a,depth*1.66+width*.24,11)
  camera.aspect=a
  camera.setViewOffset(innerWidth,innerHeight,0,innerHeight*.051,innerWidth,innerHeight)
  orbit.target.set(x,y+(shaft?15:bay?3.2:.7),z)
  const dir=top?new T.Vector3(0,1,.0001):shaft?new T.Vector3(.6,.24,1):bay?new T.Vector3(.14,1,.58*Math.sign(z)):new T.Vector3(.22,1,.68)
  if(long)dir.applyAxisAngle(new T.Vector3(0,1,0),Math.PI/2)
  camera.position.copy(orbit.target).addScaledVector(dir.normalize(),span/(2*Math.tan(14*Math.PI/180)))
  orbit.update()
  wake()
 }
 function choose(i){
  index=i
  if(i>=portIndex)refresh()
  if(areas[i][0]==='信使号'){
   const b=berth()
   areas[i]=['信使号',b.x,b.z,15,23,b.y-1.7,b.id+' · EX-01 驾驶位、乘客位、储物区与双门']
  }
  const [name,x,z,w,d,y,desc,hub]=areas[i]
  slider.max=name==='P-01 固定管'?13:name==='X02 双井'?13.5:['机库双梯','双舷转运'].includes(name)?47:/^H[LR] /.test(name)?12.35:name==='B1 回运线'?10:['舰桥升降井','舰桥应急井'].includes(name)?34:name==='设备间'?10:4
  slider.value=name==='P-01 固定管'?9.3:name==='X02 双井'?11.5:name==='X02 接收层'?3.35:name==='HAD-01 侧取'?3.94:['机库双梯','双舷转运'].includes(name)?46:/^H[LR] /.test(name)?6.15:name==='B1 回运线'?9.7:['舰桥升降井','舰桥应急井'].includes(name)?33:name==='设备间'?5:1.7
  $('areaTitle').textContent=name
  $('areaDesc').textContent=desc
  tabs.forEach((el,j)=>el.classList.toggle('on',i===j))
  prepare(hub)
  trim();aim()
 }
 areas.forEach(([name],i)=>{
  const b=document.createElement('button')
  b.textContent=name;b.onclick=()=>choose(i)
  $('areaTabs').append(b);tabs.push(b)
 })
 slider.oninput=trim
 $('overhead').onclick=()=>{top=!top;$('overhead').classList.toggle('on',top);aim()}
 $('recenter').onclick=()=>choose(index)
 $('closeAtlas').onclick=()=>exit('mid')
 $('seePlan').onclick=()=>exit('keelPlan')
 return {hangar(b=mainBay){choose(areas.findIndex(a=>a[0]===prefix(b.d)+(b.tier?' 上层':' 下层')));tabs[index].scrollIntoView({block:'nearest',inline:'nearest'})},port(){choose(portIndex+1);tabs[index].scrollIntoView({block:'nearest',inline:'nearest'})},toggle(on){
  const was=!panel.hidden
  document.body.classList.toggle('sectioning',on);panel.hidden=!on
  if(!on&&!was)return
  orbit.minDistance=on?3:38;orbit.maxPolarAngle=on?1.52:Math.PI
  camera.layers.set(on?1:0)
  if(on){if(!was)choose(index);else aim()}
 },draw(renderer,scene,observe){
  const craft=index-portIndex-6
  if(craft>=0&&ops){
   const y=ops.s.fit.fleet[craft].at[1]-1.7-ops.stroke(craft).drop
   const shift=y-areas[index][5]
   if(shift){
    areas[index][5]=y;orbit.target.y+=shift;camera.position.y+=shift;trim()
   }
  }
  const old=renderer.clippingPlanes
  renderer.clippingPlanes=planes
  try{
   if(index===portIndex)camera.layers.enable(17)
   if(index>portIndex)camera.layers.set(17)
   if(areas[index][0]==='P-01 固定管'||areas[index][0].startsWith('B1'))camera.layers.enable(31)
   if(areas[index][0].startsWith('B1')||areas[index][0]==='HAD-01 侧取')camera.layers.enable(13)
   if(areas[index][0]==='处理翼'){
    camera.layers.enable(8)
    observe(()=>renderer.render(scene,camera))
   }else renderer.render(scene,camera)
  }finally{renderer.clippingPlanes=old;camera.layers.set(1)}
 }}
}
