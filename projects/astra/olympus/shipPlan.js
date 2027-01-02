import {envelopes} from './oreSpec.js'
import {runs,labSkid,receiver as greyBox,returnPort} from './flowSpec.js'
import {pilot,volumes,takeoff} from './pilotSpec.js'
import {lifts,legs,rail as transferLine,internal,auxiliary} from './hadesSpec.js'
import {segments as tubes,railSize,crewVolumes} from './parts/model/intakeLayout.js'
import {muster,reserve,banks,gateBox,compartments} from './pressureSpec.js'
import {equipment} from './powerDeck.js'
import {passagePlot} from './passagePlot.js'
import {cells,hoists,levels,prefix,positionOf,serviceBox} from './hangars.js'
import {neck,arcProfile,shaftBends} from './harbour.js'
import {fittings} from './portTransit.js'
import {harbourPlan} from './harbourPlan.js'
import {fleetPlan} from './fleetPlan.js'
import {hadesPlan} from './hadesPlan.js'
import * as T from 'three'
import {pipePlan} from './pipePlan.js'
import {returnPlan} from './returnPlan.js'
import {ringPoint,reservations,segments,trunkBox,isBuilt} from './returnRoutes.js'
import {proposals} from './keelPlan.js'
import {boxes as rescueBoxes} from './escape.js'
import {rooms,annex} from './habitat.js'
import {bayX} from './stockWalk.js'

