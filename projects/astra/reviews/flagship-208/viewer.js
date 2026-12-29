import {T} from '../command-207/equipment.js'
import {OrbitControls} from 'three/addons/controls/OrbitControls.js'
import {roles,plans,views,colors,teams,prefix,eye,levels} from './design.js'
import {build} from './room.js'
const $=id=>document.getElementById(id),V=(...v)=>new T.Vector3(...v)
const list=['B','B+','D','all'],titles=['B 环抱','B+ 分层','D 旗舰','三案同屏'],cams=Object.keys(views)
const line=['<span class="long">浅阶</span>','<span class="long">指挥</span>','<span class="long">大厅</span>','']
const interior=v=>!['iso','top','cut'].includes(v)
const scenes={},canvas=$('canvas'),stage=$('stage')
const state={number:true,crew:true,holo:false,path:false,wire:false,alert:false}
let mode='D',view='hall',job=-1,renderer,width,height,orbit,frame,panels=[],ready=false
const toggle=(id,b)=>$(id).setAttribute('aria-pressed',b)
const go=(m,v,j=-1)=>{let h='#'+m+'/'+(j>=0?'job/'+j:v);if(location.hash===h)setup();else location.hash=h}
const prior=()=>go(mode,view)
const select=i=>go(mode,'iso',i)
const mark=(p,i)=>{Array.from($(p).children).forEach((n,k)=>n.setAttribute('aria-pressed',k===i))}
function button(p,s,fn){
 const b=document.createElement('button');b.innerHTML=s;b.onclick=fn;$(p).appendChild(b);return b
}
list.forEach((k,i)=>button('plans',titles[i]+line[i],()=>go(k,view,k!=='all'?job:-1)))
cams.forEach(v=>button('views',views[v],()=>go(mode,v)))
for(const r of roles){
 const b=button('jobs','<b>'+prefix(r.i)+'</b>'+r.name,()=>select(r.i))
 b.style.setProperty('--team',colors[r.team]);b.title=r.tool
}
function describe(){
 const all=mode==='all',r=roles[job],p=plans[mode]
 mark('plans',list.indexOf(mode));mark('views',r?-1:cams.indexOf(view));mark('jobs',job)
 $('panel').hidden=all
 $('copy').innerHTML=all?'<div class="en">01 — 03　/　同步观察</div><h2>三案对照</h2><p>切换下方视角同步查看。点画面左上方的标题，进入单案。全景按取景框适配，剖面同尺度。</p>'+list.slice(0,3).map(k=>'<div class="compare"><button data-plan="'+k+'">'+k+'　'+plans[k][0]+' ↗</button><span class="mm">'+plans[k][3]+'</span><p>'+plans[k][2]+'</p></div>').join(''):
 '<div class="en">'+('OPTION　'+mode)+'　/　'+p[1]+'</div><h2>'+p[0]+'</h2><p>'+p[2]+'</p><div class="tags"><span class="tag">高差 '+p[3]+'</span><span class="tag">'+p[4]+'</span></div>'
 document.querySelectorAll('[data-plan]').forEach(b=>b.onclick=()=>go(b.dataset.plan,view))
 $('detail').style.setProperty('--team',r?colors[r.team]:'#8addf5')
 $('detail').innerHTML=r?'<strong>'+prefix(job)+'　'+r.name+'　·　'+teams[r.team][0]+'</strong><p>'+r.tool+'<br>'+r.job+'</p>':''
 if(r){
  button('detail','‹ 上一席',()=>select((job+15)%16));button('detail','下一席 ›',()=>select((job+1)%16));button('detail','返回布局',prior)
 }
 const warning=mode==='D'?'橙框标出下挖与升顶范围。初筛避开两舷线束，仍与原舰首表面相交，需重做承力与气密设计。':mode==='B+'?'0.60 米高台仍在原外框内。两侧外廊经过封堵和线束，推车净宽不足。':mode==='B'?'沿用 2.07 原模型。检修占位加回后，外侧通路须再设计。':'保留独立任务层。高差按航行席到舰长席的脚下甲板计算。'
 $('limits').innerHTML='<b>评审边界　/　尚未放行</b><p>'+warning+'</p><p>两井共用 X100。L01 穿门未修，PM-E 操作和担架转运待验证。六人仅示意尺度。</p>'
 const label={side:'侧廊斜看　/　指挥高差',hall:'舰首全景　/　高位观察',top:'↑ 舰首　/　18 × 23 m',iso:'斜俯　/　可旋转',cut:'中线侧剖　/　舰首 →',crew:'入口站姿　/　1.65 m',capt:'舰长落座　/　1.18 m',reverse:'航行区回望　/　站姿',flight:'导航官落座　/　1.18 m'}
 $('legend').classList.toggle('drill',state.alert&&mode!=='B')
 $('legend').textContent=all?'':r?prefix(job)+'　'+r.name+'　 /　'+r.code:state.alert&&mode!=='B'?'隔离演练　/　仅显示模拟':label[view]
 $('hint').textContent=all?'':r?'拖动旋转　·　← → 换席　·　Esc 返回':interior(view)?'拖动转头　·　滚轮变焦　·　F2 专注':view==='cut'?'金色甲板　·　青色眼高　·　滚轮缩放':'拖动旋转　·　双指缩放　·　R 复位'
 const t=levels[mode]
 const height=y=>(y===0?'±0.00':(y>0?'+':'')+y.toFixed(2))
 $('section').textContent=all||r?'':view==='cut'?'指挥 '+height(t[3])+'　/　综合 '+height(t[1])+'　/　航行 '+height(t[0])+' m':state.wire?mode==='D'?'红色为既有封堵　·　橙框为候选改造范围':'红色为既有封堵与线束占位':state.path?'绿 / 金　左右试走线　·　青色　前区接驳':''
 for(const k in state){
  $(k).disabled=k==='number'&&(all||!!r||!['iso','top'].includes(view))||['path','wire'].includes(k)&&!!r||k==='alert'&&mode==='B'
  toggle(k,!$(k).disabled&&state[k])
 }
}
const clip=new T.Plane(V(-1,0,0),0)
function viewport(k,n){
 const m=scenes[k]??=build(k),all=mode==='all',inside=job>=0||interior(view),cut=view==='cut'&&!inside
 const columns=all&&['top','iso'].includes(view)&&width/height>.98
 const stacked=all&&!columns
 const w=all&&columns?width/3:width,h=stacked?height/3:height
 const x=columns?w*n:0,y=stacked?n*h:0,a=w/h
 if(n>0&&all){
  const el=document.createElement('div');el.className='gridline'
  el.style.cssText='top:'+y+'px;left:'+x+'px;width:'+(columns?1:w)+'px;height:'+(columns?h:1)+'px'
  $('tiles').appendChild(el)
 }
 m.wire.visible=state.wire&&job<0
 for(const d of m.dials)d.surface.material=d.materials[state.alert?1:0]
 for(const [j,o] of m.signals.entries())o.color.setHex(state.alert?(j%2?0xff4e23:0xff7c48):(j%2?0xffa34b:0x63c6ff))
 m.slice.visible=cut;m.roof.visible=inside;m.hide.forEach(o=>o.visible=inside);m.space.visible=inside
 m.people.visible=state.crew
 m.actors.forEach(o=>o.obj.visible=o.i!==job&&!(view==='flight'&&o.i===1))
 m.holo.visible=state.holo;m.paths.visible=state.path&&job<0
 const v=m.positions[job]
 let c,target,campos,aim
 if(v){
  const local=(u,y,z)=>V(v.x+u*Math.cos(v.yaw)+z*Math.sin(v.yaw),v.y+y,v.z+z*Math.cos(v.yaw)-u*Math.sin(v.yaw))
  target=local(0,.935,-.731);campos=local(.55,1.88,.651)
  c=new T.PerspectiveCamera(Math.max(53,2*Math.atan(.929/a/1.59)*180/Math.PI),a,.018,225)
  c.position.copy(campos);c.lookAt(target)
 }else if(inside){
  const side=view==='side',cap=view==='capt'||view==='flight',front=view==='reverse',hall=view==='hall'
  const y=levels[k][0]
  campos=side?V(-6.65,2.82,14.59):hall?V(.0,2.73,16.29):front?V(0,y+1.65,2.67):V(...eye(k,view))
  const hfov=hall?1.10:front?.97:cap?1.12:.99
  const min=hall?54:front?54:cap?64:50
  const fov=all&&a>2.35?Math.max(hall?31:cap?36:29,2*Math.atan(1.39/a)*180/Math.PI):Math.min(106,Math.max(min,2*Math.atan(hfov/a)*180/Math.PI))
  c=new T.PerspectiveCamera(fov,a,.023,220)
  c.position.copy(campos);c.rotation.order='YXZ'
  aim=side?-.784:front?Math.PI:hall?0:cap?m.positions[view==='capt'?14:1].yaw:0
  c.rotation.set(side?-.30:hall?-.209:front?(k==='D'?.146:.04):cap?(view==='capt'?-.143:.036):-.078,aim,0)
  target=campos.clone().add(c.getWorldDirection(V()))
 }else{
  const top=view==='top'
  let hgt=cut?Math.max(9.30,26/a):top?Math.max(26.6,20.6/a):Math.max(25.6,31.6/a)
  c=new T.OrthographicCamera(-a*hgt/2,a*hgt/2,hgt/2,-hgt/2,.04,240)
  target=V(0,cut?1.83:1.20,11.5)
  if(top){c.up.set(0,0,-1);target.y=0}
  c.position.copy(target).add(top?V(0,62,0):cut?V(65,0,0):V(19,41,47))
  c.lookAt(target)
 }
 c.updateMatrixWorld()
 const tags=[]
 if(!all&&job<0&&state.number&&['iso','top'].includes(view)){
  for(const r of m.positions){
   const b=button('labels',prefix(r.i),()=>select(r.i));b.title=r.name+' · '+r.tool;b.setAttribute('aria-label',r.name+'设备近景');b.className='pin';b.style.setProperty('--team',colors[r.team])
   tags.push([b,V(r.x,r.y+1.54,r.z)])
  }
 }
 if(all){
  let b=button('tiles','<b>'+k+'</b>　'+plans[k][0]+'<span>'+plans[k][3]+'</span>',()=>go(k,view))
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
 if(m==='BP'||m==='B%2B')m='B+';mode=list.includes(m)?m:'D';view=cams.includes(v)?v:'hall'
 job=mode!=='all'&&v==='job'&&/^([0-9]|1[0-5])$/.test(i)?+i:-1
 orbit?.dispose();orbit=null
 $('tiles').replaceChildren();$('labels').replaceChildren()
 stage.classList.toggle('multi',mode==='all')
 describe();width=stage.clientWidth;height=stage.clientHeight
 if(!width||!height)return
 renderer.setPixelRatio(Math.min(devicePixelRatio,1.75,2400/Math.max(width,height)));renderer.setSize(width,height,false)
 panels=(mode==='all'?list.slice(0,3):[mode]).map(viewport)
 queue()
}
function focus(){
 const f=document.body.classList.toggle('full')
 $('focus').textContent=f?'↙ 返回':'⛶ 专注'
 if(f)window.scrollTo(0,0)
 setup()
}
$('reset').onclick=setup;$('focus').onclick=focus
for(const k in state)$(k).onclick=()=>{
 state[k]=!state[k]
 if(state[k]&&(k==='wire'||k==='path')){
  state.number=false
  if(interior(view)){go(mode,k==='wire'?'iso':'top');return}
 }
 if(k==='alert'&&state[k]&&!interior(view)){go(mode,'hall');return}
 setup()
}
window.addEventListener('keydown',e=>{
 if(e.ctrlKey||e.altKey||e.metaKey)return
 if(e.key==='F2'){e.preventDefault();focus()}
 if(e.key.toLowerCase()==='r')setup()
 if(e.key==='Escape'){if(document.body.classList.contains('full'))focus();else if(job>=0)prior()}
 if(job>=0&&['ArrowLeft','ArrowRight'].includes(e.key)){e.preventDefault();select((job+(e.key==='ArrowLeft'?15:1))%16)}
 if(/^[1-9]$/.test(e.key))go(mode,cams[e.key-1])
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
function fallback(t){$('loading').hidden=false;$('message').textContent=t+'。可打开下方图册查看三案和岗位特写。'}
canvas.addEventListener('webglcontextlost',e=>{e.preventDefault();fallback('三维显示中断')})
canvas.addEventListener('webglcontextrestored',()=>{setup()})
try{
 renderer=new T.WebGLRenderer({canvas,antialias:true,alpha:true,powerPreference:'low-power',preserveDrawingBuffer:true})
 renderer.setClearColor(0,0);renderer.autoClear=false
 setup();window.addEventListener('hashchange',setup)
 new ResizeObserver(()=>{if(stage.clientWidth!==width||stage.clientHeight!==height)setup()}).observe(stage)
}catch(e){console.error(e);fallback('当前设备未能启用 WebGL 2')}
