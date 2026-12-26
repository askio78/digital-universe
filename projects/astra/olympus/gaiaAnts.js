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
 const s={batch:0,units:team(0),serial:0,job:null,records:[],power:0,loss:0,hold:'',parked:true,shutdown:false}
 function expand(index){
  if(index!==s.batch+1||index>2||s.job&&!s.job.done)return false
  const old=new Map(s.units.map(u=>[u.core,u]))
  s.units=team(index).map(u=>({...u,...old.get(u.core),active:u.active}))
  s.batch=index;return true
 }
 const current=()=>s.units.find(u=>u.core===s.job?.core)
 function reason(kind,drill=false){
  const spec=tasks[kind]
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
    if(!crew.list[7])return '等待两名合格护送员'
   }else if(!crew.onPost(i))return a.r.name+' 不在岗'
  }
  return ''
 }
 function assign(kind,mode=0,drill=false){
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
  if(!a||a.done||env.alarm?.()||env.power&&!env.power())return false
  if(a.stop){a.stop='';return true}
  if(a.kind==='work'&&a.t===gate&&a.held){a.held=false;return true}
  return false
 }
 function complete(a){
  const u=current()
  u.job=0;a.done=true
  if(a.kind==='swap'&&!a.drill)u.type='L02'
  const receipt={id:a.id,operator:roster[a.operator].id,core:u.core,kind:a.kind,drill:a.drill,
   status:a.kind==='work'?'Q01 待检，未入库':a.kind==='alert'?'仅本段已清空':'已完成'}
  s.records.unshift(receipt);s.records.length=Math.min(16,s.records.length)
 }
 function advance(dt){
  const a=s.job
  s.power=0;s.loss=0
  if(!a||a.done)return
  const u=current()
  if(env.alarm?.()||env.power&&!env.power()||a.kind==='work'&&env.busy?.()){
   a.stop='安全停单 · 复核后恢复';return
  }
  if(a.stop)return
  if(!a.drill&&['keys','steps','jet','swap'].includes(a.kind)&&!crew.onPost(a.operator)){
   a.stop='监护离岗 · 等待复核';return
  }
  const until=a.kind==='work'&&!a.approved?gate:a.duration
  const run=Math.min(until-a.t,dt)
  if(run<=0)return
  s.power=watts[u.i];u.wh=Math.max(0,u.wh-run*s.power/3600)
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
  if(a.kind==='life')return meal(a.t).stage
  return roster[a.operator].name+' · 监护中'
 }
 return {s,current,assign,advance,confirm,reason,sign,expand,status}
}