// Hull coordinates in metres. The ring deck's walking x is arc length,
// walking z is the cross-deck coordinate. Do not project the flat atlas.
export {ringPoint}
import {units as forgeUnits,reserved as forgeReserve} from './forgeSpec.js'
export function outfitted(fit){
 const names=['HF 制件台','HF 双闸筒','工蚁外轨','02 换件桥','交班','穿装','工具拆装','回转','观测岗','抽换']
 return equipped(fit).concat([...Object.values(forgeUnits),...Object.values(forgeReserve)]
  .map((box,i)=>({id:names[i],k:11,box,hub:0,angle:0,planned:i>=4})))
}
export const groups=[
 ['指挥',0xb4a0ff,'D++ 三层指挥台、双侧待援室与双井'],
 ['交通',0x3ddfff,'主轴、双舷气闸、G01 外廊与两环接驳'],
 ['居住',0x5797ff,'前环步道、十六间住舱、公共设施与 AS 医务段'],
 ['生态',0x4ae598,'后环步道、绿植区与观景平台'],
 ['机库',0xff953e,'HL / HR 各八个标准位、一处通高工位，主梯与备用梯连接上下两层。原单泊位退役，独立货运区为 LC-01。'],
 ['物流',0xff639e,'艇腹卸货、TK-01、C01 回箱吊机、K01 和后环八区总仓。W05 泵站经径向管向 E02、M01 与 M02 供水，W06 分趟回运浓液与滤芯，W05 回收空罐，B1 从 M02 向 LC-01 回运封存浓液'],
 ['工程',0xffd65e,'M01 分析室、M02 维修间、K1、P3、PM-01 配电台与普罗米修斯双机。PM-X1 / X2 虚线框为扩建净空'],
 ['母港',0x79ecd9,'C 方案 · L03、短颈检修层、中空弧轨、01 安全台与三个泊位'],
 ['哈迪斯',0xff986a,'右舷 X02 · 实色为 HAD-01、双桁架和密封侧取。中层处理、底层塔尔塔罗斯及下挂架预留'],
 ['波塞冬',0xffb44d,'P-01 · M02 至 LC-01 固定管已接通。双端隔离，箱管按批互斥，X02 封帽支段虚线预留'],
 ['得墨忒耳',0xf8b945,'LC-01 座下双腔 · 固体复秤与独立滤芯样件。抽换带、备位与左舷独立工业舱留空'],
 ['首件维修',0x55e3bf,'雅典娜与赫菲斯托斯 · M02 制件、双闸筒、工蚁外轨与 02 横桥。交班与检修留空。']
]
// Use the station datums and shoulder profile of the actual passenger loop.
export function portBlocks(fit=fittings()){
 const blocks=[]
 const put=(id,box,angle=0,vessel=-1)=>blocks.push({id,k:7,box,hub:0,angle,planned:false,vessel})
 for(const [i,x] of neck.legs.entries())put(i?'后承力架':'前承力架',[x,-16.4,0,5,22,8.4])
 const [[x,a,z],[u,b]]=shaftBends()
 put('L03',[x,a/2,z,4.8,-a,4.8])
 put('短颈检修层',[316,neck.shopY,0,28,4.4,5.8])
 put('弧顶升降段',[(x+u)/2,(a+b)/2,z/2,6,5,Math.hypot(a-b,z)],Math.atan2(a-b,-z))
 put('L03 弧顶对位',[u,(b-28)/2,0,4.8,b+28,4.8])
 put('01 泊位安全台',[334.28,fit.sites.lower[1],0,.36,2.4,5.32])
 for(const z of compartments(fit))if(z.stop)put(z.id+' 双闸',gateBox(z.gates[0]))
 const arc=arcProfile(fit.rise)
 for(const s of [-1,1]){
  for(let j=1;j<arc.length;j++){
   const [a,b]=arc[j-1],[c,d]=arc[j]
   put('母港弧轨',[316,(b+d)/2,s*(a+c)/2,44.6,5.6,Math.hypot(c-a,d-b)],Math.atan2(b-d,s*(c-a)))
  }
  put(s>0?'左舷登舰廊':'右舷登舰廊',[316,-47,s*49.5,5,4.7,25])
 }
 for(const f of fit.fleet){
  const [x,y,z]=f.at
  put('登舰梯',[x,y+13.5,z,4.8,11,4.8],0,3+f.i)
  put(f.name,f.box.slice(),0,f.i)
 }
 return blocks
}
export function equipped(fit){
 const labels=['得墨忒耳双腔','固体下接段','机械抽换带','备用匣','左舷独立工业舱候选']
 return layout(fit).concat(Object.values(envelopes).map((box,i)=>({id:labels[i],box,k:10,hub:0,angle:0,planned:i>=2})))
}
export function layout(fit){
 const list=[]
 const put=(id,k,box,planned=false,hub=0,angle=0)=>list.push({id,k,box,planned,hub,angle})
 put('舰桥',0,[90.5,29.9,0,24.4,8.6,18.8])
 for(const d of [-1,1]){
  put(d>0?'P 待援室':'S 待援室',1,[96.03,29.4,4.19*d,2.5,2.2,3.7])
  put(d>0?'P 接应 · X154':'S 接应 · X158',1,[d>0?125:127,16,d*10,d>0?58:62,2.32,1.5])
 }
 put('L01',0,[100,15,4.5,4,33.6,4.1])
 put('L01-B',0,[100,15,-4.55,4,33.6,4])
 for(const s of muster)put(s.name,1,[s.x,0,s.postZ,2.15,3,.42])
 for(const r of reserve)put(r.id+' 预留',6,[r.x,r.y,r.z,...r.size],true)
 for(const b of banks)put(b.id+' 储气',6,b.box)
 for(const z of compartments(fit||fittings()))if(!z.stop){
  if(z.id==='BR'){
   for(const d of [-1,1])put('BR '+(d>0?'P':'S')+' 短闸',1,[96.03,29.4,d*1.26,2.9,2.2,2.52])
  }else for(const g of z.gates)put(z.id+' 双闸',1,gateBox(g),false,z.ring||0)
  if(z.primary)put(z.id+' 主梯隔离门',1,gateBox(z.primary))
 }
 put('主轴',1,[312,0,0,432,3.7,4.6])
 for(const s of [-1,1]){
  put(s>0?'P01':'S01',1,[161,0,17.5*s,4,3.8,35])
  for(const x of [268,364])put('K1',6,[x,0,s*4.4,5,3.6,8.8])
 }
 for(const box of proposals[0][4])put('G01',1,box)
 for(const b of proposals[1][4])put(b[0]===347?'M02':'M01',6,b)
 for(const b of proposals[2][4])put(b[0]===347?'O2':b[0]===313?'O1':b[1]===7.5?'L02':'坞顶通道',3,b)
 put('外甲板巡检',6,[347,-1.9,-36.55,12.2,.7,6.5])
 for(const [id,box] of [
  ['调度厅',[316,0,18,8,3.6,8]],['LC-01',[316,0,18.65,4,3.6,34.4]],
  ['接收观察窗',[322,0,32.5,8,3.6,5]],['侧廊',[324.65,0,40,2.7,3.6,20]],
  ['设备间',[333.5,-.8,40,9,9.5,20]],
  ['设备通道',[327.5,-3.8,38,3,3.6,4]],['货运梯',[327.5,-2,32.5,3,7.6,3]],
  ['处理翼入口',[307.5,0,18,9,3.6,3.3]],['巡检梯',[304.5,-2,23.5,3,7.6,8]],
  ['巡检廊',[309.7,-3.8,20.7,7.4,3.6,13.2]],['来料窗',[307.6,-3.8,11.1,2.7,3.6,6]],
  ['检疫加工',proposals[3][4][1]]])put(id,4,box)
 for(const [id,box] of [['K01',proposals[3][4][0]],['回箱吊机',[313.08,-2.72,9.65,6.74,1.12,5.74]],['TK-01',[315,-4,18,4,3.4,8.3]],
  ['货运廊',[322.6,-3.8,28,6.8,3.6,28]],['货道',[316,-4.9,30,1.5,1.5,24]],
  ['气闸',[317.92,-3.6,41,1.2,4,1.2]],['出料管',[312.4,-4.81,15,4.5,.35,.35]]])put(id,5,box)
 for(const b of cells)put(b.id,4,[...positionOf(b),16.32,12.4,24.1])
 for(const d of [1,-1]){
  const tag=prefix(d)
  put(tag+' 通高机务',4,serviceBox(d))
  for(const [i,x] of hoists.entries()){
   put(tag+(i?' 备用梯':' 主梯'),1,[x,20.75,d*(i?4.08:4.4),3.95,45.31,i?3.51:4.1])
   for(const y of levels)put(tag+' 人员桥',1,[x,y,23.6*d,3.96,3.72,35.7])
  }
  for(const y of levels){
   put(tag+' 候船厅',4,[324.5,y,37*d,10.95,3.74,8])
   put(tag+' 观察廊',4,[316,y,43.5*d,101.1,3.74,5.1])
   put(tag+' 卸料轨',5,[333,y-5.04,38.8*d,52.2,1.21,1.21])
   for(const b of cells.filter(q=>q.d===d&&q.y===y))put(b.id+' 转运',5,[b.x,y-5.04,45.92*d,1.21,1.21,14.24])
  }
  put(tag+' 货梯',5,[317.92,28.09,38.8*d,1.56,18.7,1.62])
 }
 put('双舷横轨',5,[317.92,19.35,0,1.56,1.5,77.6])
 put('LC-01 转接井',5,[317.92,7.15,41.04,1.56,24.39,1.62])
 for(const [id,box,planned] of equipment)put(id,6,box,planned)
 put('动力间',6,[524,0,6.3,5,3.8,13])
 put('动力检修',6,[570,0,8,88,3.6,3.4])
 for(const hub of [201,431]){
  const k=hub===201?2:3
  put('转接舱',1,[hub,0,0,6,7,7])
  put('径向接驳',1,[hub,0,50,5,4,96],false,hub)
  put('接驳厅',k,[hub,0,100,6,3.6,16],false,hub)
  put('环廊',k,[hub,0,0,3.6,3.6,100],false,hub)
 }
 for(const r of rooms)put('单人舱',2,[...ringPoint(201,r.x,r.side*4.3),5,3.5,2.95],false,201,r.x/100)
 put('公共休息区',2,[...ringPoint(201,-10,0),6,3.5,4],false,201,-.1)
 put('W06 育苗回运',5,[...ringPoint(431,5.19,-1.09),.79,3.32,.65],false,431,.052)
 put('W06 分析回运',5,[286.93,-1.34,-25.09,4.4,.65,.79])
 put('W06 维修回运',5,[342.66,-1.34,-25.06,3.98,.65,.79])
 put('W05 清洗座',5,[440.09,1.12,100,.58,.72,.68],false,431)
 put('W05 取罐轨',5,[440,1.3,100,.55,.44,31],false,431)
 put('E02 滴灌回收',5,[...ringPoint(431,4,-2.54),.56,1.4,1],false,431,.04)
 put('径向供水',5,[431,2.24,49,.24,.24,98],false,431)
 put('净水干管',5,[359.83,2.24,-26.54,142.34,.24,.24])
 put('水管支路',5,[431,2.24,-13.27,.24,.24,26.54])
 for(const x of [288.66,344.18])put(x<300?'M01 冲洗回收':'M02 清洗回收',5,[x,1,-26.54,1,2.45,.5])
 put('总仓巡检廊',5,[...ringPoint(431,0,5.5),5,3.6,31],false,431)
 for(let i=1;i<=8;i++){
  const arc=bayX(i)
  put('S0'+i,5,[...ringPoint(431,arc,10),4,3.6,3.7],false,431,arc/100)
 }
 for(const [id,box] of reservations)put(id,5,box,id==='环下交接锁')
 for(const [key,pts] of Object.entries(runs)){
  const name=key==='branch'?'M01 固定分管':key.startsWith('clean')?'R02 净水':'E02 待验废水'
  for(const box of tubes(pts,[.34,.34,.34]))put(name,9,box,false,key.endsWith('Turn')?431:0)
 }
 for(const [k,b] of [['M01 下抽泵盒',labSkid],['LC-01 废水待验',greyBox],['LC-01 回送',returnPort]])put(k,9,b)
 for(const link of segments('B'))put(isBuilt(link)?'B1 回运线':'回运支线',5,trunkBox(link),!isBuilt(link),link.rotor?431:0)
 put('B1 巡检梯',1,[304.5,-6.25,14,3,8.6,9.6])
 put('B1 观察窗',5,[305.5,-9,9.29,5,2.6,2.65])
 const firstPipe=list.length
 for(const b of tubes(pilot,[.36,.36,.36]))put('P-01 固定管',9,b)
 for(const [k,name] of Object.entries({feed:'M02 泵组',drain:'V2 末阀',receiver:'LC-01 接收盒',inlet:'固定入口',blind:'支根盲板'}))put(name,9,volumes[k])
 for(const b of tubes(takeoff,[.56,.56,.56]))put('X02 封帽预留',9,b,true)
 list.slice(firstPipe).forEach(row=>row.owner='P-01')
 const firstX02=list.length
 put('HAD-01 清洁侧',8,[316,-8.5,-48,39.4,6.7,12])
 put('HAD-01 密封分流',8,[316,-8.5,-66,39.4,6.7,23.5])
 put('避难与通信',1,[329.85,-9,-45.76,4,3.35,3.7])
 for(const [i,x] of lifts.entries())for(const box of crewVolumes(x))put(i?'HX-B':'HX-A',1,box)
 for(const [x,y] of legs)put('X02 支承桁架',8,[x,y,-27.65,2.35,3.2,28.7])
 for(const box of tubes([...transferLine,...internal.slice(1)],railSize))put('X02 密封侧取',8,box)
 for(const [i,x] of [304,316,328].entries())put('HAD-0'+(2+i)+' 预留',8,[x,-15.67,-60,11.4,6.45,34.4],true)
 put('HAD-05 预留',8,[316,-23.1,-60,34.8,6.8,34.4],true)
 put('X02 下挂预留',8,auxiliary,true)
 list.forEach((row,i)=>{if(i>=firstX02||row.id==='HAD 双闸')row.owner='X02'})
 return list.concat(portBlocks(fit))
}
const $=id=>document.getElementById(id)
const color=c=>'#'+c.toString(16).padStart(6,'0')
export function shipPlan(scene,camera,orbit,rings,wake,frame,mounts,berth,stages,portOps,readRoutes){
 const root=new T.Group(),panel=$('globalPlan'),rotors={},items=[],pins=[],keys=[]
 let harbour,fleet,hades,shade,study,pipes,detail,active=false,filter=-1,state='both',shell=true,ready=false,local=-1
 const paths=passagePlot(root,rotors,readRoutes)
 root.visible=false;scene.add(root)
 const blocks=[]
 let fitted
 function syncPort(){
  const fit=portOps?.s.fit
  if(!fit)return
  if(fit!==fitted){
   fitted=fit
   portBlocks(fit).forEach(({box,angle},i)=>{
    const item=blocks[i],{body,original}=item
    body.scale.set(...box.slice(3).map((n,j)=>n/original[j]))
    body.position.set(...box.slice(0,3));body.rotation.x=angle
    item.box=box;item.angle=angle
   })
  }
  for(const {body,box,vessel} of blocks){
   if(vessel<0)continue
   const {drop,sleeve}=portOps.stroke(vessel%3)
   if(vessel<3)body.position.y=box[1]-drop
   else{
    body.scale.y=.12+.88*sleeve
    body.position.y=box[1]+box[4]*(1-body.scale.y)/2
   }
  }
 }
 const views=[
  ['舰桥',0,[91,30,0],true,74],['双舷气闸',1,[161,0,16],false,100],
  ['R01 居住环',2,[201,0,0],true,274],['G01 外廊',1,[313,0,-18.5],true,130],
  ['上置双舷机库',4,[316,35,58],true,204],['R02 生态环',3,[431,0,0],true,274],
  ['K01 物流',5,[390,-5,10],false,190],['动力检修',6,[567,0,8],true,110],
  ['后环总仓',5,[431,0,100],false,278,431],['前环居住舱',2,ringPoint(201,-18,0),false,278,201],
  ['K1 挂载',6,[268,0,0],false,76],['主轴',1,[230,0,0],true,155],
  ['O1 平台',3,[313,15,55],false,95],['O2 平台',3,[347,0,-30.5],true,52],
  ['M01 分析室',6,[285,0,-24],true,128],['M02 维修间',6,[347,0,-24],true,60],
  ['资源处理翼',4,[307,-3.8,14],true,50],['重装设备间',4,[333,-2,40],true,44],
  ['HL 左舷机库',4,[316,35,58],false,140],['HR 右舷机库',4,[316,35,-58],true,140],
  ['TK-01',5,[315,-4,18],true,54],['货运甲板',5,[322,-4,33],false,58],
  ['后挂载舱',6,[364,0,0],false,78],['升降井',0,[100,14,4],false,80],
  ['X02 哈迪斯',8,[316,-10,-60],true,112],
  ['B1 接收间',5,[312,-9,9.65],false,58],['后环交接锁',5,[427,-4.25,0],true,60,0,true],
  ['舰腹母港 C',7,[316,-47,0],false,223],
  ['LC-01 物流区',5,[316,0,28],false,92],['机库主梯',1,[324.5,24,4.4],true,98],
  ['双舷货梯',5,[317.92,26,-38.8],false,129],['通高机务间',4,[282,35,58],true,69],
  ['普罗米修斯',6,[558,-9,0],false,118],['PM-X 扩建位',6,[593,-9,11],false,47,0,true],
  ['P-01 固定管',9,[330,-6,-12],false,58],['X02 封帽预留',9,[322.5,-10.3,-33],true,48,0,true],
  ['下接双腔',10,[323.39,-11.5,3.1],true,12],['左舷工业预留',10,[316,-16,64],false,82,0,true],
  ['HF 首件维修',11,[351,-.3,-32],true,29],['船员与检修预留',11,[351,0,-24],false,22,0,true],['AS 医疗段',2,ringPoint(201,-50,0),false,48,201]]
 function build(){
  ready=true
  for(const hub of [201,431]){
   const g=new T.Group();g.position.x=hub;root.add(g);rotors[hub]=g
  }
  // Reduce the exterior brightness without changing ship materials or exports.
  shade=new T.Mesh(new T.PlaneGeometry(2,2),new T.ShaderMaterial({
   vertexShader:'void main(){gl_Position=vec4(position.xy,0.,1.);}',
   fragmentShader:'void main(){gl_FragColor=vec4(.015,.05,.095,.61);}',
   transparent:true,depthWrite:false,depthTest:false}))
  shade.frustumCulled=false;shade.renderOrder=80;root.add(shade)
  for(const {id,k,box,hub,angle,planned,vessel,owner} of outfitted(portOps?.s.fit).concat([42.5,47.5,52.5,57.5].map((s,i)=>({id:'AS / '+['接收','分流','隔离前室','监护'][i],k:2,box:[...ringPoint(201,-s,0),11,3.5,4.98],hub:201,angle:-s/100})),Object.entries(rescueBoxes).map(([name,box])=>({id:'救援 C / '+name,k:2,box,angle:0,hub:0})),annex.map(r=>({id:'A02 / 0'+(r.id-8),k:2,box:[...ringPoint(201,r.x,r.side*4.3),5,3.5,2.95],hub:201,angle:r.x/100})),[-31,31].map(x=>({id:x>0?'餐厅与侧退座':'卫浴洗衣',k:2,box:[...ringPoint(201,x,0),10.8,3.5,12],hub:201,angle:x/100})))){
   const [x,y,z,w,h,d]=box,loop=id==='环廊',c=groups[k][1]
   const geo=loop?new T.TorusGeometry(d,1.95,8,150).rotateY(Math.PI/2):new T.BoxGeometry(w,h,d)
   const opts={color:c,transparent:true,depthWrite:false,depthTest:false,toneMapped:false}
   const body=new T.Mesh(geo,new T.MeshBasicMaterial(opts))
   body.position.set(x-hub,y,z);body.rotation.x=angle;body.renderOrder=90
   const parent=hub?rotors[hub]:root
   parent.add(body)
   let edge
   if(!loop){
    const mat=planned?new T.LineDashedMaterial({...opts,dashSize:1.65,gapSize:.85}):new T.LineBasicMaterial(opts)
    edge=new T.LineSegments(new T.EdgesGeometry(geo),mat)
    edge.computeLineDistances();edge.renderOrder=92;body.add(edge)
   }
   const item={id,body,edge,k,planned,box,hub,angle,owner}
   items.push(item)
   if(k===7)blocks.push(Object.assign(item,{vessel,original:box.slice(3)}))
  }
  root.traverse(o=>o.layers.set(12))
  for(const [i,[name,k,pos,up,span,hub,planned]] of views.entries()){
   const el=document.createElement('button');el.textContent=name
   el.style.setProperty('--c',color(groups[k][1]));el.className='shipPin '+(up?'north':'south')
   el.onclick=()=>focus(i);$('shipPins').append(el)
   pins.push({el,k,pos,up,hub,planned})
  }
  for(const [i,[name,c,desc]] of groups.entries()){
   const b=document.createElement('button');b.textContent=name;b.title=desc
   b.style.setProperty('--c',color(c));b.onclick=()=>{filter=filter===i?-1:i;refresh()}
   $('shipKeys').append(b);keys.push(b)
  }
 }
 function focus(i){
  if(i<0){local=-1;frame('shipPlan');return}
  local=i
  const [name,k,[x,y,z],up,span,hub]=views[i]
  const target=orbit.target;target.set(x,hub?0:y,hub?0:z)
  camera.position.copy(target).addScaledVector(new T.Vector3(hub?1:.29,.85,hub?.53:1).normalize(),span*Math.max(1,1.3/camera.aspect)/.49)
  orbit.update();refresh()
 }
 function refresh(){
  const crew=state==='crew'
  paths.show(crew)
  $('crewStart').hidden=!crew
  keys.forEach((b,i)=>{
   b.disabled=state==='future'&&!items.some(o=>o.planned&&o.k===i)
   if(b.disabled&&filter===i)filter=-1
  })
  for(const {body,edge,k,planned} of items){
   const on=filter<0||filter===k
   body.visible=state==='both'||planned===(state==='future')
   body.material.opacity=crew?(on?.21:.035):on?(planned?.14:.79):.048
   body.renderOrder=on?90:86
   if(edge)edge.material.opacity=crew?(on?.3:.05):on?1:.07
  }
  keys.forEach((b,i)=>b.classList.toggle('selected',filter===i))
  for(const b of $('statusPlan').children)b.classList.toggle('on',state===b.dataset.state)
  $('shellPlan').textContent=shell?'隐藏舰壳':'显示舰壳'
  $('planNote').textContent=crew?'人员通路　·　青色步行　橙色换乘　绿色 L01-B　金点观察位　红色受限　·　双环接驳按辐条示意':state==='future'?'X02 封帽支段、HAD-02 至 05 及下挂待审 · 回运待接 M01 和 E02 · DC-X1 / X2 预留 · PM-X1 / X2 待装机，共用 3 MW 试载接口':(local<0?'全舰 · 680 米':views[local][0])+'　/　'+(filter<0?'实色已建　虚线待建　·　点击标注靠近':groups[filter][2])
  camera.layers.set(12);if(shell)camera.layers.enable(0)
  wake()
 }
 const more=$('otherPlans')
 document.addEventListener('pointerdown',e=>{if(more.open&&!more.contains(e.target))more.open=false})
 window.addEventListener('keydown',e=>{
  if(more.open&&e.key==='Escape'){e.stopImmediatePropagation();more.open=false}
 },true)
 more.addEventListener('click',e=>{if(e.target.closest('button'))more.open=false})
 $('toHarbour').onclick=()=>frame('harbour')
 $('shipReset').onclick=()=>{filter=-1;state='both';shell=true;focus(-1)}
 $('shellPlan').onclick=()=>{shell=!shell;refresh()}
 $('planExit').onclick=()=>frame('all')
 $('detailKeel').onclick=()=>frame('keelPlan')
 for(const b of $('statusPlan').children)b.onclick=()=>{state=b.dataset.state;if(state==='crew')filter=-1;refresh()}
 const v=new T.Vector3()
 function update(){
  if(!active)return
  rotors[201].rotation.x=rings[0].rotation.x;rotors[431].rotation.x=rings[1].rotation.x
  syncPort()
  if(detail){detail.update();return}
  paths.update()
  const placed=[]
  for(const [i,{el,k,pos,up,hub,planned}] of pins.entries()){
   el.hidden=true
   if(filter>=0&&k!==filter)continue
   if(filter<0&&state!=='future'&&k!==7&&i>=8&&i!==12&&i!==15&&(local<0||k!==views[local][1]))continue
   if(i>=16&&local<0&&!planned&&k!==7&&k!==filter)continue
   if((state==='future'&&!planned)||(state!=='future'&&state!=='both'&&planned))continue
   v.set(...pos)
   if(hub)v.applyQuaternion(rotors[hub].quaternion)
   v.project(camera)
   const x=(v.x+1)*innerWidth/2,y=(1-v.y)*innerHeight/2
   if(Math.abs(v.z)>1||x<52||x>innerWidth-52)continue
   for(const n of [1,-1,1.65,-1.65]){
    const dy=Math.round(Math.min(102,innerHeight*.13)*n*(up?-1:1)),cy=y+dy
    if(cy<95||cy>innerHeight-115||placed.some(([a,b])=>Math.abs(a-x)<108&&Math.abs(b-cy)<36))continue
    el.style.left=x+'px';el.style.top=cy+'px'
    el.classList.toggle('above',dy<0);el.style.setProperty('--leg',Math.abs(dy)+'px')
    el.hidden=false;placed.push([x,cy]);break
   }
  }
 }
 return {update,toggle(on,mode){
  if(!on&&!active)return
  more.open=false
  active=on;root.visible=on;panel.hidden=!on;document.body.classList.toggle('globalPlanning',on)
  if(on&&!ready)build()
  if(on)syncPort()
  const api={root,rotors,items,camera,orbit,wake,frame}
  if(mode==='returnPlan'&&!study)study=returnPlan(api)
  if(mode==='poseidon'&&!pipes)pipes=pipePlan(api)
  if(mode==='hades'&&!hades)hades=hadesPlan({...api,shade,mounts})
  if(mode==='fleet'&&!fleet)fleet=fleetPlan({...api,shade,mounts,berth})
  if(mode==='harbour'&&!harbour)harbour=harbourPlan({...api,shade,mounts,berth,stages})
  detail=mode==='harbour'?harbour:mode==='fleet'?fleet:mode==='hades'?hades:mode==='returnPlan'?study:mode==='poseidon'?pipes:null
  for(const plan of [study,pipes,hades,fleet,harbour])if(plan&&plan!==detail)plan.toggle(false)
  if(!on||detail)paths.show(false)
  if(detail){detail.toggle(true);return}
  if(on){local=-1;refresh()}
  else camera.layers.set(0)
 }}
}
