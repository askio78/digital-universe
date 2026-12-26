import {OrbitControls} from 'three/addons/controls/OrbitControls.js'
import {night,labels} from '../hades-043/illustration.js'
import {pages,detail,reading} from './pages.js'
import {T,C,css,V} from '../flow-045/kit.js'
import {make} from './scenes.js'
const $=id=>document.getElementById(id)
const icons={
 joint:'M3 12a9 9 0 1 0 18 0 9 9 0 1 0-18 0M8 12a4 4 0 1 0 8 0 4 4 0 1 0-8 0M12 3v5m0 8v5',
 help:'M3 12a9 9 0 1 0 18 0 9 9 0 1 0-18 0M9 9a3.1 3.1 0 1 1 5 2.6c-1 .7-2 1-2 2.4m0 3v.1',
 ship:'M2 12h20M4 10v4m4-9v14m8-14v14m4-11v8M8 9h8v6H8M11 9V6h2v3m0 6v3h-2v-3',
 branch:'M4 4v6c0 3 3 4 6 4h10m-8 6v-6m4-4 4 4-4 4M1 4h6M9 20h6M4 8h4m-4 4h4',
 ring:'M12 21A9 9 0 1 1 21 12M14 3l1 5 4-3M8 12a4 4 0 1 0 8 0 4 4 0 1 0-8 0m8 8 5-4-5-1',
 box:'m3 7 9-5 9 5v10l-9 5-9-5zM3 7l9 5 9-5M12 22V12M8 4l9 5v4',
 walk:'M12 5a2 2 0 1 0 4 0 2 2 0 1 0-4 0M5 14l1-4 5-2 4 4 4 1M11 8l-1 6 5 2 1 5M9 14l-1 4-4 3',
 shield:'M12 2c3 2 5 3 8 3v6c0 5-4 9-8 11-4-2-8-6-8-11V5c3 0 5-1 8-3M8 12l3 3 5-6',
 tags:'M3 4h9l9 9-8 8-10-10zM7 8h.1',
 reset:'M3 4v6h6M4 10a8 8 0 1 1 1 7',
 max:'M4 9V4h5m6 0h5v5M4 15v5h5m6 0h5v-5',
 min:'M9 4v5H4m16 0h-5V4M4 15h5v5m6 0v-5h5',
 prev:'M14 5l-7 7 7 7',next:'M9 5l7 7-7 7',
 play:'M6 3v18l14-9z',pause:'M7 4v16m10-16v16'
}
const svg=id=>'<svg viewBox="0 0 24 24" aria-hidden="true"><path d="'+icons[id]+'"/></svg>'
const btn=(el,icon,label,visible=false)=>{
 const e=$(el);e.title=label;e.setAttribute('aria-label',label);e.innerHTML=svg(icon)+(visible?label:'')
}
const legend={
 work:[['交接','mint'],['核对','clean'],['货区','violet']],
 life:[['会面','mint'],['泊位','violet']],
 alert:[['放行','mint'],['禁入','drain'],['泊位','violet']],
 fleet:[['底盘','mint'],['作业台','clean']],
 station:[['补能','mint'],['停机','drain']],
 joint:[['救援','mint'],['主梯','clean'],['预留','violet']],
 crew:[['舰桥','lab'],['机务','clean'],['生态','mint'],['损管','drain']],
 map:[['R01 / R02','mint'],['M02 / O2','lab'],['B1','track']]}
