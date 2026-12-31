import * as T from 'three'
import {OrbitControls} from 'three/addons/controls/OrbitControls.js'
import {local,context} from './geometry.js'
import {sample,chapters,enter,alarmTime,startDelay,margins,clamp,N,Z,gates,mid} from './model.js'
const $=id=>document.getElementById(id),$$=q=>[...document.querySelectorAll(q)]
const canvas=$('world'),area=$('stage'),scene=new T.Scene(),camera=new T.OrthographicCamera(-1,1,1,-1,.01,5000)
const V=(...args)=>new T.Vector3(...args)
let renderer
try{renderer=new T.WebGLRenderer({canvas,antialias:true,alpha:true,powerPreference:'high-performance'})}
catch(e){$('loading').textContent='当前浏览器未启用 WebGL 2，请用支持硬件加速的 Chrome、Edge 或 Safari 打开。';throw e}
renderer.setPixelRatio(Math.min(1.9,window.devicePixelRatio))
const orbit=new OrbitControls(camera,canvas)
orbit.screenSpacePanning=true;orbit.zoomSpeed=1.2;orbit.maxPolarAngle=Math.PI*.494
const sun=new T.DirectionalLight(0xfff1d8,2.12),rim=new T.DirectionalLight(0x8acbff,1.68)
sun.position.set(-6,11,4);rim.position.set(4,5,-7)
scene.add(sun,rim,new T.HemisphereLight(0xdbedff,0x607184,1.65))
const small=local(scene)
let whole,W=1,H=1,dirty=true,playing=false,time=2.85,rev=false,mode='normal',offset=0,speed=1,wait=0,last=0,prev='',manual=false
const opt={cut:true,dims:true,view:'turn'}
let profile=[],tracking,span=1,auto=true,fromView,move=0
const mmVal=()=>margins(offset).radial
function current(){
 const s=sample(time,rev,mode,offset)
 s.waiting+=wait
 return s
}
const presets={
 home:[[.5,.5,-4.71],[-1,1.25,-.38],16.7,10.9],
 turn:[[.32,.64,-8.39],[-1,1.05,-.58],8.4,6.1],
 gate:[[0,.89,-3.52],[-1,.81,-.25],12.5,6.85],
 top:[[.28,.45,-4.87],[-1,36,-.001],15.9,11.5],
 track:[[0,.75,-7],[-1,.67,-.45],6.9,5.25],
 yield:[[0,.56,-.52],[-.28,1.16,1],10.85,6.73],
 span:[[336,.4,-15],[-.38,1.52,.87],53,42],
 ship:[[340,0,0],[.4,.46,1],780,355]
}
function fit(){
 const p=presets[opt.view],ratio=W/H
 span=Math.max(p[3],p[2]/ratio)*(H<440?1.06:1)
 camera.top=span/2;camera.bottom=-span/2;camera.left=-span*ratio/2;camera.right=span*ratio/2
 camera.updateProjectionMatrix();dirty=true
}
function resize(){
 W=Math.max(1,area.clientWidth);H=Math.max(1,area.clientHeight)
 renderer.setSize(W,H,false);fit()
}
function focus(s){
 const [x,z]=s.positions[1];return V(x,.75,z)
}
function view(id){
 fromView=null
 const s=current()
 if(s.lost&&!['span','ship'].includes(id))id='span'
 opt.view=id;const p=presets[id],large=['span','ship'].includes(id)
 if(large&&!whole)whole=context(scene)
 small.root.visible=!large;if(whole)whole.root.visible=large
 tracking=id==='track'?focus(s):null
 orbit.target.copy(tracking||V(...p[0]))
 camera.position.copy(orbit.target).addScaledVector(V(...p[1]).normalize(),id==='ship'?1460:id==='span'?130:38)
 camera.zoom=1;orbit.minZoom=.44;orbit.maxZoom=id==='ship'?48:12
 fit();orbit.update();dirty=true
 for(const b of $$('[data-view]')){
  active(b,b.dataset.view===id)
  b.disabled=s.lost&&!['span','ship'].includes(b.dataset.view)
 }
 $('cut').disabled=large
 $('hint').textContent=id==='ship'?'原母舰模型 · 选择共桥查看局部':id==='span'?'共桥与两处短井 · 选全段进入 07':'拖动旋转 · 滚轮缩放 · 右键平移'
}
function active(b,v){b.classList.toggle('on',v);b.setAttribute('aria-pressed',String(v))}
orbit.addEventListener('change',()=>{dirty=true})
const labelNodes=[]
function pins(s){
 let n=0
 const used=[]
 function at(text,x,y,z,style='',dx=0,dy=0){
  const p=V(x,y,z).project(camera),left=(p.x+1)*W/2+dx,top=(1-p.y)*H/2-14+dy
  const r=text.length*(W<600?5:6)+6
  if(left<r||left>W-r||top<34||top>H-32||top<88&&left<(W<600?W:470)||Math.abs(top-H/2)<119&&left>W-70-r||used.some(([a,b,c])=>Math.abs(b-top)<29&&Math.abs(a-left)<r+c))return
  used.push([left,top,r])
  let o=labelNodes[n]
  if(!o){o=document.createElement('div');$('pins').append(o);labelNodes.push(o)}
  n++;o.hidden=false;o.textContent=text;o.className='pin '+style;o.style.left=left+'px';o.style.top=top+'px'
 }
 if(opt.dims||s.bad){
  const v=opt.view
  if(v==='ship')at('07  ·  X321.45',N,0,Z,'gold')
  else if(v==='span'){
   at('07 短井出口',N,0,Z,'gold')
   if(s.lost){
    at('共桥中断',335.35,4.6,-16,'red')
    POSTS.forEach(({x,z},i)=>at('0'+(i+1),x,1.7,z,'gold',i===4?10:i===0?-8:0))
   }else{
    at('M02 · 工程维修',339.5,.25,-23.95)
    at('O2 · 观察岗',347,.2,-31)
    at('共桥 +4.60 m',335.35,4.6,-16,'blue')
    at('主轴',N,0,0)
    at('下井',335.35,0,Z)
   }
  }else{
   if(s.fail)at('失联制动 · 占用保留',0,1.68,mid,'red')
   if(s.bad)at('越界 '+(-mmVal()).toFixed(2)+' mm',-1.19,.86,Z,'red')
   if(s.yielding){
    at(s.release===1?'人员解禁':'人员退让',-s.spacing,1.92,0,'gold')
    at(s.release===1?'工蚁解禁':'B01 工蚁',s.spacing,1.2,0,'gold')
   }
   if(v==='turn'||v==='track'&&s.turning){
    at('回转位 Ø 2.38 m',1.01,.7,Z-1.24,'blue')
    at('扫掠 Ø 2.263 m',-.93,.012,Z+1.06,'gold')
    if(!s.bad)at('并行差 40 mm',.69,.51,-6.43,'red')
   }else{
    if(!s.fail)at('并行差 40 mm',-.69,.46,-6.43,'red')
    if(!s.yielding||v!=='yield')at('07 回转位',.97,.88,Z-1.28,'gold')
    if(!s.yielding)at('主轴',1.96,.17,.6,'blue')
   }
   for(let i=0;i<2;i++)at('AB'[i]+' 门 · '+doorName(s.doors[i]),0,2.82,gates[i],s.doors[i]===1?'blue':'')
   if(v!=='turn')at('短井侧',3.26,.08,Z,'blue')
  }
 }
 labelNodes.slice(n).forEach(o=>o.hidden=true)
}
function doorName(n){return n===0?'闭锁':n===1?'开启':'动作中'}
function render(){
 dirty=false
 const s=current()
 if(auto&&!s.lost){
  const follow=s.time<s.delay?'yield':s.t<(rev?3:7)?(rev?'yield':'turn'):s.t>=(rev?70:76)?(rev?'turn':'yield'):'gate'
  if(follow!==opt.view){
   const before={target:orbit.target.clone(),position:camera.position.clone(),span:span/camera.zoom}
   view(follow)
   if(playing&&!matchMedia('(prefers-reduced-motion: reduce)').matches){
    fromView={...before,to:orbit.target.clone(),dest:camera.position.clone(),end:span};move=performance.now()
   }
  }
 }
 if(fromView){
  const r=clamp((performance.now()-move)/780),u=r*r*(3-2*r)
  const p=fromView
  orbit.target.lerpVectors(p.target,p.to,u);camera.position.lerpVectors(p.position,p.dest,u)
  camera.zoom=p.end/(p.span+(p.end-p.span)*u);camera.updateProjectionMatrix();orbit.update()
  if(r>=1)fromView=null
  else dirty=true
 }
 if(tracking){
  const now=focus(s),delta=now.clone().sub(tracking);tracking=now
  camera.position.add(delta);orbit.target.add(delta);orbit.update()
 }
 if(small.root.visible)small.update(s,opt);else whole.update(s,opt)
 renderer.render(scene,camera);pins(s);display(s)
}
function display(s){
 const value=mmVal(),alarm=s.hold
 const key=[s.phase,s.doors.map(doorName),s.j,s.k,rev,mode,offset,s.done,s.end,manual,s.release===1].join('/')
 if(key!==prev){
  prev=key
  $('eyebrow').textContent=s.lost?'共因故障  /  六岗':s.bad?'发车前  /  净空复核':s.j>=0?'第 '+(s.j+1)+' 轮  /  3':rev?'反向预演  /  07':'短井侧  /  07'
  $('phase').textContent=s.phase;$('detail').textContent=s.detail
  $('badge').textContent=s.bad?'禁止放行':s.fail?'占用保留':s.lost?'通路中断':s.end?'已交接':manual?'已模拟复核':s.time<s.delay?'清场中':rev?'评审动作':'正向演示'
  $('badge').classList.toggle('warn',alarm)
  ;['a','b'].forEach((id,i)=>{
   const n=s.doors[i];$(id).textContent=doorName(n);$(id).className=n===1?'open':n?'move':''
  })
  $('round').textContent=s.done+' / 3';$('doorbox').hidden=s.lost
  $('recover').hidden=!s.fail
  $('occupancy').hidden=!(s.fail||s.lost||s.yielding)
  if(s.yielding)$('occupancy').textContent=s.time<5?'清场中 · 暂不放行':s.release===1?'接收区已清空 · 解除等待':'医疗优先 · 人员与工蚁留在待位'
  $('margin').textContent=(value>=0?'+':'−')+Math.abs(value).toFixed(2)
  $('radial').classList.toggle('danger',s.bad)
  $('shift').value=offset;$('mm').value=offset+' mm'
  $('roster').hidden=!s.lost;$('stats').hidden=s.lost
  $('note').textContent=s.lost?'待援岗包括观察、监护、维修、交班、制件和工具水站。等待时间不代表剩余供气。':s.bad?'回转半径余量已用尽。先归中，再播放。':rev?'反向三轮为新增预演，尚未接入现役。红条表示并行保护带不足。':'红条表示并行保护带不足。收把单列可通过，回转偏心另算。'
  for(const b of $$('[data-rev]'))active(b,Number(b.dataset.rev)===+rev)
  for(const b of $$('[data-mm]'))active(b,+b.dataset.mm===offset)
  for(const b of $$('[data-case]'))active(b,b.dataset.case===mode||b.parentNode.id==='cases'&&mode==='dual'&&b.dataset.case==='fault')
  $('fails').hidden=!['fault','dual'].includes(mode);$('dirs').hidden=s.lost
  for(const b of $$('.measure button, #shift'))b.disabled=s.lost
  $('time').disabled=s.bad||s.lost
  $('play').disabled=s.bad;$('restart').disabled=s.bad
 }
 if(s.lost||s.fail)$('occupancy').textContent=(s.lost?'六岗待援 · 抵达 0 人':'闸内 1 车 1 患者')+'　等待 '+Math.floor(s.waiting)+' s'
 const max=80+s.delay
 $('clock').textContent=s.lost?Math.floor(s.waiting)+' s 待援':s.fail?'制动 '+Math.floor(s.waiting)+' s':time.toFixed(1)+' / '+max+' s'
 $('time').max=max;$('time').value=s.t+s.delay<=time&&s.fail?s.t+s.delay:time
 $('time').style.setProperty('--pct',100*Number($('time').value)/max+'%')
 const step=profile.findLastIndex(q=>time>=q[0])
 ;[...$('chapters').children].forEach((b,i)=>active(b,i===step&&!s.lost))
}
function play(on){
 playing=!!on&&!current().bad;last=performance.now()
 $('play').innerHTML='<svg width="18" height="18" viewBox="0 0 18 18" fill="currentColor">'+(playing?'<path d="M4 2h4v14H4zm7 0h4v14h-4z"/>':'<path d="M4 2v14l12-7z"/>')+'</svg>'
 $('play').setAttribute('aria-label',playing?'暂停':'播放');dirty=true
}
function freeView(){auto=false;fromView=null}
orbit.addEventListener('start',freeView)
function chapterButtons(){
 profile=chapters(rev,mode);$('chapters').replaceChildren()
 if(mode==='dual'){
  const b=document.createElement('button');b.textContent='六岗待援 · 查看共桥';b.onclick=()=>view('span');$('chapters').append(b);return
 }
 profile.forEach(([t,name],i)=>{
  const b=document.createElement('button');b.innerHTML='<i>0'+(i+1)+'</i>'+name
  b.onclick=()=>{
   seek(t);auto=true;view(current().fail?'gate':name==='清场'?'yield':name==='回转'?'turn':name==='重组'||name==='解组'?'yield':'gate')
   play(!current().hold)
  }
  $('chapters').append(b)
 })
}
function seek(t){
 time=Math.min(Math.max(0,t),80+startDelay(mode))
 if(mode==='fault')time=Math.min(time,alarmTime(rev))
 if(mmVal()<0)time=0
 wait=0;dirty=true
}
function start(kind,back=rev){
 auto=true;mode=kind;rev=back;offset=0;wait=0;manual=false
 time=kind==='fault'?alarmTime(rev)-8.5:0
 chapterButtons()
 view(kind==='dual'?'span':kind==='yield'?'yield':kind==='fault'?'gate':back?'home':'turn')
 play(true)
}
function shift(v){
 auto=true;offset=v;manual=false;time=0;wait=0
 if(mode!=='normal'||rev){mode='normal';rev=false;chapterButtons()}
 if(opt.view!=='turn')view('turn')
 play(false)
}
function restart(){
 if(opt.view==='turn'||opt.view==='gate'||opt.view==='yield')auto=true
 manual=false;time=0;wait=0;play(true)
}
function toggle(){if(current().end)restart();else play(!playing)}
$$('[data-view]').forEach(b=>b.onclick=()=>{freeView();view(b.dataset.view)})
$$('[data-case]').forEach(b=>b.onclick=()=>start(b.dataset.case))
$$('[data-rev]').forEach(b=>b.onclick=()=>start(mode,b.dataset.rev==='1'))
$$('[data-mm]').forEach(b=>b.onclick=()=>shift(+b.dataset.mm))
$('shift').oninput=e=>shift(+e.target.value)
$('time').oninput=e=>{play(false);seek(+e.target.value)}
$('play').onclick=toggle;$('restart').onclick=restart
$('recover').onclick=()=>{if(!current().fail)return;mode='normal';manual=true;wait=0;chapterButtons();play(true)}
$('speed').onclick=()=>{speed=speed===4?.5:speed*2;$('speed').textContent=speed+'×'}
$('reset').onclick=()=>view(opt.view)
$('radial').onclick=()=>{freeView();view('turn')}
$('width').onclick=$('conflict').onclick=()=>{freeView();opt.dims=true;active($('dims'),true);view('gate')}
for(const id of ['cut','dims']){
 active($(id),opt[id]);$(id).onclick=()=>{opt[id]=!opt[id];active($(id),opt[id]);dirty=true}
}
for(const [id,k] of [['plus',1.26],['minus',1/1.26]])$(id).onclick=()=>{
 freeView();camera.zoom=T.MathUtils.clamp(camera.zoom*k,orbit.minZoom,orbit.maxZoom);camera.updateProjectionMatrix();dirty=true
}
$('help').onclick=()=>{play(false);$('info').showModal()}
$('close').onclick=()=>$('info').close()
window.addEventListener('keydown',e=>{
 if($('info').open||e.target.matches('input,button')||e.altKey||e.ctrlKey||e.metaKey)return
 if(e.code==='Space'){e.preventDefault();toggle()}
 if(e.code==='KeyR')view(opt.view)
 if(e.key==='ArrowLeft'||e.key==='ArrowRight'){e.preventDefault();play(false);seek(time+(e.key==='ArrowRight'?1:-1))}
})
document.addEventListener('visibilitychange',()=>{last=performance.now()})
function loop(t){
 const dt=Math.max(0,Math.min(.22,(t-last)/1000));last=t
 if(playing&&!document.hidden){
  const step=dt*speed
  if(mode==='dual'||mode==='fault'&&time>=alarmTime(rev))wait+=step
  else{
   time=Math.min(time+step,80+startDelay(mode))
   if(mode==='fault')time=Math.min(time,alarmTime(rev))
   if(time>=80+startDelay(mode))play(false)
  }
  dirty=true
 }
 if(dirty)render()
 requestAnimationFrame(loop)
}
function load(){
 const hash=location.hash.slice(1);auto=!['home','span','ship','top','track'].includes(hash)
 if(hash==='reverse')start('normal',true)
 else if(['yield','fault','dual'].includes(hash))start(hash,false)
 else{
  mode='normal';rev=false;offset=0;manual=false;wait=0;time=2.85;chapterButtons();play(false)
  if(hash==='offset')shift(60)
  else if(hash==='gate'){time=36;view('gate');play(true)}
  else if(hash==='return'){rev=true;time=74;chapterButtons();view('turn');play(true)}
  else if(hash==='forward'){start('normal',false)}
  else view(['home','span','ship','top','track'].includes(hash)?hash:'turn')
 }
}
$('roster').innerHTML='<h3>六岗待援</h3>'+POSTS.map(({name},i)=>'<div class="line"><span>0'+(i+1)+'　'+name+'</span><small>待援</small></div>').join('')+'<p class="note">每个金圈标出一个受阻岗位。计时只表示已等待的时长，不能据此推断剩余供气。</p>'
new ResizeObserver(resize).observe(area)
window.addEventListener('hashchange',load)
resize();load();render();$('loading').hidden=true
requestAnimationFrame(loop)
