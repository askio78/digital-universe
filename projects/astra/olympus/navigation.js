import {lifts as intakes,apron,lockLevels} from './hadesSpec.js'
import {above,lobby,shaftX} from './lookout.js'
import {inWay,links,seams} from './crewWay.js'
import {inLab} from './analysisRoom.js'
import {bayX,bayAt} from './stockWalk.js'
import {bays,power,thermal} from './engineering.js'
import {radius} from './loop.js'
import {inBypass} from './escape.js'
import {rooms,annex} from './habitat.js'
import {TOP,X,Z} from './lift.js'
import {stations as bridgeSeats,rails,midStair,aftStair,ramp,table} from './flagFloor.js'
import {nameOf,PORT,INNER,OUTER} from './eva.js'
import {here as onHangar,hoists,levels,prefix,commissioned} from './hangars.js'
import {seats} from './sortie.js'
import {stops} from './interior.js'

const canvas=document.querySelector('#radar'),ctx=canvas.getContext('2d')
const orange='#ff9958',cyan='#84e3f4',muted='#abc1d5',white='#f5faff'
const line=(x,y,w,h,c)=>{ctx.fillStyle=c;ctx.fillRect(x,y,w,h)}
function text(t,x,y,c=muted,size=11,align='center'){
 ctx.font='500 '+size+'px system-ui';ctx.fillStyle=c;ctx.textAlign=align;ctx.fillText(t,x,y)
}
function marker(x,y,a){
 ctx.save();ctx.translate(x,y);ctx.rotate(a)
 ctx.fillStyle='#ff984329';ctx.beginPath();ctx.moveTo(0,0);ctx.arc(0,0,27,-.61,.61);ctx.fill()
 ctx.strokeStyle='#111c2c';ctx.lineWidth=2;ctx.fillStyle=orange
 ctx.beginPath();ctx.moveTo(10,0);ctx.lineTo(-6,-6);ctx.lineTo(-3,0);ctx.lineTo(-6,6);ctx.closePath();ctx.stroke();ctx.fill()
 ctx.restore()
}
export function chart(p,yaw,air,seated,rail,station,systems,catalog,boat,collect,desk,pressure){
 if(canvas.hidden)return
 const {y}=p,x=seated?91:p.x,z=seated?0:p.z
 // Project one forward step in the same local chart as the player. Map axes
 // may be reversed or scaled independently. Keep the viewport fixed here.
 function locate(px,py,u=x,v=z){
  const a=px(u),b=py(v)
  marker(a,b,Math.atan2(py(v+Math.sin(yaw))-b,px(u+Math.cos(yaw))-a))
 }
 const bridge=y===TOP,rising=y>0&&!bridge,port=!bridge&&!rising&&Math.abs(x-PORT)<6
 ctx.setTransform(3,0,0,3,0,0)
 ctx.clearRect(0,0,320,196)
 const d=Math.sign(z)
 if(!air.flight&&y===0&&x>=109&&x<=155&&Math.abs(z)<=12&&pressure?.cores){
  const b=pressure.cores.bays[x<132?0:1],px=u=>160+(u-b.x)*10,py=v=>164-v*b.d*11.2
  text(b.id+'  /  '+b.label+'    '+b.mode,12,18,white,13,'left')
  text(pressure.cores.hint({plane:'axis',x,z})||'Shift+Z  指挥台',307,18,cyan,11,'right')
  line(6,151,308,26,'#355970');line(90,41,140,68,'#375367')
  line(96,py(6.5*b.d)-7,128,14,'#236a65')
  for(const l of [...b.locks,b.short]){
   line(px(l.x)-8,104,16,48,'#476076')
   for(const [v,a] of [[2.48,l.outer],[4.88,l.inner]])line(px(l.x)-8,py(b.d*v),16,3,!pressure.cores.available(l)?'#ff6349':a===1?cyan:orange)
   text(l.id,px(l.x)+13,131,white,11,'left')
  }
  for(let i=0;i<8;i++)line(116+i*11,51,9,17,i===7?'#637488':b.i?cyan:orange)
  text('主轴    /    X '+x.toFixed(1),160,188,muted,11);locate(px,py)
  return
 }
 if(!air.flight&&y<0&&y>=apron&&z<=-20&&x>=296&&x<=336){
  const px=u=>160+(u-316)*7.5,py=v=>36+(v+21)*-4.13
  const fail=pressure?.s.id==='G01',held=pressure?.s.id==='HAD'
  text('X02   /   HAD-01',12,18,white,13,'left')
  text(fail?'G01 隔离':held?'清洁廊隔离':y.toFixed(1)+' m',306,18,fail||held?orange:cyan,12,'right')
  line(15,py(-42),290,50,'#355970')
  line(28,py(-48),264,10,'#367984')
  for(const [i,u] of intakes.entries()){
   const col=fail||!i&&pressure?.failed('HAD')?'#ff6349':cyan
   line(px(u)-10,37,20,py(-42)-36,'#416880')
   line(px(u)-10,36,20,10,col)
   text(i?'HX-B':'HX-A',px(u)+13,44,col,10,'left')
   for(const v of lockLevels)line(px(u)-10,py(v),20,3,held?orange:cyan)
   text(i?'复核':'接收',px(u),168,white,10)
  }
  line(246,py(-43),35,16,'#237a61')
  text('避难',263,py(-46),white,10)
  text('检修',px(311),138,white,10);text('交班',px(325),138,white,10)
  text('装备',px(332),168,white,10)
  line(24,py(-54),272,2,orange)
  text('密封窗   /   箱轨与暂存区禁止进入',160,189,orange,10)
  locate(px,py);return
 }
 const inLift=!air.flight&&Math.abs(z)>1.2&&Math.abs(z)<7&&hoists.some(u=>Math.abs(x-u)<1.85)
 if(inLift||onHangar(p)&&Math.abs(z)<46.55){
  const px=u=>160+(u-316)*2.73*d,py=v=>54+v*d*2.5
  const tier=levels.indexOf(y)
  text(prefix(d)+'   /   '+(inLift?'人员升降井':tier?'上层':'下层'),13,19,white,13,'left')
  text(y.toFixed(1)+' m',302,19,cyan,12,'right')
  line(29,48,260,9,'#46657a')
  for(const [i,u] of hoists.entries()){
   line(px(u)-6,58,12,104,'#3b637f')
   line(px(u)-5,60,10,11,i?cyan:orange)
   const failed=pressure?.failed(prefix(d)+(i?'B':''))
   text(failed?'停运':i?'备用梯':'主梯',px(u),43,failed?orange:white)
   if(failed)line(px(u)-7,64,14,5,'#fd6555')
   if(pressure?.zone()?.primary?.plane===prefix(d)+y){
    for(const a of i?[12,16.2]:[7.25])line(px(u)-9,py(d*a),18,3,i?orange:'#fd6555')
   }
  }
  line(px(324.5)-12,137,24,25,'#34767a');line(22,156,276,12,'#3b637f')
  const work=desk?.shop(d),flag=work?.dirty||work?.task>=0
  line(px(282)-43,169,86,16,flag?'#832d28':'#1b5b63')
  text(work?.dirty?'机务 · 隔离':work?.task>=0?'机务 · 忙':'通高机务',px(282),181,white,10)
  for(const b of commissioned.filter(q=>q.d===d&&q.tier===Math.max(0,tier))){
   const current=desk?desk.s.parked&&b===desk.s.home:b===boat?.berth
   const off=desk?.reason(b),reserved=b===desk?.s.target
   line(px(b.x)-20,169,40,16,off?'#832d28':current?'#a74819':reserved?'#146754':'#244259')
   text(b.id,px(b.x),181,current||off?white:cyan,10)
  }
  text(desk?(desk.s.parked?'停靠 '+desk.s.home.id:'返航 '+desk.s.target.id):'登艇廊',px(282),144,muted)
  text(d>0?'舰首 ←':'→ 舰首',px(282),43,muted)
  locate(px,py)
  return
 }
 if(!air.flight&&(above(p)||lobby(p))){
  text('O1   /   坞顶起降观察台',14,20,white,13,'left')
  text(y.toFixed(1)+' m',302,20,cyan,12,'right')
  const px=u=>174-(u-shaftX)*10,py=v=>164-v*2.08
  line(50,161,220,11,'#345268');line(156,55,36,99,'#385675')
  line(156,141,36,19,'#287581');line(79,36,120,24,'#23616d')
  line(79,35,120,2,cyan);line(156,141,36,2,orange)
  text('O1',102,52,white);text('L02',218,152,white)
  text('坞顶通道',115,103);text('主轴   309.5 m',159,188)
  locate(px,py);return
 }
 if(!air.flight&&(inBypass({plane:y===4.6?'skyway':'axis',x,z})||y>0&&y<4.6&&z< -7&&x>330&&x<337)){
  const px=u=>25+(u-320)*9,py=v=>171+v*4
  text('C    /    双井应急撤离',13,17,white,13,'left')
  line(15,167,290,9,'#347981');line(15,92,290,10,'#384456')
  for(const [a,b,w,h] of [[332.4,-30.5,14.6,0],[332.4,-30.5,0,6.55],[332.4,-23.95,7.1,0],[335.35,-23.95,0,14.7],[321.45,-9.25,13.9,0],[321.45,-9.25,0,9.25]])line(px(a)-3,py(b)-3,w*9+6,h*4+6,cyan)
  for(const [u,v] of [[332.4,-23.95],[335.35,-9.25]])line(px(u)-6,py(v)-6,12,12,orange)
  text('O2',283,52);text('M02',244,79);text('主轴  321.45',92,186);text('E  乘短井',242,144,white)
  locate(px,py);return
 }
 if(!air.flight&&inWay(p)){
  if(inLab(p)){
   const px=u=>20+14*(u-275),py=v=>42+(v+27.5)*13
   text('M01    /    实采数据分析',14,19,white,13,'left')
   line(20,42,280,91,'#354f68');line(20,42,280,16,'#12283a')
   line(20,135,280,37,'#306077');line(142,128,36,10,orange)
   for(const a of [20,183])line(a,118,97,14,'#223345')
   line(119,45,82,5,cyan)
   line(222,65,53,29,'#182f44')
   line(px(285.2),py(-25.09),3.46*14,2,orange)
   text('W06',px(285.2),91,orange,10)
   if(collect?.i===1)line(px(288.66+collect.x)-3,py(-25.09)-2,6,6,cyan)
   line(px(288.66)-4,py(-26.54)-3,8,6,cyan);text('循环',px(288.66)+8,68,cyan,10)
   text('航前简报',248,84,white);text('任务终端',149,69,cyan)
   text('冰体投影',75,89,white);text('G01　/　285 m',160,160,white)
   locate(px,py);return
  }
  if(x>=334&&x<=358&&z< -19.99){
   const px=u=>34+(u-337)*12,py=v=>36+(v+34)*8
   text('G01    /    工程维修区',14,19,white,13,'left')
   line(15,146,290,31,'#35677b');line(34,90,240,54,'#445e78')
   line(82,40,144,48,'#246374');line(82,39,144,2,cyan)
   line(48,140,32,11,orange);line(138,84,32,10,orange)
   line(91,132,136,10,'#233647')
   for(const a of [48,186])line(a,93,80,10,'#233647')
   text('C2 ←',44,63,cyan);text('C1',20,115,cyan)
   text('O2   /   监护 02',154,66,white);text('M02   /   维修间',158,120,white)
   line(px(355.08)-6,py(-26.68)-4,13,8,orange);text('制件',px(353),87,orange,10)
   line(px(345)-2,py(-31)-2,4,4,cyan);line(px(354.98)-3,py(-25.28)-2,6,4,cyan)
   line(px(341.14),py(-25.06),3.04*12,2,orange)
   text('W06 / B1',px(340),114,orange,10)
   if(collect?.i===2)line(px(344.18+collect.x)-3,py(-25.06)-2,6,6,cyan)
   line(px(344.18)-4,py(-26.51)-3,8,6,cyan);text('循环',px(344.18),85,cyan,10)
   text('← 313 m',51,166);text('387 m →',263,166);text('雅典娜',189,140,cyan,10)
   locate(px,py);return
  }
  const px=u=>14+(u-238)*1.87,py=v=>165+v*4
  text('G01   /   右舷外廊',16,21,white,13,'left')
  text(x.toFixed(1)+' m',302,21,cyan,12,'right')
  line(14,83,292,18,'#35677b');line(14,157,292,17,'#415970')
  for(const a of links){
   line(px(a)-6,101,12,56,'#35677b')
   for(const v of [-4.6,-14.2])line(px(a)-6,py(v),12,2,orange)
   text(a+' m',px(a)+(a>320?-33:33),133,white)
  }
  for(const a of seams)line(px(a),84,2,16,cyan)
  for(const a of [285,347]){
   line(px(a)-19,55,38,28,'#445e78')
   text(a===285?'M01':'M02',px(a),73,white)
   line(px(a===285?285:339.5)-4,80,8,6,orange)
  }
  for(const [i,u] of intakes.entries())line(px(u)-4,65,8,19,pressure?.s.id==='G01'||!i&&pressure?.failed('HAD')?'#ff6858':cyan)
  text('X02',px(311),58,cyan,10)
  line(px(347)-12,34,24,20,'#246374');text('O2',px(347),48,white)
  text('舰首',33,72);text('舰尾',285,72)
  text('主轴',87,169,white);text('LC-01 ↓',165,189,cyan)
  locate(px,py);return
 }
 if(boat?.wing){
  text('LC-01   /   资源处理翼',12,19,white,13,'left')
  text(boat.down?'下层巡检廊':'上层联络廊',304,19,cyan,12,'right')
  const px=u=>253+15*u,py=v=>33+(v-5)*7
  line(px(-13),py(16.3),137,23,boat.down?'#213747':'#497681')
  line(px(-10),py(14.1),111,93,boat.down?'#497681':'#213747')
  line(px(-9.76),py(8.1),41,43,'#497681')
  line(px(-13),py(19.6),45,55,'#475363')
  for(let i=0;i<8;i++)line(62,139+5*i,37,1,orange)
  line(px(-7),py(8.1),2,43,cyan);line(px(-7),py(14.1),66,2,cyan)
  line(143,51,91,2,orange);text('回箱吊机',188,46,orange,10)
  if(boat.down){
   line(px(-13),py(8),43,75,'#40566c')
   line(px(-11),py(16.48),24,15,'#40566c')
   for(let i=0;i<7;i++)line(62,74+5*i,33,1,orange)
   line(98,55,3,15,cyan);text('B1 接收',67,48,orange,10)
  }
  text('楼梯',32,148);text('来料',175,64);text('检疫',205,92);text('加工',243,76)
  text('调度厅',274,128);text('巡检',151,157,white)
  locate(px,py,x-316);return
 }
 if(boat?.lower){
  text('LC-01   /   货运甲板',12,19,white,13,'left')
  const px=u=>64+9*u,py=v=>37+(v-14)*4
  line(64,43,6,105,cyan);line(64,144,18,4,orange)
  line(93,38,61,111,'#344b5c');line(94,38,2,111,cyan)
  line(154,105,26,12,orange);line(154,125,30,16,'#536b83')
  line(182,101,80,80,'#344b5c')
  line(201,106,51,23,'#71889d');line(199,148,54,28,'#536b83')
  text('TK-01',35,52);text('卸货',35,151);text('升降机',174,95);text('卷扬',226,122,white);text('预留',226,166,white)
  locate(px,py,x-316);return
 }
 if(boat){
  text(onHangar(p)?boat.berth.id+'   /   信使':'LC-01   /   物流',12,19,white,13,'left')
  text(boat.phase,307,19,cyan,12,'right')
  if(!boat.locked&&boat.r>60&&!boat.remote){
   const a=boat.a,r=boat.r*.145
   ctx.strokeStyle='#426073';ctx.lineWidth=2
   ctx.beginPath();ctx.arc(160,103,21,0,2*Math.PI);ctx.stroke()
   line(157,100,6,6,white);line(157,109,6,5,cyan)
   marker(160+r*Math.cos(a),103-r*Math.sin(a),Math.PI-boat.bank)
   text('高度 '+Math.round(boat.r*Math.sin(a))+' 米',305,181,cyan,11,'right')
   text('舰轴 '+boat.x.toFixed(0)+' 米',14,181,muted,11,'left')
  }else if(onHangar(p)){
   const py=v=>41+(v+12)*8.9
   line(128,py(-6),64,90,'#244259')
   line(145,py(-12),30,54,'#344f64')
   line(145,py(-6),30,3,boat.hatch===1?cyan:orange)
   text('廊门',97,61);text('艇门',97,99);text('乘员舱',84,133);text('驾驶舱',84,168)
   seats.forEach(({x,z,name},i)=>{
    line(152+x*13,py(z)-7,16,14,i===boat.seat?orange:'#547185')
    text(name.slice(0,2),160+x*13,py(z)+3,white,9)
   })
   const chair=seats[boat.seat]
   if(chair)text(chair.name,254,121,cyan)
   else locate(u=>160+(u-boat.berth.x)*13*boat.berth.d,v=>py(v*boat.berth.d-58))
  }else{
   line(28,39,264,7,'#46657a');line(152,44,16,131,'#3b637f')
   line(125,78,70,20,'#34767a');line(128,142,64,34,'#327381')
   line(167,119,57,13,'#348c97');line(212,128,12,43,'#348c97')
   text('↑ G01',116,35,cyan);text('↑ L03',205,35,orange);text('观景廊',253,132,cyan,11)
   text('轴向通道',77,63);text('调度厅',145,109);line(69,85,58,9,cyan);text('处理翼',66,75,cyan);text('货务廊',220,110);text('密封接收',78,163)
   line(230,121,18,10,orange);text('货运梯',273,130)
   locate(u=>160+(u-316)*7,v=>43+v*2.55)
  }
  return
 }
 if(station>=0){
  if(station===power&&x>526.14&&z>6.6){
   text('P3   主机检修廊',13,20,white,13,'left')
   line(24,87,272,15,'#38566c')
   for(let i=0;i<12;i++)line(29+23*i,87,2,15,cyan)
   text('动力间',39,63);text('主机',280,63)
   locate(u=>24+(u-526)*3.1,v=>94+(v-8)*5)
   text('距主机 '+Math.ceil(613.08-x)+' 米',160,152,orange)
   return
  }
  const engine=station===power,origin=engine?50:99,scale=engine?9:6
  text(engine?'动力检修区':'K1  /  '+bays[station].x+' 米',13,20,white,13,'left')
  text(engine?thermal(systems):'背部 A  /  腹部 B',307,20,cyan,11,'right')
  line(15,origin-6,290,12,'#405869')
  text('龙骨',33,origin-10,muted)
  for(const k of engine?[power]:[station,station+2]){
   const bay=bays[k],open=engine||systems.slots[k],y=origin+bay.d*(engine?115:56)
   line(145,Math.min(y,origin),30,Math.abs(y-origin),open?'#28677a':'#2a323b')
   line(135,y-7,50,14,open?cyan:orange)
   text(bay.name,118,y+4,white,12,'right')
   text(engine?'冷却面板':open?catalog.get(open).title:'空位封闭',193,y+4,open?cyan:orange,12,'left')
  }
  if(engine){
   line(175,117,118,10,'#40697b');text('主机检修廊 →',243,109,cyan)
   line(137,113,5,17,orange);text('PM-01 配电',128,125,orange,11,'right')
  }
  locate(u=>160+(u-bays[station].x)*9,v=>origin+v*scale)
  return
 }
 const aft=rail?.hub===431,arc=rail?x-rail.hub+rail.shift:0
 if(aft&&rail.offset===90&&z>=100.5&&Math.abs(arc)<16){
  text('R02   /   后环总仓',12,20,white,13,'left')
  text('● 工蚁巡检',305,20,cyan,11,'right')
  const px=a=>160-a*9.25,py=b=>151-(b-100)*10.5
  line(15,38,290,78,'#263f55')
  line(148,113,24,30,'#31546a')
  line(88,144,144,21,'#347782')
  for(let id=1;id<=8;id++){
   const u=px(bayX(id)),fill=rail.goods?.some(r=>r.sector===id)
   line(u-16,41,32,19,z>=103&&bayAt(arc)===id?'#b25527':fill?'#278378':'#38556c')
   text('S0'+id,u,54,white,10)
  }
  line(18,py(108.25),284,1,orange)
  for(const bot of rail.patrols||[])line(px(bot.x)-3,py(109)-3,6,6,cyan)
  line(21,py(108.71),278,1,cyan)
  const pick=rail.delivery?.pose
  line(px(pick?.x||0)-4,py(108.71)-3,8,6,orange)
  text(pick?.i===3?'W05 回罐':'W05',px(pick?.x||0),py(108.71)+16,orange,10)
  line(px(6.38),py(98.91),22,2,orange)
  text('W06',px(5.2),179,orange,10)
  if(collect?.i===0)line(px(4+collect.x)-3,py(98.91)-2,6,6,cyan)
  text('接驳大厅',160,182,white)
  locate(px,py,arc)
  return
 }
 if(rail&&rail.offset===90&&z>91&&!aft&&Math.abs(arc)>7&&Math.abs(arc)<37){
  const d=Math.sign(arc),px=v=>160+(v-22*d)*9,py=v=>97+v*8
  text(d>0?'A02   /   公共餐厅':'A01   /   卫浴与洗衣',13,20,white,13,'left')
  line(12,83,296,28,'#375a71')
  for(const r of d>0?annex:rooms){
   line(px(r.x)-12,r.side<0?43:112,24,39,r.side<0?'#246669':'#875036')
   text(((r.id-1)%8+1)+'',px(r.x),py(4.45*r.side)+4,white)
  }
  line(px(d*31)-49,47,98,34,'#246669');text(d>0?'餐厅':'卫浴',px(d*31),68,white)
  text(d>0?'B01 退避':'洗衣',px(d*31),134,cyan)
  text('R01',px(9*d),164);locate(px,py,arc,z-100);return
 }
 if(rail&&rail.offset===90&&z>91&&!aft&&arc<=-37&&arc>=-63){
  const px=v=>160+(v+50)*12,py=v=>100+v*10
  text('AS   /   阿斯克勒庇俄斯',13,20,white,13,'left')
  line(8,83,304,34,'#355065')
  for(const [u,w,t,col] of [[56.2,7.6,'隔离床','#974733'],[50.2,4.4,'缓冲','#465564'],[44,8,'接收','#19686b']]){
   line(px(-u)-w*6,44,w*12-2,37,col);text(t,px(-u),66,white,11)
  }
  line(40,119,240,36,'#28535a')
  text('救援口',58,103,orange,10);text('清洁补给',244,140,white);text('监护  /  专排',108,140,cyan)
  text('返回 R01  ›',252,177,cyan);locate(px,py,arc,z-100);return
 }
 if(rail&&rail.offset===90&&z>91&&(arc>7||arc<=-24||aft&&arc< -7)){
  const theta=arc/radius-Math.PI/2
  text(aft?'R02   生态环廊':'R01   生活环廊',13,20,white,13,'left')
  text('距站 '+Math.abs(arc).toFixed(0)+' 米',307,20,cyan,11,'right')
  ctx.strokeStyle=aft?'#338673':'#3a718a';ctx.lineWidth=9
  ctx.beginPath();ctx.arc(160,101,65,0,2*Math.PI);ctx.stroke()
  for(let j=0;j<8;j++){
   const a=j*Math.PI/4
   line(157+65*Math.cos(a),98+65*Math.sin(a),6,6,cyan)
  }
  text('接驳站',160,21,orange)
  text('全长 628 米',160,98,white,12)
  text('第 '+(1+Math.floor(((arc/radius+2*Math.PI)%(2*Math.PI))*24/Math.PI))+' 段',160,118)
  // Increasing arc follows the tangent. Positive deck width points inward.
  const r=65*(1-(z-100)/radius)
  const heading=Math.atan2(65*Math.sin(yaw),r*Math.cos(yaw))
  marker(160+r*Math.cos(theta),101+r*Math.sin(theta),theta+Math.PI/2+heading)
  return
 }
 if(rail&&rail.offset===90&&!aft&&x<195&&z>91){
  text('A01   八人住舱',13,20,white,13,'left')
  text(rail.night?'夜间照明':'日间照明',307,20,cyan,11,'right')
  const px=v=>16+(v+24)*14,py=v=>102+v*10
  line(16,84,287,36,'#38566c')
  for(const r of rooms){
   const c=px(r.x)
   line(c-20,r.side<0?34:121,40,49,r.side<0?'#246669':'#875036')
   line(c-8,py(1.8*r.side)-2,16,4,cyan)
   text('0'+r.id,c,py(4.6*r.side)+4,white)
  }
  text('休息区',212,70,muted)
  text('大厅 →',273,70,cyan)
  text('R01',274,145,cyan)
  locate(px,py,x-201,z-100)
  return
 }
 if(rail){
  text(aft?'R02   后环接驳':'R01   前环接驳',13,20,white,13,'left')
  text('径向 '+Math.max(0,z).toFixed(1)+' 米',307,20,cyan,11,'right')
  const py=t=>39+t*1.19
  line(34,34,252,10,'#35596c')
  line(150,40,20,120,'#263f55')
  for(let i=0;i<9;i++)line(152,53+11*i,16,1,muted)
  line(82,151,156,17,'#347782')
  line(145,py(rail.offset+4.5)-6,30,12,cyan)
  if(aft){line(193,153,6,5,cyan);text('E02 · W06',248,148,cyan,10);line(196,155,22,2,orange);if(collect?.i===0)line(193+collect.x*9,153,6,6,cyan)}
  text('轴向通道',44,61,muted,11,'left')
  text('接驳舱',185,py(rail.offset+4.5)+(rail.offset>75?-10:16),cyan,11,'left')
  text(aft?'环廊':'A 区',94,183);text('到站大厅',160,183,white);text(aft?'育苗':'环廊',226,183)
  locate(u=>160+u*9,py,arc)
  return
 }
 if(air.flight){
  text('舱外俯视图',13,20,white,13,'left')
  text('高度 '+air.height.toFixed(1)+' 米',307,20,cyan,11,'right')
  const px=a=>160+(a-340)*.238,py=b=>97+b*.12
  for(let i=0;i<15;i++)line(20+i*20,32,1,132,'#1b3246')
  for(let i=0;i<7;i++)line(15,38+i*20,290,1,'#1b3246')
  line(px(0),94,162,6,'#5d809c')
  line(px(50),92,28,10,'#8baec2')
  line(px(460),91,52,12,'#8baec2')
  for(const center of [201,431])line(px(center)-3,84,6,26,cyan)
  for(const d of [-1,1]){
   line(px(PORT)-2,py(d*OUTER)-2,4,4,d===air.target?orange:cyan)
   text(d>0?'P01':'S01',px(PORT)-12,py(d*OUTER)+d*12+3,d===air.target?orange:muted)
  }
  text('舰首',73,101,muted,10,'right');text('舰尾',247,101,muted,10,'left')
  ctx.setLineDash([3,4]);ctx.strokeStyle=orange
  ctx.beginPath();ctx.moveTo(px(x),py(z));ctx.lineTo(px(PORT),py(air.target*OUTER));ctx.stroke();ctx.setLineDash([])
  locate(px,py)
  text('目标  '+nameOf(air.target),13,182,orange,12,'left')
  text('轴向 '+x.toFixed(0)+' 米',307,182,muted,11,'right')
  return
 }
 text(bridge?'02   指挥甲板':rising?(z<0?'L01-B   应急井':'L01   升降井'):port?nameOf(air.side)+' 支路':'01   轴向通道',13,20,white,13,'left')
 text('距舰首 '+x.toFixed(1)+' 米',307,20,cyan,11,'right')
 ctx.save();ctx.beginPath();ctx.rect(8,29,304,106);ctx.clip()
 for(let i=0;i<20;i++)line(10+16*i,30,1,104,'#21374a')
 for(let i=0;i<7;i++)line(10,32+i*16,300,1,'#21374a')
 if(bridge){
  const px=t=>49+(t-79)*9.5,py=t=>82+t*6.7
  const tile=(u,v,w,h,c)=>line(px(v+79),py(-u-w/2),9.5*h,6.7*w,c)
  tile(0,.45,14.48,15.23,'#25475e')
  tile(0,15.68,3.1,3.32,'#3b5668')
  tile(0,19,2.5,4,'#305169')
  for(const d of [-1,1]){
   tile(d*ramp.u,ramp.start,ramp.w,ramp.end-ramp.start,'#297684')
   tile(d*4.19,16.18,5.46,1.7,'#355969')
   tile(d*3.83,20.08,5.15,1.84,'#297684')
   for(const v of [15.68,18.38])tile(d*.74,v,1.48,.18,pressure?.s.id==='BR'?orange:cyan)
   for(const s of d>0?[aftStair,midStair]:[aftStair]){
    for(let j=0;j<s.n;j++)tile(s.u*d,s.start+j*(s.end-s.start)/s.n,s.w,.15,cyan)
   }
  }
  for(const {p,q} of rails)line(px(p[2]+79),py(-p[0]),(q[2]-p[2])*9.5||1,(p[0]-q[0])*6.7||1,'#80a3bd')
  tile(0,.45,13.54,.19,cyan)
  tile(0,table.v-.52,1.04,1.04,cyan)
  for(const r of bridgeSeats){
   tile(r.x,r.z-1.30*r.depth,1.31*r.span,.65,r.i>=14?orange:muted)
   tile(r.x,r.z-.22,.64,.48,'#81a6bd')
  }
  tile(-3.42,15.33,1.22,.23,orange)
  text('舷窗',42,86,cyan,11,'right')
  text('PM-E',194,131,orange,10)
  text('L01',269,115,pressure?.failed('L01')?orange:cyan,11,'left')
  text('L01-B',269,57,cyan,11,'left')
  locate(px,py)
 }else if(rising){
  line(154,41,12,81,'#30556c')
  text('指挥甲板',142,46,cyan,12,'right');text('轴向通道',142,124,cyan,12,'right')
  marker(160,121-80*y/TOP,p.target?-Math.PI/2:Math.PI/2)
  text(y.toFixed(1)+' 米',190,86,white,12,'left')
 }else if(port&&Math.abs(z)<=1.2){
  line(12,78,296,9,'#35596c')
  for(const d of [-1,1]){
   line(155,82+(d<0?-46:0),10,46,d>0?'#b07440':'#267d77')
   text(nameOf(d),176,86+35*d,d>0?orange:cyan,11,'left')
  }
  text('舰首',32,70,muted);text('舰尾',286,70,muted)
  locate(u=>160+(u-PORT)*5,v=>82+v*4)
 }else if(port){
  const dSide=air.side
  line(20,35,280,10,'#35596c')
  line(154,40,12,89,'#406b80')
  line(154,105,12,22,'#337f90')
  for(const [d,t,o] of [[INNER,'内门',air.inner],[OUTER,'外门',air.outer]]){
   line(149,39+d*2.5,22,2,o===1?cyan:orange)
   text(t+(o===1?' 已开':' 关闭'),183,44+d*2.5,white,11,'left')
  }
  text('轴向通道',30,62,muted,11,'left');text('气闸室',130,119,cyan,11,'right')
  locate(u=>160+(u-PORT)*2.5*dSide,v=>40+2.5*v*dSide)
 }else{
  const start=Math.max(92,Math.min(442,x-45)),px=t=>13+(t-start)*3.2
  line(px(96),74,432*3.2,12,'#35596c')
  for(const [a,n] of [...stops,[PORT,'左舷气闸']]){
   const b=px(a)
   if(b<13||b>307)continue
   line(b-6,73,12,a===PORT?58:24,a===X||a===PORT?'#428ea3':'#547184')
   text(n,Math.max(44,Math.min(276,b)),60,white,11)
   text(a===X?'L01':a===PORT?'双舷':a===201?'R01':a===431?'R02':a===524?'动力间':a===316?'LC-01 · L03':'K1',Math.max(33,Math.min(287,b)),113,muted)
  }
  for(const [u,name] of [[100,'L01-B'],[334,'DC-01'],[372,'DC-02']]){
   const x=px(u)
   if(x<8||x>312)continue
   line(x-3,68,6,6,cyan)
   text(name,Math.max(36,Math.min(281,x)),u===100?39:134,cyan,10)
  }
  const cut=pressure?.s.id==='AX'
  for(const a of [341,344.1,355.9,359])line(px(a)-1,73,2,14,cut?'#fa6648':orange)
  if(cut&&px(350)>16&&px(350)<305)text('AX 隔离',px(350),43,orange,10)
  locate(px,v=>80+v*3.2)
  if(start>102)text('舰首',13,42,cyan,10,'left');text('舰尾',307,42,cyan,10,'right')
 }
 ctx.restore()
 const ax=t=>20+(t-96)*280/432
 line(20,158,280,3,'#416179')
 for(const [i,a] of [X,PORT,201,268,364,431,524].entries()){
  line(ax(a)-2,154,4,11,cyan)
  text(['升降','气闸','前环','前舱','后舱','后环','动力'][i],ax(a),182,muted,10)
 }
 line(ax(Math.max(96,x))-2,149,4,20,orange)
}

