import * as T from 'three'
import {buildShip} from './model.js'
import {OrbitControls} from 'three/addons/controls/OrbitControls.js'
const $=id=>document.getElementById(id),clamp=(v,a=0,b=1)=>Math.min(b,Math.max(a,v)),pi=Math.PI
let seed=710
function random(){seed=(Math.imul(seed,1664525)+1013904223)>>>0;return seed/4294967296}
function sky(){
 const cv=$('sky'),ctx=cv.getContext('2d'),w=cv.width=1600,h=cv.height=1000
 const noise=Float32Array.from({length:65536},random)
 function n(x,y){
 const i=Math.floor(x),j=Math.floor(y),a=x-i,b=y-j,k=(i+j*256)&65535
 return (noise[k]*(1-a)+noise[k+1&65535]*a)*(1-b)+(noise[k+256&65535]*(1-a)+noise[k+257&65535]*a)*b}
 const data=ctx.createImageData(w,h),A=data.data
 for(let j=0;j<h;j++)for(let i=0;i<w;i++){
 let x=i/w,y=j/h,k=(j*w+i)*4
 let m=n(x*6,y*5)*.48+n(x*14,y*13)*.26+n(x*45,y*35)*.14+n(x*87,y*80)*.07+n(x*230,y*195)*.05
 let q=Math.exp(-((y-.87+x*.72+(m-.5)*.53)**2)*17)*m*m*1.95
 let light=random()*2.6, r=3+q*22+light,g=7+q*47+light,b=15+q*77+light
 let dx=x+.26,dy=(y-2.19)*.625,dist=Math.hypot(dx,dy)-.932
 let shine=Math.exp(-Math.abs(dist)*65)*Math.exp(-x*3.3)
 if(dist<0){let f=Math.exp(14*dist)*(.14+.85*m*m);r=2+f*31;g=4+f*65;b=11+f*99}
 let edge=Math.exp(-Math.abs(dist)*610)*Math.exp(-x*2)
 A[k]=r+shine*52+edge*158;A[k+1]=g+shine*125+edge*201;A[k+2]=b+shine*195+edge*243;A[k+3]=255
 }
 ctx.putImageData(data,0,0)
 for(let i=0;i<3280;i++){let x=random()*w,y=random()*h,r=.15+random()**5*1.08
 if(Math.hypot(x/w+.26,(y/h-2.19)*.625)<.932)continue
 ctx.fillStyle=random()<.07?'#ffe2bf':'#c3deff';ctx.globalAlpha=.2+.69*random()
 ctx.beginPath();ctx.arc(x,y,r,0,2*pi);ctx.fill()
 if(r>1.16){ctx.globalAlpha=.17;ctx.fillRect(x-4,y-.4,8,.8);ctx.fillRect(x-.4,y-4,.8,8)}}
}
sky()
const icons={power:'M12 2v10 M6 5a9 9 0 1 0 12 0',jet:'M3 12h5l2-5 11 5-11 5-2-5M3 8h3m-3 8h3',full:'M3 9V3h6m6 0h6v6M3 15v6h6m6 0h6v-6',help:'M21 12a9 9 0 1 1-18 0 9 9 0 0 1 18 0M9 9a3 3 0 1 1 4 3c-1 .5-1 1-1 2m0 3h.01',split:'M3 8l9-5 9 5-9 5zM3 16l9 5 9-5M12 16v-1',layers:'M2 7l10-5 10 5-10 5zM2 12l10 5 10-5M2 17l10 5 10-5',orbit:'M21 12a9 4 0 1 1-18 0 9 4 0 1 1 18 0M12 21a4 9 0 1 1 0-18 4 9 0 1 1 0 18',reset:'M4 5v6h6M4 11a8.4 8.4 0 1 1 2 7',x:'M5 5l14 14M5 19L19 5',eye:'M2 12Q12-4 22 12Q12 28 2 12M15 12a3 3 0 1 1-6 0 3 3 0 1 1 6 0',hide:'M3 3l18 18M5 8l-3 4q6 9 13 6M9 6q7-3 13 6l-3 4'}
const icon=i=>'<svg viewBox="0 0 24 24" aria-hidden="true"><path d="'+icons[i]+'"/></svg>'
document.querySelectorAll('[data-i]').forEach(el=>el.insertAdjacentHTML('afterbegin',icon(el.dataset.i)))
const cv=$('view'),gl=cv.getContext('webgl2',{antialias:true,alpha:true})
if(!gl){$('hint').textContent='请在支持 WebGL 2 的浏览器中开启硬件加速';throw Error('WebGL2')}
const renderer=new T.WebGLRenderer({canvas:cv,context:gl,antialias:true,alpha:true})
const scene=new T.Scene(),camera=new T.PerspectiveCamera(31,1,.05,350),ship=buildShip(scene)
const ext=gl.getExtension('WEBGL_debug_renderer_info'),soft=ext&&/swiftshader|software|llvmpipe/i.test(gl.getParameter(ext.UNMASKED_RENDERER_WEBGL))
const controls=new OrbitControls(camera,cv)
controls.enableDamping=true;controls.dampingFactor=.103;controls.enablePan=false;controls.maxDistance=190;controls.minDistance=2.8;controls.autoRotateSpeed=1.46
const dir=new T.Vector3(-.64,.34,1).normalize(),zero=new T.Vector3()
camera.position.copy(dir).multiplyScalar(21)
let time=0,last=0,first=true,on=false,running=true,boot=0,thrust=0,phase=0,open=0,want=0,selected=null,auto=false,paused=false,zoom=1,previousDistance=21,base=21,dragging=false
const removed=new Set()
const layers=['外部装甲','舱室模块','能源网络','动力核心','主体骨架'],hidden=new Set(),ray=new T.Raycaster(),mouse=new T.Vector2()
const names=['分段式外装甲','前环 · 居住舱','能源母线','聚变能源核心','中央承力桁架']
function active(id,v){$(id).classList.toggle('on',v);$(id).setAttribute('aria-pressed',v)}
function status(){
 const stage=paused?'已暂停':!on?(boot>0?'停机中':'等待启动'):boot<1.4?'核心升温':boot<3.3?'母线供能':boot<4.5?'环舱通电':!running||!+$('lever').value?'推进待机':boot<6?'引擎点火':'巡航中'
 if($('stage').textContent!==stage)$('stage').textContent=stage
 const readout='输出 '+Math.round(thrust*100)+'%'
 if($('state').textContent!==readout)$('state').textContent=readout
}
function sync(){
 active('power',on);active('drive',running&&on);$('drive').disabled=!on;active('orbit',auto);active('layerBtn',!$('layers').hidden)
 $('power').lastChild.textContent=on?'关机':'启动'
 $('demand').textContent=$('lever').value+'%'
 $('lever').style.setProperty('--n',$('demand').textContent)
 status()
 $('info').querySelector('i').style.background=on?'#75f4db':'#8c97a4'
 $('zoom').textContent=Math.round(zoom*100)+'%'
 $('range').value=want*100;$('range').style.setProperty('--n',want*100+'%');$('level').textContent=Math.round(want*100)+'%'
 $('explode').lastChild.textContent=want>.5?'组装':'拆解';$('explode').title=want>.5?'一键组装':'一键拆解'
 for(const p of ship.parts)p.visible=!removed.has(p)&&!hidden.has(p.userData.layer)&&(!selected||selected.userData.layer!==4||p.userData.layer===4)
 document.querySelectorAll('#layers section').forEach((sec,i)=>{
  sec.classList.toggle('off',hidden.has(i));const b=sec.lastChild
  b.innerHTML=icon(hidden.has(i)?'hide':'eye');b.title=(hidden.has(i)?'显示':'隐藏')+layers[i]
 })
}
function focus(obj){
 if(obj)aft=false
 selected=obj;zoom=1;$('card').hidden=!obj
 if(obj){let info=obj.userData
 $('layers').hidden=true;auto=false
 $('part').textContent=info.title;$('code').textContent='0'+(info.layer+1)+' / '+layers[info.layer];$('desc').textContent=info.sub}
 sync()
}
layers.forEach((name,i)=>{
 const sec=document.createElement('section');sec.innerHTML='<button><span>0'+(i+1)+'</span>'+name+'</button><button class="icon"></button>'
 $('layers').append(sec)
 sec.firstChild.onclick=()=>{
  hidden.delete(i)
  if(i>=2)want=1
  for(const x of removed)if(x.userData.layer===i)removed.delete(x)
  if(i===0)want=0
  focus(ship.parts.find(p=>p.userData.title===names[i]))}
 sec.lastChild.onclick=()=>{if(hidden.has(i))hidden.delete(i);else if(hidden.size<4)hidden.add(i);else hidden.clear();for(const x of removed)if(x.userData.layer===i)removed.delete(x);sync()}
})
function setOpen(v){want=v;focus(null)}
function reset(){aft=false;hidden.clear();removed.clear();camera.position.copy(dir).multiplyScalar(base);controls.target.copy(zero);previousDistance=base;auto=false;on=false;running=true;boot=thrust=phase=0;$('lever').value=70;paused=false;$('layers').hidden=true;setOpen(0)}
$('home').onclick=reset
$('all').onclick=()=>{hidden.clear();removed.clear();sync()}
$('remove').onclick=()=>{if(selected)removed.add(selected);focus(null);$('layers').hidden=false;sync()}
$('layerBtn').onclick=()=>{$('layers').hidden=!$('layers').hidden;focus(null)}
$('range').oninput=e=>setOpen(e.target.value/100)
$('explode').onclick=()=>setOpen(want>.5?0:1)
$('back').onclick=$('close').onclick=()=>focus(null)
$('power').onclick=()=>{on=!on;if(on)running=true;paused=false;sync()}
$('lever').oninput=()=>{running=true;paused=false;sync()}
$('aft').onclick=()=>{
 $('layers').hidden=true;focus(null);auto=false
 aft=!aft
 const rear=aft?new T.Vector3(1.66,.38,1).normalize():dir
 camera.position.copy(controls.target).addScaledVector(rear,previousDistance);sync()
}
$('drive').onclick=()=>{running=!running;paused=false;sync()}
$('orbit').onclick=()=>{auto=!auto;paused=false;sync()}
$('help').onclick=()=>$('guide').showModal()
$('dismiss').onclick=()=>$('guide').close()
$('full').onclick=async()=>{try{if(document.fullscreenElement)await document.exitFullscreen();else await document.documentElement.requestFullscreen()}catch{$('hint').textContent='浏览器暂不允许全屏'}}
$('zoom').onclick=()=>{zoom=1;sync()}
$('minus').onclick=()=>{zoom=Math.max(.55,zoom/1.2);sync()}
$('plus').onclick=()=>{zoom=Math.min(6,zoom*1.2);sync()}
function size(){
 let w=innerWidth,h=innerHeight
 camera.aspect=w/h;camera.updateProjectionMatrix()
 let r=Math.min(devicePixelRatio,2,Math.sqrt((soft?1160000:3100000)/(w*h)))
 renderer.setSize(Math.round(w*r),Math.round(h*r),false)
 $('hint').textContent=w<=720?'单指旋转　·　双指缩放　·　轻点部件':'拖动旋转　·　滚轮缩放　·　点选部件查看特写'
}
addEventListener('resize',size);size();sync()
let aft=false,start=null
controls.addEventListener('start',()=>{auto=false;active('orbit',false);dragging=true})
controls.addEventListener('end',()=>dragging=false)
function pick(e){
 mouse.set(e.clientX/innerWidth*2-1,1-e.clientY/innerHeight*2)
 ray.setFromCamera(mouse,camera)
 const hit=ray.intersectObjects(ship.parts.filter(p=>p.visible).map(p=>p.children.at(-1)),false)[0]
 return hit?.object.parent
}
cv.addEventListener('pointerdown',e=>{start=e.isPrimary?[e.clientX,e.clientY]:null})
cv.addEventListener('pointerup',e=>{if(start&&Math.hypot(e.clientX-start[0],e.clientY-start[1])<6){const obj=pick(e);if(obj||selected)focus(obj||null)}start=null})
cv.ondblclick=e=>{if(!pick(e))reset()}
addEventListener('keydown',e=>{if($('guide').open)return
if(e.key==='Escape'){$('layers').hidden=true;focus(null)}
if(e.code==='KeyR')reset()
if(e.code==='Space'&&!e.target.matches('button:focus-visible')){e.preventDefault();paused=!paused;sync()}})
const dust=new T.BufferGeometry(),pts=[]
for(let i=0;i<1150;i++){const p=new T.Vector3(random()-.5,random()-.5,random()-.5).normalize().multiplyScalar(110+random()*81);pts.push(...p.toArray())}
dust.setAttribute('position',new T.Float32BufferAttribute(pts,3));scene.add(new T.Points(dust,new T.PointsMaterial({color:0xb8dfff,size:.17,transparent:true,opacity:.7})))
const ease=(a,b,v)=>{let t=clamp((v-a)/(b-a));return t*t*(3-2*t)}
function loop(now){
 requestAnimationFrame(loop)
 const dt=Math.min(.25,(now-last)/1000);last=now
 if($('guide').open||document.hidden)return
 const f=1-Math.exp(-dt*7)
 open+=(want-open)*(1-Math.exp(-dt*4.25))
 if(!paused){
  time+=dt
  boot=clamp(boot+dt*(on?1:-4),0,6)
  const demand=on&&running?Number($('lever').value)/100:0
  thrust+=(demand*ease(4.5,5.95,boot)-thrust)*f
  if(thrust<.0001&&!demand)thrust=0
  phase+=dt*(3.7+thrust*6.4)
 }
 status()
 for(const p of ship.parts){let u=p.userData;p.position.copy(u.offset).multiplyScalar(ease(u.delay,u.delay+u.span,open))}
 ship.update(paused?0:dt,ease(0,1.4,boot),thrust,time,boot,phase,open)
 const portrait=innerWidth<=720&&innerHeight>500
 let bank=portrait?clamp((1-camera.aspect)*1.95,0,1.12):0
 scene.quaternion.setFromAxisAngle(dir,bank)
 let target=zero.clone(),span=Math.max(9.4+open*5.74,(19.25+open*9.68)/camera.aspect)
 if(portrait)span=Math.max((17.8+open*7.3), (18.75+open*9.1)*(.982-.32*bank)/camera.aspect)
 if(aft){
  target.set(1.75,0,0).applyQuaternion(scene.quaternion)
  span=Math.max(14+open*6,(16.2+open*8)*(portrait?1.07:1)/camera.aspect)
 }
 if(innerHeight<=500)span=Math.max(span,15+open*7)
 if(selected){let m=selected.userData
 target.copy(m.center).applyQuaternion(selected.quaternion).add(selected.position).applyQuaternion(scene.quaternion)
 span=m.size*Math.max(1,1.16/camera.aspect)
 }
 const panel=!$('layers').hidden,dy=portrait?(panel||selected?-.025:.065):innerHeight<=500?.055:.025
 if(panel&&!portrait)span*=1.35
 const dist=span/(2*Math.tan(31*pi/360))
 const pos=camera.position.clone().sub(controls.target)
 const cur=pos.length()
 if(Math.abs(cur-previousDistance)>.001){zoom=clamp(zoom*previousDistance/cur,.55,6);$('zoom').textContent=Math.round(zoom*100)+'%'}
 base+=(dist-base)*(first?1:f)
 controls.target.lerp(target,f)
 camera.position.copy(controls.target).addScaledVector(pos.normalize(),T.MathUtils.lerp(cur,clamp(base/zoom,2.8,188),first?1:f));first=false
 if($('aft').textContent!==(aft?'全舰 ↙':'舰尾 ↗')){
 $('aft').lastChild.nodeValue=aft?'全舰 ↙':'舰尾 ↗'
 $('aft').title=aft?'返回全舰视角':'切换至舰尾视角'
 }
 controls.autoRotate=auto&&!paused&&!dragging;controls.update(dt)
 previousDistance=controls.getDistance()
 const du=portrait?0:panel?.095:selected?-.11:-.029
 camera.setViewOffset(innerWidth,innerHeight,innerWidth*du,innerHeight*dy,innerWidth,innerHeight)
 renderer.render(scene,camera)
}
requestAnimationFrame(loop)
