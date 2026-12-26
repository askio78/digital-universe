import {queueFor,returnPose,signReturn,recoveryBook} from './recovery.js'
const $=id=>document.getElementById(id)
const names=['E02 育苗区','M01 分析室','M02 维修间','R02 总仓']
export function returnPanel(state,live,rail,monitor,source,stock,wake){
 const area=$('returnArea'),kind=$('returnKind')
 let queue=[],t=0,rate=1,done=0,status='',last='',book
 const rows=()=>source().rows(),data=()=>source().state
 const tasks=()=>queueFor(rows(),data(),Number(area.value),kind.value)
 const blocked=()=>live.oreCargo||live.flowCargo||live.lineBusy||live.busy||live.processing||monitor.active()||!state.demo&&live.state.order
 function load(){
  book=state.returns=recoveryBook(rows(),data())
  last=''
 }
 function show(){
  if($('returnControls').hidden)return
  const p=state.collect,job=queue[0],i=Number(area.value)
  const track=job&&(job.i===3?rail.atRack:job.i===rail.localStation)
  const key=[area.value,kind.value,p?.phase,Math.floor(100*p?.progress),status,done,queue.length,!!blocked(),track,state.follow,rate].join('|')
  if(key===last)return
  last=key
  area.disabled=kind.disabled=!!job
  $('kindLabel').hidden=i===3||i===-1
  const count=job?queue.length:tasks().length
  $('returnStart').disabled=job?queue.length<2:!count||!!blocked()
  $('returnStart').textContent=job?queue.length>1?'完成本趟后停止':'执行中':blocked()?'等待当前作业结束':count?'派出工蚁 · '+count+' 趟':i===-1?'暂无待收物资':'本区已清空'
  $('returnMode').textContent=state.demo?'演练 · 独立库存':live.saved()?'实采 · 签收后保存':'实采 · 本页有效'
  $('returnTask').textContent=job?job.name:'待收清单'
  $('returnPhase').textContent=job?(job.i===3?'W05':'W06')+' · '+p.phase:status||'选择区域后派工'
  $('returnProgress').value=p?.progress??(done?1:0)
  $('returnNote').textContent=job?'第 '+(done+1)+' / '+(done+queue.length)+' 趟　·　剩余约 '+Math.ceil((queue.reduce((n,j)=>n+j.end,0)-t)/rate)+' 秒':
   '浓液与滤芯分趟入柜，空罐清洗后待复用'
  $('returnList').replaceChildren(...names.map((name,n)=>{
   const el=document.createElement('div'),v=document.createElement('output')
   el.textContent=name
   v.textContent=n===3?'空罐 '+book.empty.length+' 只':book.pending[n][0]+' kg　'+book.pending[n][1]+' 枚'
   el.append(v);return el
  }))
  $('returnTotal').textContent='累计入柜　浓液 '+book.liquid+' kg · 滤芯 '+book.filters+' 枚\n洁净罐　待用 '+book.spare+' 只 · 已复用 '+book.reused+' 只'
  $('returnTrack').disabled=!track
  $('returnTrack').textContent=!job?'派工后可跟随':state.follow?'返回人物':track?'跟随工蚁':'到现场跟随'
  $('returnRate').textContent=rate+'×'
 }
 function present(){
  const job=queue[0]
  state.collect=job?returnPose(job,t):null
  state.pose=job?.i===3?state.collect:null
  if(state.follow&&!(job?.i===3?rail.atRack:job&&job.i===rail.localStation))state.follow=false
 }
 function transition(){
  live.returning=!!queue.length
  rail.refreshStock=true
  present();stock();live.refresh();show();wake()
 }
 $('returnStart').onclick=()=>{
  if(queue.length){queue.length=1;last='';show();return}
  if(blocked())return
  try{
   if(!state.demo)live.unchanged()
   queue=tasks()
   if(!queue.length)return
   done=t=0;status=''
   rail.liveStock=source()
   state.follow=true
   transition()
  }catch(e){status=e.message;show()}
 }
 $('returnTrack').onclick=()=>{state.follow=!state.follow;show();wake()}
 $('returnRate').onclick=()=>{rate=rate===1?2:rate===2?4:1;show()}
 area.oninput=kind.oninput=()=>{if(Number(area.value)<0)kind.value='both';done=0;status='';show()}
 function tick(dt){
  const job=queue[0]
  if(job){
   t=Math.min(job.end,t+dt*rate)
   present()
   if(!job.signed&&t>=job.seal){
    try{
     if(!state.demo)live.unchanged()
     signReturn(rows(),data(),job,t)
     if(!state.demo)live.write()
     stock();rail.refreshStock=true
    }catch(e){
     queue=[];status=e.message;transition();return
    }
   }
   if(t>=job.end){
    queue.shift();done++;t=0
    if(!queue.length)status='已签收 '+done+' 趟 · 工蚁归位'
    transition()
   }
  }
  show()
 }
 function open(i){
  if(!queue.length){area.value=String(i);kind.value='both'}
  last='';show()
 }
 return {load,tick,open,draw:()=>queue.length?rate:0,reset(){status='';done=0;rate=1;last=''}}
}
