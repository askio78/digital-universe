// Unrolled R01. Local axes (s,-z) rotate the flight deck about Y by pi.
// At each stop the same stretcher, support and crew receive a continuous pose.
import {ward as w} from '../../olympus/medicalSpec.js'
import {profile} from '../../olympus/shaftLimits.js'
import {carrier,speed} from '../../olympus/rotation.js'
import {clamp,lerp,ease,span,at,point} from './travel.js'
import {status} from './program.js'
const pi=Math.PI
const motion=[
 [0,0,5.5,-pi/2],[3,0,0,-pi/2],[5,0,0,0],[9,10,0,0],[12,20,0,0],
 [15,30,0,0],[19,38,0,0],[23,42.6,0,0],[28,42.6,0,0],
 [31.5,42.6,3.65,0],[36.5,42.6,3.65,0],[40,45.6,3.65,0],
 [42,45.6,3.65,0],[48,50.2,3.65,0],[53,50.2,3.65,0],[59,55.10,3.65,0],
 [62,55.1,3.65,0],[63,55.1,3.4,0],[68,55.1,3.4,pi],
 [70,56.4,3.4,pi],[73,56.4,4.36,pi],[76,56.4,4.36,pi]]
const timeline=[[0,'车厢平层','确认车门与环厅已对正。'],[3,'换向出车','先锁停，在接驳厅回转。'],[5,'前环直行','通过住舱、洗衣区，保持中央通行带。'],[12,'人机让行','B01 退至清洁侧，行人退出交会区。'],[19,'入口驻车','在 42.60 m 处换位，清空横移路径。'],[23,'G04 先入','先松握移交导向，前员进入 AS-R 接应。'],[28,'担架横移','导向车锁定朝向，独自通过入口。'],[31.5,'G07 后入','后员穿过入口，重新确认双端握持。'],[36.5,'AS-R 分诊','确认 G08 在岗，腕带、床位与专排可用。'],[40,'A 门放行','B 门保持锁止，前后端握纵向进闸。'],[48,'缓冲区复闭','三人和担架全入。核 A 门锁证及压差。'],[51.5,'B 门放行','A 门闭锁后才可开 B 门。'],[59,'人员退位','B 门复闭，护送员退出回转区。'],[62,'隔离床前回转','移至 3.40 m 导向中线，转向出口。'],[68,'床位对正','路线与床位相差 710 mm。低速导向靠床。'],[73,'锁床与交接','G06 腕带读回，G08 接收后才消耗一份医材。']]
const reverse=[[0,'解除床锁','核准康复、随护和 A01–07 空位。'],[4,'护送员接车','回到门中线。前后员重新握持。'],[9,'B 门先开','由隔离端倒序通过，A 门闭锁。'],[16,'缓冲区复闭','核 B 门锁证、专排及压差。'],[20,'A 门放行','护送员与担架离开缓冲区。'],[27,'退出 AS-R','G07 先行，导向车横移，G04 最后离场。'],[40,'沿前环返舱','经过卫浴与住舱区，不借用救援口。'],[48,'门外换位','先进入接车位，后员保留门外监护。'],[52,'转向 A01–07','收把后原地转向，向舱门左偏 160 mm。'],[56,'进舱对正','保持门框、床架和储物柜净空。'],[60,'到舱回执','G06 确认，医疗工单转清洁，尚未释放床位。']]
const front=[[0,44.02,0],[.22,44.02,1.10],[.39,42.6,1.19],[.72,42.6,3.65],[1,44.02,3.65]]
function setActors(f,T,t,X,Z,Y,ret){
 const a=[X+1.42,Z],b=[X-1.42,Z]
 let grips=true
 if(T>=23&&T<=36.5){
  const u=span(T,23,28),v=span(T,31.5,36.5)
  a.splice(0,2,...at(front,u));b.splice(0,2,...at(front.map(([s,x,z])=>[1-s,85.2-x,3.65-z]).reverse(),v))
  grips=false
 }
 if(T>=59){
  const u=span(T,59,62)
  a.splice(0,2,...at([[0,56.52,3.65],[.35,56.92,3.65],[1,56.92,2.4]],u))
  b.splice(0,2,...at([[0,53.68,3.65],[1,53.21,3.35]],u));grips=false
 }
 if(ret&&t>=48){
  a.splice(0,2,...at([[48,20.92,0],[50,21.08,.48],[62,21.08,.48]],t))
  b.splice(0,2,...at([[48,18.08,0],[49,18.08,-1.11],[50,19.36,-1.16],[51,19.36,-2.76],[52,18.63,-3.10]],t))
  grips=false
 }
 f.cart={x:X,z:Z,yaw:Y,grips,team:[a,b],ret,moving:ret?t<60:T<73}
 // Drawing placement for a docked bed uses its measured footprint, not asBed.
 f.ward=true
}
const shots={
 in:[0,76,0],yield:[11,26,12],turn:[22,37,23],gate:[36.5,60,43.5],
 bed:[58,76,64],back:[0,63,12],room:[47.5,63,60],fit:[39,49,44.2],
 pin:[37,49,45],air:[40,51,48],clear:[44,76,49]}
