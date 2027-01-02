import * as T from 'three'
import {berthPanel} from './berthPanel.js'
import {berthStudy} from './berthStudy.js'
import {riseOptions} from './harbour.js'
import {titles,berthNames,transfers,memoryKey} from './portTransit.js'
import {limit} from './crossLine.js'
const $=id=>document.getElementById(id),pc=id=>$('pc'+id)
const update=(el,text)=>{if(el.textContent!==text)el.textContent=text}
const selected=(el,on)=>el.setAttribute('aria-pressed',String(on))
const compact=()=>innerWidth<940
export function savedRise(){
 try{
  const v=Number(localStorage.getItem(memoryKey))
  if(riseOptions.includes(v))return v
 }catch{}
}
function pathways(scene,ops){
 const g=new T.Group();g.name='母港人员路线';scene.add(g)
 let last,legs=[]
 function draw(pts,color,width=.39){
  const line=new T.CurvePath()
  for(let i=1;i<pts.length;i++)line.add(new T.LineCurve3(pts[i-1],pts[i]))
  const geo=new T.TubeGeometry(line,Math.max(4,pts.length*2),width,7,false)
  const m=new T.Mesh(geo,new T.MeshBasicMaterial({color,transparent:true,opacity:.88,depthTest:false,depthWrite:false,toneMapped:false}))
  m.renderOrder=96;g.add(m);m.layers.set(15);return m
 }
 const V=p=>new T.Vector3(...p)
 return on=>{
  g.visible=on
  if(!on)return
  const {fit}=ops.s
  if(last!==fit){
   for(const m of g.children){m.geometry.dispose();m.material.dispose()}
   g.clear()
   const r=fit.sites
   draw([V([318,0,0]),...fit.track('axis','hall').getPoints(1)],0xffcf77)
   for(const branch of ['port','starboard']){
    for(const [a,b] of [['hall',branch],[branch,'lower']])draw(fit.track(a,b).getSpacedPoints(44),0xffae4b)
   }
   legs=fit.fleet.map(f=>{
    const end=f.point(19)
    if(f.s)draw([V(r[transfers[f.i]]),V(end)],f.color)
    const leg=draw([V([0,0,0]),V([0,-1,0])],f.color)
    leg.position.set(...end)
    return leg
   })
   last=fit
  }
  legs.forEach((m,i)=>{m.scale.y=1.8+9.7*ops.stroke(i).sleeve})
 }
}

// Leader lines use projected hull coordinates, so the annotations stay on
// the correct saddle when the viewer orbits to the opposite side.
function neckTags(camera){
 const parent=pc('Marks'),v=new T.Vector3()
 const tags=[
  ['B1 密封货道',[312,-9,-13],-1,-25,'#ffbc79'],
  ['L03 人员井',[318,-4.4,-4.4],1,-36],
  ['前承力架',[303.75,-8.4,3.25],-1,17],
  ['后承力架',[328,-8.4,3.25],1,4],
  ['检修层',[314,-16.5,2.95],-1,51],
  ['交叉加强筋',[324,-16.45,6.85],1,36,'#ffbc79']
 ].map(([label,point,d,dy,color])=>{
  const el=document.createElement('span'),leader=document.createElement('i')
  el.textContent=label;el.append(leader)
  if(color)el.style.color=color
  parent.append(el)
  return {el,point,d,dy,leader}
 })
 return (active,open)=>{
  parent.hidden=!active
  if(!active)return
  const placed=[],w=innerWidth-(open&&innerWidth>=704?322:0)
  camera.updateMatrixWorld()
  for(const {el,point,d,dy,leader} of tags){
   v.set(...point).project(camera)
   const x=(v.x+1)*innerWidth/2,y=(1-v.y)*innerHeight/2
   const side=Math.abs(x-w/2)>w*.09?Math.sign(x-w/2):d
   const width=el.offsetWidth
   const left=Math.max(8,Math.min(w-width-8,x+side*Math.min(87,w*.104)-(side<0?width:0)))
   const end=side<0?left+width:left
   let row=null
   if(Math.abs(v.z)<1&&x>0&&x<w&&y>0&&y<innerHeight&&Math.abs(end-x)>9){
    for(const off of [dy,-dy,dy*2,0,-dy*2]){
     const py=y+off
     if(py<82||py>innerHeight-128||py<139&&left<225||placed.some(([a,b,c])=>Math.abs(c-py)<31&&a<left+width+8&&b>left-8))continue
     row=py;break
    }
   }
   el.style.visibility=row===null?'hidden':'visible'
   if(row===null)continue
   placed.push([left,left+width,row])
   el.style.left=left+'px';el.style.top=row+'px'
   leader.style.left=(end-left)+'px'
   leader.style.width=Math.hypot(x-end,y-row)+'px'
   leader.style.transform='rotate('+Math.atan2(y-row,x-end)+'rad)'
  }
 }
}

