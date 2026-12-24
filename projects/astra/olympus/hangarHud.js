import * as T from 'three'
import {segments,capture} from './hangarCargo.js'
import {cells,prefix,centres,mainBay,label,jobs} from './hangars.js'
const $=id=>document.getElementById(id)
export function hangarHud({boat,model,scene,frame,section,camera,orbit,focus,enter,board,wake,release,occupied}){
 const {desk,s:f}=boat,{s}=desk
 let b=mainBay,shot='overview',active=false,last=''
 const panel=$('hPanel'),summary=$('hMessage'),modal=$('returnSlots')
 const grid=[],backup=[]
 // Follow the real transfer path, without moving the capsule or changing any stock.
 const marks=$('hMarkers'),pins=[]
 const trace=new T.Line(new T.BufferGeometry(),new T.LineBasicMaterial({color:0xff923a,depthTest:false,depthWrite:false,transparent:true,opacity:.94,toneMapped:false}))
 trace.name='选中泊位货运路径标注';trace.layers.set(20);trace.renderOrder=108;trace.visible=false
 scene.add(trace)
 let from
 function route(on){
  marks.hidden=!on;trace.visible=on
  camera.layers.set(on?20:0)
  if(!on||from===b)return
  from=b
  const {path}=segments(b)
  const via=[path[0].from,...path.map(a=>a.to),[316,-5.04,capture[2]],[316,-5.04,18]]
  trace.geometry.dispose()
  trace.geometry=new T.BufferGeometry().setFromPoints(via.map(p=>new T.Vector3(...p)))
  pins.length=0;marks.replaceChildren()
  for(const [name,at] of [[b.id+' 卸料',via[0]],['右舷 HR',[350,36.46,-38.8]],['左舷 HL',[350,36.46,38.8]],['上跨主轴',[317.92,19.35,0]],['LC-01 接收',capture],['TK-01',[316,-4.9,18]]]){
   const tag=document.createElement('span');tag.textContent=name;marks.append(tag)
   pins.push({tag,at:new T.Vector3(...at)})
  }
 }
 const point=new T.Vector3()
 function drawLabels(){
  camera.updateMatrixWorld()
  const taken=[]
  for(const {tag,at} of pins){
   point.copy(at).project(camera)
   const x=(1+point.x)*innerWidth/2,y=(1-point.y)*innerHeight/2
   tag.hidden=point.z< -1||point.z>1||x<40||x>innerWidth-40||y<36||y>innerHeight-40||taken.some(([a,b])=>Math.abs(x-a)<99&&Math.abs(y-b)<32)
   if(!tag.hidden){
    tag.style.left=Math.round(x)+'px';tag.style.top=Math.round(y)+'px';taken.push([x,y])
   }
  }
 }
 const choose=bay=>{
  b=bay
  if(['port','star'].includes(shot))shot=b.d>0?'port':'star'
  if(shot==='cargo')route(true)
  else if(!['overview','axial'].includes(shot))place()
  tell('选中 '+b.id+'　·　'+(b.tier?'上层':'下层')+'　·　标高 '+b.y+' m')
 }
 for(const d of [1,-1]){
  for(const [id,keys] of [['hGrid',grid],['hReturnGrid',backup]]){
   const caption=document.createElement('small')
   caption.textContent=prefix(d)+'   /   '+label(d)
   $(id).append(caption)
   for(const tier of [1,0])for(const x of centres){
    const q=cells.find(v=>v.x===x&&v.tier===tier&&v.d===d)
    const key=document.createElement('button')
    key.textContent=q.id.slice(-2);key.dataset.cell=q.id
    keys.push({q,key})
    key.onclick=()=>{
     if(keys===grid)choose(q)
     else if(desk.request(q,f.phase)){modal.close();wake()}
    }
    $(id).append(key)
   }
  }
 }
 function tell(t){summary.textContent=t;last='';refresh();wake()}
 function paint({q,key},pick=false){
  const why=desk.reason(q),here=s.parked&&q===s.home,target=q===s.target
  key.dataset.state=why?'off':here?'home':target?'target':''
  key.title=q.id+' · '+(why||(here?'停靠':target?'返航预约':'可预约'))
  key.setAttribute('aria-label',key.title)
  key.setAttribute('aria-pressed',String(q===(pick?s.target:b)))
  key.disabled=pick?!!why:!desk.online.includes(q)
 }
 function refresh(){
  if(!active)return
  const w=desk.shop(b.d),busy=occupied(),why=desk.reason(b),off=s.failures.has(b.id),running=w.task>=0
  const canChange=!busy&&['停泊','就座','自由飞行','绕舰巡航'].includes(f.phase)
  const token=[shot,b.id,why,s.home.id,s.target.id,s.parked,...s.closed,...s.failures,f.phase,...s.workshops.flatMap(u=>[u.power,u.feed,u.task,u.dirty,u.cycles]),busy].join('/')
  if(last!==token){
   last=token
   for(const item of grid)paint(item)
   $('hCurrent').textContent=s.parked?s.home.id:s.outbound.id+' · '+f.phase
   $('hTarget').textContent=s.target.id
   $('hSelected').textContent=b.id+'  /  '+(b.tier?'上层':'下层')
   $('hStatus').textContent=why||(s.home===b&&s.parked?'信使号停靠':s.target===b?'返航位':'空闲')
   $('hReserve').disabled=!canChange||!!why||b===s.target
   $('hBlock').disabled=busy||b===s.target||b===s.home||!s.parked||off
   $('hBlock').textContent=s.closed.has(b.id)?'解除隔离':'隔离泊位'
   $('hClear').disabled=!off||!canChange
   $('hPower').disabled=$('hDoor').disabled=!canChange||!!why
   $('hService').textContent=prefix(b.d)+'  /  通高机务间'
   $('hTrial').disabled=$('hFire').disabled=$('hRescue').disabled=!s.parked||!!w.feed||!w.power||running||w.dirty||busy
   $('hClean').disabled=!!w.feed||!w.power||!s.parked||running||busy
   $('hFeed').textContent=w.power?'机务断电':'机务复电'
   $('hWalk').disabled=boat.pilot()
   $('hBoard').disabled=busy||!s.parked&&!boat.pilot()
   $('hBoard').textContent=boat.pilot()?'继续乘艇':'去登艇'
   $('hSubtitle').textContent=shot==='cargo'?b.id+' → TK-01 · 预计 '+Math.ceil(segments(b).duration)+' 秒':desk.online.length+' 个标准位  ·  2 个通高工位'
  }
  $('hMeter').value=w.progress
  const progress=running?jobs[w.task]+' '+Math.round(100*w.progress)+'%':w.dirty?'待清洁 · 隔离':w.cycles?'已完成 '+w.cycles+' 次':'待机'
  if($('hWork').textContent!==(w.feed?w.feed+' · 断电 · ':w.power?'':'断电 · ')+progress)$('hWork').textContent=(w.feed?w.feed+' · 断电 · ':w.power?'':'断电 · ')+progress
 }
 function place(preserve=false){
  if(!active)return
  const d=b.d
  const peek=shot==='section'||shot==='cell'||shot==='shop'
  model.cut(peek);route(shot==='cargo')
  const mobile=innerWidth<820,collapsed=document.body.classList.contains('folded')
  const gap=panel.hidden||mobile||collapsed?0:Math.min(350,innerWidth*.36)
  const width=innerWidth-gap,ratio=width/innerHeight
  const settings={
   overview:[[316,15,0],[-.38,1,.43],210,244],
   axial:[[316,-23,0],[1,0,0],233,224],
   port:[[316,35,58],[-.53,.43,1],143,93],
   star:[[316,35,-58],[.53,.43,-1],143,93],
   section:[[316,35,58*d],[.12,.62,d],132,78],
   cell:[[b.x,b.y,58*d],[.135*d,.116,d],36,28],
   shop:[[282,34,58*d],[.21*d,.38,d],52,42],
   cargo:[[330,16,0],[1,.45,.26],145,88]
  }
  const [target,angle,w,h]=settings[shot]
  const half=Math.tan(camera.fov*Math.PI/360)
  const radius=Math.max(w/ratio,h)/(2*half)*(innerHeight<510?1.14:1)
  camera.zoom=shot==='axial'?2.3:1
  camera.setViewOffset(innerWidth,innerHeight,gap/2,collapsed?0:innerHeight*.012,innerWidth,innerHeight)
  orbit.enabled=true;orbit.autoRotate=false
  if(!preserve)orbit.target.set(...target)
  if(!preserve)camera.position.set(...angle).normalize().multiplyScalar(radius*camera.zoom).add(orbit.target)
  camera.up.set(0,1,0);orbit.update()
  for(const key of $('hCams').children)key.setAttribute('aria-pressed',String(key.dataset.hshot===shot))
  focus(shot,collapsed);clip();wake()
 }
 function clip(){
  const length=({overview:156,axial:78,shop:39,cell:35,cargo:110})[shot]
  const distance=camera.position.distanceTo(orbit.target)
  const near=length?Math.max(.42,distance-length):1,far=length?distance+length:6000
  if(near!==camera.near||far!==camera.far){camera.near=near;camera.far=far;camera.updateProjectionMatrix()}
  if(shot==='cargo')drawLabels()
 }
 function see(view){
  shot=view
  if(['port','star'].includes(shot)){
   const d=shot==='port'?1:-1
   b=desk.online.find(v=>v.d===d&&v.n===b.n)||desk.online.find(v=>v.d===d)
  }
  if(innerWidth<820&&['section','cell','shop'].includes(shot))collapse(true)
  place();refresh()
  if(shot==='cargo')tell('橙线显示所选泊位的卸料路径。切换泊位可比较两舷路线。实际货物只在实采回库、停机断电后移交。')
 }
 function collapse(hide){
  panel.hidden=hide;$('hToggle').setAttribute('aria-expanded',String(!hide))
  place()
 }
 function toggle(on){
  const first=on&&!active
  active=on
  document.body.classList.toggle('hangarMode',on)
  $('hangarView').hidden=!on
  if(!on){model.cut(false);route(false);camera.zoom=1;camera.near=1;camera.far=6000;camera.updateProjectionMatrix();return}
  if(first){
   b=s.home;shot='overview'
   collapse(innerWidth<820||innerHeight<585)
   tell('先选泊位并预约，再登艇起飞。R 引导回坞，T 可在飞行中改降。')
  }
  place();refresh()
 }
 function open(){
  if(!['停泊','就座','自由飞行','绕舰巡航'].includes(f.phase)||occupied())return
  for(const item of backup)paint(item,true)
  $('hReturnText').textContent='当前预约 '+s.target.id+' · 上排为上层，下排为下层。只变更返航位，起飞前信使号仍在原位。'
  release();modal.showModal()
 }
 $('landingSlot').onclick=open
 $('hReturnClose').onclick=()=>modal.close()
 modal.addEventListener('close',()=>{release();wake()})
 $('abortReturn').onclick=()=>{if(boat.waveOff())wake()}
 $('hToggle').onclick=()=>collapse(!panel.hidden)
 $('hCollapse').onclick=()=>collapse(true)
 $('hPlan').onclick=()=>frame('shipPlan')
 $('hBayDeck').onclick=()=>section(b)
 $('hExit').onclick=()=>frame('all')
 for(const key of $('hCams').children)key.onclick=()=>see(key.dataset.hshot)
 $('hReserve').onclick=()=>{if(desk.request(b,f.phase))tell('已保留 '+b.id+'。到达后自动接廊并复压。')}
 $('hInspect').onclick=()=>see('cell')
 $('hBlock').onclick=()=>{if(desk.isolate(b))tell(b.id+(s.closed.has(b.id)?' 已隔离，禁止预约。':' 已恢复调度。'))}
 for(const [id,why] of [['hPower','失电'],['hDoor','门故障'],['hClear','']]){
  $(id).onclick=()=>tell(desk.fault(b,why,f.phase)?b.id+(why?' 模拟'+why+'。返航位 '+s.target.id+'，复位请清除故障。':' 已恢复。'):'须保留至少一个可用返航位。')
 }
 $('hShowShop').onclick=()=>see('shop')
 for(const [i,id] of ['hTrial','hRescue','hClean','hFire'].entries())$(id).onclick=()=>{
  if(!desk.service(b.d,i))return
  see('shop');tell(jobs[i]+' · 相邻列暂停放行。'+['检查吊架与升降台的联动。','演练后须清洁才能恢复邻列起降。','吊架停稳，冲洗桥沿侧轨往返。','检查双侧阀组行程，不喷放灭火剂。'][i])
 }
 $('hFeed').onclick=()=>{
  const w=desk.shop(b.d);w.power=!w.power
  tell(w.power?'机务复电，恢复进度。':'升降台和吊机已制动，复电后续作。')
 }
 $('hWalk').onclick=()=>{frame('all');enter(b.d)}
 $('hBoard').onclick=()=>{frame('all');board()}
 window.addEventListener('keydown',e=>{
  if(!active||modal.open||document.body.classList.contains('folded'))return
  if(e.key==='Escape'){e.preventDefault();if(!panel.hidden)collapse(true);else frame('all')}
 })
 const mutation=new MutationObserver(()=>{if(active)place(true)})
 mutation.observe(document.body,{attributes:true,attributeFilter:['class']})
 return {toggle,refresh,clip,open,see,active:()=>active}
}