export function med(f,key,t,opt){
 if(key==='sync'||key==='loss'){
  const loss=key==='loss',u=loss?Math.min(t,7):Math.min(t,12),rot=.16*u,car={elapsed:u,returning:false,spoke:0}
  const r=4.5+90*carrier(car,rot)
  f.type='ring';f.ring={rot:-rot,offset:r,angle:-car.angle}
  f.aim=[201,0,0];f.span=282;f.eye=[1,.19,.43]
  f.actor('capsule',0,[201,r*Math.sin(car.angle),r*Math.cos(car.angle)],0)
  f.label('R01 · 旋转环',[201,102,0]);f.label('X201 · 轮毂',[201,-10,0])
  f.gauge='半径 '+r.toFixed(1)+' m  /  100 m'
  f.title=u<2?'旋转同步':loss&&u>=7?'失电 · 原车留置':u>=12?'车厢到位，核平层':'同辐条径向接驳'
  f.note=u<2?'用现役 2 秒同步曲线，锁定同一辐条。':loss&&u>=7?'冻结故障位置示意。未确认制动、同相与接应，禁止开门或登记到站。':'10 秒径向行程 90 m。抵达半径 94.5 m，至环厅另行 5.5 m。'
  f.level=loss&&u>=7?'red':u<2?'yellow':'green'
  f.markers=[[0,'同步'],[2,'出发'],[7,loss?'留置':'半程'],[12,loss?'待援':'平层']]
  return
 }
 if(key==='exit'){
  f.ward=true;f.title=t<5?'人工接管 · 内门':t<10?'脱卸与隔离复核':'外门单向撤离'
  f.note='仅限获授权人员。保持 A/B 闭锁，救援口不载担架，也不能跨越停运的 R01。'
  f.inner=point(t,0,1,4.6,5.6);f.outer=point(t,9,10,13,14)
  const z=at([[0,4.2],[1,4.2],[4.6,2.46],[10,2.46],[13,1.1],[16,.1]],t)[0]
  f.actor('person',3,[58.5,0,z],-pi/2,true)
  f.aim=[58.25,.68,2.45];f.span=7.3;f.eye=[.42,.9,1]
  f.gauge='内外互锁 · 单向';f.level='yellow';f.label('AS-E · 脱卸',[58.5,1.3,2.45])
  f.markers=[[0,'内门'],[6,'脱卸'],[10,'外门'],[15,'撤出']]
  return
 }
 const [from,to]=shots[key],ret=['back','room'].includes(key)
 const u=from+t,blocked=key==='pin'||key==='air'||key==='fit'
 const a=ret?u<6?73-u*1.83:u<40?62-(u-6)*39/34:23-(u-40)*9/8:u
 let T=ret?Math.max(14,a):key==='pin'?Math.min(u,44.6):key==='air'?Math.min(u,50):key==='fit'?Math.min(u,42):u
 let [X,Z,Y]=at(motion,T)
 if(ret){
  Y=pi
  if(u<6){X=lerp(56.4,55.1,span(u,3.2,6));Z=lerp(4.36,3.65,span(u,0,3.2))}
  if(u>=40)[X,Z,Y]=at([[40,42.6,0,pi],[44,31.5,0,pi],[48,19.5,0,pi],[52,19.5,0,pi],[55,19.5,0,1.5*pi],[56,19.5-(opt.bad?0:.16),0,1.5*pi],[60,19.5-(opt.bad?0:.16),-3.1,1.5*pi]],u)
 }
 f.A=point(T,40,41.5,48,49.5);f.B=point(T,51.5,53,59,60.5)
 if(key==='fit')f.A=0
 f.medT=T;f.cx=X;f.cz=Z
 setActors(f,T,u,X,Z,Y,ret)
 let schedule=ret?reverse:timeline
 ;[,f.title,f.note]=schedule.filter(r=>r[0]<=u).at(-1)
 f.markers=schedule.filter(([t])=>t>=from&&t<to).map(([t,s])=>[t-from,s])
 f.level='green';f.gauge='环廊 s '+X.toFixed(2)+' m'
 if(!ret&&T<13)f.cart.grips=true
 if(T>8&&T<34){
  const p=span(T,11,16),e=span(T,12,17)
  f.actor('ant',0,[42.6,0,lerp(-.7,-3.48,p)],-pi/2,p>0&&p<1)
  f.actor('person',4,[lerp(39,43.37,e),0,lerp(-.32,-.96,e)-2.8*span(T,17,20)],0,e>0&&T<20)
  if(key==='yield'){f.aim=[40.9,.6,-.9];f.span=13.4}
 }
 if(T>=38&&T<=59){
  f.gauge='A '+Math.round(f.A*100)+'%  /  B '+Math.round(f.B*100)+'%  ·  −15 Pa'
  if(T>=48&&T<=51.5){f.level='yellow';f.gauge='前后各 400 mm · 未扣公差'}
 }
 if(T>=59){
  f.gauge='回转直径 '+profile.swing.toFixed(3)+' m'
  if(T>=68){f.level='yellow';f.gauge='靠柜侧余量 10 mm';f.zone([56.4,.52,4.77],[2.15,.76,.05],'yellow')}
 }
 if(key==='fit'){
  f.cart.side=span(u,39,42)
  f.level='red';f.title='并排过门 · 预检拦截';f.note='双侧握持保护宽 2.20 m，门净宽 1.60 m。超出 600 mm，改用前后端握。'
  f.gauge='总缺口 600 mm';f.danger='gate'
 }else if(key==='pin'&&u>=44.6){
  f.level='red';f.title='门槛有人 · 禁止关门';f.note='位置反馈丢失。保留原车与占用，A 门防夹，B 门锁止。恢复信号后人工核查。'
  f.gauge='未清场 · 不得销单';f.danger='gate'
 }else if(key==='air'&&u>=49.5){
  f.level='red';f.title='专排失效 · 缓冲间监护';f.note='压差条件不成立。A、B 全闭，保持原责任人，等待排风与锁证复核。'
  f.gauge='−4 Pa ＞ −10 Pa';f.danger='buffer'
 }else if(key==='clear'&&u<51.5){
  f.title='人工复核 · 等待锁证';f.note='恢复专排，密闭至少 1.5 秒且压差合格，再由值守员确认。本段模拟已获许可。'
 }
 if(ret&&u>=48){
  f.gauge=opt.bad?'床架侵入 75 mm':'拟偏移 160 mm · 余 85 mm'
  f.level=opt.bad?'red':'yellow'
  if(opt.bad){f.title='原中线干涉 · 禁止交接';f.note='仅显示原终点的虚拟保护范围，车在床架前停下。';f.cart.z=Math.max(-2.85,f.cart.z)}
  else f.note='左偏 160 mm 的候选停位。余量按床架投影估算，重新确认回执点和制动后才可实施。'
  f.danger='room'
 }
 f.aim??=[X,.54,Z*.84];f.span??=T>=38?8.15:9.7
 f.eye=[.28,1.8,1];if(T>=58||key==='room')f.eye=[-.26,2.25,-1]
 if(key==='bed'){f.aim=[55.7,.51,3.5];f.span=6.6}
 if(ret&&u>=48){f.aim=[19.5,.4,-1.6];f.span=8.0}
 if(T>14&&T<37){f.label('AS-S · 退避',[43.92,1.1,-3.5]);f.label('AS-R · 接收',[45.65,1.05,3.75])}
 if(T>=37&&T<60){f.label('A · 外门',[48,1.46,3.65]);f.label('B · 内门',[52.4,1.46,3.65])}
 if(T>=59){f.label('床位轴 · 4.36 m',[56.4,1.52,4.36]);f.label('回转区',[54.35,.35,2.46])}
 if(ret&&u>=48)f.label('A01–07',[19.5,1.45,-3.67])
 if(!blocked&&T>38)f.actor('person',7,[45.41,0,2.38],.3,false)
}
export const medDur=k=>shots[k]?shots[k][1]-shots[k][0]:k==='exit'?16:14
