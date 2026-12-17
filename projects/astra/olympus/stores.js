import {initial,operations,process,encode,decode,expedition} from './water.js'
import {iceField} from './ice.js'
const $=id=>document.getElementById(id)
const key='olympus.water.v1'
export function stores(scene,boat,systems,release,wake,berth){
 const s=initial(),f=boat.s,trip=expedition(f,s),m=trip.m
 const field=iceField(scene),panel=$('stores')
 let saved=true
 try{const raw=localStorage.getItem(key);if(raw)Object.assign(s,decode(raw))}catch{saved=false}
 function save(){
  try{localStorage.setItem(key,encode(s));saved=true}catch{saved=false}
  cargo()
 }
 function cargo(){
  berth.craft.getObjectByName('S01 / 取样箱').visible=!!s.cargo
  $('inventory').textContent=s.cargo?'样品 20 kg · 物资 J':'物资 J'
 }
 cargo()
 const berthed=()=>f.locked&&f.power==='断电'&&['停泊','就座'].includes(f.phase)
 const active=()=>m.phase!=='待命'
 const details=[
  ['cargo','EX-01','取样箱',20],['ice','TK-01','水冰',100],
  ['water','FR-02','净水包',100],['grey','回收系统','灰水',100]
 ]
 const steps=[
  ['unload','卸货','20 kg → 储罐','样品已转入低温储罐'],
  ['purify','净化','10 kg → 水包','已封装 10 kg 净水'],
  ['use','供水','10 kg → 灰水','已供水 10 kg，灰水待处理'],
  ['reclaim','回收','9 kg → 水包','回收 9 kg，损耗 1 kg']
 ]
 function render(message=''){
  const slots=systems.slots,blocked=operations(s,slots,berthed())
  $('accounts').replaceChildren()
  for(const [id,code,label,cap] of details){
   const item=document.createElement('section')
   const offline=['TK-01','FR-02'].includes(code)&&!slots.includes(code)
   item.innerHTML='<small>'+code+(offline?' · 离线':'')+'</small><div>'+label+'</div><b>'+s[id]+' <span>/ '+cap+' kg</span></b><progress value="'+s[id]+'" max="'+cap+'"></progress>'
   $('accounts').append(item)
  }
  for(const [id,label,qty] of steps){
   const b=$(id)
   b.disabled=!!blocked[id]
   b.innerHTML=label+'<span>'+(blocked[id]||qty)+'</span>'
  }
  $('balance').textContent='累计采集 '+s.total+' kg　 /　现存 '+(s.total-s.loss)+' kg　 /　累计损耗 '+s.loss+' kg'
  $('logbook').textContent=message||(!s.total?'前往 D01，驾驶信使号离舰后按 Z 前往冰体。':s.cargo?blocked.unload||'样品已就位，可以卸货。':'每 10 kg 灰水可回收 9 kg 净水。')
  $('persist').textContent=saved?'库存自动保存于本浏览器':'本地存储不可用，请导出库存'
  $('restoreWater').disabled=!berthed()
 }
 function open(){release();render();panel.showModal()}
 $('inventory').onclick=$('resources').onclick=open
 for(const [id,,,message] of steps)$(id).onclick=()=>{
  if(process(s,id,systems.slots,berthed())){save();render(message)}
 }
 $('exportWater').onclick=()=>{
  const a=document.createElement('a')
  a.download='Olympus-water.json';a.href=URL.createObjectURL(new Blob([encode(s)],{type:'application/json'}))
  a.click();setTimeout(()=>URL.revokeObjectURL(a.href),5000)
 }
 $('restoreWater').onclick=()=>$('waterFile').click()
 $('waterFile').onchange=async e=>{
  const file=e.target.files[0];e.target.value=''
  if(!file)return
  try{
   if(file.size>4096)throw Error()
   const next=decode(await file.text())
   if(!berthed()||!panel.open)return
   if(!confirm('用所选存档替换现有库存？当前累计采集 '+s.total+' kg，存档为 '+next.total+' kg。'))return
   Object.assign(s,next);save();render('库存已恢复')
  }catch{render('存档格式或物资总量不正确，原库存已保留。')}
 }
 panel.onclose=()=>{release();wake()}
 $('prospect').onclick=()=>{
  if(!boat.flying())return
  if(f.phase==='绕舰巡航')boat.orbit()
  trip.act();release();wake()
 }
 const cancel=()=>{trip.cancel();field(m,false)}
 $('leaveSite').onclick=()=>{cancel();wake()}
 function tick(dt){
  if(!active()||panel.open)return
  if(trip.tick(dt))save()
 }
 function update(cam){
  const busy=active(),free=boat.flying()
  field(m,busy)
  const btn=$('prospect')
  btn.hidden=!free||!!s.cargo&&!busy
  $('leaveSite').hidden=!busy
  if(!free){
   if(!s.total&&f.phase==='就座'&&f.power==='断电')$('guide').textContent='首次任务 · P 通电 → I 自检 → E 离舰 → Z 前往冰体'
   if(s.cargo&&f.phase==='就座'&&berthed())$('info').textContent='取样箱已锁定 · 按 J 打开物资并卸货'
   return
  }
  const labels={'待命':'前往冰体 Z','抵达':'扫描 Z','发现水冰':'采集水冰 Z','装载完成':'返回驾驶 Z'}
  btn.disabled=!labels[m.phase]
  btn.textContent=labels[m.phase]||m.phase+' '+Math.floor(m.t*100)+'%'
  if(!busy){
   if(s.cargo)$('info').textContent='已装载 20 kg 水冰 · R 回坞'
   return
  }
  for(const id of ['lap','perspective','panorama','tailCam','forward','back','up','down','slideLeft','slideRight','limit','lamp'])$(id).hidden=true
  $('readout').textContent='I–01　 /　'+m.phase
  $('info').textContent=({'抵达':'已保持安全距离 · 扫描冰体表面','发现水冰':'发现近表层冰脉 · 可采集 20 kg','扫描':'正在测绘水冰分布','采集':'无人机取样 · 返艇后入箱','装载完成':'已装载 20 kg 水冰 · R 回坞'})[m.phase]||'信使号自动导航中'
  $('guide').textContent='Z 执行下一步　·　R 辅助回坞'
  cam.layers.set(0);cam.up.set(0,1,0)
  if(m.phase==='前往冰体'){
   cam.position.copy(berth.craft.position).addScalar(24);cam.position.z-=52
   cam.lookAt(berth.craft.position)
  }else{
   const k=m.phase==='采集'?Math.sin(Math.PI*m.t):0
   cam.position.set(368-30*k,17-9*k,473+24*k)
   cam.lookAt(316,1,504+9*k)
   cam.fov=55;cam.updateProjectionMatrix()
  }
 }
 return {active,tick,update,cancel,paused:()=>panel.open}
}
