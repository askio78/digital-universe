import {inShelter} from './hadesTransit.js'
import {fitFor} from './medicalWatch.js'
import {seats08,reserve08} from './refugeSupply.js'
import {path08,posts08,interval08,span08,follow08,step08} from './refugeRoute.js'

export const phases08={idle:'待命',gather:'原岗集结',down:'单列下行',watch:'下层在岗',evac:'单列撤离',hold:'避难待援',
 return:'逐人接回',done:'已交接'}
export function refugePlant({chart,dc,crew,xport,grid,bypass,position,medical,hot=()=>false,drill=false}){
 const s={phase:'idle',clock:0,serial:0,note:'',returned:0,log:[],events:[],next:0,last:'',failed:false}
 let team=[],captain=false
 const active=()=>!['done','idle'].includes(s.phase)
 const members=()=>team.filter(r=>!r.received)
 const seats=()=>members().filter(r=>r.state==='seat').length
 const count=()=>members().length+Number(captain||position()?.plane==='hades')
 const below=()=>members().some(r=>r.actor.route08?.plane==='hades')
 const safe=p=>(!captain&&p?.plane!=='hades'||inShelter(p))&&members().every(r=>r.state==='seat')
 const powered=()=>grid.powered('life')&&grid.powered('crew')&&dc.s.powered&&xport.powered()
 const log=msg=>{s.log.unshift({t:+s.clock.toFixed(2),msg});s.log.length=Math.min(14,s.log.length)}
 const say=msg=>{s.note=msg;return false}
 function phase(key){
  if(s.phase!==key){s.phase=key;log(phases08[key])}
 }
 const hold=()=>active()?'08 号在途 · 等待上层接收':captain?'舰长下层名额已预留':''
 const boarding=()=>!!xport.cars[0].owner||team.some(r=>r.state==='down'&&!r.riding&&place(r).plane==='axis')
 const closure=()=>xport.moving()||xport.cars.some(c=>c.owner)||
  active()&&!['watch','hold','evac'].includes(s.phase)
 const block=id=>{
  if(id==='G01'&&closure())return '08 · 井梯或门槛尚未清空'
  if(active()&&id!=='G01'&&(id==='HAD'||id==='AX'&&s.phase!=='watch'||members().some(r=>dc.zone(id)?.contains(place(r)))))return '08 · 请先完成人员接回'
  if(active()&&id==='G01'&&s.phase!=='watch')return '08 · 等待本轮复通'
  return ''
 }
 function denied(c,p){
  if(active())return count()>=seats08?'08 · 四席满员':'08 · 井梯由接应班组占用'
  if(!p.y&&reserve08(dc.s.shelter).low)return 'HX-S · 先换装气源与电池'
  if(!p.y&&bypass?.active())return '05 · 共用外廊占用'
  return ''
 }
 function admit(p,y,c){
  if(denied(c,p))return false
  if(y<0){if(count()>=seats08)return false;captain=true}
  return true
 }
 const place=r=>r.actor.route08||crew.location(r.actor)
 function obstacle(p,q,a){
  const captainAt=position()
  const near=t=>t&&t.plane===q.plane&&span08(t,q)<1.1&&span08(t,q)<span08(t,p)-1e-9
  return near(captainAt)||crew.list.some(b=>a!==b&&near(b.route08||crew.location(b)))
 }
 function check(){
  if(count()>=4)return '四席已占 · 禁止第五人下行'
  if(active()||captain||position()?.plane==='hades'||xport.moving()||xport.aboard())return '井口或下层有人 · 先交接'
  if(bypass?.active()||dc.bypass?.locked)return '05 · 外廊未放行'
  if(dc.s.id||!powered()||hot())return '气密、供电或推进状态不允许'
  if(medical?.hold()||medical?.s.training||dc.escape?.traffic?.s.active)return '医疗或短井占用'
  if(reserve08(dc.s.shelter).low)return '保障不足 10 分钟 · 先换装'
  return ''
 }
 const route=(a,b,r)=>path08(chart(),dc,a,b,r.slot)
 const ready=a=>fitFor(a)&&!a.yield11&&!a.order09&&!a.order02&&!a.leave02&&!a.transport&&!a.order05&&!a.dutyOverride&&!a.yield07&&!a.car&&(!medical||medical.board.eligible(a.i))
 function dispatch(n=4){
  const why=check()
  if(why)return say(why)
  if(!Number.isInteger(n)||n<1||n>seats08-count())return say('名额不足')
  const actors=[6,7,2,5,8,10,11,1,3,4,9,0].map(i=>crew.list[i]).filter(ready).slice(0,n)
  if(actors.length!==n)return say('适岗人数不足 · 请核轮值或减少派入人数')
  team=actors.map((actor,slot)=>({actor,slot,post:n===1?'had1':posts08[slot],state:'pending'}))
  for(const {actor:a}of team)a.order08={job:'08 · 待命',dest:a.leg?.id||a.id,suit:1}
  s.returned=0;s.serial++;s.events=[];s.failed=false;s.note='';s.last=''
  phase('gather');log(n+' 席已预留');dc.s.revision++
  return true
 }
 function muster(r){
  const a=r.actor,entry=dc.failed('HAD')?'HX-B':'HX-A'
  a.order08.dest=entry;a.order08.job='08 · 前往 '+entry
  if(a.id!==entry||a.leg||a.wait>0||!powered()||dc.bypass?.locked)return
  const path=route(entry,r.post,r)
  if(!path)return
  follow08(r,path);r.state='down';phase('down')
 }
 function evacuate(){
  for(const r of members()){
   follow08(r,route(r.post,'shelter',r));r.state='flee'
  }
  phase('evac')
 }
 function recall(){
  if(!['hold','watch'].includes(s.phase)||dc.s.id||!powered()||dc.bypass?.locked||bypass?.active())return say('等候气密、05 与供电复通')
  s.next=s.clock;phase('return');return true
 }
 function receive(r){
  const a=r.actor
  a.metres+=a.route08.s
  delete a.route08;delete a.order08;a.transport=''
  r.received=true;r.state='out';s.returned++;log(a.r.id+' · 到达上层接收线')
  if(!members().length){
   phase('done');dc.s.revision++
   if(!s.failed&&s.last==='rescue')dc.s.rescued+=s.returned
  }
 }
 function startUp(){
  if(s.clock+1e-7<s.next||!powered()||dc.s.id||dc.bypass?.locked||xport.jam())return
  const r=members().toReversed().find(q=>q.state==='seat'||q.state==='post')
  if(!r||members().some(k=>k.state==='up'&&k.wait))return
  const path=route(r.state==='seat'?'shelter':r.post,'HX-B',r)
  if(!path)return
  follow08(r,path);r.state='up';s.events.push(s.clock);s.next=s.clock+interval08
 }
 function step(dt){
  s.clock+=dt
  const p=position()
  if(captain&&!xport.riding()&&p?.plane==='axis'&&p.z>=-19.98)captain=false
  if(!active())return
  if(dc.s.shelter.expired)s.failed=true
  if(s.phase==='watch'&&dc.s.id==='G01'){s.last='rescue';evacuate()}
  if(s.phase==='gather'&&!dc.s.id)muster(team.find(r=>r.state==='pending'))
  if(s.phase==='return')startUp()
  for(const r of members()){
   if(!['down','flee','up'].includes(r.state))continue
   if(!step08(r,dt,{dc,xport,obstacle}))continue
   if(r.state==='up'){receive(r);continue}
   if(r.state==='down'){
    r.state='post'
    phase(members().some(r=>r.state==='pending')?'gather':'watch')
   }else{
    r.state='seat'
    if(seats()===count())phase('hold')
   }
  }
 }
 function advance(dt){
  if(!(dt>0&&Number.isFinite(dt)))return
  while(dt>1e-8){const h=Math.min(dt,.05);step(h);dt-=h}
 }
 const actors=()=>team
 const api={s,dc,crew,grid,xport,bypass,chart,active,hold,advance,check,actors,place,count,seats,below,safe,
  boarding,closure,block,admit,denied,dispatch,recall,drill}
 dc.refuge=api
 return api
}