// Top-down station plans at rest. In transit the end elevation is taken from
// the same arc as the passenger car, including the current refit and release.
export function portChart(p,yaw,ops){
 const {stop,trip,fit,checks}=ops.s,{sites}=fit
 ctx.setTransform(3,0,0,3,0,0)
 ctx.clearRect(0,0,320,196)
 const zone={axis:'主轴入口',service:'检修层',hall:'弧顶接驳厅',port:'左舷登舰廊',starboard:'右舷登舰廊',lower:'中央泊位',
  ship0:'探索舰接收舱',ship1:'登陆舰接收舱',ship2:'资源舰接收舱'}
 text('L03   /   '+(trip?'接驳舱位置':zone[stop]),14,20,white,13,'left')
 text('Y '+p.y.toFixed(1)+' m',304,20,cyan,11,'right')
 const blue='#33536c',lit='#237380'
 if(trip){
  const x=z=>160-z*1.8,y=v=>36-v*1.54
  line(104,33,112,6,blue)
  line(157,37,6,41,cyan)
  ctx.beginPath()
  for(const {y:v,z} of fit.rail.getSpacedPoints(100))ctx.lineTo(x(z),y(v))
  ctx.lineWidth=5;ctx.strokeStyle=cyan;ctx.stroke()
  for(const f of fit.fleet){
   const [,deck,z]=f.at
   line(159,y(-47)-2,-1.8*z,4,blue)
   line(x(z)-2,y(deck+19),4,22,ops.berthed(f.i)?cyan:blue)
   const level=Math.min(171,y(deck-ops.stroke(f.i).drop))
   line(x(z)-21,level-6,42,12,ops.berthed(f.i)?lit:blue)
   text(['中央','左舷','右舷'][f.i],x(z),level+18,white)
  }
  text('主轴',222,40,white,11,'left');text('检修层',148,65,muted,11,'right')
  ctx.beginPath();ctx.arc(x(p.z),y(p.y),5.3,0,2*Math.PI);ctx.fillStyle=orange;ctx.fill()
  return
 }
 const [u,,v]=sites[stop]
 let a,b,k
 if(stop==='service'){
  k=9.7;a=179;b=145
  line(a-14.45*k,b-2.4*k,24.9*k,4.8*k,blue)
  line(a-12,b-59,24,43,lit)
  for(const [j,t] of [[0,a-14*k],[1,a+10*k]]){
   line(t-6,b-18,12,36,checks[j]?cyan:orange)
   text((j?'后':'前')+'架 · '+(checks[j]?'已检':'待检'),t+(j?-14:14),100,checks[j]?cyan:orange)
  }
  text('L03',a,75,white);text('B1 密封货道在上方',160,48,muted)
 }else if(stop==='axis'){
  a=178;b=145;k=20
  line(12,b-24,296,48,blue);line(a-22,b-99,44,99,lit)
  line(a-28,b-116,56,55,lit);line(a-22,b-47,44,2,orange)
  text('舰首',16,113,cyan,10,'left');text('舰尾',304,113,cyan,10,'right')
  text('G01 ↑',78,149,white);text('↓ LC-01',138,186,white);text('L03  母港',221,56,white,11,'left')
  text('右舷 318 m',221,76,muted,11,'left')
 }else if(stop==='port'||stop==='starboard'){
  const s=stop==='port'?1:-1
  k=9.8;a=160-12.5*k*s;b=98
  line(35,b-21,250,42,blue)
  for(const [t,label] of [[a,'环轨站'],[320-a,'登舰梯']]){
   line(t-14,b-15,28,30,lit);text(label,t,61,white)
  }
  text('沿廊道步行 25 米',160,151);text(ops.status(s>0?1:2),320-a,151,cyan)
  marker(a+(p.z-v)*k,b-(p.x-u)*k,yaw-Math.PI/2);return
 }else{
  const reception=stop.startsWith('ship')
  a=46;b=102;k=reception?17:13
  line(a,b-14,53,28,lit);line(a-17,b-17,34,34,lit)
  line(a+k*2.5,b-46,203,92,blue)
  text(reception?'登舰梯':'接驳舱',a,b+38,white)
  if(stop==='lower'){
   line(a+17.7*k,b-31,5,62,orange)
   text('01 安全台  /  E',241,46,orange);text(ops.status(0),232,169,cyan)
  }else text(reception?'内舱封闭':'观察窗',197,46,cyan)
  text('舱门',a+2.8*k,169)
 }
 const north=stop==='axis'||stop==='service'?0:v
 marker(a+(p.x-u)*k,b+(p.z-north)*k,yaw)
}
