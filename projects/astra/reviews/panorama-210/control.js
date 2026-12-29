import {createGuard,bays,step,dtClose} from './protection.js'
const $=s=>document.getElementById(s)
const trace=BR_TRACE
const door=(n)=>n===0?'闭':n===1?'开':'移'
const inverse=x=>x<=0?0:x>=1?1:.5-Math.sin(Math.asin(1-2*x)/3)
export function controls(refresh,queue){
 const drive=createGuard(),v=drive.v
 const active=()=>v.kind==='breach'||v.kind==='outage'
 let zone=-1,seconds=0,stamp=0,available=true
 const setZone=n=>{
  zone=n
  for(const el of $('zones').children)el.setAttribute('aria-pressed',+el.dataset.z===zone)
 }
 const unit=()=>zone<0?1:zone
 const row=()=> (v.kind==='outage'?trace.offRows:trace.rows)[Math.min(200,Math.round(seconds*10))]
 const live=()=>drive.moving()||active()&&!v.paused&&seconds<20
 const play=()=>{stamp=performance.now();queue()}
 const clear=()=>{seconds=0;drive.initialise();setZone(-1)}
 function scenario(kind){
  if(kind==='normal'){clear();return}
  if(zone===-1&&kind!=='power')setZone(1)
  drive.fault(kind,unit())
 }
 function deep(code){
  if(!['open','closed','demo','half','outer','breach','outage','jam','power','left-shut','backup','shield'].includes(code))return
  clear()
  if(code==='demo')drive.loop()
  else if(code==='closed'||code==='backup'){drive.set(-1,1,true);v.feed=code==='backup'}
  else if(code==='half')drive.set(-1,.5,true)
  else if(code==='left-shut'){setZone(0);drive.set(0,1,true)}
  else if(code==='shield')drive.set(-1,1)
  else if(code!=='open')scenario(code)
  play()
 }
 function write(){
  const fault=v.kind!=='normal',off=['outage','power'].includes(v.kind)
  const block=v.kind==='breach'||off||zone>=0&&drive.isLocked(zone)
  $('open').disabled=block;$('close').disabled=block
  $('travel').disabled=block||zone===-1&&fault
  $('cycle').disabled=fault;$('cycle').setAttribute('aria-pressed',v.cycle)
  $('cycle').textContent=v.cycle?'■ 停止循环':'▶ 开闭演示'
  $('pause').disabled=!live()&&!v.paused
  $('pause').textContent=v.paused?'继续':'暂停'
  $('feed').disabled=off;$('feed').setAttribute('aria-pressed',v.feed)
  $('scenario').value=v.kind
  $('scenario').disabled=fault
  $('clear').disabled=!fault&&!v.cycle&&!v.feed&&!v.travel.some(x=>x>0)&&!drive.moving()
  $('air').hidden=!active()
  const percent=Math.round(100*step(v.travel[unit()]))
  $('amount').textContent=zone<0&&v.travel.some(x=>x!==v.travel[1])?'分区':percent+'%'
  $('travel').value=percent
  $('states').textContent=bays.map((b,i)=>b.name+' '+drive.status(i)).join('　')
  const name=bays[v.affected]?.name||''
  let memo={
   normal:'装甲防护独立于气密层　·　行程仅供评审',
   outer:name+'外层破损　·　推定内层暂时完整，锁定该段并待检',
   jam:name+'导轨卡滞　·　该段未确认覆盖，其余段独立可动',
   power:'装甲驱动失电　·　保持现位，禁止推定闭合',
   breach:name+'两层贯穿　·　BR 失压，装甲闭合无法止漏',
   outage:'两层贯穿＋失电　·　双闸封闭，人员滞留，需独立救援'
  }[v.kind]
  $('alarmText').textContent=memo;$('alarmText').classList.toggle('warn',fault)
  if(active()){
   const [t,p,a,b,lock,x,kind,mask,rescued]=row()
   $('readout').textContent=t.toFixed(1)+' s　舰桥 '+p.toFixed(1)+' kPa　缓冲 '+lock.toFixed(1)+' kPa　内闸'+door(b)+' / 外闸'+door(a)+'　'+(rescued?'单人至安全侧':mask?'应急供氧':'样例')
   $('time').value=Math.round(seconds*10)
  }
  $('stage').dataset.armor=JSON.stringify({kind:v.kind,closed:v.travel.map(x=>+step(x).toFixed(4)),cycle:v.cycle,paused:v.paused,t:+seconds.toFixed(2)})
 }
 function tick(now){
  if(!available){stamp=0;return false}
  const dt=stamp?Math.min(1,Math.max(0,(now-stamp)/1000)):0
  stamp=now
  if(active()&&!v.paused)seconds=Math.min(20,seconds+dt)
  drive.tick(dt);write()
  return live()
 }
 for(const b of $('zones').children)b.onclick=()=>{setZone(+b.dataset.z);write()}
 $('open').onclick=()=>{drive.set(zone,0);play()}
 $('close').onclick=()=>{drive.set(zone,1);play()}
 $('cycle').onclick=()=>{
  if(v.cycle){v.cycle=false;v.goal=[...v.travel];v.paused=false}
  else{setZone(-1);drive.loop()}
  play()
 }
 $('travel').oninput=e=>{drive.set(zone,inverse(+e.target.value/100),true);play()}
 $('pause').onclick=()=>{v.paused=!v.paused;play()}
 $('clear').onclick=()=>{clear();refresh();play()}
 $('again').onclick=()=>{
  const kind=v.kind,n=unit();clear();setZone(n);scenario(kind);play()
 }
 $('time').oninput=e=>{
  seconds=Number(e.target.value)/10;v.paused=true
  if(v.kind==='breach')v.travel=v.origin.map(q=>Math.min(1,q+seconds/dtClose))
  play()
 }
 $('scenario').onchange=e=>{
  const key=e.target.value;scenario(key);refresh();play()
 }
 $('feed').onclick=()=>{v.feed=!v.feed;play()}
 document.addEventListener('visibilitychange',()=>{stamp=performance.now()})
 setZone(-1)
 return {tick,v,row,deep,active,switch(enabled){
  available=enabled;stamp=performance.now();$('armor').hidden=!enabled
  if(enabled)write()
 }}
}
