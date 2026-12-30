import {categories,point,center} from './armourPlates.js'
import {schema,grid,colors,kinds} from './armourField.js'
import {measuredPath} from './armourContour.js'
import {armourWatch} from './armourWatch.js'
import {viewer} from './armourViewer.js'
import {plot} from './armourPlot.js'
import {style,template} from './armourDesk.js'

const fmt=(n,d=2)=>n.toFixed(d)
const area=n=>n>0&&n<.01?fmt(n*10000,1)+' cm²':fmt(n,3)+' m²'
const time=n=>'T+'+Math.floor(n)+' s'
const set=(o,s)=>{if(o.textContent!==String(s))o.textContent=s}
export function attachArmour(d){
 const {devices,projection,flagDesk,wake}=d
 const {flight,display:map,update:sync,passes}=armourWatch(d)
 const ui=document.querySelector('#flagUI'),box=document.createElement('section')
 const sheet=document.createElement('style')
 sheet.textContent=style;document.head.append(sheet)
 box.id='ams';box.hidden=true;box.innerHTML=template
 ui.append(box)
 const launch=document.createElement('button')
 launch.id='aLaunch';launch.textContent='装甲测绘';ui.querySelector('.holoControls').prepend(launch)
 const $=id=>box.querySelector('#a'+id)
 const action=name=>box.querySelector('[data-a="'+name+'"]')
 const orbit=$('Orbit'),canvas=$('Plot'),chart=plot(canvas)
 const state={id:'F04-P',uv:[24,12.5],xray:false}
 let view=null,detail=false,chosen=null,drag=null,trace=null,flags='',generation=-1,counts=-1,seal='',deadline=0,lastPass=-1
 let request=0
 const opened=()=>!box.hidden
 const board=()=>map.live.get(state.id)
 const read=()=>map.read(state.id)
 const current=()=>map.source
 const dirty=()=>{state.trace=trace;flags='';view?.dirty();wake()}
 const message=(s,fail=false)=>{set($('Message'),s);$('Message').dataset.fail=fail?'1':'0'}
 const standard=()=>message(map.historical?'历史快照 · 只读。点「返回当前」退出。':map.trial?'独立演练，记录与本航次隔离。点展开图选定冲击位置。':'导入板内实测轮廓，或在展开图上手描。离页前请导出留档。')
 const cancel=()=>{trace=null;seal='';request++;dirty()}
 const today=()=>{cancel();map.rewind(0);standard()}
 function select(id,uv,adjust=true){
  const p=map.live.get(id)
  if(!p)return
  cancel();detail=false;state.id=p.id
  const f=read(),a=f?.hole||f?.bounds
  const middle=a?[(a[0]+a[2])/2,(a[1]+a[3])/2]:center(p)
  state.uv=uv&&point(p,...uv)?uv:point(p,...middle)?middle:center(p)
  if(view?.focused&&adjust)view.setFocus(true)
  standard()
 }
 function at(uv,id=state.id){
  if(!uv)return message('该点在开口或板外，请在有效面内选点。',true)
  if(id===state.id)state.uv=uv
  seal=''
  if(trace){
   if(trace.length===128)return message('已达 128 点，请闭合轮廓。',true)
   const next=[...trace,[id,...uv]]
   try{measuredPath(map.live,state.id,next)}catch(e){message(e.message,true);return}
   trace=next;message('已描 '+trace.length+' 点 · '+id+'　可在上方舰体跨同平面板缝取点。')
  }else standard()
  dirty()
 }
 function example(ring=false){
  map.select(true)
  const id=ring?'RA-01':'F04-P',p=map.live.get(id),uv=ring?[p.w*.5,p.h-.3]:[47.35,13.2]
  $('Kind').value=4;$('Kind').onchange();$('Radius').value=ring?2.3:5.6
  const hit=current().impact(id,...uv,4,+$('Radius').value)
  select(id,uv);view.setFocus(ring)
  message('独立演练 · 同一冲击波及 '+hit.boards.length+' 块。点损伤记录可逐板核对。')
 }
 function open(route){
  if(!flagDesk.open())flagDesk.show('holo')
  if(!flagDesk.open())return
  if(!projection.powered()){set(launch,'失电 · 暂停测绘');return}
  projection.endDrill()
  if(projection.s.folded)projection.action('fold')
  sync()
  view??=viewer(d,state,map,orbit,$('Pointer'))
  ui.dataset.survey='open';box.hidden=false;box.scrollTop=0
  chosen=null;map.select(false);state.xray=projection.s.xray
  const id=map.live.has(route)?route:flight.active().find(f=>'plate-'+f.id===projection.s.selection)?.id||flight.active()[0]?.id||'F04-P'
  select(id);view.setFocus(false)
  if(route==='seam'||route==='ring')example(route==='ring')
  dirty()
 }
 function close(){
  cancel();map.select(false);ui.removeAttribute('data-survey')
  box.hidden=true;projection.s.rev++
  view?.update();wake()
 }
 launch.addEventListener('click',()=>open())
 function list(){
  const rows=$('Records'),all=current().log
  const top=rows.scrollTop;rows.replaceChildren()
  const add=(id,n,label,extra,col)=>{
   const b=document.createElement('button'),dot=document.createElement('i'),text=document.createElement('span')
   dot.style.background=col;b.dataset.on=+(id===state.id&&n===map.historical)
   b.append(dot,document.createTextNode(label),text);text.textContent=extra
   b.disabled=!map.live.has(id)
   b.onclick=()=>{
    if(n)map.rewind(n)
    select(id);view.setFocus(true)
    if(innerWidth<=760||innerHeight<=525)box.scrollTop=0
   }
   rows.append(b)
  }
  if(chosen==='history'||map.historical){
   for(let i=all.length-1;i>=0;i--){
    const e=all[i]
    for(const row of e.boards)add(row.plate,e.number,'#'+e.number+' '+row.plate+' · '+e.source,time(e.time),row.hole?colors[4]:row.area?colors[2]:'#75ead7')
   }
  }else{
   for(const f of map.active().sort((a,b)=>b.worst-a.worst||b.area-a.area))
    add(f.id,0,f.id+' · '+kinds[f.worst],area(f.area),colors[f.worst])
  }
  if(!rows.children.length){
   const t=document.createElement('span');t.className='aNote'
   t.textContent=chosen?'尚无历史事件。':'暂无板面损伤记录。未测板面仍待核验。'
   rows.append(t)
  }
  rows.scrollTop=top
 }
 function fields(){
  const p=board(),f=read(),lab=kinds[f?.worst||0],mode=map.trial,history=map.historical
  if(!p)return
  const active=map.active()
  box.dataset.trial=+mode
  set($('Mode'),(mode?'独立演练':'本航次')+(history?' · 回看 #'+history:''))
  set($('Editor'),history?'历史快照':mode?'冲击演练':'实测登记')
  set($('Total'),map.live.size);set($('Hurt'),active.length);set($('Hole'),active.filter(f=>f.breach).length)
  set($('Board'),p.id);set($('Title'),p.id);set($('Part'),p.title)
  set($('Dims'),fmt(p.w)+' × '+fmt(p.h)+' m')
  set($('Pointer').querySelector('span'),p.id+(f?.area?'　'+lab:''))
  set($('Flag'),f?.area?lab:f?'已复测':'未测');$('Flag').style.color=f?.area?colors[f.worst]:'#88d6e8'
  if($('Id').dataset.code!==p.code||$('Id').dataset.total!==map.revision){
   const zones=new Map()
   for(const q of map.live.values()){
    if(!zones.has(q.code))zones.set(q.code,[])
    zones.get(q.code).push(q)
   }
   $('Zone').replaceChildren(...Object.keys(categories).filter(c=>zones.has(c)).map(c=>new Option(categories[c]+' '+zones.get(c).length,c)))
   $('Id').replaceChildren(...zones.get(p.code).sort((a,b)=>a.id.localeCompare(b.id)).map(q=>new Option(q.id+(map.read(q.id)?.area?' · 受损':''),q.id)))
   $('Id').dataset.code=p.code;$('Id').dataset.total=map.revision
  }
  $('Zone').value=p.code;$('Id').value=p.id
  set($('Area'),f?area(f.area):'—');set($('Breach'),f?area(f.breach):'—')
  set($('Ratio'),f?fmt(f.area*100/p.area,3)+'%':'—');set($('Depth'),f?f.peak+'%':'—')
  const sample=grid(p),last=f&&current().log[f.history.at(-1)-1],pass=!mode&&passes.get(p.id)
  const source=last?last.source+' · '+time(last.time):pass!==false&&pass!==undefined?'O2 扫过 · '+time(pass)+' · 无轮廓':'尚无轮廓读数'
  set($('Source'),source+'　/　网格 '+fmt(Math.max(sample.dx,sample.dy)*1000,1)+' mm')
  const b=f?.hole||f?.bounds
  const outer=b?(f.hole?'贯穿':'受损')+'包络 '+fmt(b[2]-b[0],3)+' × '+fmt(b[3]-b[1],3)+' m':'有效板面 '+area(p.area)
  set($('Evidence'),outer)
  const [u,v]=state.uv,n=f&&Math.min(f.w-1,Math.floor(u/f.dx))+Math.min(f.h-1,Math.floor(v/f.dy))*f.w
  set($('UV'),'U '+fmt(u,3)+'　V '+fmt(v,3)+' m'+(f?.type[n]?' · '+kinds[f.type[n]]+' '+f.loss[n]+'%':''))
  action('detail').disabled=!f?.area;set(action('detail'),detail?'整板':'放大破损')
  for(const k of ['xray','overview','focus'])action(k).dataset.on=+(k==='xray'?state.xray:k==='focus'?view.focused:!view.focused)
  set(action('history'),history||chosen?'返回当前':'查看历史')
  set(action('mode'),mode?'回本航次':'切换演练')
  action('example').hidden=!mode||!!history
  action('impact').hidden=!mode;action('trace').hidden=mode||!!trace
  action('cancel').hidden=!trace;action('retest').hidden=!!trace
  $('Undo').hidden=!trace;action('close').disabled=!trace||trace.length<3
  action('undo').disabled=!trace?.length
  $('Rad').hidden=!mode;$('Dep').hidden=mode
  for(const k of ['impact','trace','retest','import'])action(k).disabled=!!history||k==='retest'&&!f?.area||k==='import'&&!!trace
  set(action('retest'),seal?'确认已复测':'换板复测')
  $('Percent').disabled=$('Kind').value==='4'
  chart.draw(p,f,state.uv,trace&&measuredPath(map.live,p.id,trace),detail)
  list()
 }
 function report(){
  const id=state.id,kind=+$('Kind').value,loss=+$('Percent').value
  const key='manual-'+Date.now()+'-'+(current().log.length+1)
  const result=current().ingest({schema,outline:{plate:id,key,kind,loss,points:trace}},true)
  cancel();message(id+' · 已登记 '+result.boards.length+' 块板，缝隙和开口不计面积。')
 }
 function button(k){
  if(k==='exit'){close();return}
  if(k==='fold'){close();if(!projection.s.folded)projection.action('fold');wake();return}
  if(!projection.powered())return
  if(k!=='retest')seal=''
  switch(k){
   case 'detail':detail=!detail;break
   case 'overview':case 'focus':view.setFocus(k==='focus');break
   case 'xray':state.xray=!state.xray;break
   case 'in':case 'out':view.zoom(k==='in'?.25:-.25);break
   case 'history':if(map.historical||chosen){chosen=null;today();select(state.id)}else{cancel();chosen='history'}break
   case 'mode':chosen=null;map.select(!map.trial);select(map.active()[0]?.id||state.id);break
   case 'example':example();break
   case 'trace':trace=[];view.setFocus(true);message('点舰体或展开图描边，至少 3 点。同平面可跨缝。');break
   case 'cancel':cancel();standard();break
   case 'undo':trace.pop();message('已描 '+trace.length+' 点');break
   case 'close':report();break
   case 'impact':{
    const hit=current().impact(state.id,...state.uv,+$('Kind').value,+$('Radius').value)
    message('独立演练 · 本次涉及 '+hit.boards.length+' 块板，重复位置按并集计算。');break
   }
   case 'retest':{
    const last=read()?.history.at(-1),key=state.id+'/'+last
    if(seal!==key||performance.now()>deadline){
     seal=key;deadline=performance.now()+8000
     message('核实 '+state.id+' 换板后已复测，再点确认。只关闭本板记录，保留历史。');break
    }
    current().retest(state.id,last);seal='';detail=false;message(state.id+' 已登记复测，邻板和其他系统保持原状。');break
   }
   case 'import':$('File').click();break
   case 'export':{
    const a=document.createElement('a')
    a.download='Olympus-'+current().mode+'-'+Math.floor(devices.watch.seconds)+'.json'
    a.href=URL.createObjectURL(new Blob([JSON.stringify(current().exportMap())],{type:'application/json'}))
    a.click();setTimeout(()=>URL.revokeObjectURL(a.href),10000)
    message('已导出当前记录和全部历史，尺寸单位为米。');break
   }
  }
  dirty()
 }
 box.addEventListener('click',e=>{
  const k=e.target.closest('button')?.dataset.a
  if(k)try{button(k)}catch(err){message(err.message,true)}
 })
 $('Kind').onchange=()=>{
  const k=+$('Kind').value;$('Percent').disabled=k===4;$('Percent').value=[0,18,56,74,100][k]
 }
 $('Zone').onchange=e=>select([...map.live.values()].find(p=>p.code===e.target.value).id)
 $('Id').onchange=e=>select(e.target.value)
 $('File').onchange=async e=>{
  const file=e.target.files[0];e.target.value=''
  if(!file)return
  const token=++request
  try{
   if(file.size>24*1024*1024)throw Error('单次文件上限 24 MiB')
   const data=JSON.parse(await file.text())
   if(token!==request||!opened()||!projection.powered()||map.historical)return
   if(data.schema===schema)current().ingest(data)
   else{
    if(current().log.length)throw Error('仅可向空白记录恢复档案，请先导出留档。')
    current().restore(data)
   }
   select(current().log.at(-1)?.id||state.id);message('已核对板号和轮廓，导入完成。')
  }catch(err){message('未导入 · '+err.message,true)}
 }
 canvas.addEventListener('click',e=>at(chart.locate(e.clientX,e.clientY)))
 orbit.onpointerdown=e=>{
  if(e.target!==orbit||!e.isPrimary)return
  drag={x:e.clientX,y:e.clientY,moved:0};orbit.setPointerCapture(e.pointerId)
 }
 orbit.onpointermove=e=>{
  if(!drag||!e.isPrimary)return
  const dx=e.clientX-drag.x,dy=e.clientY-drag.y
  drag.moved+=Math.hypot(dx,dy);drag.x=e.clientX;drag.y=e.clientY
  if(drag.moved>3)view.rotate(dx,dy)
 }
 orbit.onpointerup=e=>{
  if(drag&&drag.moved<=3){
   const hit=view.hit(e.clientX,e.clientY)
   if(!hit)message('此处未选中登记板面。可用右侧板号查找。')
   else if(trace||hit.id===state.id)at(hit.uv,hit.id)
   else select(hit.id,hit.uv)
  }
  drag=null
 }
 orbit.onpointercancel=orbit.onlostpointercapture=()=>{drag=null}
 orbit.onwheel=e=>{e.preventDefault();view.zoom(-e.deltaY*.0013)}
 box.addEventListener('scroll',()=>view?.dirty())
 window.addEventListener('resize',()=>{if(opened())dirty()})
 window.addEventListener('keydown',e=>{
  if(!opened())return
  e.stopImmediatePropagation()
  if(e.repeat)return
  if(e.code==='Escape'){if(trace){cancel();standard()}else close();return}
  if(e.code==='KeyB'&&e.shiftKey){close();flagDesk.close();return}
  if(e.code==='KeyH'){button('fold');return}
  if(e.code==='KeyX')button('xray')
  if(e.code==='KeyR')button('overview')
 },true)
 function update(){
  sync()
  if(opened()&&!flagDesk.open())close()
  if(opened()&&!board())select('F04-P')
  if(flight.revision!==generation||counts!==projection.powered()){
   generation=flight.revision;counts=projection.powered();wake()
   const n=flight.active().length
   set(launch,!counts?'装甲测绘 · 失电':'装甲测绘'+(n?' · '+n+' 块受损':''))
   launch.classList.toggle('alarm',n>0)
   if(n&&!view)view=viewer(d,state,map,orbit,$('Pointer'))
  }
  view?.update()
 }
 function render(now){
  if(!opened())return false
  const ok=projection.powered()&&!projection.s.folded
  box.dataset.off=+!ok;box.querySelector('.aLoss').hidden=ok
  if(!ok){flags='';return true}
  d.command.update(devices.lift.cabin(),devices.windows,devices.pressure,devices.grid,true)
  if(seal&&performance.now()>deadline){seal='';dirty();standard()}
  const signature=map.revision+'/'+state.id
  if(flags!==signature){fields();flags=signature}
  const second=Math.floor(devices.watch.seconds*6)
  if(lastPass!==second){
   lastPass=second;set($('Time'),time(devices.watch.seconds))
   const p=board();p.host.updateWorldMatrix(true,false)
   const pt=point(p,...state.uv).applyMatrix4(p.host.matrixWorld)
   set($('XYZ'),['X','Y','Z'].map((k,i)=>k+' '+fmt(pt.getComponent(i),2)).join('　')+' m')
  }
  view.render(now);return true
 }
 return {update,render,opened,start(hash){if(/^#armour($|\/)/.test(hash))open(hash.split('/')[1])}}
}
