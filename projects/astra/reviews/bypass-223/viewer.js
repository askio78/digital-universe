import * as T from 'three'
import {OrbitControls} from 'three/addons/controls/OrbitControls.js'
import {construct} from './geometry.js'
import {scenario,chapters,measure,clamp} from './model.js'
const $=id=>document.getElementById(id),all=q=>Array.from(document.querySelectorAll(q)),v=(...a)=>new T.Vector3(...a)
const canvas=$('world'),stage=$('stage'),scene=new T.Scene()
let renderer
try{renderer=new T.WebGLRenderer({canvas,antialias:true,alpha:true,powerPreference:'high-performance'})}
catch(err){$('loading').textContent='请在已启用 WebGL 2 的浏览器中打开。';throw err}
renderer.autoClear=false
const camera=()=>new T.OrthographicCamera(-1,1,1,-1,.05,5000),eye=camera(),mini=camera(),ctl=new OrbitControls(eye,$('touch'))
ctl.maxPolarAngle=Math.PI*.494;ctl.minZoom=.5;ctl.maxZoom=26;ctl.zoomToCursor=true
scene.add(new T.HemisphereLight(0xeaf7ff,0x637698,2.09))
for(const [x,y,z,c,p] of [[-4,9,3,0xfff3dc,2.12],[6,5,-4,0x7adfff,1.95]]){
 const l=new T.DirectionalLight(c,p);l.position.set(x,y,z);scene.add(l)
}
const gfx=construct(scene,DATA)
let sc,s,t=0,speed=1,playing=false,view='home',width=1.24,dirty=true,gate=313,shape,feed,scale,old=0,choice='alt'
const set=(id,a)=>{const e=$(id);if(e.textContent!==a)e.textContent=a}
const pressed=(k,x)=>all('[data-'+k+']').forEach(b=>b.setAttribute('aria-pressed',String(b.dataset[k]===x)))
const cue=()=>{dirty=true}
ctl.addEventListener('change',cue)
function layout(cam,r,w,h){
 const ratio=r.width/r.height,half=Math.max(h,w/ratio)/2
 cam.left=-half*ratio;cam.right=-cam.left;cam.top=half;cam.bottom=-half;cam.updateProjectionMatrix()
}
function lenses(){
 const size=canvas.getBoundingClientRect()
 function rect(e){const r=e.getBoundingClientRect();return {x:r.left-size.left,y:size.bottom-r.bottom,width:r.width,height:r.height}}
 shape=rect(stage);feed=rect($('feed'))
 renderer.setPixelRatio(Math.min(1.75,devicePixelRatio,Math.sqrt(6000000/(size.width*size.height))))
 renderer.setSize(size.width,size.height,false)
 layout(eye,shape,...scale);layout(mini,feed,7.6,5.3);cue()
}
function look(mode){
 view=mode;const tall=stage.clientWidth<600,front=sc.front
 const home=front?[316,-9,173,80]:[350,-9,103,50]
 const [x,z,w,h,dir]=({
  home:[...home,tall?[.22,1,.93]:[.32,1,.82]],
  route:front?[385,-6,335,128,[.1,1,.6]]:[417,-6,250,107,[.1,1,.6]],
  top:[...home,[0,1,.0001]],ship:[340,0,810,365,[.38,.5,1]],
  follow:[s.focus.x,s.focus.z,13.5,9,[.79,.84,1]],
  gate:[gate,-9.1,21,20,[.89,1,.51]]
 })[mode]
 scale=[w,h];ctl.target.set(x,mode==='follow'?.68:0,z)
 eye.position.copy(ctl.target).addScaledVector(v(...dir).normalize(),mode==='ship'?1500:mode==='follow'||mode==='gate'?48:460)
 eye.zoom=1;ctl.update();pressed('view',view);lenses()
}
function run(on){
 playing=on;set('play',on?'Ⅱ':'▶');$('play').setAttribute('aria-label',on?'暂停':t===sc.dur?'重播':'播放');cue()
}
function seek(a,pause=true){
 t=clamp(a,0,sc.dur)
 if(pause)run(false)
 s=sc.sample(t)
 if(t>=sc.dur)run(false)
 cue()
}
function mode(id,autoplay=true,a=0,cam='home'){
 sc=scenario(DATA,id)
 if(sc.bypass)choice=id
 gate=sc.front?245:313
 pressed('mode',sc.bypass?'alt':id)
 $('dispatch').hidden=!sc.bypass
 set('branch',sc.front?'X245 前支 ⇄':'X313 中支 ⇄')
 set('altLen',choice==='front'?'395 m':'259 m')
 set('meters',sc.lost?'待援':sc.track.length+' m')
 set('change',sc.lost?'停止派入':sc.direct?'正常':'多走 '+(sc.track.length-216)+' m')
 set('routeText',sc.lost?'X316　→　DC-01 前集结站':'X316　→　动力间')
 set('summary',sc.lost?'AX 与 G01 同时中断。三支共用外廊，前站清点，后站保持接应。':sc.direct?'主轴全段可用。通过 X341–359，在 X524 转入动力间。':
   sc.front?'指定 X245 分流。与中支共用 G01，从 X387 返回，无法绕过外廊全断。':'X341–359 隔离。从 X313 进入右舷 G01，经 X387 回到主轴。')
 $('marks').replaceChildren(...chapters[id].map(([n,title],i)=>{
  const b=document.createElement('button');b.textContent=title
  b.onclick=()=>{seek(n);if(view==='gate'&&sc.bypass){gate=i<3?(sc.front?245:313):387;look('gate')}else if(i===chapters[id].length-1&&!sc.lost&&view!=='ship')look('follow');else if(view==='follow')look('follow')}
  return b
 }))
 $('time').max=sc.dur;$('crewKey').style.setProperty('--line',sc.lost?'var(--amber)':'var(--mint)');$('cargoKey').hidden=!sc.bypass;$('stopKey').hidden=sc.direct
 seek(a,false);run(autoplay);look(cam);gauge()
}
function gauge(){
 width=Number($('width').value)/100
 const {pair,slack,single}=measure(width,DATA.clear),risk=slack<-.00001
 const pc=a=>a/2.9*100+'%'
 $('limit').style.left=pc(DATA.clear);$('teamBar').style.cssText='left:'+pc(.1)+';width:'+pc(.9)
 $('truckBar').style.cssText='left:'+pc(1.1)+';width:'+pc(width)
 $('over').style.cssText='left:'+pc(DATA.clear)+';width:'+pc(Math.max(0,-slack))
 set('widthValue',width.toFixed(2)+' m')
 $('need').replaceChildren('会车需 '+pair.toFixed(2)+' m',Object.assign(document.createElement('b'),{className:risk?'bad':'ok',textContent:(risk?'差 ':'余 ')+Math.abs(Math.round(slack*1000))+' mm'}))
 set('calc','单人 0.90 m，三处各留 0.10 m。单列分时通过，最小余宽 '+Math.round(single*1000)+' mm。')
 $('redKey').hidden=!risk||sc.lost
 set('gauge',sc.lost?'查看封锁门组 ↗':'检查门框净宽 ↗');cue()
}
function actions(){
 const danger=measure(width,DATA.clear).slack<-.00001
 gfx.apply(sc,s,width,danger)
 set('action',s.event);set('stageNo',String(s.step+1).padStart(2,'0')+' / 0'+chapters[sc.id].length)
 $('time').value=t
 const active=s.leaves.findIndex(f=>f>.02)
 const lock=active<0?'':('X'+DATA.links[active>>1]+' · '+(active%2?'B':'A')+' 门 '+Math.round(s.leaves[active]*100)+'%')
 set('traffic',sc.lost?(t>=8?'DC-01 已集结 · 等待接应':'两路封锁 · 未抵达'):s.done?'损管组抵达动力间':lock||(sc.direct?'主轴可用':s.released?'货车已获放行':'货车在 X387 外退让'))
 all('#marks button').forEach((b,i)=>b.classList.toggle('on',s.step===i))
 const focus=s.focus
 if(view==='follow'){
  const aim=v(focus.x,.6,focus.z)
  eye.position.add(aim.clone().sub(ctl.target));ctl.target.copy(aim);ctl.update()
 }
 const {x,z}=focus
 mini.position.set(x+7,8.6,z+9);mini.lookAt(x,.82,z)
 set('feedTag',(focus===s.truck?'货车':'损管组')+'　X'+x.toFixed(1))
 set('live',playing?'同步':'定格')
 const units=(eye.right-eye.left)/eye.zoom/shape.width
 const bar=[.1,.2,.5,1,2,5,10,20,50,100,200,500].filter(a=>a/units<99).at(-1)||.1
 $('ruler').style.width=bar/units+'px';set('ruler',bar+' m')
}
const pool=[]
function labels(){
 const W=shape.width,H=shape.height,small=W<600,occupied=[]
 let count=0
 function pin(text,x,y,z,dy,style='',go,dx=0){
  const p=v(x,y,z).project(eye),u=(1+p.x)*W/2,q=(1-p.y)*H/2
  if(Math.abs(p.x)>.998||Math.abs(p.y)>.995||Math.abs(p.z)>1)return
  if(!pool[count]){
   const b=document.createElement('button'),line=document.createElement('div')
   line.className='stem';$('pins').append(line,b);pool.push({line,b})
  }
  const {b,line}=pool[count]
  if(b.textContent!==text)b.textContent=text
  if(b.className!=='pin '+style)b.className='pin '+style
  b.hidden=false
  const w=b.offsetWidth,h=b.offsetHeight
  let left=clamp(u+dx-w/2,7,W-w-7),top,ok=false
  for(const k of [dy,dy+Math.sign(dy)*33,-dy,-dy*1.7,dy*2.4]){
   top=clamp(q+k-h/2,60,H-h-39)
   if(occupied.every(([a,c,r,d])=>left+w+6<a||left>r+6||top+h+5<c||top>d+5)){ok=true;break}
  }
  if(!ok){b.hidden=true;return}
  occupied.push([left,top,left+w,top+h])
  b.style.transform='translate('+left+'px,'+top+'px)'
  b.onclick=()=>{if(typeof go==='number'){gate=go;look('gate')}else look(go||'follow')}
  const a=left+w*.5-u,c=top+h*.5-q
  line.hidden=false;line.style.width=Math.hypot(a,c)+'px';line.style.transform='translate('+u+'px,'+q+'px) rotate('+Math.atan2(c,a)+'rad)'
  count++
 }
 const deficiency=Math.round(-measure(width,DATA.clear).slack*1000)
 if(view==='ship'){
  pin('05  ·  主轴与右舷外廊',350,5,-10,-86,'gold','home')
  if(!sc.lost)pin('动力间',524,1,8,75,'go','route')
 }else if(view==='gate'){
  pin('X'+gate+'  /  A 门 · 2.13 m',gate,3.8,-4.6,-48,'',gate)
  pin('B 门  /  G01',gate,2.7,-14.2,-41,'',gate)
  pin(sc.lost?'G01 封锁':deficiency>0?'会车差 '+deficiency+' mm':'分时通行',gate,.1,-9.4,57,sc.lost||deficiency>0?'hot':'go','follow')
 }else if(view==='follow'){
  pin(s.focus===s.truck?'反向货车':sc.lost&&t>=8?'DC-01 · 待援':'损管组',s.focus.x,1.85,s.focus.z,-54,sc.lost||s.focus===s.truck?'gold':'go','home')
 }else{
  const full=view==='route'
  if(!full||!small)pin(sc.direct?'AX  /  主轴开放':'AX  /  X341–359 隔离',350,1.8,0,small?44:62,sc.direct?'go':'hot','top')
  if(sc.lost){
   pin('G01 全段封锁',350,2,-18.5,-46,'hot','route')
   pin('DC-01 · 待援',334,1,0,57,'gold','follow',-35)
   pin('DC-02 · 后站',372,1,0,57,'','top',29)
  }else{
   if(!full||!small)pin('X387 · 后支',387,1,-14.2,-47,sc.bypass?'go':'',387)
   pin(sc.front?'X245 · 前支':'X313 · 中支',sc.front?245:313,1,-14.2,-49,sc.bypass?'go':'',sc.front?245:313)
   if(!small&&!full)pin('G01 · 右舷外廊',350,.3,-18.5,-61,'','route')
   if(!small&&!full&&deficiency>0)pin('会车差 '+deficiency+' mm',387,2.8,-4.6,56,'hot',387,13)
  }
  if(full||s.lead.x>399)pin('X524 · 动力间',524,.6,8,46,'','follow')
  if(!small&&!sc.front&&!full&&!sc.lost)pin('X316 · 起点',316,.3,0,46,'','route')
  if(!small&&sc.front&&!sc.lost)pin('X313',313,1,-5,45,'',313)
  if(s.lead.x>401&&!sc.lost&&!full)pin(s.done?'已抵达动力间 ↗':'前往动力间 ↗',391,.4,0,-92,'go','route',-16)
  if(!sc.lost||t<7.6)pin(s.done?'已抵达':'损管组',s.lead.x,2,s.lead.z,-39,'go','follow',small?0:-48)
  if(sc.bypass&&!small)pin(s.released?'反向货车':'货车退让',s.truck.x,1.5,s.truck.z,45,'gold',387,-24)
 }
 for(let i=count;i<pool.length;i++){pool[i].b.hidden=true;pool[i].line.hidden=true}
}
function draw(){
 dirty=false;actions()
 renderer.setScissorTest(false);renderer.setClearColor(0,0);renderer.clear()
 renderer.setScissorTest(true)
 for(const [r,c,m] of [[shape,eye,false],[feed,mini,true]]){
  const a=[r.x,r.y,r.width,r.height]
  renderer.setViewport(...a);renderer.setScissor(...a)
  if(m){renderer.setClearColor(0x102939,1);renderer.clear()}
  gfx.dimension(gate,width,!m&&view==='gate'&&!sc.lost);gfx.levels(!m&&view==='ship');renderer.render(scene,c)
 }
 labels()
}
function loop(now){
 const dt=Math.min(.16,(now-old)/1000);old=now
 if(playing&&!document.hidden)seek(t+dt*speed,false)
 if(dirty)draw()
 requestAnimationFrame(loop)
}
function toggle(){if(t>=sc.dur)seek(0);run(!playing)}
$('play').onclick=toggle;$('restart').onclick=()=>{seek(0);run(true)}
$('speed').onclick=()=>{speed=({1:2,2:4,4:.5,'0.5':1})[speed]||1;set('speed',speed+'×')}
$('time').oninput=e=>seek(+e.target.value)
$('width').oninput=gauge
$('branch').onclick=()=>mode(sc.front?'alt':'front')
$('inspect').onclick=()=>look('follow')
$('gauge').onclick=()=>{gate=sc.front?245:313;look('gate')}
$('reset').onclick=()=>look(view);$('touch').ondblclick=()=>look(view)
for(const [id,f] of [['in',1.32],['out',1/1.32]])$(id).onclick=()=>{eye.zoom=clamp(eye.zoom*f,ctl.minZoom,ctl.maxZoom);eye.updateProjectionMatrix();cue()}
for(const b of all('[data-mode]'))b.onclick=()=>mode(b.dataset.mode==='alt'?choice:b.dataset.mode,true,0,b.dataset.mode==='primary'?'route':'home')
for(const b of all('[data-view]'))b.onclick=()=>{if(b.dataset.view==='gate')gate=s.lead.x>370?387:sc.front?245:313;look(b.dataset.view)}
$('info').onclick=()=>{run(false);$('notes').showModal()}
$('close').onclick=()=>$('notes').close()
window.addEventListener('keydown',e=>{if(e.code==='Space'&&!$('notes').open&&e.target.tagName!=='BUTTON'){e.preventDefault();toggle()}})
function init(){
 const [id,cam,a]=({
  normal:['primary','route',0],fault:['alt','home',1.9],dual:['refuge','home',0],wait:['refuge','home',10],
  ship:['alt','ship',3.5],gate:['alt','gate',3.06],cart:['alt','gate',20.7],front:['front','home',1],
  follow:['alt','follow',3],top:['alt','top',5],full:['alt','route',7]
 })[location.hash.slice(1)]||['alt','home',2.6]
 mode(id,!matchMedia('(prefers-reduced-motion: reduce)').matches&&!['ship','gate','cart','wait'].includes(location.hash.slice(1)),a,cam)
 if(location.hash==='#cart'){gate=387;look(cam)}
}
init();window.addEventListener('hashchange',init)
new ResizeObserver(lenses).observe(document.querySelector('main'))
new ResizeObserver(lenses).observe($('feed'))
$('loading').hidden=true;requestAnimationFrame(loop)
