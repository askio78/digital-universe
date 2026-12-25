import * as T from 'three'
import {OrbitControls} from 'three/addons/controls/OrbitControls.js'
import {pages,guide,metrics} from './pages.js'
import {assemble} from './scene.js'
import {V,night,labels} from '../hades-043/illustration.js'
const $=id=>document.getElementById(id)
const canvas=$('view'),stage=$('stage')
const readHash=()=>pages.find(([id])=>'#'+id===location.hash.split('/')[0])?.[0]||'branch'
const state={id:readHash(),rise:24,cap:'branch',showCap:true,branchPath:false,
 showDry:false,spaceClaim:false,track:true,trace:true,back:false,guide:false,crewLine:false,
 shot:'feed',position:'in',compare:false,spare:false,angle:'angle',routeMode:'inspect',
 space:'work',phase:0,view:'mid',cold:false,expand:false,voyage:'home'}

const presets={
 'branch/root':{cap:'root'},'branch/face':{cap:'face'},
 'station/space':{shot:'receive',position:'in',compare:false,spare:true},
 'station/receive':{shot:'receive',position:'in',compare:false},
 'station/old':{shot:'receive',position:'in',compare:true},
 'station/pull':{shot:'receive',position:'out',compare:false},
 'station/feed-out':{shot:'feed',position:'out',compare:false},
 'station/sleeve':{shot:'sleeve',position:'in',compare:false},
 'neck/cross':{angle:'aft'},'line/section':{back:true},
 'walk/backup':{routeMode:'alternate'},'crew/home':{space:'home'},
 'safety/block':{phase:2},'ship/all':{view:'ship'},'ship/aft':{view:'aft'}
}
const initial={...state}
function loadLink(){
 const id=readHash(),key=location.hash.slice(1)
 Object.assign(state,initial,{id},Object.hasOwn(presets,key)?presets[key]:{})
}
loadLink()
function start(){
 const dock=$('info'),box=$('panel'),step=box.querySelector('.step')
 const narrow=matchMedia('(max-width:760px) and (orientation:portrait),(max-width:570px)')
 function placeStep(){if(narrow.matches)dock.append(step);else box.append(step)}
 placeStep()
 narrow.addEventListener('change',placeStep)
 const renderer=new T.WebGLRenderer({canvas,antialias:true,alpha:true,powerPreference:'low-power'})
 renderer.setClearColor(0,0)
 const camera=new T.OrthographicCamera(-1,1,1,-1,.1,4000)
 camera.layers.enable(27);camera.layers.enable(13);camera.layers.enable(25)
 const controls=new OrbitControls(camera,canvas)
 controls.enableDamping=false;controls.minZoom=.18;controls.maxZoom=22
 controls.rotateSpeed=.78;controls.zoomToCursor=true
 controls.autoRotateSpeed=.76
 const scene=new T.Scene(),layout=assemble(scene)
 scene.add(new T.HemisphereLight(0xe5f2ff,0x9eb3dc,1.45))
 for(const [hue,p,...pos] of [[0xffe7c7,3.05,-3,5,1],[0xc1dfff,3.32,1,2,-4],[0xb9d4ff,1.77,3,-2,2],[0xffc29c,1.3,-3,-3,-3]]){
  const l=new T.DirectionalLight(hue,p);l.position.set(...pos);scene.add(l)
 }
 const stars=night(stage),pins=labels(canvas,$('leaders'),$('pins'))
 let names=true,scheduled=false,focus,tick=0,w=0,h=0,drag=false
 function fit(){
  const aspect=w/h
  const height=Math.max(focus.height,focus.width/aspect)
  camera.left=-aspect*height/2;camera.right=-camera.left
  camera.top=height/2;camera.bottom=-camera.top
  camera.updateProjectionMatrix()
 }
 function size(){
  if(!focus||stage.clientWidth<1||stage.clientHeight<1)return
  w=stage.clientWidth;h=stage.clientHeight
  renderer.setPixelRatio(Math.min(window.devicePixelRatio||1,1.8,Math.sqrt(2800000/(w*h))))
  renderer.setSize(w,h,false)
  fit();stars(w,h);request()
 }
 function reset(){
  camera.zoom=1;controls.target.set(...focus.target)
  camera.position.copy(controls.target).addScaledVector(V(...focus.eye).normalize(),1050)
  camera.up.set(0,1,0);camera.lookAt(controls.target)
  fit();controls.update();request()
 }
 function draw(now){
  if(document.hidden||!focus){scheduled=false;return}
  if(controls.autoRotate&&!drag)controls.update(Math.min(.1,(now-tick)/1000))
  tick=now
  renderer.render(scene,camera)
  pins.show(camera,names)
  const m=(camera.right-camera.left)/camera.zoom/w
  const value=[.1,.2,.5,1,2,5,10,20,25,50,100,200,500,1000,2000].filter(a=>a<100*m).pop()||.05
  $('ruler').style.width=(value/m)+'px'
  $('metres').textContent=value+' m'
  $('loading').hidden=true
  scheduled=false
  if(controls.autoRotate&&!drag)request()
 }
 function request(){
  if(!scheduled){scheduled=true;requestAnimationFrame(draw)}
 }
 function refresh(home=true,rebuild=false){
  const info=$('info'),scroll=home&&!rebuild?0:info.scrollTop
  const a=document.activeElement?.dataset
  guide(state,change,go)
  if(a?.pick&&rebuild){
   const btn=document.querySelector('[data-pick="'+a.pick+'"]'+(a.val?'[data-val="'+a.val+'"]':''))
   btn?.focus({preventScroll:true})
  }
  info.scrollTop=scroll
  if(!rebuild){
   const btn=$('views').querySelector('[aria-current=true]')
   $('views').scrollLeft=btn.offsetLeft-$('views').offsetLeft-($('views').clientWidth-btn.clientWidth)/2
  }
  const {camera:shot,planes,tags,swatches}=layout(state)
  focus=shot
  renderer.clippingPlanes=planes
  $('legend').replaceChildren()
  for(const [color,text] of swatches){
   const span=document.createElement('span'),line=document.createElement('i')
   line.style.backgroundColor=color;span.append(line,text);$('legend').append(span)
  }
  pins.set(tags);stage.dataset.shot=state.id
  if(!w)size()
  if(home){spin(false);reset()}
  else{fit();request()}
 }
 function updateLink(){
  const match=Object.entries(presets).find(([k,p])=>k.startsWith(state.id+'/')&&Object.entries(p).every(([a,b])=>state[a]===b))
  const link='#'+(match?.[0]||state.id)
  if(location.hash!==link)history.replaceState(null,'',link)
 }
 function change(key,value){
  state[key]=value
  if(key==='position'||key==='shot')state.compare=false
  if(key==='compare'&&value)state.position='in'
  if(key==='shot')state.position='in'
  updateLink()
  refresh(['cap','angle','shot','spare','position','routeMode','space','view','cold'].includes(key),true)
 }
 function go(id){
  state.id=id
  updateLink()
  refresh()
 }
 function spin(on){
  controls.autoRotate=on;$('spin').setAttribute('aria-pressed',String(on));request()
 }
 function clear(){
  document.body.classList.toggle('clear');size()
 }
 pages.forEach(([id,name],i)=>{
  const b=document.createElement('button'),n=document.createElement('i')
  n.textContent='0'+(i+1);b.append(n,name);b.dataset.id=id;b.onclick=()=>go(id);$('views').append(b)
 })
 $('labels').onclick=()=>{names=!names;$('labels').setAttribute('aria-pressed',String(names));request()}
 $('reset').onclick=()=>{spin(false);reset()}
 $('spin').onclick=()=>spin(!controls.autoRotate)
 $('hide').onclick=$('focus').onclick=clear
 $('details').onclick=()=>{spin(false);$('sheet').showModal()}
 $('close').onclick=()=>$('sheet').close()
 $('sheet').onclick=e=>{if(e.target===$('sheet')&&e.clientX<$('sheet').getBoundingClientRect().left)$('sheet').close()}
 addEventListener('keydown',e=>{
  if(e.altKey||e.metaKey||e.ctrlKey||$('sheet').open)return
  if(!e.repeat&&['ArrowRight','ArrowLeft'].includes(e.code)&&!e.target.matches('input,select,textarea')){
   e.preventDefault();$(e.code==='ArrowRight'?'next':'prev').click()
  }
  if(e.code==='KeyR')$('reset').click()
  if(e.key==='F2'||e.key==='Escape'&&document.body.classList.contains('clear')){e.preventDefault();clear()}
 })
 addEventListener('hashchange',()=>{loadLink();refresh()})
 controls.addEventListener('change',request)
 controls.addEventListener('start',()=>{drag=true})
 controls.addEventListener('end',()=>{drag=false;request()})
 document.addEventListener('visibilitychange',()=>{if(!document.hidden)request()})
 canvas.addEventListener('webglcontextlost',e=>{e.preventDefault();spin(false);$('loading').textContent='图形上下文已暂停，等待浏览器恢复…';$('loading').hidden=false})
 canvas.addEventListener('webglcontextrestored',size)
 new ResizeObserver(size).observe(stage)
 document.fonts?.ready.then(request)
 metrics();refresh()
}
requestAnimationFrame(()=>requestAnimationFrame(()=>{
try{start()}catch(err){
 console.error(err)
 document.body.classList.add('fallback')
 $('loading').hidden=false
 $('loading').innerHTML='<div>此浏览器未能启动三维视图。请启用 WebGL 2，或查看<br><a href="https://askio78.github.io/digital-universe/docs/olympus/poseidon-044.pdf">波塞冬三维评审图册（PDF）↗</a></div>'
}
}))
