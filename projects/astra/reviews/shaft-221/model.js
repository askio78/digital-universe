// 07 is a local cutaway in metres. Subtract N from ship X only.
import {N,Z,boxes,way,heads,crewScenario} from '../../olympus/escape.js'
import {footprint as f} from '../../olympus/medicalRoute.js'
export {N,Z,f,boxes,way,heads,crewScenario}
export const mid=-3.75, gates=[-5.18,-2.32], duration=80
export const near=[-5.70,-7.12,-8.54], far=[1.02,-.40,-1.82]
export const names=['前护送员','导向车','后护送员']
export const labels=['开入闸','独立进入','闭锁复核','开出闸','出闸点名','复闭确认']
export const lengths=[1,7,3,1,7,3]
export const clamp=t=>Math.min(1,Math.max(0,t))
const smooth=t=>clamp(t)**2*(3-2*clamp(t))
const mix=(a,b,t)=>a+(b-a)*clamp(t)
const pi=Math.PI
export function margins(mm=0){
 return {radial:(f.turn-f.swing)*500-Math.abs(mm),straight:(f.throat-f.width)*1000,
 guard:(f.throat-f.guard)*1000,depth:(gates[1]-gates[0]-f.fold)*1000}
}
export const enter=rev=>rev?4:10
export const alarmTime=rev=>enter(rev)+31.5
export const startDelay=mode=>mode==='yield'?5:0
export function chapters(rev,mode){
 const a=startDelay(mode),c=enter(rev)+a
 return [...(a?[[0,'清场']]:[]),[a,rev?'解组':'回转'],[c,'前护送'],[c+22,'导向车'],[c+44,'后护送'],[c+66,rev?'回转':'重组']]
}
// A stationary trolley rotates independently. The shaft-side helper waits
// on the X landing until the trolley tail clears, then follows a rounded path.
function bend(t,mm){
 const turn=clamp(t/6),p=clamp((t-6)/4),s=clamp((p-.54)/.46)
 const x=-mm/1000*(1-smooth(p*2))
 const rear=s<.60?[mix(1.72,.36,s/.60),Z]:[.36*(1-Math.sin((s-.6)/.4*pi/2)),Z+.71*(1-Math.cos((s-.6)/.4*pi/2))]
 const front=[0,mix(Z+1.69,near[0],p)]
 return [front,[x,mix(Z,near[1],p)],rear,pi*(1-.5*turn)]
}
export function sample(time,rev=false,mode='normal',offset=0){
 const delay=startDelay(mode),raw=Math.max(0,Math.min(80,time-delay)),bad=margins(offset).radial<0
 const fail=mode==='fault'&&raw>=alarmTime(rev),lost=mode==='dual'
 const t=lost||bad?0:fail?alarmTime(rev):raw
 let j=-1,k=-1,a=0,b=0,phase='',detail='',angle=pi/2,positions,done=0
 const u=t-enter(rev),rt=rev?80-t:t
 if(rt<10||rt===10&&rev){
  const [p,c,q,r]=bend(rt,bad?0:offset)
  positions=rev?[q,c,p]:[p,c,q];angle=r
  phase=rt<6?'停车回转':rev?'退出导向座':'对准导向座'
  detail=rt<6?'两名护送员退出扫掠区，担架收把原地转 90°。':'导向车沿中线低速移动，护送员在车尾清空后换位。'
  done=rev?3:0
 }else if(rt>76||rt===76&&!rev){
  positions=far.map(z=>[0,z+.4*clamp((rt-76)/4)])
  if(rev)positions.reverse()
  phase=rev?'主轴解组':'主轴重组';detail=rev?'核对三人，收把后按 B 门、A 门的顺序返回。':'两端点名，复核患者和两名护送员后恢复端握。'
  done=rev?0:3
 }else{
  j=Math.min(2,Math.floor(u/22));done=j
  let v=u-j*22
  k=0
  while(k<5&&v>=lengths[k])v-=lengths[k++]
  const h=clamp(v/lengths[k]),from=rev?[...far].reverse():near,to=rev?[...near].reverse():far
  positions=from.map((z,i)=>[0,i<j?to[i]:i>j?z:k<=1?mix(z,mid,k===1?h:0):mix(mid,to[i],k<4?0:k>4?1:h)])
  // Door mechanism traverses its stroke in 0.5 s. Reserve the rest for checks.
  a=k===0?clamp(v*2):k===1?1:k===2?clamp(1-v*2):0
  b=k===3?clamp(v*2):k===4?1:k===5?clamp(1-v*2):0
  if(rev)[a,b]=[b,a]
  phase=names[j]+' · '+labels[k]
  detail=['对侧已锁，确认门槛无人后才准开门。','只放行本轮对象，其他人留在标线外。','本轮对象停在闸心，关门复核两侧闭锁。','入口闭锁后才开启出口。','越过出口后停在各自接收位，核对身份。','门槛清空后复闭，确认本轮完成。'][k]
 }
 if(time<delay){phase=time<3.5?'人员与工蚁退让':'复核接收区';detail='人员与 B01 工蚁分退至主轴两侧黄框。两端确认前，医疗组停车。'}
 if(fail){phase='失联制动 · 原地待援';detail='第二轮在闸心失联。保留占用，拒绝下一轮。须人工复核电源、通信、双锁及接收端。'}
 if(lost){phase='原门与共桥同断';detail='两条原通道和共用短井均不可用。六岗原地呼援，无人通过或抵达。'}
 if(bad&&!lost){phase='回转空间不足 · 禁行';detail='红色虚线为预判扫掠边界。停止发车，回中并重新核准后再演示。'}
 if(t===80){phase=rev?'短井侧交接完成':'主轴侧交接完成';detail=mode==='yield'?(rev?'已离开主轴接收区，解除等待。':'医疗组仍占用主轴接收区，人员与工蚁继续等待。'):'前后两名护送员和患者已齐，双门复闭。'}
 const withdrawn=smooth(time/3.5),release=rev&&!bad?smooth((t-74)/6):0
 const spacing=mix(1.24,2.85,withdrawn)-release*1.61
 return {t,time,rev,mode,offset,phase,detail,positions,angle,doors:[a,b],j,k,done,fail,lost,bad,
  hold:bad||lost||fail,spacing,waiting:lost?time:fail?raw-t:0,delay,release,
  turning:rt<=6,turnProgress:clamp(rt/6),yielding:mode==='yield',end:t>=80}
}
