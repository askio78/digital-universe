import * as T from 'three'
import {OrbitControls} from 'three/addons/controls/OrbitControls.js'
import {assemble} from './scene.js'
import {plan,frame,clamp,hazards} from './motion.js'
const $=id=>document.getElementById(id),all=q=>[...document.querySelectorAll(q)]
const set=(id,s)=>{if($(id).textContent!==s)$(id).textContent=s}
const on=(id,fn)=>$(id).onclick=fn
const scene=new T.Scene(),cam=new T.OrthographicCamera(-1,1,1,-1,.01,3600),canvas=$('world')
let renderer
try{renderer=new T.WebGLRenderer({canvas,antialias:true,alpha:true,powerPreference:'high-performance'})}
catch(e){set('loading','此三维方案需要支持 WebGL 2 的浏览器。');throw e}
renderer.setPixelRatio(Math.min(devicePixelRatio,1.65))
const ctrl=new OrbitControls(cam,canvas)
ctrl.minZoom=.3;ctrl.maxZoom=40;ctrl.maxPolarAngle=Math.PI*.93;ctrl.zoomToCursor=true;ctrl.screenSpacePanning=true
scene.add(new T.HemisphereLight(0xf2faff,0xadc7e8,1.83))
for(const [x,y,z,p,c] of [[2,7,4,2.02,0xfff5e2],[-5,3,-4,1.6,0x86ccff]]){
 const a=new T.DirectionalLight(c,p);a.position.set(x,y,z);scene.add(a)
}
const renderModel=assemble(scene,DATA,HULL)
const modes=['normal','yield','backup','dual','power','links']
const o={mode:'normal',start:'HL28.5shop',rev:false,car:0,offset:0,rescue:0,cleared:false,fault:'g04',dims:true}
const [mode,direction,source,reason]=location.hash.slice(1).split('/')
if(modes.includes(mode)||mode==='fit')o.mode=mode
if(direction==='up')o.rev=true
if(Object.hasOwn(DATA.routes,source))o.start=source
if(Object.hasOwn(hazards,reason))o.fault=reason
const choices=Object.entries(DATA.routes).sort((a,b)=>a[1].y-b[1].y||b[1].d-a[1].d)
for(const [key,r] of choices)$('start').add(new Option((r.d===1?'左':'右')+'舷'+(r.y<30?'下':'上')+'层 · '+(key.includes('shop')?'机务岗':key),key))
for(const [key,row] of Object.entries(hazards))$('fault').add(new Option(row[0],key))
let width,height,view='near',effective,p,f,at=0,speed=1,playing=false,dirty=true,previous,resetCam=true,pan,stamp=0,was=''
const v=(...a)=>new T.Vector3(...a)
const refresh=()=>{dirty=true}
ctrl.addEventListener('change',refresh)
ctrl.addEventListener('end',refresh)
function resize(){
 width=canvas.parentElement.clientWidth;height=canvas.parentElement.clientHeight
 renderer.setSize(width,height,false);refresh()
}
new ResizeObserver(resize).observe($('viewport'));resize()
function camera(){
 const {m,r}=p,d=m.d,x=m.x,wide=effective==='ship',bay=effective==='bay',top=effective==='top',gate=effective==='gate'
 const gaze=gate?(f.y>=r.y-.01?m.outside-.35:f.y<.01?m.inside+.35:m.center):clamp(.58*f.z+.42*m.center,1.6,m.center+4)
 const target=wide?v(336,4,0):bay?v(318,20,d*(f.detour?24:0)):v(x,f.y+(top?0:.68),gaze*d)
 const ratio=width/height
 const sz=wide?Math.max(410,745/ratio):bay?Math.max(97,190/ratio):gate?Math.max(4.9,6.6/ratio):top?Math.max(12,7/ratio):Math.max(7.3,10.3/ratio)
 cam.top=sz/2;cam.bottom=-sz/2;cam.left=-sz*ratio/2;cam.right=-cam.left
 if(resetCam||previous!==effective){
  ctrl.target.copy(target)
  const axis=wide?[.48,.65,1.32]:bay?[.53,.87,d*1.12]:gate?[.62,.68,-d*1.25]:top?[0,1,.0002*d]:[1.21,.99,-.81*d]
  cam.position.copy(target).add(v(...axis).normalize().multiplyScalar(wide?1040:bay?370:60));cam.zoom=1
  previous=effective;resetCam=false
 }else if(pan){
  const delta=target.clone().sub(pan)
  ctrl.target.add(delta);cam.position.add(delta)
 }
 pan=target
 cam.updateProjectionMatrix();ctrl.update();cam.updateMatrixWorld()
 $('compass').firstElementChild.style.transform='rotate('+(-Math.PI/2-ctrl.getAzimuthalAngle())+'rad)'
}
const pins=Array.from({length:6},()=>{const a=document.createElement('div');a.className='flag';$('flags').append(a);return a})
function flags(){
 let n=0;const bounds=[]
 const label=(s,q,kind='')=>{
  if(!o.dims||n>=pins.length)return
  const a=pins[n],pos=v(...q).project(cam),x=(1+pos.x)*width/2,y=(1-pos.y)*height/2-16
  if(x<15||x>width-15||y<70||y>height-26||bounds.some(([u,v])=>Math.abs(x-u)<119&&Math.abs(y-v)<38))return
  a.hidden=false;a.textContent=s;a.className='flag '+kind
  a.style.left=clamp(x,65,width-65)+'px';a.style.top=y+'px';bounds.push([x,y]);n++
 }
 const {m,r,track}=p,d=m.d,x=m.x,y=f.y
 if(effective==='ship'){
  label('06 · 双舷机库',[324,48,50*d],'warm');label('前环 · 医疗接收',track.points.at(-1),'good')
  label('05 · 主轴',[313,0,-20])
 }else if(effective==='bay'){
  label('主梯 324.5',[324.5,43.5,d*4.4],o.mode==='backup'||p.blocked==='dual'?'bad':'good')
  label('备梯 303.4',[303.4,29,d*4.08],p.blocked==='dual'?'bad':'warm')
  label('左舷 HL',[285,40,58]);label('右舷 HR',[348,41,-58])
 }else{
  const add=(t,x1,h,z,col)=>label(t,[x+x1,y+h,z*d],col)
  if(y<.01)add(f.blocked==='fit'?'−220 mm · 不可并排':'主轴侧 1.98 m',-1.22,1.32,m.inside,'bad')
  if(y===r.y)add('机库侧 2.37 m',-1.31,1.27,m.outside)
  if(f.hold)add(f.hold==='brake'?'制停 · 3 人':'平层 · 待开门',0,2.29,m.center,'bad')
  else if(f.blocked==='offset')add('偏心超限',0,1.95,m.center,'bad')
  else if(f.blocked==='fit')add('端握超出 '+Math.round(-m.gapEnd*1000)+' mm',.74,1.62,m.center+1.69,'bad')
  else if(o.mode==='yield'&&y===(o.rev?0:r.y))add('B01 退让',o.rev?3.9:1.41,1.24,o.rev?.52:7.75,'warm')
  else if(f.motion||f.locked)add(f.locked?'双锁 · 3 人':'轿厢平层',1.24,1.65,m.center,'good')
  else if(f.guide)add('导向车 0.81 m',.45,1.27,f.z,'good')
  else add('G06 · AS 担架',0,1.29,f.z,'good')
  if(f.z>m.center+2)add((p.i?'备用梯':'主梯')+' 2.34 m',.9,1.07,m.center,'warm')
  if(f.z<1.2&&y===0)add('回转区',.07,.15,-1)
 }
 for(;n<pins.length;n++)pins[n].hidden=true
}
function activate(prop,val){
 for(const b of all('[data-'+prop+']')){
  const on=b.dataset[prop]===String(val);b.classList.toggle('active',on);b.setAttribute('aria-pressed',on)
 }
}
const metric=(a,x,c='')=>'<div class="metric"><span>'+a+'</span><b class="'+c+'">'+x+'</b></div>'
function refreshUI(){
 const {m,track,i,blocked}=p
 activate('m',o.mode);activate('r',+o.rev)
 const k=modes.indexOf(o.mode)
 set('scale','截面 · mm');document.querySelector('.eyebrow span').textContent=k<0?'对照':'0'+(1+k)+' / 06'
 $('start').value=o.start;$('car').value=i;$('car').disabled=['backup','dual'].includes(o.mode)
 $('fault').hidden=o.mode!=='links';$('fault').value=o.fault
 $('fit').classList.toggle('active',o.mode==='fit');$('split').classList.toggle('active',o.mode!=='fit')
 $('dims').classList.toggle('active',o.dims)
 set('metres',blocked==='lock'?'可约床 · 禁发车':blocked?'禁止派遣':(o.rev?'返程 ':'至床 ')+track.m.toFixed(2)+' m')
 const tag=(c,s)=>'<span class="'+(c?'good':'bad')+'">'+s+'</span>'
 $('chain').innerHTML=tag(!['dual','offset','fit'].includes(blocked),i?'备梯':'主梯')+'·'+tag(!['g04','ax'].includes(blocked),'05 调度')+'·'+tag(blocked!=='ring','R01')+'·'+tag(!['bed','fan','lock'].includes(blocked),'医务段')
 $('metrics').innerHTML=metric('端握长 / 轿厢深','−'+Math.round(-m.gapEnd*1000),'bad')+metric('侧握过主轴门','−220','bad')+metric('导向车单过门','+1,170','good')+metric('侧握轿厢最小侧隙',(p.slack>0?'+':'')+Math.round(p.slack),p.slack<=.00001?'bad':'warm')
 set('offsetValue',o.offset+' mm');$('offset').value=o.offset
 $('alert').className=p.slack<=.00001?'bad':''
 set('alert',p.slack<=.00001?'单侧余量不足，回中后复核。':o.mode==='yield'&&!o.rev?'候位按半径 0.30 m 估算，距扶手仅 10 mm。未核实前须退至桥外。':i?'备梯中心 |Z| 4.08 m。相对旧节点向中线修正 320 mm。':'主梯深 3.54 m。侧握宽 2.20 m，居中时每侧仅余 70 mm。')
 $('cue').replaceChildren()
 p.chapters.forEach(([t,n],k)=>{
  const a=document.createElement('button');a.textContent=n;a.dataset.k=k;a.onclick=()=>{seek(t+.002);playing=false;draw()};$('cue').append(a)
 })
 $('time').max=p.total
}
function seek(value){
 if(p.outage&&value<p.brake)o.rescue=0
 else if(p.outage&&value<p.trip+p.dur+p.wait-.7)o.rescue=Math.min(o.rescue,1)
 f=frame(p,value);at=f.t;if(f.hold||p.blocked||at>=p.total-.001)playing=false;refresh()
}
function load(play=true,t=0){
 p=plan(DATA,o);playing=play;resetCam=true;view=o.mode==='fit'?'gate':'near'
 refreshUI();seek(t);draw()
}
function change(mode){
 Object.assign(o,{mode,offset:0,rescue:0,cleared:false})
 if(mode==='backup'||mode==='dual')o.car=1
 else if(mode==='normal')o.car=0
 load(true)
}
function draw(){
 effective=f.detour&&view==='near'?'bay':view
 renderModel(p,f,effective);camera();renderer.render(scene,cam);flags();dirty=false
 activate('v',effective)
 const {m,r}=p
 set('level','Y '+f.y.toFixed(2)+' m')
 set('id',(m.d===1?'HL 左舷':'HR 右舷')+' / '+(p.i?'备用梯':'主梯')+' X'+m.x)
 set('phase',f.title);$('phase').className=p.blocked||f.hold?'bad':f.phase==='complete'?'good':''
 set('desc',f.text)
 $('action').hidden=!f.action;set('action',f.action)
 set('clock',p.blocked?'已锁止':at.toFixed(1)+' / '+p.total.toFixed(1)+' s')
 $('time').value=at;$('time').disabled=!!p.blocked
 set('play',playing?'Ⅱ':at>=p.total?'↻':'▶');$('play').disabled=!!(f.hold||p.blocked)
 const j=p.chapters.findLastIndex(([t])=>t<=at+.001)
 if(was!==String(j)||!$('cue').querySelector('.active')){
  activate('k',Math.max(0,j));was=String(j)
  const a=$('cue').children[j];if(a)$('cue').scrollLeft=a.offsetLeft-$('cue').offsetLeft-$('cue').clientWidth/2+a.clientWidth/2
 }
 const large=['bay','ship'].includes(effective)
 $('legend').innerHTML=large?'<span class="good">路线节点</span><span class="warm">梯位 / 改道</span><span class="bad">封锁</span>':'<span class="good">保护范围</span><span class="warm">候位 / 锁止</span><span class="bad">并排受限</span>'
}
function toggle(){
 if(f.hold||p.blocked)return
 if(at>=p.total-.001){o.rescue=0;load(true)}
 else{playing=!playing;refresh()}
}
for(const a of all('[data-m]'))a.onclick=()=>change(a.dataset.m)
for(const a of all('[data-r]'))a.onclick=()=>{o.rev=!!+a.dataset.r;o.rescue=0;o.cleared=false;load(true)}
for(const a of all('[data-v]'))a.onclick=()=>{view=a.dataset.v;resetCam=true;refresh()}
$('start').onchange=e=>{o.start=e.target.value;o.rescue=0;o.cleared=false;load(true)}
$('car').onchange=e=>{o.car=+e.target.value;o.rescue=0;load(true)}
$('fault').onchange=e=>{o.fault=e.target.value;o.cleared=false;load(false)}
on('fit',()=>change('fit'));on('split',()=>{o.mode='normal';o.offset=0;o.rescue=0;o.cleared=false;load(true,o.rev?0:p.land)})
on('action',()=>{
 if(f.hold){o.rescue++;playing=true;seek(at+.01);draw()}
 else if(p.blocked==='dual'){change('backup')}
 else if(o.mode==='links'){o.cleared=true;load(true)}
})
$('offset').oninput=e=>{o.offset=+e.target.value;if(o.mode==='fit')o.mode='normal'
 o.rescue=0;o.cleared=false;load(false,o.rev?34+p.dur+1:18.75)}
