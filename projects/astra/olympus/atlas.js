import * as T from 'three'

// Section boxes in hull metres. Ring rooms use the walking deck's tangent frame.
// name, centre x/z, horizontal extents, floor, description, optional radial hub
export const sections=[
 ['G01 外廊',316,-10,158,27,-1.7,'156 米外廊 · 三条主轴联络廊 · 分段感应门'],
 ['舰桥',90.5,0,24,19,28.3,'指挥甲板 · 舰长席与观测窗'],
 ['主轴',312,0,432,7,-1.7,'96–528 米 · 轴向通道与各段接口'],
 ['双舷气闸',161,0,10,73,-1.7,'P01 / S01 · 内门、气闸室与外门'],
 ['前环居住',185,100,34,15,-1.7,'R01 · 八间单人舱与环廊局部展开',201],
 ['后环总仓',431,105,34,17,-1.7,'R02 · 接驳厅、W05 出库及洗罐、E02 滴灌与 W06 回运线',431],
 ['生态环廊',455,100,28,12,-1.7,'R02 · 环廊与绿植局部展开',431],
 ['船坞上层',316,31,28,52,-1.7,'D01 · 候船区、登艇廊和泊位侧窗'],
 ['信使号',316,46,11,14,-1.7,'EX-01 · 驾驶位、乘客位和储物区'],
 ['货运甲板',320,28,19,31,-5.61,'TK-01 · 升降机、运输轨道和卸货窗'],
 ['B1 接收间',309.5,10,14,9,-10.3,'D01 密封接收间、四个接收座与西侧观察窗'],
 ['B1 回运线',326,-9,38,43,-10.3,'M02 → G01 下层 → 下送井 → D01 · 仅货物通行'],
 ['处理翼',310,12,15,15,-5.61,'C01 / Q01 · 卸货臂、三线处理与回箱吊机'],
 ['设备间',333.5,40,11,21,-5.61,'H01 静态卷扬机 · H02 预留场地'],
 ['前挂载舱',268,0,11,19,-1.7,'K1 · A1 与 B1 检修接口'],
 ['后挂载舱',364,0,11,19,-1.7,'K1 · A2 与 B2 检修接口'],
 ['动力检修',568,8,96,14,-1.7,'动力间 · 冷却总管与三联主机检修廊'],
 ['舰桥升降井',100,4,6,6,-1.7,'L01 · 主轴至指挥甲板，高差 30 米'],
 ['环舱接驳',201,49,10,99,-1.7,'R01 · 接驳舱与径向导轨',201],
 ['维修工作间',347,-23,21,13,-1.7,'M02 · G01 入口、维修台、清洗站与 W06 隔离柜'],
 ['O2 观景台',347,-33.6,15,15,-1.7,'O2 · 三面观察窗与外甲板巡检臂'],
 ['M01 分析室',285,-23,21,12,-1.7,'任务终端、样管冲洗、W06 回运线与简报席'],
 ['坞顶通道',309.5,28,6,53,13.3,'L02 升降机 · 46 米上层廊道'],
 ['O1 起降台',313,55,13,9,13.3,'D01 坞顶 · 密封观察窗、玻璃地板与防护板']
]
export function atlas(camera,orbit,wake,prepare,exit){
 const $=id=>document.getElementById(id)
 const panel=$('atlas'),slider=$('slice'),tabs=[]
 let index=0,planes=[],top=false
 function trim(){
  const [,x,z,w,d,y]=sections[index],height=+slider.value
  const plane=(a,b,c,k)=>new T.Plane(new T.Vector3(a,b,c),k)
  planes=[plane(0,-1,0,y+height),plane(0,1,0,.52-y),plane(1,0,0,w/2-x),plane(-1,0,0,w/2+x),plane(0,0,1,d/2-z),plane(0,0,-1,d/2+z)]
  $('level').textContent=height.toFixed(1)+' m'
  wake()
 }
 function aim(){
  const [name,x,z,w,d,y]=sections[index],shaft=name==='舰桥升降井'
  const a=innerWidth/innerHeight,portrait=a<1
  const long=d>w*1.55&&!portrait
  const width=long?d:w,depth=long?w:d
  const span=shaft?Math.max(52,22/a):Math.max(width*1.32/a,depth*1.66+width*.24,11)
  camera.aspect=a
  camera.setViewOffset(innerWidth,innerHeight,0,innerHeight*.051,innerWidth,innerHeight)
  orbit.target.set(x,y+(shaft?15:.7),z)
  const dir=top?new T.Vector3(0,1,.0001):shaft?new T.Vector3(.6,.24,1):new T.Vector3(.22,1,.68)
  if(long)dir.applyAxisAngle(new T.Vector3(0,1,0),Math.PI/2)
  camera.position.copy(orbit.target).addScaledVector(dir.normalize(),span/(2*Math.tan(14*Math.PI/180)))
  orbit.update()
  wake()
 }
 function choose(i){
  index=i
  const [name,x,z,w,d,y,desc,hub]=sections[i]
  slider.max=name==='B1 回运线'?10:name==='舰桥升降井'?34:name==='设备间'?10:4
  slider.value=name==='B1 回运线'?9.7:name==='舰桥升降井'?33:name==='设备间'?5:1.7
  $('areaTitle').textContent=name
  $('areaDesc').textContent=desc
  tabs.forEach((el,j)=>el.classList.toggle('on',i===j))
  prepare(hub)
  trim();aim()
 }
 sections.forEach(([name],i)=>{
  const b=document.createElement('button')
  b.textContent=name;b.onclick=()=>choose(i)
  $('areaTabs').append(b);tabs.push(b)
 })
 slider.oninput=trim
 $('overhead').onclick=()=>{top=!top;$('overhead').classList.toggle('on',top);aim()}
 $('recenter').onclick=()=>choose(index)
 $('closeAtlas').onclick=()=>exit('mid')
 $('seePlan').onclick=()=>exit('keelPlan')
 return {toggle(on){
  const was=!panel.hidden
  document.body.classList.toggle('sectioning',on);panel.hidden=!on
  if(!on&&!was)return
  orbit.minDistance=on?3:38;orbit.maxPolarAngle=on?1.52:Math.PI
  camera.layers.set(on?1:0)
  if(on){if(!was)choose(index);else aim()}
 },draw(renderer,scene,observe){
  const old=renderer.clippingPlanes
  renderer.clippingPlanes=planes
  try{
   if(sections[index][0].startsWith('B1'))camera.layers.enable(13)
   if(sections[index][0]==='处理翼'){
    camera.layers.enable(8)
    observe(()=>renderer.render(scene,camera))
   }else renderer.render(scene,camera)
  }finally{renderer.clippingPlanes=old;camera.layers.set(1)}
 }}
}
