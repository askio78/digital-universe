import {accounts,batch,begin,circuits,settle,stageName,readings} from './recycling.js'
import {destinations,totals} from './delivery.js'
const $=id=>document.getElementById(id)
export function cyclePanel(state,live,source,stock,wake){
 const select=$('loopSelect'),jobs=[null,null,null],notes=['','',''],errors=['','','']
 state.jobs=jobs
 let rate=1,last=''
 for(const [i,d] of destinations.entries())select.add(new Option(d.code+'　'+d.label,i))
 function load(){
  state.books=accounts(totals(source().rows()),source().state.loops,source().state.flow?.grey)
  state.levels=state.books.map(b=>b.clean)
  last=''
 }
 function tab(loop,i){
  if(i!=null)select.value=i
  state.lineView=''
  $('crossControls').hidden=true
  $('crossTab').setAttribute('aria-pressed','false')
  $('returnControls').hidden=true
  $('returnTab').setAttribute('aria-pressed','false')
  $('supplyControls').hidden=loop
  $('loopControls').hidden=!loop
  $('supplyTab').setAttribute('aria-pressed',String(!loop))
  $('loopTab').setAttribute('aria-pressed',String(loop))
  $('drawer').scrollTop=0
  last='';render()
 }
 $('loopTab').onclick=()=>tab(true,$('sinks').value)
 $('supplyTab').onclick=()=>{
  if(!$('sinks').disabled){
   $('sinks').value=select.value
   $('sinks').dispatchEvent(new Event('input'))
  }
  tab(false)
 }
 function render(){
  if($('loopControls').hidden)return
  const i=Number(select.value),book=state.books[i],job=jobs[i],spec=circuits[i]
  const {clean,grey:level,inside}=readings(book,job)
  const key=[i,live.returning,job?.filter,clean,level,Math.floor(100*job?.progress),jobs.map(Boolean),rate,notes[i],state.demo].join('/')
  if(last===key)return
  last=key
  const {grey,held,residue,reclaimed,used}=book
  $('freshKg').textContent=clean+' kg';$('cleanBar').value=clean
  $('spentKg').textContent=level+' kg';$('greyBar').value=level
  $('loopTask').textContent=job?stageName(job):grey?'待处理 · '+spec.filter:spec.task
  $('loopEta').textContent=job?Math.ceil(job.seconds*(1-job.progress)/rate)+' 秒':grey?'可回收 '+spec.yield+' kg':'5 kg / 批'
  $('loopBar').value=job?.progress??(grey?1:0)
  $('loopHint').textContent=job?'处理中 '+inside+' kg · '+(job.filter?'核量后回注':job.auto?'随后自动回收':'仅用水，废水暂存'):
   errors[i]||(grey?'废水已隔离，请先完成回收':clean<batch?'净水不足，前往「配送申领」补给':notes[i]||'本批可再生 '+spec.yield+' kg，回注本舱净水罐')
  $('loopRun').disabled=live.returning||!!job||!grey&&clean<batch
  $('loopRun').textContent=job?'设备运行中':grey?'启动回收':'运行完整循环'
  $('loopSingle').disabled=live.returning||!!job||!!grey||clean<batch
  $('loopRate').textContent='各舱 '+rate+'×'
  $('loopStats').textContent='累计用水 '+used+' kg　再生 '+reclaimed+' kg\n'+(i?'':'基质留存 '+held+' kg　')+'待运浓液 '+(residue-(source().state.recovered?.[2*i]||0))+' kg\n'+
   destinations.map(({code},k)=>code+' '+(jobs[k]?'运行中':state.books[k].grey?'待回收':state.books[k].clean+' kg')).join('　')
  $('loopMode').textContent=state.demo?'独立演练 · 不写实采库存':live.saved()?'实采 · 各工序完成时自动保存':'实采 · 仅本页有效'
 }
 function sync(){
  live.processing=jobs.some(Boolean)
  live.refresh()
  last='';render();wake()
 }
 function start(auto){
  const i=Number(select.value)
  if(jobs[i]||live.returning)return
  try{
   if(!state.demo)live.unchanged()
   if(!i&&source().state.flow?.job?.kind==='grey')throw Error('本批已由废水支路锁定')
   jobs[i]=begin(state.books[i],i,auto)
   errors[i]=notes[i]=''
  }catch(e){errors[i]=e.message}
  sync()
 }
 $('loopRun').onclick=()=>start(true)
 $('loopSingle').onclick=()=>start(false)
 $('loopRate').onclick=()=>{rate=rate===1?2:rate===2?4:1;render()}
 select.oninput=render
 function tick(dt){
  if(!live.processing)return
  for(const [i,job] of jobs.entries()){
   if(!job)continue
   job.progress=Math.min(1,job.progress+dt*rate/job.seconds)
   if(job.progress<1)continue
   jobs[i]=null
   try{
    if(!state.demo)live.unchanged()
    const s=source().state
    s.loops=settle(totals(source().rows()),s.loops,job,s.flow?.grey)
    if(!state.demo)live.write()
    stock()
    if(job.auto)jobs[i]=begin(state.books[i],i,false)
    notes[i]=job.filter?'已回注 '+circuits[i].yield+' kg · 本批封存 '+(batch-circuits[i].held-circuits[i].yield)+' kg 浓液':'废水已隔离，请启动回收'
   }catch(e){errors[i]=e.message}
   sync()
  }
 }
 return {tab,tick,render,load,draw:()=>jobs.filter(Boolean).length*rate,reset(){notes.fill('');errors.fill('');rate=1;last=''}}
}