export function portConsole({ops,scene,camera,orbit,frame,wake,say,enter,hold,refit,delivery,paused,onsite}){
 const panel=$('portView'),dock=pc('Panel'),trace=pathways(scene,ops)
 const labels=neckTags(camera)
 const safety=berthPanel({ops,delivery,paused,wake,close:()=>setOpen(false)})
 const prediction=berthStudy(scene,camera,ops)
 const studyCameras=[...pc('Trial').children].slice(0,3)
 let annotated=true,boundaries=true
 const start=location.hash
 let shot=start==='#berth01'?5:start==='#portNeck'?2:start==='#portLink'?3:start==='#portFront'?1:0
 let chosen=shot===3?1:0,open=!compact(),active=false,route=start==='#portRoute'
 let wide=compact(),last='',away=false,pending=ops.s.fit.rise
 const cards=ops.s.fit.fleet.map(f=>{
  const el=document.createElement('button')
  el.style.setProperty('--id','#'+f.color.toString(16).padStart(6,'0'))
  el.innerHTML='<span>0'+(f.i+1)+'</span><span>'+f.name+'<small>'+berthNames[f.i]+'　·　'+f.length+' 米</small></span><output></output>'
  el.onclick=()=>{chosen=f.i;if(shot===3)aim(shot);refresh();wake()}
  pc('Ships').append(el)
  return el
 })
 const kits=riseOptions.map(h=>{
  const b=document.createElement('button');b.textContent=h+' m'
  b.onclick=()=>{pending=h;refresh();wake()}
  pc('Kits').append(b)
  return b
 })
 const cameras=Array.from(pc('Views').children)
 function offset(){
  const folded=document.body.classList.contains('folded')
  const dx=folded||!open||innerWidth<(shot>=5?804:704)?0:shot>=5?189:161
  camera.setViewOffset(innerWidth,innerHeight,dx,folded?0:compact()?-8:8,innerWidth,innerHeight)
  return [innerWidth-2*dx,folded?innerHeight:Math.max(160,innerHeight-(innerWidth<560?254:190))]
 }
 function aim(n){
  const switched=(shot>=5)!==(n>=5)
  shot=n
  if(switched)setOpen(open)
  const y=ops.s.fit.fleet[0].at[1]
  const f=ops.s.fit.fleet[chosen],s=f.s||1
  away=!!(ops.sim.queue.length||ops.sim.pos.some(Boolean))
  const [center,dir,w,h,clip]=[
   [[316,away?-75:-53,0],[1,-.25,.46],220,away?194:140,100],
   [[316,away?-76:-55,0],[1,0,0],190,away?172:122,95],
   [[315,-13.3,0],[-.58,.50,.97],59,47,50],
   f.s?[[316,-51,49*s],[.82,.54,.92*s],105,68,76]:[[316,f.at[1]+12,0],[.76,.04,.91],83,60,71],
   [[321,-15,0],[-.47,-.57,1],770,388,0],
   [[345,y-16,0],[-.22,-.23,1],228,111,138],
   [[316,y+10,0],[.21,-.06,1],72,34,64],
   [[400,y-24,0],[.29,-.24,1],136,106,122]
  ][n]
  const [a,b]=offset()
  const span=Math.max(w*innerHeight/a,h*innerHeight/b)
  camera.zoom=n===1?2.25:1
  orbit.target.set(...center)
  camera.position.copy(orbit.target).addScaledVector(new T.Vector3(...dir).normalize(),span*camera.zoom/(2*Math.tan(camera.fov*Math.PI/360)))
  orbit.minDistance=n===2||n===6?9:20
  orbit.maxPolarAngle=Math.PI
  camera.layers.set(n>=5?21:n===2?16:15)
  if(n===2){camera.layers.enable(13);camera.layers.enable(14)}
  if(!n)camera.layers.enable(19)
  if(n===4)camera.layers.enable(0)
  if(n===1)camera.layers.enable(19)
  cameras.forEach((b,i)=>selected(b,n===i))
  studyCameras.forEach((b,i)=>selected(b,n===i+5))
  pc('Trace').textContent=n===2?(annotated?'隐藏标注':'部件标注'):route?'关闭路线':'登舰路线'
  pc('Title').textContent=['舰腹母港 C','三舰泊位', '短颈与 B1',f.name+'接驳','母舰总装','01　远征探索舰','01　双锁与登舰廊','01　喷流复核'][n]
  trace(route&&n!==2&&n<5)
  orbit.update();distance(clip);wake()
 }
 function distance(clip=[100,95,50,76,0,138,64,122][shot]){
  const d=orbit.target.distanceTo(camera.position)
  camera.near=clip?Math.max(.4,d-clip):1
  camera.far=clip?d+clip:6000
  camera.updateProjectionMatrix()
 }
 function setOpen(on){
  const trial=shot>=5
  open=on;dock.hidden=!on||trial
  safety.present(trial&&on)
  panel.classList.toggle('trial',trial)
  panel.classList.toggle('expanded',on)
  pc('Toggle').setAttribute('aria-expanded',String(on&&!trial))
  pc('Safety').setAttribute('aria-expanded',String(on&&trial))
  offset();wake()
 }
 function refresh(){
  const {fit,checks}=ops.s,sim=ops.sim
  const busy=!!sim.queue.length,all=[0,1,2],atRest=ops.available()
  const lock=hold()||ops.blocking(chosen),allLock=hold()||all.map(ops.blocking).find(Boolean)
  const activeKit=pending===fit.rise
  const ready=all.filter(i=>ops.berthed(i)).length
  const slot=chosen+1
  const key=[busy,shot,lock,allLock,ready,atRest,slot,...sim.pos.map(v=>v===1),fit.rise,pending,checks.join(),route,ops.status(0)].join('/')
  if(shot>=5){
   const unit=ops.central
   update(pc('State'),ops.status(0)+'　·　'+unit.drop().toFixed(1)+' m　·　冷态试验')
   safety.refresh()
  }else update(pc('State'),busy?sim.state():shot===2?'双侧承力架　/　检修层 −16.65 m':'锁定 '+ready+' / 3　·　弧底上抬 '+fit.rise+' m')
  const {line,receipts,demo}=delivery
  const phase=line?(paused()?'暂停 · ':'')+line.phase:'待命'
  update(pc('B1'),'B1 '+(demo?'演练':'实采')+'　'+phase+'　'+receipts.filter(Boolean).length+' / '+limit+' 箱')
  pc('B1').classList.toggle('running',!!line)
  update(pc('Enter'),ops.inside()?'返回接驳区　→':'从主轴登舰　→')
  const j=busy?sim.queue[0]:chosen
  const {lock:clamp,sleeve,drop}=ops.stroke(j)
  update(pc('Read'),'0'+(j+1)+'　廊 '+Math.round(sleeve*100)+'%　锁 '+Math.round(clamp*100)+'%　位移 '+drop.toFixed(1)+' m')
  cards.forEach((b,i)=>update(b.lastElementChild,ops.status(i)))
  if(last===key)return
  last=key
  cards.forEach((b,i)=>selected(b,i===chosen))
  kits.forEach((b,i)=>{selected(b,riseOptions[i]===pending);b.disabled=!atRest||!!hold()})
  pc('Apply').disabled=activeKit||!atRest||!!hold()
  update(pc('KitStatus'),'已装 +'+fit.rise+' m　·　'+(atRest&&!hold()?'选配后保存在本机。':'三舰锁定，人员回主轴，设备停稳后可换装。'))
  update(pc('Depth'),'中央舰最低点高于环底 '+(fit.rise-15)+' m')
  pc('Single').disabled=!!lock
  pc('All').disabled=!!allLock
  update(pc('Single'),(sim.pos[chosen]===1?'回接':'脱离')+' 0'+slot)
  update(pc('All'),sim.pos.every(v=>v===1)?'依次回接':'依次释放')
  update(pc('Note'),busy?sim.queue[0]===0?(ops.central.s.alarm||ops.status(0))+' · 打开 01 安全台查看或控制。':hold()||'按队列操作，停稳后可登舰。':lock||allLock||(shot===2?'回运线原位保留，检修层从 L03 进入。':'子舰沿舰腹下移 46 米，原泊位保留。'))
  update(pc('Check'),'检修点 '+checks.filter(Boolean).length+' / 2')
 }
 function dispatch(all){
  const ids=all?[0,1,2]:[chosen]
  if(hold()||!ops.dispatch(ids)){refresh();return}
  if(compact())setOpen(false)
  if(shot===2||all&&shot===3)aim(1)
  else if(shot<2&&!away)aim(shot)
  refresh();wake()
 }
 cameras.forEach((b,i)=>b.onclick=()=>{
  if(i===3&&shot!==3&&chosen===0)chosen=1
  if(compact())setOpen(false)
  aim(i);refresh()
 })
 pc('Trace').onclick=()=>{
  if(shot===2)annotated=!annotated
  else route=!route
  if(compact())setOpen(false)
  pc('Trace').textContent=shot===2?(annotated?'隐藏标注':'部件标注'):route?'关闭路线':'登舰路线'
  trace(shot!==2&&route);refresh();wake()
 }
 pc('Toggle').onclick=()=>{
  if(shot>=5){aim(0);setOpen(true);refresh()}
  else setOpen(!open)
 }
 pc('Safety').onclick=()=>{
  if(shot>=5)setOpen(!open)
  else{chosen=0;open=true;aim(5);refresh()}
 }
 studyCameras.forEach((b,i)=>b.onclick=()=>{
  if(compact())setOpen(false)
  aim(5+i);refresh()
 })
 $('btWalk').onclick=()=>{frame('all');onsite()}
 $('btShow').onclick=()=>{
  boundaries=!boundaries
  $('btShow').textContent=boundaries?'隐藏边界':'显示边界'
  wake()
 }
 pc('Close').onclick=()=>setOpen(false)
 pc('Single').onclick=()=>dispatch(false)
 pc('All').onclick=()=>dispatch(true)
 pc('Apply').onclick=()=>{
  if(hold()||!ops.refit(pending))return
  refit()
  let kept=true
  try{localStorage.setItem(memoryKey,String(pending))}catch{kept=false}
  say('弧底已换装为 +'+pending+' m'+(kept?'':' · 本次有效'))
  if(compact())setOpen(false)
  aim(1);refresh()
 }
 pc('Exit').onclick=()=>frame('all')
 pc('Enter').onclick=()=>{frame('all');enter()}
 pc('Plan').onclick=()=>frame('shipPlan')
 pc('Compare').onclick=()=>frame('harbour')
 new MutationObserver(()=>{if(active){offset();wake()}}).observe($('fold'),{attributes:true,attributeFilter:['aria-expanded']})
 window.addEventListener('keydown',e=>{
  if(!active||e.key!=='Escape'||document.body.classList.contains('folded'))return
  if(open)setOpen(false);else frame('all')
  e.preventDefault()
 })
 return {
  toggle(on){
   if(!active&&!on)return
   active=on;panel.hidden=!on;document.body.classList.toggle('portMode',on)
   if(!on){
    trace(false);prediction(0,false);safety.present(false)
    orbit.minDistance=38;camera.zoom=1;camera.near=1;camera.far=6000;camera.layers.set(0);camera.updateProjectionMatrix()
    return
   }
   if(wide!==compact()){wide=compact();open=!wide}
   setOpen(open);aim(shot);refresh()
  },
  safety,
  update(){
   if(!active)return
   if(away&&shot<2&&!ops.sim.queue.length&&!ops.sim.pos.some(Boolean))aim(shot)
   distance()
   labels(shot===2&&annotated,open)
   prediction(shot,boundaries)
   if(route&&shot!==2&&shot<5)trace(true)
   refresh()
  }
 }
}

