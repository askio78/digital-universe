import * as T from 'three'
import {batch,armour} from './hadesModel.js'
import {group,messenger,bayModel,lowerDock,childHull} from './fleetModel.js'
import {layouts,fleets,bays,plant,ships,sequence,audit,swept,belly,clearance} from './fleet.js'
import {dockZone,gap,sweeps} from './hades.js'
const $=id=>document.getElementById(id),V=p=>new T.Vector3(...p),compact=()=>innerWidth<=960
const ice='#87e8ff',amber='#ffb463',green='#83f2c9',red='#ff8192'
const views={
 main:[[316,-12,0],307,212,[-.53,-.89,1]],
 all:[[335,-4,0],765,337,[-.39,-.53,1]],
 under:[[316,-42,0],212,170,[0,-1,.0001]],
 end:[[316,-11,0],194,169,[1,-.022,0]],
 top:[[316,0,0],218,177,[0,1,.0001]],
 port:[null,168,83,[-.16,.29,1]],
 seat:[null,104,92,[-.72,-.31,1]]
}
function icon(i){
 const marks=ships(i).map(([x,,,l,,w],j)=>{
  const z=ships(i)[j][2]
  return '<path transform="translate('+(x-316)+' '+z+')" d="M'+(-l/2)+' 0 l'+l*.28+' '+(-w*.48)+' h'+l*.72+' v'+w*.96+' h-'+l*.72+'Z"/>'
 })
 return '<svg aria-hidden="true" fill="currentColor" viewBox="-68 -45 136 90">'+marks.join('')+'</svg>'
}
export function bridges(p,mode,shift){
 const y=layouts[mode].y
 const b=batch(p)
 for(const s of [-1,1]){
  for(const dx of [-31,31]){
   b.beam(0x475c70,[316+dx,-8,s*12],[316+dx,y-3,s*48],3.6)
   b.beam(0x85919b,[316+dx,10,s*12],[316+dx,y+2,s*48],2.8)
  }
  b.box(0x415667,316,0,s*20,7,5,21)
  if(y)b.box(0x87969e,316,y/2,s*30,7,Math.abs(y)+5,6)
  b.box(0x32495a,316,y,s*37,8,6,16)
  b.box(0xff9c38,316,y,s*41,8.5,6.5,1.1)
 }
 const [x,h]=plant(mode,shift)
 for(const dx of [-12,12]){
  b.beam(0x687987,[x+dx,Math.sign(h)*11,-12],[x+dx,h,-47],3.4)
  b.beam(0x475462,[x+dx,Math.sign(h)*8,-12],[x+dx,h-6,-47],2.6)
 }
 b.finish()
}
export function fleetPlan({root,items,camera,orbit,wake,frame,mounts,berth,shade}){
 const ui=$('fStudy'),dock=$('fDock'),world=group(root),ex=messenger(berth.craft)
 const fill=new T.DirectionalLight(0xe4f1ff,1.55)
 fill.position.set(0,-100,12);world.add(fill)
 const factory=group(world),overlay=group(world),supports=group(world)
 armour(factory)
 const caps=new Map(),pods=new Map(),library=new Map(),hidden=[],pins=[],installed=[]
 const hash=location.hash,match=hash.match(/^#fleet([ABC])([1-7])?$/)
 let mode=match?.[1]||'B',n=match?.[2]?+match[2]-1:4,capacity=24,shift=0,selected=0
 let shot=hash==='#fleetBay'?'port':hash==='#fleetKeel'||match?.[2]?'under':'main'
 let portSide=1,active=false,sail=false,progress=0,target=0,gate=0,last=0,current,bay,boxes,check
 const show={tags:true,infra:false,safe:false,old:false}
 const paint=new Map()
 function reserve(box,color,opacity=.08){
  const geom=new T.BoxGeometry(...box.slice(3))
  const key=color+opacity
  if(!paint.has(key)){
   const p={color,depthTest:false,depthWrite:false,transparent:true,toneMapped:false}
   paint.set(key,[new T.MeshBasicMaterial({...p,opacity}),new T.LineBasicMaterial({...p,opacity:.7})])
  }
  const [surface,line]=paint.get(key)
  const m=new T.Mesh(geom,surface),e=new T.LineSegments(new T.EdgesGeometry(geom),line)
  m.position.set(...box.slice(0,3));m.add(e);m.renderOrder=98;e.renderOrder=99;overlay.add(m)
 }
 function clear(g){
  g.traverse(o=>o.geometry?.dispose())
  g.clear()
 }
 function offset(){
  const d=!compact()&&!dock.hidden?160:0
  camera.setViewOffset(innerWidth,innerHeight,d,innerWidth<570?16:28,innerWidth,innerHeight)
  return innerWidth-2*d
 }
 function panel(open){
  dock.hidden=!open;ui.classList.toggle('open',open);$('fOpen').setAttribute('aria-expanded',open);offset();wake()
 }
 function aim(){
  const [p,w,h,dir]=views[shot]
  const width=offset(),height=Math.max(172,innerHeight-(innerWidth<570?300:252))
  const span=Math.max(w*innerHeight/width,h*innerHeight/height)
  orbit.target.copy(V(p|| (shot==='port'?[316,layouts[mode].y,portSide*58]:[boxes[selected][0],-49-sequence(progress).drop*.62,boxes[selected][2]])))
  const direction=V(dir).normalize()
  if(shot==='port')direction.multiplyScalar(portSide).setY(Math.abs(direction.y))
  if(shot==='seat'&&boxes[selected][2]<0)direction.z*=-1
  camera.position.copy(orbit.target).addScaledVector(direction,span/(2*Math.tan(camera.fov*Math.PI/360)))
  orbit.update();wake()
 }
 function focus(v){
  if(v==='starboard'||v==='port'){
   portSide=v==='starboard'?-1:1;v='port'
  }
  shot=v;if(compact())panel(false)
  orbit.minDistance=shot==='seat'?18:32
  refresh();aim()
 }
 function pin(title,at,c,view,above,unit){
  const b=document.createElement('button')
  b.className='shipPin';b.style.setProperty('--c',c);b.textContent=title
  b.onclick=()=>{
   if(unit!==undefined){
    if((progress||target)&&unit!==selected)return
    choose(unit)
   }
   focus(view)
  }
  $('fPins').append(b);pins.push({b,at:V(at),above,unit})
 }
 function labels(){
  $('fPins').replaceChildren();pins.length=0
  if(!show.tags)return
  const y=layouts[mode].y
  if(shot==='port'){
   pin('EX-01 · 折翼收纳',[316,y,portSide*60],ice,portSide>0?'port':'starboard',true)
   pin((portSide>0?'D01':'D02')+' · 独立艇门',[316+28*portSide,y,74*portSide],amber,'main',false)
   return
  }
  if(shot==='seat'){
   const [x,,z]=boxes[selected]
   pin('密封登舰廊',[x,-36,z],ice,'seat',true)
   pin('承力锁座',[x+boxes[selected][3]/8,-42,z],amber,'seat',false)
  }
  if(shot!=='seat'){
   for(const s of [1,-1])pin(s>0?'D01 · 左舷':'D02 · 右舷',[s===1?277:355,y,58*s],ice,s>0?'port':'starboard',shot==='under'?s>0:shot==='top'?s<0:true)
   pin('X02 · 哈迪斯',plant(mode,shift).slice(0,3),amber,'end',layouts[mode].plant>0)
  }
  if(shot!=='top')for(const [i,[x,y,z,l]] of boxes.entries()){
   if(!['under','seat'].includes(shot)&&i!==selected||shot==='seat'&&i!==selected)continue
   pin('0'+(i+1)+' · '+l+' m',[x,y-5,z],i===selected?amber:green,'seat',shot==='under'&&z>0,i)
  }
 }
 function choose(i){
  selected=i;$('fTarget').value=String(i)
  if(shot==='seat')aim()
  labels();status();wake()
 }
 function updateBays(){
  const pair=bays(mode,capacity)
  if(!caps.has(capacity)){
   const g=group(world)
   caps.set(capacity,{g,models:pair.map(h=>bayModel(g,h,ex))})
  }
  bay=caps.get(capacity)
  for(const v of caps.values())v.g.visible=v===bay
  for(const model of bay.models)model.side.position.y=layouts[mode].y
  clear(supports);bridges(supports,mode,shift)
  factory.position.set(...plant(mode,shift).slice(0,3))
 }
 function pattern(i){
  n=i;selected=0;target=progress=0
  boxes=ships(n)
  if(!pods.has(n)){
   const g=group(world)
   for(const [,,,l] of boxes)if(!library.has(l))library.set(l,childHull(l))
   pods.set(n,{g,units:lowerDock(g,boxes,library)})
  }
  current=pods.get(n)
  for(const v of pods.values())v.g.visible=v===current
  $('fTarget').replaceChildren(...boxes.map((a,k)=>new Option('0'+(k+1)+'  /  '+a[3]+' m',k)))
 }
 function status(){
  const moving=progress!==target,leaving=target===1,busy=progress>0||leaving
  const state=gate>0&&gate<1?'艇门联动中':sail?'远航锁定':!busy?'挂载就绪':!moving?'已脱离 46 m':progress<.22?leaving?'收回登舰廊':'伸出登舰廊':progress<.4?leaving?'解锁':'锁紧':leaving?'垂直脱离':'垂直回接'
  const phase=mode+' · '+layouts[mode].title+'　/　'+fleets[n][0]+'　/　'+state
  if($('fPhase').textContent!==phase){
   $('fPhase').textContent=phase
   $('fFly').textContent=leaving?'回接预览':'脱离预览'
   $('fFly').disabled=sail||gate>0
   $('fTarget').disabled=busy
   $('fSail').disabled=busy
   $('fSail').textContent=sail?'打开艇门':'远航收纳'
   $('fSail').setAttribute('aria-pressed',sail)
  }
 }
 function refresh(){
  camera.near=1;camera.far=6000;camera.updateProjectionMatrix()
  camera.layers.set(12);camera.layers.enable(0)
  check=audit(mode,capacity,n,items,installed,shift)
  const pair=bays(mode,capacity)
  clear(overlay)
  for(const item of items){
   item.body.visible=show.infra&&!item.planned&&[1,3,5,6].includes(item.k)
   item.body.material.opacity=.28;item.body.renderOrder=90
   if(item.edge)item.edge.material.opacity=.65
  }
  if(show.old){
   reserve(dockZone,amber,.16)
   for(const b of installed)reserve(b,b[1]<0?red:ice,.18)
  }
  if(show.safe){
   for(const box of boxes)reserve(swept(box),check.lane<clearance?red:green,.075)
   for(const {box,s} of pair)reserve([316,box[1],s*99,box[3],box[4],50],ice)
   for(const x of sweeps)reserve(x,green,.025)
   for(const {box,id} of items)if(['O1','O2','G01'].includes(id))reserve(box,pair.some(h=>gap(h.box,box)<clearance)?red:amber,.21)
  }
  for(const model of bay.models)model.roof.visible=shot!=='port'||sail||gate>0
  world.traverse(o=>o.layers.set(12))
  for(const b of $('fOpts').children)b.classList.toggle('on',b.dataset.id===mode)
  for(const b of $('fViews').children)b.classList.toggle('on',b.dataset.v===shot)
  for(const [i,b] of [...$('fPattern').children].entries())b.classList.toggle('on',i===n)
  for(const [i,b] of [...$('fCount').children].entries())b.setAttribute('aria-pressed',capacity===12*(i+1))
  for(const [i,b] of [...$('fPlant').children].entries())if(b.tagName==='BUTTON')b.setAttribute('aria-pressed',shift===(i-2)*46)
  for(const b of $('fTools').children)b.setAttribute('aria-pressed',show[b.dataset.tool])
  const {length,width,between,closest,lane,moved}=check
  $('fNote').textContent=boxes.map(b=>b[3]).join(' / ')+' m。'+fleets[n][1]
  $('fDecks').textContent='单舷 '+pair[0].cols+' 列 × '+pair[0].levels+' 层'
  $('fTip').textContent=layouts[mode].info
  $('fRead').classList.toggle('warn',closest<clearance)
  $('fRead').textContent='舰腹占用 '+length+' × '+width+' m　'+(isFinite(between)?'舰间 '+between+' m':'单舰')+'\n主体净距 '+closest.toFixed(1)+' m　脱离 '+lane.toFixed(1)+' m\n'+(closest<clearance?'低于 2 m 参考值 · '+(lane<clearance?'外侧子舰与机库':'复核 O1 与机库'):'包围盒初查 · 承力与喷流待核')
  $('fMsg').textContent=show.old?'橙色为原船坞，红色为需迁移的下挂件，蓝色为保留挂件。':shot==='port'?'信使号外壳等比例排布，泊位节距 15 m。收纳时关闭艇门、缩回登舰廊。':'规划替换原泊位，需迁移 '+moved+' 个下挂 K1。切换排列会复位脱离演示。'
  labels();status();wake()
 }
 for(const [i,[title]] of fleets.entries()){
  const b=document.createElement('button');b.innerHTML=icon(i)+title
  b.onclick=()=>{pattern(i);refresh();if(shot==='seat'||shot==='port')focus('under');else if(compact())panel(false)}
  $('fPattern').append(b)
 }
 for(const b of $('fOpts').children)b.onclick=()=>{
  mode=b.dataset.id;updateBays();refresh();if(shot==='port')aim()
 }
 for(const b of $('fViews').children)b.onclick=()=>focus(b.dataset.v)
 for(const [i,b] of [...$('fCount').children].entries())b.onclick=()=>{capacity=(i+1)*12;updateBays();refresh()}
 for(const [i,b] of [...$('fPlant').children].entries())if(i)b.onclick=()=>{shift=(i-2)*46;updateBays();refresh()}
 for(const b of $('fTools').children)b.onclick=()=>{const k=b.dataset.tool;show[k]=!show[k];refresh()}
 $('fTarget').onchange=e=>choose(+e.target.value)
 $('fFly').onclick=()=>{
  target=1-target
  if(['top','port','under','all'].includes(shot))focus('main')
  status();wake()
 }
 $('fSail').onclick=()=>{sail=!sail;$('fPhase').textContent='';refresh()}
 $('fOpen').onclick=()=>panel(dock.hidden)
 $('fClose').onclick=()=>panel(false)
 $('fBack').onclick=()=>frame('shipPlan')
 window.addEventListener('keydown',e=>{
  if(active&&e.key==='Escape'&&!dock.hidden&&!document.body.classList.contains('folded')){e.preventDefault();panel(false)}
 })
 const v=new T.Vector3()
 function update(){
  const now=performance.now(),dt=Math.min(.1,(now-last)/1000)
  last=now
  const move=(a,b,s)=>a+Math.max(-s,Math.min(s,b-a))
  const before=sequence(progress).drop
  progress=move(progress,target,dt/6)
  gate=move(gate,Number(sail),dt/1.65)
  if(progress!==target||gate!==Number(sail))wake()
  for(const model of bay.models){
   for(const {panel} of model.gates){
    panel.visible=gate>0;panel.scale.y=Math.max(.001,gate)
   }
   model.roof.visible=shot!=='port'||sail||gate>0
  }
  const {sleeve,lock,drop}=sequence(progress)
  if(shot==='seat'&&before!==drop){
   orbit.target.y+=(before-drop)*.62;camera.position.y+=(before-drop)*.62
  }
  current.units.forEach(({pair,body,sleeve:bridge},i)=>{
   const s=i===selected
   body.position.y=belly-(s?drop:0)
   bridge.scale.y=.08+.92*(s?sleeve:1)*(1-gate)
   pair.scale.y=s?.35+.65*lock:1
  })
  status()
  if(shot==='end'){
   const d=camera.position.distanceTo(orbit.target)
   camera.near=Math.max(1,d-79);camera.far=d+79;camera.updateProjectionMatrix()
  }
  const occupied=[],right=innerWidth-(!dock.hidden&&!compact()?330:0)
  camera.updateMatrixWorld()
  for(const {at,b,above,unit} of pins){
   v.copy(at);if(unit===selected)v.y-=drop
   v.project(camera)
   const x=(v.x+1)*innerWidth/2,y=(1-v.y)*innerHeight/2
   b.hidden=true
   if(Math.abs(v.z)>1||x<62||x>right-62||y<0||y>innerHeight)continue
   for(const factor of [1,-1,1.6,-1.6,.6,-.6,2,-2]){
    const dy=Math.round(Math.min(78,innerHeight*.088)*factor*(above?-1:1)),cy=y+dy
    if(cy<(innerWidth<570?139:102)||cy>innerHeight-181||occupied.some(([u,w])=>Math.abs(u-x)<130&&Math.abs(w-cy)<34))continue
    b.style.left=x+'px';b.style.top=cy+'px';b.classList.toggle('above',dy<0)
    b.style.setProperty('--leg',Math.abs(dy)+'px');b.hidden=false;occupied.push([x,cy]);break
   }
  }
 }
 return {update,toggle(on){
  if(!on&&!active)return
  const first=!active;active=on;world.visible=on;ui.hidden=!on;shade.visible=!on
  $('globalPlan').classList.toggle('carrier',on)
  orbit.minDistance=on?18:38
  if(!on){
   for(const m of hidden)m.layers.enable(0)
   hidden.length=0
   camera.near=1;camera.far=6000;camera.updateProjectionMatrix();return
  }
  if(first){
   installed.length=0
   for(const m of mounts){
    const b=new T.Box3().setFromObject(m,true)
    if(!b.isEmpty())installed.push([...b.getCenter(v).toArray(),...b.getSize(v).toArray()])
   }
   // Only mask the exterior camera layer. Simulation, positions and walk layer stay intact.
   for(const m of [berth.base,berth.craft,...mounts.slice(2)])m.traverse(o=>{
    if(o.layers.isEnabled(0)){hidden.push(o);o.layers.disable(0)}
   })
   panel(!compact())
  }
  if(!current)pattern(n)
  updateBays();refresh();aim()
 }}
}
