import {gap,deckId,cabinPlane} from './routeGeometry.js'
import {fore} from './foreStructure.js'
import {decks,gates,stations} from './zeusBays.js'
import {joinBridge} from './flagDeck.js'
import {clinicalWing,ward} from './medicalSpec.js'
import {connectRescue,N} from './escape.js'
import {lifts as hx,apron,upper as landing,floor} from './hadesSpec.js'
import {servicePoints} from './powerSpec.js'
import {backupX,backupZ,muster} from './pressureSpec.js'
import {X,Z,TOP} from './lift.js'
import {PORT} from './eva.js'
import {rooms,annex} from './habitat.js'
import {HUB,TRAVEL} from './transfer.js'
import {posts} from './forgeSpec.js'
import {terminals} from './oreSpec.js'
import {bayX} from './stockWalk.js'
import {bays} from './engineering.js'
import {links} from './crewWay.js'
import {shaftX,roof} from './lookout.js'
import {lane09} from './fold09.js'
import {drop} from './cargoDeck.js'
import {site06} from './liftLimits.js'
import {hoists,levels,lounge,commissioned,mainBay,prefix,label} from './hangars.js'
import {fittings} from './portTransit.js'

// Metres in each real walking plane. The two rings use their unrolled deck
// coordinate. Only an explicit transport or stair edge can change planes.
export const groups=['指挥与主轴','双舷气闸','前环居住','后环生态与总仓','外廊与观测','物流与处理','左舷机库','右舷机库','舰腹母港','动力与挂载','哈迪斯 X02']
// Keep the public surface used by historic surveys and guidance tools.
export {gap,deckId,cabinPlane}
export function passages(fit=fittings(),home=mainBay,gaia=false,medical=false,command=false){
 const nodes=new Map(),segments=[],places=[]
 function add(id,x,z,plane='axis'){
  if(nodes.has(id))throw Error('重复站点 '+id)
  nodes.set(id,{id,x,z,plane,edges:[]})
  return id
 }
 const byId=id=>nodes.get(id)
 function place(group,id,name,tip='',type='现场'){
  const node=byId(id)
  if(terminals.includes(id))tip+=' · Shift+U 得墨忒耳'
  Object.assign(node,{group,name,tip,type})
  places.push(node)
  return id
 }
 function link(a,b,kind='walk',length,planes){
  const from=byId(a),to=byId(b)
  const cost=length??gap(from,to)
  if(!cost)throw Error('无效通路 '+a+' / '+b)
  from.edges.push({to,kind,cost});to.edges.push({to:from,kind,cost})
  if(kind==='walk')segments.push({from,to,planes:planes||[from.plane]})
 }
 function line(...ids){for(let i=1;i<ids.length;i++)link(ids[i-1],ids[i])}
 const axis=x=>'ax'+x
 const hall=[...(command?[...decks.flatMap(gates),...fore.map(h=>h.xr),118,154,158]:[]),...(gaia?[N]:[]),334,339,350,361,372,X,PORT,HUB,268,364,431,524,316,318,shaftX,...hoists,...links].sort((a,b)=>a-b)
 line(...hall.map(x=>add(axis(x),x,0)))
 place(0,axis(X),'主轴 · L01','舰桥升降机前，向舰尾通往各站')
 if(command){
  Object.assign(byId(axis(161)),{name:'X161 · 后接应',tip:'雅典娜救援登记，Shift+Z 复核'})
  place(0,axis(118),'指挥 · 就地接管','右壁硬停 · Shift+Z')
  for(const [i,b] of decks.entries()){
   const id=add(stations[i],b.x,6.5*b.d)
   for(const [j,x] of gates(b).entries())line(axis(x),add(b.id+(j+1)+'door',x,6.5*b.d),id)
   const h=fore[i]
   line(axis(h.xr),add(h.id+'door',h.xr,6.5*b.d),b.id+(i?'2':'1')+'door')
   place(0,id,b.id+' · '+b.label+(i?'独立复核舱':'核心计算舱'),'两道互锁门 · 沿标线进出 · Shift+Z')
  }
 }
 place(0,axis(316),'中段 · 316 m','左舷 LC-01，右舷邻近 G01 和 L03')
 place(0,axis(350),'AX · 中段隔离区','在 341–359 m 之间，可由两端经双闸撤离')
 for(const {id,x,z,name} of muster){
  link(axis(x),add(id,x,z))
  place(0,id,name,'E 打开损管台 · 核对氧气与应急撤离')
 }
 link(axis(X),add('l01',X,Z))
 link('l01',add('bridgeCar',X,Z,'bridge'),'lift',TOP)
 if(command){
  joinBridge({add,line,link,place})
  // Local return button targets the upper landing without adding a fast-travel pad.
  Object.assign(byId('upper'),{name:'L01 上层梯口',tip:'面向左舷按 E 呼梯，右舷为 L01-B 备用梯'})
 }
 else line('bridgeCar',add('upper',X,0,'bridge'),add('bridge',92.8,0,'bridge'),add('bridgeSide',92.8,servicePoints.emergency.z,'bridge'),add('emergency',servicePoints.emergency.x,servicePoints.emergency.z,'bridge'),add('bow',81,servicePoints.emergency.z,'bridge'))
 link(axis(X),add('rescueLift',backupX,backupZ))
 link('rescueLift',add('upperB',backupX,backupZ,'bridge'),'rescue',TOP+10)
 link('upperB','upper')
 place(0,'rescueLift','L01-B · 舰桥应急梯','右舷独立导轨 · 自动呼梯后按 R 升降')
 place(0,'bridge','舰桥 · 舰长席','F 入座或离席，G 控制双环')
 place(0,'emergency','PM-E · 舰桥应急席','E 监控应急供电、执行黑启动')
 place(0,'bow','舰首观察窗','沿舷梯、横向通道和中央梯前往观察窗','观察')
 for(const d of [1,-1]){
  const id=d===1?'P01':'S01'
  line(axis(PORT),add(id,PORT,24.4*d),add(id+'-lock',PORT,30.2*d),add(id+'-out',PORT,36.08*d))
  place(1,id,id+' · '+label(d)+'气闸','对正标线按 E，进闸确认泄压。返舱复压后再按 E 验压')
  place(1,id+'-out',label(d)+'出舰','本人在场确认，沿径向退出。T 选舷，R 返航','出舱')
 }
 for(const [i,x] of [HUB,431].entries()){
  const id=i?'R02':'R01',cab=id+'-car'
  link(axis(x),add(id+'-base',x,4.5))
  link(id+'-base',add(cab,x,TRAVEL+4.5,id),'ring',TRAVEL)
  link(cab,add(id,x,100,id))
  place(2+i,id,id+(i?' · 生态大厅':' · 居住大厅'),'可绕环巡览或原路乘车返回')
  if(i)link(id,add('E02',x+4,100,id))
  if(gaia&&!i){
   const entries=annex.slice(0,4).map((r,j)=>add('ad'+j,x+r.x,100,id))
   line(id,...entries,add('diningDoor',x+31.5,100,id),add(id+'-arc',x+32,100,id),add(id+'-far',x+Math.PI*100,100,id))
   for(const r of annex){
    const room=add('room'+r.id,x+r.x,100+r.side*3.1,id)
    link(entries[(r.id-9)%4],room)
    place(2,room,'A02 · 0'+(r.id-8)+' 号住舱'+(r.id>13?' · 预留':''),'E 开关个人柜，L 切换照明')
   }
   link('diningDoor',add('mess',x+31.5,96.53,id))
   link('diningDoor',add('bayB',x+31.5,101.13,id))
   place(2,'mess','R01 · 八席餐厅','Shift + J 盖亚值班台')
   place(2,'bayB','R01 · 退避座前','人员止步线 · 请勿进入充电区')
  }else line(i?'E02':id,add(id+'-arc',x+32,100,id),add(id+'-far',x+Math.PI*100,100,id))
  place(2+i,id+'-arc',id+' · 环廊','可沿环廊继续步行一周')
  if(!i){
   const doors=rooms.slice(0,4).map((room,j)=>add('door'+j,x+room.x,100,id))
   line(id,...doors,...(gaia?[add('washDoor',x-31.5,100,id)]:[]),add('foreArc',x-32,100,id),...(medical?clinicalWing(x,id,add,line,place):[]),add('foreFar',x-Math.PI*100,100,id))
   if(gaia){link('washDoor',add('wash',x-31.5,96.53,id));place(2,'wash','R01 · 卫浴与洗衣','洗漱、锻炼及洗衣区')}
   for(const r of rooms){
    const room=add('room'+r.id,x+r.x,100+r.side*3.1,id)
    link(doors[(r.id-1)%4],room)
    // Walking destinations stay fixed. A carrier must complete the docking
    // stroke before the crew can acknowledge either of the two destinations.
    if(medical&&r.id===7){
     byId(room).berth04={x:x+r.x+ward.roomShift,z:100+r.side*3.1}
     byId('asBed').berth04={x:x-ward.bed,z:100-ward.dock}
    }
    place(2,room,'A01 · 0'+r.id+' 号住舱','E 开关个人柜，L 切换照明')
   }
  }else{
   line(id,add('aftArc',x-32,100,id),add('aftFar',x-Math.PI*100,100,id))
   place(3,'E02','E02 · 育苗水站','U 操作废水分流，Y 查看育苗与用水，隔窗观察 W06')
   link(id,add('depot',x,106,id))
   place(3,'depot','R02 · 总仓入口','U 操作 W05 双盘回送，现场派航和入库')
   const racks=Array.from({length:8},(_,j)=>add('rack'+(j+1),x+bayX(j+1),106,id))
   line(...racks.slice(0,4),'depot',...racks.slice(4))
   racks.forEach((r,j)=>place(3,r,'总仓 · S0'+(j+1)+' 货区',(j===3?'U 核对回送，':'')+'E 指派巡检，离开后可在舰况查看结果'))
  }
 }
 for(const x of links)link(axis(x),add('g'+x,x,-18.5))
 line('g245',add('labDoor',285,-18.5),add('HX-A',hx[0],-18.5),'g313',add('HX-B',hx[1],-18.5),add('shopDoor',339.5,-18.5),'g387')
 // Independent 9 m lifts. At the bottom both lock pairs lead to the
 // clean gallery. No path edge crosses the sealed observation partition.
 const deck=(id,x,z=floor.aisle[1])=>add(id,x,z,'hades')
 for(const [i,x] of hx.entries()){
  const id=i?'HX-B':'HX-A',side=i?'备用':'主'
  place(10,id,id+' · '+side+'井入口','走进轿厢后按 R，下降 9 m 到清洁侧')
  link(id,add(id+'-top',x,landing))
  link(id+'-top',deck(id+'-base',x,landing),'hades',-apron+(i?2:0))
  line(id+'-base',deck(id+'-turn',x),deck(i?'had2':'had1',x,-50.93))
 }
 const branch=(id,x,z)=>link(deck(id+'-aisle',x),deck(id,x,z))
 branch('hadService',311.56,-47.48)
 branch('hadShift',325.5,-47.72)
 branch('shelter',329.85,-45.76)
 branch('hadGear',331.88,-51.29)
 line('HX-A-turn','hadService-aisle','HX-B-turn','hadShift-aisle','shelter-aisle','hadGear-aisle')
 place(10,'had1','HAD-01 · 接收查箱岗','E 核对 B1 原座，密封侧取已签收箱')
 place(10,'had2','HAD-01 · 分流复核岗','E 复核箱号与暂存位，隔窗观察分流')
 place(10,'hadService','X02 · 侧轨检修位','E 检查密封、输出盒抽换、停机保护与偏载')
 place(10,'hadShift','X02 · 交班区','保留两班交接空间，向舰尾是避难位')
 place(10,'hadGear','X02 · 工具与换装','清洁侧工具柜，穿过横廊可到交班区')
 place(10,'shelter','X02 · 四人避难位','G01 失压留在这里 · O 损管，Shift+H 查看 08 接应')
 for(const [i,x] of [245,313,387].entries())place(4,'g'+x,'G01 · '+['前','中','后'][i]+'段 '+x+' m','双门自动互锁，可从三条支路返回')
 line('labDoor',add('M01',285,-24.12),add('labWater',288.66,-24.12))
 place(4,'M01','M01 · 样本分析','E 查看数据，可派出信使号')
 place(4,'labWater','M01 · 清洗水站','U 操作 M01 分管，Y 查看用水及回收')
 line('shopDoor',add('M02',339.5,-23.95),add('shopWater',344.18,-23.95),add('shopTurn',347,-23.95),add('O2',347,-31))
 if(gaia)connectRescue({add,line,link,axis})
 // Keep the through-aisle clear. Equipment controls are short spurs, never transit links.
 line('shopTurn',add('forgeAisle',349.90,-23.95),add('forgeTurn',354.98,-23.95))
 for(const [i,[id,x,z,title,tip]] of posts.entries()){
  link(['forgeAisle','forgeTurn','O2'][i],add(id,x,z))
  place(4,id,title,'Shift + G · '+tip)
 }
 place(4,'M02','M02 · 工程维修','E 派出巡检臂')
 place(4,'shopWater','M02 · 工具水站','U 分流，V 操作 P-01 固定管，Y 调度用水、回收与 B1 箱运')
 place(4,'O2','O2 · 外甲板观察','E 巡检三处装甲板，舰况显示进度','观察')
 link(axis(shaftX),add('roofBase',shaftX,4.35))
 link('roofBase',add('roofTop',shaftX,4.35,'roof'),'roof',roof)
 link('roofTop',add('O1',shaftX,55.4,'roof'))
 place(4,'O1','O1 · 坞顶观察','E 防护窗，T 跟踪信使号','观察')

 // The processing aisle doubles back under its own entrance. The B1 window
 // is reachable only via the far end of the stair and a second descent.
 line(axis(316),add('LC-01',316,18),add('lounge',316,32.5),add('galleryDoor',324.65,32.5),add('freightCar',327.45,32.5))
 link('galleryDoor',add('window',324.65,39))
 place(5,'LC-01','LC-01 · 调度厅','清洁侧等候，折返梯分向。青色灯带通往观察窗和货运梯')
 place(5,'window','LC-01 · 转接井观察','从人员侧查看货箱与接收井','观察')
 line('LC-01',add('landing',304.5,18))
 link('landing',add('turn',304.5,26.35,'process'),'walk',undefined,['stairs'])
 line('turn',add('aisle',307.6,26.35,'process'),add('Q01',307.6,21,'process'),add('junction',307.6,17.55,'process'),add('C01',307.6,10.3,'process'))
 line('junction',add('ramp',304.5,17.55,'process'),add('B1',304.5,9.42,'process'))
 for(const k of ['landing','turn','ramp','B1'])byId(k).walkX09=lane09
 place(5,'Q01','Q01 · 检疫加工窗','先到检疫窗，沿原折返梯返回，禁止横穿轨道','观察')
 place(5,'C01','C01 · 来料交接窗','隔窗观察来料与分流','观察')
 place(5,'B1','B1 · 密封接收窗','U 分流，V 核验 P-01 管输，隔窗查看 B1 签收箱','观察')
 link('freightCar',add('cargoCar',327.45,32.5,'freight'),'car',drop)
 line('cargoCar',add('cargoRail',321.25,32.5,'freight'),add('cold',321.25,18,'freight'))
 line('cargoRail',add('freight',321.25,38.1,'freight'),add('H01',332,38.1,'freight'))
 place(5,'cargoRail','独立货运轨道','沿密封廊查看货运轨道','观察')
 place(5,'freight','LC-01 · 货运层','从密封侧查看样品转接','观察')
 place(5,'cold','TK-01 · 低温接收窗','查看低温接收端，K1 前检修廊可验锁座','观察')
 place(5,'H01','H01 · 卷扬设备间','H02 仍为预留位','观察')
 for(const d of [1,-1]){
  const tag=prefix(d),group=d>0?6:7
  for(const [j,x] of hoists.entries()){
   const base=tag+'lift'+j
   link(axis(x),add(base,x,4.4*d))
   place(group,base,tag+(j?' · 备用梯':' · 主梯'),'可在主轴、下层和上层之间换乘')
   const cars=levels.map(y=>{
    const level=deckId(d,y),lift=add(level+'car'+j,x,4.4*d,level)
    byId(lift).dock06=site06(d,j,y)
    link(base,lift,'hangar',y)
    return lift
   })
   link(...cars,'hangar',levels[1]-levels[0])
  }
  for(const [i,y] of levels.entries()){
   const level=deckId(d,y),name=tag+(i?' 上层':' 下层')
   const entries=commissioned.filter(b=>b.d===d&&b.y===y)
   const bays=entries.map(b=>add(b.id,b.x,lounge*d,level))
   const wait=add(level+'wait',hoists[0],37*d,level)
   line(level+'car0',wait,bays[1])
   const exit=add(level+'exit',hoists[1],lounge*d,level)
   link(level+'car1',exit)
   line(add(level+'shop',286,lounge*d,level),exit,...bays)
   place(group,wait,name+' · 候船厅','两部人员梯均可返回主轴')
   place(group,level+'shop',name+' · 通高机务','现场机务台可派工，也可在舰况查看进度','观察')
   for(const b of entries)place(group,b.id,b.id+' · '+(i?'上层':'下层')+'泊位','在密封廊查看泊位，实艇停稳后可登艇','观察')
  }
 }
 const at=deckId(home.d,home.y)
 line(home.id,add('gangway',home.x,home.d*49.1,at),add('equipment',home.x,home.d*54.3,at),add('EX-01',home.x,home.d*60,at))
 place(home.d>0?6:7,'gangway','EX-01 · 登艇廊','E 开关双门 · 当前 '+home.id)
 place(home.d>0?6:7,'equipment','EX-01 · 装备柜','C 开关储物柜，原路返回母舰')
 place(home.d>0?6:7,'EX-01','EX-01 · 驾驶位','E 入座，断电后按 F 离席')
 const point=(stop,id=stop,dx=0,dz=0)=>{
  const [x,,z]=fit.sites[stop]
  return add(id,x+dx,z+dz,cabinPlane(stop))
 }
 for(const stop of Object.keys(fit.sites))point(stop,'pc-'+stop)
 link(axis(318),'pc-axis')
 place(8,'pc-axis','L03 · 母港入口','前往双侧短颈或弧顶接驳厅')
 for(const [a,b] of [['axis','service'],['axis','hall'],['service','hall'],['hall','lower'],['hall','port'],['hall','starboard'],['port','lower'],['starboard','lower'],['lower','ship0'],['dock1','ship1'],['dock2','ship2']]){
  link('pc-'+a,'pc-'+b,'port',fit.track(a,b).getLength())
 }
 link('pc-service',point('service','service',0,4.4))
 place(8,'service','短颈 · 检修层','沿横向走道检查两组承力架')
 for(const [i,dx] of [-13.35,9.15].entries()){
  const id=point('service','check'+i,dx,4.4)
  link('service',id)
  place(8,id,(i?'后':'前')+'承力架 · 检修点','E 核对加强筋和检修座')
 }
 for(const [s,name] of [['hall','弧顶接驳厅'],['lower','中央泊位']]){
  link('pc-'+s,point(s,s,6))
  place(8,s,name,'原路回到接驳舱可换乘')
 }
 link('lower',point('lower','safety01',14.4))
 place(8,'safety01','01 泊位安全台','E 操作远征探索舰双锁、密封与冷移试验')
 for(const [i,s,d] of [[1,'port',1],[2,'starboard',-1]]){
  line('pc-'+s,point(s,s,0,12*d),'pc-dock'+i)
  place(8,s,label(d)+'登舰廊','沿水平通廊前往登舰梯')
 }
 for(const [i,name] of ['01 探索舰','02 登陆舰','03 资源舰'].entries()){
  const s='ship'+i
  link('pc-'+s,point(s,s,5))
  place(8,s,name+' · 接收舱','接收舱开放，内舱封闭。原路回登舰梯')
 }
 for(const b of bays.slice(0,4)){
  link(axis(b.x),add('K'+b.name,b.x,7.2*b.d))
  place(9,'K'+b.name,'K1 · '+b.name+' 检修','E 核对已安装的锁座')
 }
 line(axis(524),add('engine',524,8),add('cool',524,11))
 link('engine',add('grid',servicePoints.grid.x,servicePoints.grid.z))
 place(9,'grid','PM-01 · 普罗米修斯配电台','E 操作电源、支路与热控')
 link('engine',add('P3',612,8))
 place(9,'engine','动力间 · 主机控制','登记单人巡检，或在通行台领取工具车')
 place(9,'cool','动力间 · 冷却总管','E 切换冷却回路')
 place(9,'P3','P3 · 三联主机检修','E 逐台检查，返程后在 PM-01 复点解锁')
 return {nodes,segments,places,fit,home}
}