$('time').oninput=e=>{playing=false;seek(+e.target.value);draw()}
on('play',toggle);on('reset',()=>{o.rescue=0;o.cleared=false;load(true)})
on('speed',()=>{speed=({1:2,2:4,4:.5,'0.5':1})[speed]||1;set('speed',speed+'×')})
on('dims',()=>{o.dims=!o.dims;$('dims').classList.toggle('active',o.dims);refresh()})
on('full',()=>{document.body.classList.toggle('wide');resize()})
on('home',()=>{resetCam=true;refresh()})
for(const [k,factor] of [['plus',1.27],['minus',1/1.27]])on(k,()=>{cam.zoom=clamp(cam.zoom*factor,.3,40);cam.updateProjectionMatrix();refresh()})
on('read',()=>{playing=false;refresh();$('help').showModal()});on('dismiss',()=>$('help').close())
window.onkeydown=e=>{
 if($('help').open||/INPUT|SELECT/.test(e.target.tagName))return
 if(e.code==='Space'&&e.target.tagName!=='BUTTON'){e.preventDefault();toggle()}
 if(e.key==='Escape')document.body.classList.remove('wide')
 if(e.code==='KeyR')$('home').click()
 if(e.code==='KeyM')$('dims').click()
}
document.addEventListener('visibilitychange',()=>{stamp=0})
function loop(now){
 const dt=stamp?Math.min(.14,(now-stamp)/1000):0;stamp=now
 if(playing&&!document.hidden)seek(at+dt*speed)
 if(dirty)draw()
 requestAnimationFrame(loop)
}
set('evidence',DATA.count+' 组双向路网复算通过 · '+DATA.blocks+' 组双梯中断拒行。路径复算不代替实际载荷、人体与运动净空验证。')
load(!matchMedia('(prefers-reduced-motion: reduce)').matches)
$('loading').hidden=true
requestAnimationFrame(loop)