// The controls follow the passenger, not the selected exterior camera.
export function passengerPanel({ops,person,release,wake,look,safety}){
 const controls=Array.from(pc('Travel').children)
 const primary=pc('Travel')
 const show=(node,label,blocked,run)=>{
  node.hidden=!label
  if(label){
   update(node,label);node.disabled=!!blocked;node.onclick=run
  }
 }
 const face=()=>{
  const {stop,fit}=ops.s
  const [x,,z]=fit.sites[stop]
  const approach=stop==='service'&&Math.abs(x-person.x)>.74
  look(Math.atan2((approach?0:z)-person.z,x-person.x))
 }
 const ride=dest=>{
  if(ops.ride(dest)){release();wake()}
 }
 const inspect=()=>{ops.inspect();wake()}
 const key=e=>{
  if(primary.hidden||e.repeat||!['KeyR','KeyE'].includes(e.code)||document.querySelector('dialog[open]'))return false
  const b=controls.find(b=>!b.hidden&&b.textContent.endsWith(e.code.slice(-1)))
  if(!b)return false
  b.click();return true
 }
 function sync(cam){
  const {s}=ops,at=ops.inside(),gate=ops.near()
  primary.hidden=!(at||gate)
  if(primary.hidden)return
  const where=s.stop,trip=s.trip,aboard=ops.aboard()
  const flank=transfers.indexOf(where),post=ops.servicePoint()
  let read=titles[where],help='',actions=[]
  cam.layers.enable(17)
  if(at&&person.y< -2.5){
   cam.layers.set(17)
   if(!where.startsWith('ship')&&!trip?.end.startsWith('ship'))cam.layers.enable(18)
  }
  if(at){$('stations').hidden=true;$('ride').hidden=true;$('door').hidden=true}
  $('deckName').textContent='舰腹母港 C　/　L03 人员接驳'
  $('guide').textContent='WASD 行走　Shift 加速　R 乘车　M 地图　Esc 总装视图'
  if(trip){
   const locked=trip.alarm,wait=locked&&ops.gate.review()
   read=(locked?'接驳中止':(trip.retreat?'救援 · ':'前往')+titles[trip.home||trip.end])+'　·　'+(-person.y).toFixed(1)+' m'
   help=locked?locked+'　/　'+(wait||'核实退路后按 R 原车撤回'):trip.align<trip.grip?'移至中央扶手':
    trip.open>0?(trip.elapsed<1?'关门联锁':'到站开门'):'接驳舱运行中　·　可拖动环视'
   if(locked)actions.push(['复核接回 R',!!wait,()=>{ops.gate.rescue();wake()}])
   else if(!trip.retreat)actions.push(['中止接驳 E',false,()=>{ops.gate.interrupt();wake()}])
  }else if(aboard){
   const list=ops.choices()
   read=titles[aboard]+'　/　已到站'
   help=aboard==='axis'?'选择目的层，出舱可返回主轴':aboard==='service'?'出舱后左右两端为检修点':
    aboard==='hall'?'出舱进入接驳厅，留在舱内选择泊位':aboard==='port'||aboard==='starboard'?'向前穿过登舰廊，或沿弧轨继续乘车':
    aboard==='lower'?'向前 14 米到安全台，或选登舰、返回弧顶':aboard.startsWith('dock')?'向前走回环轨站，或乘梯登舰':'向前进入接收舱，乘梯返回母港'
   actions=list.map(({dest,label,blocked,reason},j)=>[blocked?reason:label+(j===0?' R':''),blocked,()=>ride(dest)])
  }else if(where==='axis'){
   help='沿橙线走进 L03，按 R 下行或选择检修层'
   actions=[['朝向入口 E',false,face]]
  }else if(where==='service'){
   read='短颈检修层　·　'+s.checks.filter(Boolean).length+' / 2'
   help=post>=0?(post?'后':'前')+'承力架　·　'+(s.checks[post]?'已巡检':'可登记巡检'):Math.abs(person.x-318)<.77?'已对准入口，按 E 转向升降舱':'检修点在两端，回程先沿灯带走到 318 米处'
   if(post>=0&&!s.checks[post])actions.push(['登记巡检 E',false,inspect])
   actions.push([(Math.abs(person.x-318)>.74?'朝向 318 米入口':'朝向升降舱')+(actions.length?'':' E'),false,face])
  }else if(where==='lower'){
   const here=ops.atSafety()
   read='01 远征探索舰　·　'+ops.status(0)
   help=here?'E 操作安全台　·　离开后作业继续':'沿灯带向前到安全台，返回接驳舱可换乘'
   if(here)actions.push([safety.local()?'收起安全台 E':'泊位安全台 E',false,()=>{release();safety.station();wake()}])
   else actions.push(['朝向安全台 E',false,()=>look(Math.atan2(-person.z,334.265-person.x))])
   actions.push(['朝向接驳舱',false,face])
  }else if(flank>0){
   read=berthNames[flank]+'登舰廊　·　'+ops.status(flank)
   help=ops.berthed(flank)?'一端通往环轨站，另一端通往登舰梯':'子舰未锁定，登舰梯已关闭。可返回环轨站。'
   actions=[['朝向环轨站 E',false,face],['朝向登舰梯',false,()=>look(flank===1?Math.PI/2:-Math.PI/2)]]
  }else{
   help=where.startsWith('ship')?'已登舰　·　接收舱开放，内舱封闭':'沿地面灯带原路返回接驳舱'
   actions=[['朝向舱门 E',false,face]]
  }
  update($('readout'),read);update($('info'),help)
  controls.forEach((el,i)=>show(el,...(actions[i]||[])))
  primary.hidden=!actions.length
 }
 return {key,sync}
}
