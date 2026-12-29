import {T} from './equipment.js'
import {OrbitControls} from 'three/addons/controls/OrbitControls.js'
import {roles,plans,views,colors,teams,prefix,eye} from './design.js'
import {build} from './room.js'
const $=id=>document.getElementById(id),get=id=>$(id).getBoundingClientRect(),V=(...v)=>new T.Vector3(...v)
const list=['R','A','B','C','all'],titles=['现役','A 直列','B 环抱','C 挑空','四案同屏'],cams=Object.keys(views)
const line=['<span class="long">舰桥</span>','<span class="long">阶梯</span>','<span class="long">阶梯</span>','<span class="long">双层</span>','']
const scenes={},canvas=$('canvas'),stage=$('stage')
const state={number:true,crew:false,holo:false,path:false}
let mode='B',view='iso',job=-1,renderer,width,height,orbit,frame,panels=[],ready=false
const toggle=(id,b)=>$(id).setAttribute('aria-pressed',b)
const go=(m,v,j=-1)=>{let h='#'+m+'/'+(j>=0?'job/'+j:v);if(location.hash===h)setup();else location.hash=h}
const prior=()=>go(mode,view)
const select=i=>go(mode,'iso',i)
const mark=(p,i)=>{Array.from($(p).children).forEach((n,k)=>n.setAttribute('aria-pressed',k===i))}
function button(p,s,fn){
 const b=document.createElement('button');b.innerHTML=s;b.onclick=fn;$(p).appendChild(b);return b
}
list.forEach((k,i)=>button('plans',titles[i]+line[i],()=>go(k,view,k!=='R'&&k!=='all'?job:-1)))
cams.forEach(v=>button('views',views[v],()=>go(mode,v)))
for(const r of roles){
 const b=button('jobs','<b>'+prefix(r.i)+'</b>'+r.name,()=>select(r.i))
 b.style.setProperty('--team',colors[r.team]);b.title=r.tool
}
function describe(){
 const all=mode==='all',r=roles[job],p=plans[mode]
 mark('plans',list.indexOf(mode));mark('views',r?-1:cams.indexOf(view));mark('jobs',job)
 $('panel').hidden=mode==='R'||all
 $('copy').innerHTML=all?'<div class="en">01 — 04　/　同一观察位</div><h2>四案对照</h2><p>切换下方视角同步查看。点画面左上方的标题，进入单案。剖视各自适配高度。</p>'+list.slice(0,4).map(k=>'<div class="compare"><button data-plan="'+k+'">'+(k==='R'?'现役':k)+'　'+plans[k][0]+' ↗</button><p>'+plans[k][2]+'</p></div>').join(''):
 '<div class="en">'+(mode==='R'?'IN SERVICE':'OPTION　'+mode)+'　/　'+p[1]+'</div><h2>'+p[0]+'</h2><p>'+p[2]+'</p><div class="tags"><span class="tag">'+p[3]+'</span><span class="tag">'+p[4]+'</span></div>'
 document.querySelectorAll('[data-plan]').forEach(b=>b.onclick=()=>go(b.dataset.plan,view))
 $('detail').style.setProperty('--team',r?colors[r.team]:'#8addf5')
 $('detail').innerHTML=r?'<strong>'+prefix(job)+'　'+r.name+'　·　'+teams[r.team][0]+'</strong><p>'+r.tool+'<br>'+r.job+'</p>':'<strong>仪器与个人界面</strong><p>实体仪表保留告警与硬件控制。完整数据计划在靠近并主动操作后显示。模型仅供评审。</p>'
 if(r){
  button('detail','‹ 上一席',()=>select((job+15)%16));button('detail','下一席 ›',()=>select((job+1)%16));button('detail','返回布局',prior)
 }
 const text=mode==='R'?'按原模型取景，隐藏顶板便于审阅。L01 闭门穿越仍待修复。':mode==='C'?'下层与双井之间未接通。13 米高差、跨舱开孔和烟气分隔待核，不能放行。':'开通路看绿、金双线与 B 案紫色应急支线。两路仍汇合于 X100。L01 闭门穿越与 PM-E 可达性优先复核。'
 $('limits').innerHTML='<b>待验　/　无传送往返</b><p>'+text+'</p><p>16 席为编制容量。现役仍为舰长及 12 名舰员。六人坐姿只作尺度示意。</p>'
 $('legend').textContent=all?'':r?prefix(job)+'　'+r.name+'　 /　'+r.code:({top:'↑ 舰首　 /　 18 × 23 m',iso:'舰首向前　 ·　 可旋转',cut:'沿中线剖开　 /　 舰首 →',crew:'舰员站姿　 ·　 眼高 1.65 m',capt:'舰长落座　 ·　 眼高 1.18 m'})[view]
 $('hint').textContent=all?'点标题放大方案　·　1–5 切换视角':r?'拖动旋转　·　← → 换席　·　Esc 返回':view==='crew'||view==='capt'?'拖动转头　·　滚轮变焦　·　R 复位':'拖动旋转　·　滚轮 / 双指缩放　·　F2 专注'
 $('section').textContent=all||r?'':view==='cut'?mode==='C'?'上层 6 席　 /　 中心高差 13 m　 /　 下层 10 席':mode==='R'?'原甲板　±0.00 m　 ·　 舰长席与双环投影':'指挥 +0.40　 /　 中排 +0.20　 /　 航行 ±0.00 m':state.path&&mode!=='C'&&mode!=='R'?'坡道 1∶12　 ·　 绕行外廊至双井　 ·　 非撤离许可':''
 for(const k in state){
  $(k).disabled=mode==='R'||(k==='path'||k==='holo')&&mode==='C'||k==='number'&&(all||r||!['iso','top'].includes(view))||k==='path'&&!!r
  toggle(k,!$(k).disabled&&state[k])
 }
}
const clip=new T.Plane(V(-1,0,0),0)
function viewport(k,n){
 const m=scenes[k]??=build(k),all=mode==='all',w=width/(all?2:1),h=height/(all?2:1),x=(n%2)*w,y=Math.floor(n/2)*h,a=w/h
 const inside=job>=0||['crew','capt'].includes(view),cut=view==='cut'&&!inside
 m.slice.visible=cut;m.roof.visible=inside;m.hide.forEach(o=>o.visible=inside);m.space.visible=inside
 m.people.visible=state.crew
 m.actors.forEach(o=>o.obj.visible=o.i!==job)
 m.holo.visible=state.holo;m.paths.visible=state.path&&job<0
 const v=m.positions[job]
 let c,target,campos,aim
 if(v){
  const local=(u,y,z)=>V(v.x+u*Math.cos(v.yaw)+z*Math.sin(v.yaw),v.y+y,v.z+z*Math.cos(v.yaw)-u*Math.sin(v.yaw))
  target=local(0,.935,-.731);campos=local(.55,1.88,.651)
  c=new T.PerspectiveCamera(Math.max(53,2*Math.atan(.929/a/1.59)*180/Math.PI),a,.018,225)
  c.position.copy(campos);c.lookAt(target)
 }else if(inside){
  const cap=view==='capt'
  campos=V(...eye(k,cap));aim=cap&&k!=='R'?m.positions[14].yaw:0
  c=new T.PerspectiveCamera(Math.max(cap?69:56,2*Math.atan((cap?1.26:1.285)/a)*180/Math.PI),a,.023,250)
  c.position.copy(campos);c.rotation.order='YXZ';c.rotation.set(cap?-.149:-.084,aim,0)
  target=campos.clone().add(c.getWorldDirection(V()))
 }else{
  const top=view==='top',tall=k==='C'&&!top
  let hgt=cut?Math.max(tall?22.5:6.05,26/a):top?Math.max(25.8,20.6/a):Math.max(tall?30.8:24.1,31.7/a)
  c=new T.OrthographicCamera(-a*hgt/2,a*hgt/2,hgt/2,-hgt/2,.04,240)
  target=V(0,tall?-5.5:1.15,11.5)
  if(top){c.up.set(0,0,-1);target.y=0}
  c.position.copy(target).add(top?V(0,62,0):cut?V(65,0,0):V(23,39,46))
  c.lookAt(target)
 }
 c.updateMatrixWorld()
 const tags=[]
 if(!all&&job<0&&state.number&&['iso','top'].includes(view)){
  for(const r of m.positions){
   if(k==='C'&&r.i<10&&(view!=='top'||Math.abs(r.x)>4.8))continue
   const b=button('labels',prefix(r.i),()=>select(r.i));b.title=r.name+' · '+r.tool;b.setAttribute('aria-label',r.name+'设备近景');b.className='pin';b.style.setProperty('--team',colors[r.team])
   tags.push([b,V(r.x,r.y+1.54,r.z)])
  }
 }
 if(all){
  let b=button('tiles','<b>'+(k==='R'?'现役':k)+'</b>　'+plans[k][0]+'<span>'+plans[k][3]+'</span>',()=>go(k,view))
  b.className='tile';b.style.left=x+8+'px';b.style.top=y+8+'px'
 }else if(!inside||v){
  orbit=new OrbitControls(c,canvas);orbit.target.copy(target);orbit.enablePan=true
  orbit.minDistance=.34;orbit.maxDistance=inside?10:160;orbit.minZoom=.48;orbit.maxZoom=8
  orbit.maxPolarAngle=Math.PI*.497;orbit.enableRotate=!cut
  if(cut)orbit.maxPolarAngle=Math.PI/2
  orbit.update();orbit.addEventListener('change',queue)
 }
 return {m,c,x,y,w,h,cut,tags,aim,init:c.fov}
}
function render(){
 frame=0
 renderer.setScissorTest(false);renderer.setViewport(0,0,width,height);renderer.clear()
 renderer.setScissorTest(true)
 for(const {m,c,x,y,w,h,cut,tags} of panels){
  renderer.setViewport(x,height-y-h,w,h);renderer.setScissor(x,height-y-h,w,h)
  renderer.clippingPlanes=cut?[clip]:[]
  renderer.render(m.scene,c)
  for(const [b,p]of tags){
   const v=p.clone().project(c);b.style.left=w*(v.x+1)/2+'px';b.style.top=h*(1-v.y)/2+'px'
   b.hidden=Math.abs(v.x)>.98||Math.abs(v.y)>.98||Math.abs(v.z)>1
  }
 }
 stage.dataset.shot=mode+'/'+(job>=0?'job/'+job:view)
 $('loading').hidden=true;ready=true
}
function queue(){if(!frame)frame=requestAnimationFrame(render)}
function setup(){
 if(!renderer)return
 let [m,v,i]=location.hash.slice(1).split('/')
 mode=list.includes(m)?m:'B';view=cams.includes(v)?v:'iso'
 job=mode!=='all'&&mode!=='R'&&v==='job'&&/^([0-9]|1[0-5])$/.test(i)?+i:-1
 orbit?.dispose();orbit=null
 $('tiles').replaceChildren();$('labels').replaceChildren()
 stage.classList.toggle('multi',mode==='all')
 describe();width=stage.clientWidth;height=stage.clientHeight
 if(!width||!height)return
 renderer.setPixelRatio(Math.min(devicePixelRatio,1.75,2400/Math.max(width,height)));renderer.setSize(width,height,false)
 panels=(mode==='all'?list.slice(0,4):[mode]).map(viewport)
 queue()
}
function focus(){
 const f=document.body.classList.toggle('full')
 $('focus').textContent=f?'↙ 返回':'⛶ 专注'
 if(f)window.scrollTo(0,0)
 setup()
}
$('reset').onclick=setup;$('focus').onclick=focus
for(const k in state)$(k).onclick=()=>{state[k]=!state[k];setup()}
window.addEventListener('keydown',e=>{
 if(e.ctrlKey||e.altKey||e.metaKey)return
 if(e.key==='F2'){e.preventDefault();focus()}
 if(e.key.toLowerCase()==='r')setup()
 if(e.key==='Escape'){if(document.body.classList.contains('full'))focus();else if(job>=0)prior()}
 if(job>=0&&['ArrowLeft','ArrowRight'].includes(e.key)){e.preventDefault();select((job+(e.key==='ArrowLeft'?15:1))%16)}
 if(/^[1-5]$/.test(e.key))go(mode,cams[e.key-1])
})
let drag
canvas.onpointerdown=e=>{
 if(!orbit&&panels[0]?.aim!==undefined){drag=[e.clientX,e.clientY];canvas.setPointerCapture(e.pointerId)}
}
canvas.onlostpointercapture=()=>drag=null
canvas.onpointermove=e=>{
 if(!drag)return
 for(const {c}of panels){
  c.rotation.y+=(e.clientX-drag[0])*.004
  c.rotation.x=T.MathUtils.clamp(c.rotation.x+(e.clientY-drag[1])*.004,-1.3,1.3)
 }
 drag=[e.clientX,e.clientY];queue()
}
canvas.addEventListener('wheel',e=>{
 if(!orbit&&panels[0]?.aim!==undefined){
  e.preventDefault()
  for(const {c,init}of panels){c.fov=T.MathUtils.clamp(c.fov+e.deltaY*.065,27,init+12);c.updateProjectionMatrix()}
  queue()
 }
},{passive:false})
function fallback(t){$('loading').hidden=false;$('message').textContent=t+'。可打开下方图册查看四案和岗位特写。'}
canvas.addEventListener('webglcontextlost',e=>{e.preventDefault();fallback('三维显示中断')})
canvas.addEventListener('webglcontextrestored',()=>{setup()})
try{
 renderer=new T.WebGLRenderer({canvas,antialias:true,alpha:true,powerPreference:'low-power',preserveDrawingBuffer:true})
 renderer.setClearColor(0,0);renderer.autoClear=false
 setup();window.addEventListener('hashchange',setup)
 new ResizeObserver(()=>{if(stage.clientWidth!==width||stage.clientHeight!==height)setup()}).observe(stage)
}catch(e){console.error(e);fallback('当前设备未能启用 WebGL 2')}
