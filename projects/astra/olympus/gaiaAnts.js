import {roster,chassis,watts,countPlan,meal,alertFrame,cover,clamp} from './gaiaSpec.js'
import {transfer,gate,finish} from './cargoCell.js'
import {exchange} from './workshop.js'
// Asset tags refer to one installation, never to a second camera, gripper,
// interchangeable undercarriage or localized display name.
export const posts=['LC-01 接货','W02 出料','W03 巡库','W04 巡库','W05 取罐','W06 工程','W06 育苗','W06 分析','TK-01 冷链','HF-02 外轨']
export const tasks={
 work:[0,6,finish,'LC-01 · 封签交接'],life:[1,2,13,'R01 · 餐厅问候'],
 keys:[2,8,14,'L02 · 双键复位'],steps:[3,3,14,'L04 · 固定梯级'],jet:[4,1,14,'T01 · 舱外隔离架'],
 alert:[1,3,14,'R01 · 担架优先'],swap:[1,1,13,'快换台 · 腰锁联检']}
export function team(index){
 const enrolled=countPlan[index],arr=[]
 for(let i=0;i<chassis.length;i++)for(let j=0;j<(i?enrolled[i]:posts.length);j++){
  arr.push({core:'MYR-'+String(i*10+j+1).padStart(2,'0'),type:chassis[i],i,j,role:i?'机动 '+(j+1):posts[j],
   active:j<enrolled[i],wh:240,max:300,job:0,charge:false})
 }
 return arr
}
export function ants(crew,env={}){
 const s={batch:0,units:team(0),serial:0,job:null,records:[],power:0,loss:0,hold:'',parked:true,shutdown:false,lane:null,queue:[],charging:0,recalls:0}
 function expand(index){
  if(index!==s.batch+1||index>2||s.job&&!s.job.done)return false
  const old=new Map(s.units.map(u=>[u.core,u]))
  s.units=team(index).map(u=>({...u,...old.get(u.core),active:u.active}))
  s.batch=index;return true
 }
 const current=()=>s.units.find(u=>u.core===s.job?.core)
 function reason(kind,drill=false){
  const spec=tasks[kind]
  if(s.medical||s.units.some(u=>u.yield04||u.yield07||u.yield06))return '医疗转运 · 工蚁已退避锁止'
  if(s.shutdown)return '消防隔离 · 复查电池与触点'
  if(!spec)return '未登记的任务'
  if(s.job&&!s.job.done)return '先完成当前工单'
  if(env.alarm?.())return '隔离或失电 · 停单'
  if(kind==='work'&&env.busy?.())return '等待原批及轨道清空'
  if(kind==='swap'&&s.batch===0&&!drill)return '留守应急球轮 · 等第二批'
  if(!drill){
   const [,i]=spec,a=crew.list[i]
   if(!a)return roster[i].name+' 尚未登舰'
   if(kind==='life'){
    if(a.id!=='mess'||a.leg)return '等待美咲到达餐厅'
   }else if(kind==='alert'){
    if(!crew.list[7]||[a,crew.list[7]].some(u=>u.order02||u.leave02))return '等待两名合格护送员'
   }else if(!crew.onPost(i))return a.r.name+' 不在岗'
  }
  return ''
 }
 function assign(kind,mode=0,drill=false){
  if(![0,1,2].includes(mode))return false
  if(s.medical||s.units.some(u=>u.yield04))return false
  if(kind==='alert'&&s.job?.kind==='life'&&!s.job.done&&!s.job.stop){
   if(!drill&&(!crew.list[7]||[crew.list[3],crew.list[7]].some(u=>u?.order02||u?.leave02))){s.hold='等待两名合格护送员';return false}
   const a=s.job
   s.recalls++
   Object.assign(a,{kind:'alert',operator:3,drill,mode,t:0,duration:14,interrupted:true,from:meal(a.t).z})
   return true
  }
  const warning=reason(kind,drill)
  if(warning){s.hold=warning;return false}
  const [i,operator,duration]=tasks[kind]
  const u=s.units.find(q=>q.active&&q.i===i&&q.type===chassis[i]&&!q.job&&q.wh>q.max*.22&&(kind!=='swap'||drill||q.j>0))
  if(!u){s.hold='无可用底盘或需补能';return false}
  const id=++s.serial
  s.job={kind,id,core:u.core,operator,drill,t:0,duration,mode,done:false,approved:false,resume:false,stop:'',held:mode===2&&kind==='work'}
  u.job=id;u.charge=false;s.hold=''
  return true
 }
 function sign(){
  const a=s.job
  if(!a||a.kind!=='work'||a.t!==gate||a.held||a.approved||a.stop||!a.drill&&!crew.onPost(6))return false
  a.approved=true;return true
 }
 function confirm(){
  const a=s.job
  if(s.shutdown||!a||a.done||env.alarm?.()||env.power&&!env.power())return false
  if(a.stop){
   if(!a.drill&&['keys','steps','jet','swap'].includes(a.kind)&&!crew.onPost(a.operator))return false
   a.stop='';return true
  }
  if(a.kind==='alert'&&a.mode&&a.t>=4.7){
   a.t=a.mode===1?0:4.7;a.mode=0;a.recovered=true;return true
  }
  if(a.kind==='work'&&a.t===gate&&a.held){a.held=false;return true}
  return false
 }
 function complete(a){
  const u=current()
  u.job=0;a.done=true
  if(a.kind==='swap'&&!a.drill){u.type='L02';u.i=2;u.role='快换双足'}
  const receipt={id:a.id,operator:roster[a.operator].id,core:u.core,kind:a.kind,drill:a.drill,
   status:a.kind==='work'?'Q01 待检，未入库':a.kind==='alert'?'仅本段已清空':'已完成'}
  s.records.unshift(receipt);s.records.length=Math.min(16,s.records.length)
 }
 function dock(){
  if(s.shutdown||env.alarm?.())return []
  // One housing berth for the responding ball drive. Other mobile units
  // share a separate maintenance port. Fixed installations keep their feeds.
  const mobile=s.units.filter(u=>u.i&&!u.job&&!u.yield04&&!u.yield07&&!u.yield06)
  const eligible=u=>u.wh<u.max*(u.charge?.97:.83)
  const home=mobile.find(u=>u.i===1&&!u.j&&eligible(u))
  const q=mobile.filter(u=>(u.i!==1||u.j)&&eligible(u)).sort((a,b)=>a.wh-b.wh||a.core.localeCompare(b.core))
  s.queue=q.slice(1).map(u=>u.core)
  return [home,q[0]].filter(Boolean)
 }
 function demand(auxiliary=0){
  const a=s.job
  const running=a&&!a.done&&!a.stop&&!(a.kind==='work'&&a.t===gate&&!a.approved)&&!(a.kind==='alert'&&a.t>=5.3)
  return {charge:dock().length*180,work:(running?watts[current().i]:0)+auxiliary}
 }
 function lane(){
  const a=s.job
  if(!a||a.done||a.kind!=='alert')return null
  const q=alertFrame(a.t,a.mode)
  if(a.interrupted){
   q.z=a.from+(q.z-.04)*(cover.stop-a.from)/(cover.stop-.04)
   q.empty=q.z-.45>=1.8
  }
  q.permit=!!(q.empty&&q.locked&&!a.stop&&!s.shutdown&&q.permit)
  return q
 }
 function fire(on){
  if(!on&&(env.alarm?.()||env.power&&!env.power()))return false
  s.shutdown=on
  if(on&&s.job&&!s.job.done)s.job.stop='消防隔离 · 禁止自动恢复'
  return true
 }
 function advance(dt){
  const a=s.job
  if(!(Number.isFinite(dt)&&dt>0))return
  const supply=!s.shutdown&&!env.alarm?.()&&(!env.power||env.power())
  const charging=supply?dock():[]
  for(const u of s.units){
   u.charge=!u.yield06&&charging.includes(u)
   if(u.charge)u.wh=Math.min(u.max,u.wh+153*dt/3600)
  }
  s.power=s.charging=charging.length*180;s.loss=charging.length*27
  if(!a||a.done)return
  const u=current()
  if(!supply||a.kind==='work'&&env.busy?.()){
   a.stop='安全停单 · 复核后恢复';return
  }
  if(a.stop)return
  if(!a.drill&&['keys','steps','jet','swap'].includes(a.kind)&&!crew.onPost(a.operator)){
   a.stop='监护离岗 · 等待复核';return
  }
  if(a.kind==='life'&&(env.request?.()||u.wh<.21*u.max)){
   a.kind='return';a.from=meal(a.t).z;a.t=0;a.duration=3.7;s.recalls++
  }
  const until=a.kind==='alert'&&a.mode?5.3:a.kind==='work'&&!a.approved?gate:a.duration
  const run=Math.min(until-a.t,dt)
  if(run<=0)return
  const w=a.kind==='alert'&&a.t>=5.3?0:watts[u.i];s.power+=w;u.wh=Math.max(0,u.wh-run*w/3600)
  a.t=Math.min(until,a.t+run)
  if(a.t>=a.duration)complete(a)
 }
 function status(){
  const a=s.job
  if(!a)return '未派工'
  if(a.stop)return a.stop
  if(a.done)return s.records[0].status
  if(a.kind==='work')return a.t===gate&&!a.approved?(a.held?'异常扣留 · 封签复查':'等待人工核签'):transfer(a.t).phase+' · '+transfer(a.t).owner
  if(a.kind==='swap')return exchange('B01','L02',a.t).phase
  if(a.kind==='alert')return alertFrame(a.t,a.mode).stage
  if(a.kind==='return')return '人行优先 · 退避中'
  if(a.kind==='life')return meal(a.t).stage
  return roster[a.operator].name+' · 监护中'
 }
 return {s,demand,lane,fire,current,assign,advance,confirm,reason,sign,expand,status}
}