const canvas=$('view'),stage=$('stage')
function launch(){
 const renderer=new T.WebGLRenderer({canvas,antialias:true,alpha:true,powerPreference:'low-power'})
 renderer.setClearColor(0,0);renderer.localClippingEnabled=true
 const camera=new T.OrthographicCamera(-1,1,1,-1,.05,4500)
 for(const id of [7,8,13,25,27])camera.layers.enable(id)
 const scene=new T.Scene(),world=new T.Group();scene.add(world)
 const controls=new OrbitControls(camera,canvas)
 controls.minZoom=.22;controls.maxZoom=23;controls.rotateSpeed=.78;controls.zoomToCursor=true
 const stars=night(stage),pins=labels(canvas,$('leaders'),$('pins'))
 scene.add(new T.HemisphereLight(0xe8f4ff,0xadbdde,1.37))
 for(const [c,p,d] of [[0xfff0d9,2.04,[4,7,3]],[0x87d6ff,1.56,[-5,1,-3]],[0xa7c6f2,.68,[1,-4,2]]]){
  const l=new T.DirectionalLight(c,p);l.position.set(...d);scene.add(l)
 }
 const s={page:0,mode:0,time:0,playing:false,extra:false}
 const bank=new Map()
 let on,focus,raf=0,t0,drawTags=true,w=0,h=0
 const current=()=>pages[s.page]
 const canTurn=()=>!!current().times?.[s.mode]
 const range=()=>current().times?.[s.mode]||[0,1,0]
 const button=(name,pressed)=>name.setAttribute('aria-pressed',String(pressed))
 function request(){if(!raf)raf=requestAnimationFrame(render)}
 function render(now){
  raf=0
  const [start,end]=range()
  if(s.playing&&t0&&document.visibilityState==='visible'){
   s.time=Math.min(end,s.time+Math.min(.45,(now-t0)*.001)*(end-start)/((end-start)>50?39:current().id==='crew'?24:end-start))
   if(s.time>=end)motor(false)
  }
  t0=now
  if(canTurn()){
   $('phase').value=s.time
   const mins=Math.floor(s.time*60)
   $('degrees').textContent=current().id==='crew'?[Math.floor(mins/60),mins%60].map(n=>String(n).padStart(2,'0')).join(':'):s.time.toFixed(1)+(['joint','map'].includes(current().id)?' %':' s')
  }
  on.frame?.(s)
  const line=reading(s,current())
  $('plot').hidden=!line
  if($('readings').textContent!==line)$('readings').textContent=line
  const html=detail(s,current())
  if($('detail').innerHTML!==html)$('detail').innerHTML=html
  controls.update();camera.updateMatrixWorld()
  const m=(camera.right-camera.left)/w/camera.zoom
  const step=[.05,.1,.25,.5,1,2,3,5,10,20,25,50,100,150,200,400,500,1000].filter(n=>n<90*m).pop()||.01
  $('scale').firstChild.textContent=step+' m'
  $('scale').lastChild.style.width=step/m+'px'
  $('scale').hidden=false
  renderer.render(scene,camera)
  pins.show(camera,drawTags)
  if(s.playing)request()
 }
 function size(){
  w=stage.clientWidth;h=stage.clientHeight
  if(!focus||w<2||h<2)return
  const padding=h<365?53:h<580?80:111
  const v=Math.max(focus.height*h/(h-padding),focus.width*h/(w-Math.min(74,w*.12)))
  camera.top=v/2;camera.bottom=-v/2;camera.right=v*w/(2*h);camera.left=-camera.right;camera.updateProjectionMatrix()
  renderer.setPixelRatio(Math.min(1.7,devicePixelRatio||1))
  renderer.setSize(w,h,false);stars(w,h);request()
 }
 function reset(){
  controls.target.set(...focus.target)
  camera.up.set(0,1,0)
  camera.position.copy(controls.target).addScaledVector(V(...focus.eye).normalize(),Math.max(200,focus.width*2))
  camera.zoom=1;controls.update();size()
 }
 function motor(run){
  s.playing=run&&canTurn()
  if(s.playing&&s.time>=range()[1])s.time=range()[0]
  btn('toggle',s.playing?'pause':'play',s.playing?'暂停':'播放',true)
  button($('toggle'),!!s.playing)
  t0=0;request()
 }
 function show(keep=false){
  const p=current(),m=p.modes[s.mode]
  if(!bank.has(p.id))bank.set(p.id,make(world,p.id))
  on=bank.get(p.id)
  bank.forEach(obj=>obj.root.visible=obj===on)
  if(!keep){
   const [a,b,t]=range()
   $('phase').min=a;$('phase').max=b;s.time=t
   s.playing=false
  }
  focus=on.set(s)
  $('plot').hidden=true
  $('phase').step=p.id==='crew'?.25:.1
  $('phase').setAttribute('aria-label','评审进度')
  $('extraText').textContent=Array.isArray(p.extra)?p.extra[s.mode]:p.extra
  pins.set(focus.tags)
  stage.dataset.shot=p.id+'-'+s.mode
  document.querySelector('#viewName span').textContent=m[1]
  $('explain').textContent=m[2];$('sub').textContent=m[1]
  $('state').classList.toggle('warn',!!p.warn?.includes(s.mode))
  for(const [i,b] of Array.from($('modes').children).entries())button(b,i===s.mode)
  $('motor').hidden=!canTurn()
  motor(s.playing)
  if(!keep)reset()
  request()
 }

 function select(idx,mode=0){
  s.page=(idx+pages.length)%pages.length;s.mode=mode;s.extra=false;s.playing=false
  const p=current()
  $('code').textContent=p.code;$('title').textContent=p.title;$('lead').textContent=p.lead
  $('note').textContent=p.note;$('extraText').textContent=p.extra;$('extra').checked=false
  $('count').textContent='0'+(s.page+1)+' / 0'+pages.length
  $('metrics').innerHTML=p.facts.map(([k,v])=>'<div><small>'+k+'</small><b>'+v+'</b></div>').join('')
  $('legend').innerHTML=legend[p.id].map(([name,c])=>'<span><i style="--c:'+css(C[c])+'"></i>'+name+'</span>').join('')
  $('modes').replaceChildren()
  for(const [i,[name]] of p.modes.entries()){
   const el=document.createElement('button');el.textContent=name
   el.onclick=()=>{s.mode=i;show();url()}
   $('modes').appendChild(el)
  }
  for(const [i,b] of Array.from($('nav').children).entries())button(b,i===s.page)
  const active=$('nav').children[s.page]
  $('nav').scrollLeft=active.offsetLeft+active.offsetWidth/2-$('nav').clientWidth/2
  $('content').scrollTop=0
  show()
 }
 function url(){
  const h='#'+current().id+(s.mode?'/'+s.mode:'')
  if(location.hash!==h)history.replaceState(null,'',h)
 }
 function hash(){
  const [id,num]=location.hash.slice(1).split('/'),i=Math.max(0,pages.findIndex(p=>p.id===id))
  select(i,Number.isInteger(+num)&&pages[i].modes[+num]?+num:0)
 }
 function jump(i){select(i);url()}
 for(const [i,p] of pages.entries()){
  const b=document.createElement('button');b.innerHTML=svg(p.icon)+p.name
  b.onclick=()=>jump(i)
  $('nav').appendChild(b)
 }
 const zoom=f=>{camera.zoom=T.MathUtils.clamp(camera.zoom*f,controls.minZoom,controls.maxZoom);camera.updateProjectionMatrix();request()}
 function full(){
  const open=document.body.classList.toggle('clear')
  btn('maximise',open?'min':'max',open?'恢复面板':'专注看图')
  button($('maximise'),open);size()
 }
 btn('global','ship','全舰总览',true);btn('helpKey','help','操作说明')
 btn('reset','reset','复位视角');btn('maximise','max','专注看图');btn('tags','tags','切换标注');button($('tags'),true)
 btn('prev','prev','上一页',true)
 $('next').innerHTML='下一页'+svg('next')
 $('prev').onclick=()=>jump(s.page-1);$('next').onclick=()=>jump(s.page+1)
 $('tags').onclick=()=>{drawTags=!drawTags;button($('tags'),drawTags);request()}
 $('reset').onclick=reset;canvas.ondblclick=reset;$('maximise').onclick=full
 $('plus').onclick=()=>zoom(1.25);$('minus').onclick=()=>zoom(.8)
 $('global').onclick=()=>{select(7,0);url()};$('helpKey').onclick=()=>{$('help').showModal();motor(false)}
 $('extra').onchange=()=>{s.extra=$('extra').checked;show(true)}
 $('phase').oninput=()=>{motor(false);s.time=$('phase').valueAsNumber;request()}
 $('toggle').onclick=()=>motor(!s.playing)
 addEventListener('keydown',e=>{
  if(e.ctrlKey||e.metaKey||e.altKey||$('help').open)return
  if(e.target.type==='range'&&e.key.startsWith('Arrow'))return
  if(e.key==='Escape'&&document.body.classList.contains('clear')||e.key==='F2')full()
  else if(e.key==='ArrowRight')jump(s.page+1)
  else if(e.key==='ArrowLeft')jump(s.page-1)
  else if(e.key.toLowerCase()==='r')reset()
  else if(e.key===' '&&canTurn()&&!e.target.closest('button,input,a'))motor(!s.playing)
  else if(/^[1-8]$/.test(e.key))jump(+e.key-1)
  else return
  e.preventDefault()
 })
 document.addEventListener('visibilitychange',()=>{t0=0;request()})
 addEventListener('hashchange',hash);controls.addEventListener('change',request)
 new ResizeObserver(()=>{if(w!==stage.clientWidth||h!==stage.clientHeight)size()}).observe(stage)
 hash();cancelAnimationFrame(raf);render(performance.now());$('loading').hidden=true
}
function fail(e){
 document.body.classList.add('limited')
 $('loading').hidden=false;$('loadtext').innerHTML='<b>奥林匹斯号 · V0.48.0 三维方案评审</b>　当前未能启动三维视图，请检查 WebGL 2 或查看 <a href="https://askio78.github.io/digital-universe/docs/olympus/crew-048.pdf">评审图册 ↗</a>　<a href="https://askio78.github.io/digital-universe/docs/olympus/crew-048.jpg">打开总图 ↗</a>'
 console.error(e)
}
canvas.addEventListener('webglcontextlost',e=>{e.preventDefault();fail('WebGL context lost')})
$('startup').textContent='正在装配三维评审模型…'
requestAnimationFrame(()=>requestAnimationFrame(()=>{try{launch()}catch(e){fail(e)}}))
