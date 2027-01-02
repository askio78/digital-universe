import {clamp,ease,span,lerp,point,at,along,model} from './travel.js'
import {med,medDur} from './medical.js'
import {gate} from '../../olympus/flagSpec.js'
import {INNER,OUTER} from '../../olympus/eva.js'
import {bayX} from '../../olympus/stockWalk.js'
import {inTunnel} from '../../olympus/engineering.js'
const pi=Math.PI
export function duration(id,k){
 return id===4?medDur(k):[0,17,24,38,0,0,0,0,0,23,26,21,26][id]
}
export function sample(id,k,time,data,opt={}){
 const t=Math.max(0,Math.min(duration(id,k),time))
 const f=model(id,k,t,data,opt)
 if(id===4)med(f,k,t,opt)
 else ({1:bridge,2:fore,3:air,9:logistics,10:port,11:depot,12:engine})[id](f,k,t,data,opt)
 return f
}
function bridge(f,k,t){
 const fault=['loss','clear'].includes(k),stop=k==='pin',trial=k==='fit'
 const mid=79+gate.mid,near=79+gate.near,far=79+gate.far
 f.aim=[96,30.6,fault?1.45:0];f.span=fault?10.1:8;f.eye=[.34,1.25,1]
 for(const d of [1,-1]){
  const z=d*gate.axis,delay=d>0?0:1.7
  let v=t-delay
  if(d>0&&stop)v=Math.min(3,v)
  if(d>0&&trial)v=0
  const enter=point(v,.4,1.8,4.8,6.2),leave=fault?0:point(v,8,9.4,13.3,14.7)
  const side=fault&&k==='clear'?point(v,8,9.4,13.5,14.8):0
  f.door([near,30,z],enter,gate.clear,'x');f.door([far,30,z],leave,gate.clear,'x')
  f.door([mid,30,d*gate.side],side,gate.sideGap,'z')
  const a=at([[1.8,93.86,z],[3,near,z],[4.8,mid,z],[9.4,mid,z],[13.3,fault?mid:99.15,fault&&k==='clear'?d*4.19:z]],v)
  const x=a[0]
  f.actor('person',d>0?3:6,[x,30,a[1]],side?d*pi/2:0,v>1.8&&v<4.8||v>9.4&&v<13.3)
  f.path([[93.45,30.018,z],[mid,30.018,z],fault?[mid,30.018,d*4.19]:[99.15,30.018,z]],fault?'gold':'teal')
  if(d===1)f.actor('person',1,[92.75+.68*span(v,5,7),30,z],0,v>5&&v<7)
  f.label(d>0?'P · 左列':'S · 右列',[mid,31.58,d*(fault?4.2:1.67)])
 }
 f.story([[0,'左右分列候位','按原双列闸放行。后一人留在止步线外。','两列各 1.06 m'],[1.8,'进入短闸','入口开足后进入，舱内不得对向交会。','单列通行'],[5.1,'复闭与清点','入口复闭后再核出口，不借道穿过另一列。','一次一人'],[8,'前往 X100','复查主梯与备用梯状态后前往接驳点。','两井共用 X100'],[15,'释放闸室','保留闭锁，下一人重新取得放行许可。','本轮通过 2 人']])
 if(stop&&t>=3){
  f.title='P 列门槛占用';f.note='占用未解除，入口防夹，出口保持闭锁。另一列可独立完成本轮。';f.gauge='P 列冻结';f.level='red'
  f.zone([near,30.96,.62],[.65,1.92,1.06],'red')
 }
 if(fault&&t>6.1){
  const go=k==='clear'&&t>=8
  f.title=go?'侧闸放行 · 先到待援室':'X100 两井共断'
  f.note=go?'进入各自侧室。切至 02 查看单人接应，不把入室计为撤出。':'封锁出口。侧室与接收端仍需确认，不启动单人接应舱。'
  f.gauge=go?'待援 ≠ 到站':'原位保持';f.level=go?'yellow':'red'
  f.zone([97.38,30.78,0],[.24,1.56,2.44],'red')
 }
 if(trial){
  f.title='双人并排预检';f.note='按两人各 0.66 m 保护宽另留 0.12 m 间隔试算。超限时排成单列。'
  f.gauge='1.44 − 1.06 = 0.38 m';f.level='red';f.zone([near,30.95,.62],[.45,1.9,1.44],'red')
 }
}
function fore(f,k,t,data){
 const fail=k==='loss'||k==='dual'
 const pts=data.edges.filter(e=>e.k==='pod').map(e=>e.p)
 f.aim=[127,14,0];f.span=91;f.eye=[.22,.6,1]
 for(let [i,p] of pts.entries()){
  const locked=fail&&(i===0||k==='dual'),start=i===0?2:4
  const u=locked?0:span(t,start,18+i*2)
  f.path(p,locked?'red':i?'ice':'teal',.19)
  const pos=along(p,u)
  f.actor('pod',i,pos,0,false)
  const dest=p.at(-1)
  f.zone([dest[0],0,0],[2.3,2.4,2.36],locked?'red':u===1?'green':'yellow')
  f.label((i?'S → 158':'P → 154')+(locked?'  闭锁':u===1?t<22?'  到站':'  已清点':'  在轨'),[pos[0],pos[1]+2,pos[2]],locked?'red':'')
 }
 f.story([[0,'接收端独立核准','两轨分别核呼吸保障、接收端和授权。Z3 与 A3 短闸保留。','X154 / X158'],[2,'沿既有单人轨接应','下行、横移、进入前轴。两轨不能替代担架运输。','单舱限 1 人'],[18,'到站不等于接收','接收员逐侧点名，复核压差、身份和交接记录。','等待复核','yellow'],[22,'接收后清点','两张票据各确认一次，重复回执不再计数。','已接收 2 / 2']])
 if(k==='clear'){f.title=t<2?'人工重验两端':f.title;f.note=t<2?'确认通信、接应资质与接收端气密后再放舱。':f.note}
 if(fail){
  f.title=k==='dual'?'两端同断 · 禁止发舱':'X154 失信 · 左侧留置'
  f.level='red';f.gauge=k==='dual'?'接收 0 / 2':t>=22?'接收 1 / 2':'仅 S 可用'
  f.note=k==='dual'?'两端相距 4 m，共用前轴。保持侧室监护和供气，原地待援。':'左侧独立留置。右侧只在 X158 核准时接收，不能代签。'
 }
}
function air(f,k,t){
 const d=k==='back'?-1:1,blind=k==='loss',v=blind?Math.min(t,25.5):t
 const a=point(v,0,1,4.8,6),b=point(v,9,10,13.5,14.5),c=point(v,20,21,24.5,25.5),h=point(v,29,30,34,35)
 const m=36.08,phi=pi*span(v,13,19.8)
 const x=v<13?at([[1,24.4],[4.8,30.2],[10,30.2],[13,m]],v)[0]:v>=19.8?-at([[21,m],[24.5,30.2],[30,30.2],[34,24.4]],v)[0]:m*Math.cos(phi)
 const y=v>=13&&v<=19.8?m*Math.sin(phi):0
 for(const side of [1,-1]){
  const off=side*d,inner=side===1?a:h,outer=side===1?b:c
  f.door([off*INNER,0,0],inner,1.56,'x');f.door([off*OUTER,0,0],outer,1.56,'x')
  f.path([[off*23,.055,0],[off*36,.055,0]])
  f.label((off>0?'P01':'S01')+(side===1?' · 出舰':' · 回舰'),[off*30.3,1.88,0])
 }
 const outP=101*(1-clamp((v-6)/3)+clamp((v-14.5)/3))
 const inP=101*(1-clamp((v-16)/3.6)+clamp((v-25.5)/3.5))
 f.pressures=d===1?[outP,inP]:[inP,outP]
 f.actor('person',1,[x*d,y,0],d===1?0:pi,v>1&&v<4.8||v>10&&v<24.5||v>30&&v<34)
 f.path(Array.from({length:81},(_,i)=>[m*Math.cos(pi*i/80)*d,m*Math.sin(pi*i/80),0]),'gold',.17)
 const far=span(v,11,13.7)-span(v,19.25,21.5)
 f.aim=[lerp((v<16?1:-1)*d*30,0,far),lerp(.8,16,far),0];f.span=16+77*far;f.eye=[.26,.49,1]
 f.story([[0,'本人确认出舱','内门放行，外门保持闭锁。','本人在场'],[4.8,'内门复闭与抽气','关闭内门后抽气。确认真空再开外门。','压强下降'],[10,'外门放行','留出撤回空间，禁止此时放行舱内人员。','外门可用'],[13,'舱外换舷','沿 X161 上半周示意换舷。未核航天服和姿态包络。','半径余量 80 mm','yellow'],[20,'外返优先','回舰侧清场，真空外门打开，外返人先入。','内门闭锁'],[24.5,'复压与接收','外门完全复闭才可回充。先确认压力，再开内门。','等待复压','yellow'],[30,'本人回舰','清点并关闭内门，下一轮重新授权。','已回舰 1 人']])
 if(v<13||v>=20)f.gauge=(v<13?outP:inP).toFixed(0)+' kPa  ·  '+(v<13?'出舱侧':'回舰侧')
 if(blind&&t>=25.5){f.level='red';f.title='失去主电 · 闸内待援';f.note='此例同时失去复压保障。维持双闭和个人供氧，禁止越过内门。';f.gauge='供电未证实'}
 if(k==='clear'&&t>=25.5&&t<=30){f.title='应急复压演练';f.note='假设备电、气源和密封均经人工确认。等待 101 kPa 再开内门。'}
}
function logistics(f,k,t,data){
 const by=id=>data.nodes[id].p
 const p=['LC-01','landing','turn','aisle','Q01','junction','ramp','B1'].map(by)
 const cargo=data.cargo[0],pipe=data.cargo[1]
 const box=['box','loss','clear'].includes(k),rev=k==='back'
 const u=span(t,1,20),v=k==='loss'?Math.min(.43,u):u
 f.path(p,'teal',.087);f.path(cargo,'gold',.125);f.path(pipe,'ice',.081)
 const r=along(p,rev?1-u:u),next=along(p,rev?Math.max(0,.998-u):u+.002)
 const pos=along(cargo,v)
 if(!box)f.actor('person',6,r,Math.atan2(next[2]-r[2],next[0]-r[0]),t>1&&t<20)
 if(rev)f.actor('person',2,[315,0,17.1],pi,false)
 f.actor('crate',0,pos)
 f.aim=box?[325,-4,-7]:[307.85,-4,18]
 f.span=box?58:24;f.eye=box?[.73,1.6,1]:[.85,1.06,.51]
 f.label('B1 · 观察侧',by('B1'));f.label('Q01 · 检疫',by('Q01'))
 if(box){f.label('M02 · 封箱',cargo[0]);f.label('P-01 · 管输',pipe.at(-1));f.label('箱轨 · 在途',pos)}
 else f.label('LC-01 · 上口',by('LC-01'))
 f.story([[0,rev?'返程先放':'折返梯下行',rev?'下行者在上口外等候。待队尾完全离开再反向。':'按原节点连续下两段梯。人员、箱轨和固定管实际分层。','单向占用'],[8,'梯段交会控制','人员只到密封观察侧。不得横穿轨道或在梯口排队。','Q01 / B1'],[20,'点名后释放','撤回者和到窗者分开登记。机件、封箱和人员不共用凭证。',rev?'返回调度厅':'止于观察窗']])
 if(box){
  f.title=k==='loss'&&u>=.43?'停泵 · 暂停交接':k==='clear'?'检修复通 · 重新核封':t<20?'M02 → B1 封箱回送':'单批签收完成'
  f.note='橙线为箱轨，紫线为 P-01。停泵单独隔离管线，本例再施加联检暂停，箱体不跨接收窗。'
  f.gauge=t>=20&&v===1?'收据 1 / 1':'收据 0 / 1'
  if(k==='loss'&&u>=.43){f.level='red';f.zone(pos,[1.45,1.45,1.45],'red')}
 }
}
function port(f,k,t,data,opt){
 const rise=opt.rise||24,i=k==='port'?1:k==='star'?2:0
 const tracks=data.ports[rise],p=tracks[i],fail=k==='loss',back=k==='clear'
 const u=fail?Math.min(.37,span(t,1,20)):back?at([[1,0],[10,.37],[13,.37],[25,0]],t)[0]:span(t,1,21)
 const pos=along(p,u)
 for(const [j,route]of tracks.entries()){
  f.path(route,i===j?fail?'red':'teal':'ice',i===j?.30:.115)
  f.label(['01 · 中央','02 · 左舷','03 · 右舷'][j],route.at(-1))
 }
 f.actor('lift',i,pos);f.label('L03 · 原车',pos)
 f.aim=[316,-44,0];f.eye=[1,.24,.33];f.span=182
 f.label('短颈 · 检修退路',[318,-16.65,-4.4])
 f.story([[0,'核对目标泊位','接收端有空位、双锁与压力条件满足才可调度。','上抬 '+rise+' m'],[4,'沿弧顶接驳','沿原曲轨转接，只沿确认过的泊位通道通行。','三泊位互斥'],[17,'复核锁止和压差','舱口有占用时禁止离泊。检查解除后才允许交人。','接收待确认','yellow'],[21,'抵达接收舱','只演示已开放接收边界，不进入子舰深处。','接收 1 人']])
 if((fail||back)&&u>=.37-.00001){f.level='red';f.title='离泊申请 · 中止前行';f.note='保持本车与通路占用，拒绝驶入未确认接驳位。不得越过未均压舱。';f.gauge='离泊互锁'}
 if(back&&t>13){f.level='yellow';f.title='核实退路后原车返回';f.gauge=t>=25?'已回主轴':'人工接应';f.note='短颈与主轴恢复通行后反向撤回。保留施工前的可拆接口。'}
 if(rise!==24)f.note+=' 当前只绘该弧高的轨迹。'
}
function depot(f,k,t){
 const rev=k==='back',fail=k==='loss',stop=k==='full'
 const u=fail?Math.min(t,11):stop?Math.min(4,t):t
 f.aim=[1.25,.52,4.55];f.span=17.8;f.eye=[.33,1.18,-1]
 const a=at([[0,0,6],[3,0,4],[5,0,1.3],[7,-2,.3]],u)
 f.actor('person',10,[a[0],0,a[1]],-pi/2,u<7)
 const track=[[2.95,0,.34],[0,0,.34],[0,0,6],[bayX(4),0,6]]
 const r=along(track,rev?1-span(u,8,19):span(u,8,19));f.path(track,'teal',.06)
 f.gate=point(u,0,1,19,20.5)
 f.actor('ant',0,r,rev?-pi/2:pi/2,u>8&&u<19)
 f.actor('pack',0,[r[0],r[1]+.59,r[2]])
 f.label('S04 · 接收',[bayX(4),1.28,7.7]);f.label('R02 · 环厅',[-2.2,.97,.4])
 f.story([[0,'先放行人','工蚁待在库侧或接收线以外，避开人员门槛。','环厅清场'],[5,'回收人行许可','确认行人离开门区，再核库位、封签和供电。','单向放行'],[8,rev?'满载回送':'B01 进库','只放行一台车。补给路线和人员环廊分时使用。','一次一车'],[19,'货物到位','签收一次。下一辆必须等待队尾清空和复闭。','收据 1 / 1']])
 if(fail&&t>=11||stop&&t>=4){
  f.title=stop?'库位已满 · 拒发':'断电 · 原位锁车';f.note='保留货物和责任人，禁止重复签收、后车顶入或转入人员环廊。';f.level='red';f.gauge='收据 0 / 1';f.zone([r[0],.44,r[2]],[1.18,.96,1.28],'red')
 }
 if(k==='clear'&&t<8){f.level='yellow';f.title='恢复供电与人工验封'}
}
function engine(f,k,t){
 const hot=k==='hot',brake=k==='loss',tool=k==='tool',check=k==='clear'
 const v=hot?0:brake?Math.min(17,t):t,x=at([[1,524],[10,610.5],[13,610.5],[22,524]],v)[0]
 const truck=at([[2,522],[11,608.8],[12,608.8],[21,522]],v)[0]
 const xx=tool&&t>13?608.8:truck
 f.actor('person',1,[x,0,8],v>12?pi:0,v>1&&v<10||v>13&&v<22)
 f.actor('ant',0,[truck,0,8],v>12?pi:0,v>2&&v<11||v>12&&v<21)
 f.actor('pack',0,[xx,xx===truck?.6:.18,xx===truck?8:8.78])
 f.aim=[568,1,8];f.span=106;f.eye=[.2,.72,1];f.label('PM-01 · 放行',[524,2.3,8]);f.label('P3 · 检修端',[612,2.3,8])
 f.path([[524,.1,8],[612,.1,8]],hot?'red':'teal',.14)
 const inside=inTunnel({x,y:0,z:8})||truck>526.14||xx>526.14
 if(t>=22&&!hot&&!brake&&!tool&&inside)throw Error('检修尚未清场')
 f.story([[0,'冷却与登记','授权后人、工蚁和工具分项登记。','点火闭锁'],[1,'沿检修廊进入','88 m 原廊道，入廊后持续封锁点火。','点火闭锁'],[10,'P3 检修','主机维持停机。禁止带热检修或在途解锁。','人员与工具在廊'],[13,'人员和工蚁撤回','回程途中仍有占用，禁止预先放行。','持续闭锁','yellow'],[22,'末件清点','冷却、工单与工具复核后才可申请解锁，不自动点火。','清点 3 / 3']])
 if(hot||brake&&t>=17||tool&&t>13){
  f.level='red';f.title=hot?'主推热态 · 拒绝进入':brake?'撤回中失电 · 原位待援':'工具漏签 · 禁止点火'
  f.gauge=hot?'入口锁止':tool?'工具未回':'待恢复保障'
  f.note=hot?'须停机、冷却、确认隔离并重新授权。':'即使人员已经撤回，也要找回全部工具并复核工单。未复通不释放占用。'
  f.zone([hot?526.14:tool?xx:x,1,8],[2.3,2.1,2.7],'red')
 }
 if(check&&t>=22){f.title='人工清点 · 工单完成';f.gauge='核准后方可点火'}
}
