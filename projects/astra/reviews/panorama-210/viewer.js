import {T,box,pane,group} from '../command-207/equipment.js'
import {OrbitControls} from 'three/addons/controls/OrbitControls.js'
import {build} from '../flagship-208/room.js'
import {eye,roles,teams,colors,prefix} from '../flagship-208/design.js'
import {center,wall,faceX,faceY,faceZ,frame,drawer} from '../bulkhead-209/spec.js'
import {assembly,detail,remote,replay} from './assembly.js'
import {controls} from './control.js'

const $=id=>document.getElementById(id),V=(...a)=>new T.Vector3(...a), clamp=T.MathUtils.clamp
const stage=$('stage'),canvas=$('canvas'),modes=['D+','D++','wipe','all']
const names=['D+ 原稿','D++ 全景','滑动对照','双画面对照']
const views={
 capt:['舰长落座','坐姿眼高 1.18 m','同一座椅、朝向与投影。看顶部状态条、中央前窗和下方投影座的相对位置。'],
 hall:['大厅纵深','轴线高位 · 舰首方向','看环灯、上层指挥席、中层两翼、下沉航行区和前窗组成的连续纵深。两版甲板高差均为 1.50 米。'],
 front:['前窗近景','前缘 · 三段装甲','各段均可单独闭合。外板收纳在前窗上、下装甲盒中。关闭用于保护，不能封堵破口。'],
 port:['舰长看左','舰长视点 · 左舷','从舰长原坐姿向左转。两版的轨道图中心相对舰首向左约 35°。两案舷壁屏位置一致。'],
 star:['舰长看右','舰长视点 · 右舷','从舰长原坐姿向右转。两版的舰况图中心相对舰首向右约 42°，常用告警仍需前方复示。'],
 left:['左舷近景','左舷 · 航迹与目标','从左舷前部斜看轨道图、端框、灯带和检修边缘。检修范围开关显示前抽 0.24 米的假设包络。'],
 right:['右舷近景','右舷 · 能源与舰况','对照舰体双环、供电、热控与舱压显示。开启隔离演练只切换示意图和灯光。'],
 side:['侧廊','斜看三级工作区','观察大屏退入墙面后，靠窗一端的收边和两翼视线。两侧窗与壁屏之间保留端框。'],
 reverse:['回望','航行区回望指挥台','站在下沉区面向舰长，检查两翼台阶和指挥层级。'],
 flight:['导航席','前排坐姿 · 眼高 1.18 m','前排看壁屏须大幅侧转。高频信息应留在岗位仪表，紧急信息同步至前方。'],
 crew:['舰员入口','入口站姿 · 眼高 1.65 m','从入口看指挥席背面，左右通路与原 D 保持一致。'],
 top:['俯视','舰首朝上 · 18 × 23 m','查看舷壁大屏、翼侧坡道与外侧检修带的关系。通路仅为静态样线，尚未完成实走。'],
 iso:['斜俯','斜俯 · 屋顶隐藏','拖动旋转，滚轮缩放。结构开关显示原封堵、下沉与拱顶范围。绿色和金色为两侧路径。'],
 cut:['侧剖','中线剖面 · 舰首向右','观察装甲盒相对中央前窗和三级甲板的高度。金线为地板轮廓，青线为水平参考线。'],
 rig:['窗组分解','分层示意 · 纵向间距放大','由舱内向外依次为蓝色内承压层、绿色外承压层和橙色装甲组。为便于观察，层距拉开、盒盖隐藏。拖动旋转。'],
 lock:['双闸回放','前部为舰桥 · 后部通往 X100','橙色为受损侧闸，青色为安全侧闸，金色为单人样点。色面高度表示闭合比例。按现役缓冲舱模型回放 20 秒，单人入井前结束。'],
}
const keys=Object.keys(views),models={},state={crew:true,holo:false,alert:false,path:false,wire:false,number:false,service:false}
let mode='D++',view='capt',job=-1,W,H,renderer,orbit,panels=[],cam,aim,fov,frameId,drag,zoom=0,rotX=0,rotY=0
let split=.5,hasContext=false
const pressed=(el,b)=>el.setAttribute('aria-pressed',String(b))
const mark=(id,i)=>Array.from($(id).children).forEach((b,n)=>pressed(b,n===i))
const multi=()=>mode==='all'||mode==='wipe'
const room=()=>job<0&&!['top','iso','cut','rig','lock'].includes(view)
function button(id,html,fn){
 const b=document.createElement('button');b.innerHTML=html;b.onclick=fn;$(id).appendChild(b);return b
}
function go(m,v,j=-1){
 if(['rig','lock'].includes(v)){if(m!=='D++'&&v===view)v='capt';else m='D++'}
 const h='#'+m+'/'+(j>=0?'job/'+j:v)
 if(h===location.hash)readHash()
 else location.hash=h
}
modes.forEach((m,i)=>button('plans',names[i],()=>go(m,view,job)))
keys.forEach(v=>button('views',views[v][0],()=>go(mode,v)))
function select(i){go(mode,view,i);stage.scrollIntoView({block:'nearest'})}
for(const r of roles){
 const b=button('jobs','<b>'+prefix(r.i)+'</b>'+r.name,()=>select(r.i))
 b.title=r.tool;b.style.setProperty('--team',colors[r.team])
}
function annotate(){
 mark('plans',modes.indexOf(mode));mark('views',job<0?keys.indexOf(view):-1);mark('jobs',job)
 const r=roles[job],delta=mode!=='D+'
 $('detail').textContent=''
 if(r){
  $('detail').innerHTML='<strong>'+r.name+'　·　'+teams[r.team][0]+'</strong><p>'+r.tool+'　'+r.job+'</p>'
  button('detail','‹ 上一席',()=>select((job+15)%16));button('detail','下一席 ›',()=>select((job+1)%16));button('detail','返回俯视',()=>go(mode,'top'))
 }
 const note=multi()?['D+ 与 D++　/　同镜头','两版共用相机与眼点。'+(mode==='wipe'?'拖动圆柄比较前窗。':'拖动转头，点击画面标签展开。')+'装甲只在 D++ 侧动作。']:
 delta?['D++　/　三段式观察窗','中央 9 米，两侧各 2.4 米。设两道 0.30 米分隔框。舰长眼点不动，名义水平开口角合计约 53°。']:
 ['D+　/　原舷壁布局','2.09 原评审稿。中央窗约 5.4 米，舰长眼点水平开口约 22°。两侧态势屏和各岗位原位保留。']
 $('note').innerHTML='<h2>'+note[0]+'</h2><p>'+note[1]+'</p>'
 $('guide').textContent=r?r.name+'　·　'+r.tool+'。'+r.job:state.service&&delta?'青色为屏框，琥珀色为假设前抽检修范围。不得占用坡道。人员站位、吊具及双向通行需另行验证。':views[view][2]
 $('tag').textContent=(state.alert?'隔离演练　·　':'')+(r?r.name+'　/　'+r.code:state.service&&delta?'检修前抽　0.24 m':views[view][1])
 $('tag').classList.toggle('alarm',state.alert)
 $('hint').textContent=mode==='wipe'?'拖动圆柄对照　·　R 复位':r?'← → 换席　·　Esc 返回':room()?'拖动转头　·　滚轮缩放　·　F2 专注':'拖动模型　·　滚轮缩放'
 for(const k of Object.keys(state)){
  $(k).disabled=(k==='number'&&(multi()||!!r||!['iso','top'].includes(view)))||(['path','wire','service'].includes(k)&&!!r)||(k==='service'&&mode==='D+')
  pressed($(k),!$(k).disabled&&state[k])
 }
 $('seam').hidden=mode!=='wipe'
}
function model(k){
 // Prime original material order even when D+ is visited first.
 if(k==='D+'&&!models.D)models.D=build('D',false)
 if(k==='D++'&&!models['D+'])model('D+')
 if(models[k])return models[k]
 const m=build('D',true,k==='D++')
 if(k==='D++'){m.shield=assembly(m.scene);m.lock=replay(m.scene)}
 m.service=group(m.scene)
 for(const d of [-1,1]){
  for(const [a,b,color] of [[frame.inner,frame.outer,0x58e4f3],[frame.inner-drawer,frame.inner,0xffb455]]){
   const mesh=box(m.service,pane(color,.21),d*(a+b)/2,faceY,faceZ,b-a,frame.high-frame.low,frame.end-frame.start)
   const lines=new T.LineSegments(new T.EdgesGeometry(mesh.geometry),new T.LineBasicMaterial({color}))
   mesh.add(lines)
  }
 }
 m.scene.updateMatrixWorld(true)
 for(const [i,d]of [-1,1].entries()){
  const o=m.dials[i].surface
  if(o.getWorldPosition(V()).distanceTo(V(...center(d,true)))>.00001)throw Error('屏坐标不符')
  if(o.getWorldDirection(V()).distanceTo(V(-d,0,0))>.00001)throw Error('屏法线不符')
 }
 models[k]=m;return m
}
function applyState(m){
 for(const d of m.dials)d.surface.material=d.materials[state.alert?1:0]
 for(const [j,o] of m.signals.entries())o.color.setHex(state.alert?(j%2?0xff4e23:0xff7c48):(j%2?0xffa34b:0x63c6ff))
 const inside=room()||job>=0
 m.slice.visible=view==='cut'&&!inside;m.roof.visible=inside;m.space.visible=inside;m.people.visible=state.crew
 m.actors.forEach(o=>o.obj.visible=o.i!==job&&!(view==='flight'&&o.i===1))
 m.holo.visible=state.holo;m.paths.visible=state.path&&job<0;m.wire.visible=state.wire&&job<0;m.service.visible=state.service&&job<0
}
const clipping=new T.Plane(V(-1,0,0),0)
const cameraFov=(a,min,hf)=>Math.min(106,Math.max(min,2*Math.atan(hf/a)*180/Math.PI))
function camera(a,m){
 let c,target
 if(view==='rig'||view==='lock'){
  const rig=view==='rig'
  const hgt=rig?Math.max(8.95,19/a):Math.max(10.2,22.1/a)
  target=rig?V(0,1.62,-.59):V(0,1.1,16.97)
  c=new T.OrthographicCamera(-a*hgt/2,a*hgt/2,hgt/2,-hgt/2,.04,240)
  c.position.copy(target).add(rig?V(17,17,37):V(8,39,-19))
  c.lookAt(target)
 }else if(job>=0){
  const v=m.positions[job],local=(u,y,z)=>V(v.x+u*Math.cos(v.yaw)+z*Math.sin(v.yaw),v.y+y,v.z+z*Math.cos(v.yaw)-u*Math.sin(v.yaw))
  target=local(0,.935,-.731)
  c=new T.PerspectiveCamera(Math.max(53,2*Math.atan(.929/a/1.59)*180/Math.PI),a,.018,225)
  c.position.copy(local(.55,1.88,.651));c.lookAt(target)
 }else if(room()){
  const side=view==='side',cap=view==='capt'||view==='flight',front=view==='reverse',hall=view==='hall'
  const close=view==='left'||view==='right',turn=view==='port'||view==='star',d=view==='left'||view==='port'?-1:1
  const pos=close?V(3.97*d,1.44,5.27):turn?V(...eye('D','capt')):side?V(-6.65,2.82,14.59):hall?V(0,2.73,16.29):front?V(0,.15,2.67):V(...eye('D',view))
  const hf=close?.73:turn?.81:hall?1.10:front?.97:cap?1.12:.99
  const min=close?42:turn?51:hall||front?54:cap?64:50
  fov=mode==='all'&&a>2.35?Math.max(27,2*Math.atan((close?.86:turn?.98:1.39)/a)*180/Math.PI):cameraFov(a,min,hf)
  c=new T.PerspectiveCamera(fov,a,.023,220);c.rotation.order='YXZ';c.position.copy(pos)
  if(close||turn)c.lookAt(...wall(d))
  else c.rotation.set(side?-.30:hall?-.209:front?.146:cap?(view==='capt'?-.143:.036):-.078,side?-.784:front?Math.PI:hall?0:cap?m.positions[view==='capt'?14:1].yaw:0,0)
  if(view==='front'){
   c.position.set(0,1.55,8.6);c.lookAt(0,1.67,0)
   c.fov=fov=cameraFov(a,mode==='all'?26:51,.99)
  }
  aim=c.rotation.clone()
 }else{
  const top=view==='top',cut=view==='cut'
  const hgt=cut?Math.max(9.30,26/a):top?Math.max(26.6,20.6/a):Math.max(25.6,31.6/a)
  c=new T.OrthographicCamera(-a*hgt/2,a*hgt/2,hgt/2,-hgt/2,.04,240)
  target=V(0,cut?1.83:1.20,11.5)
  if(top){c.up.set(0,0,-1);target.y=0}
  c.position.copy(target).add(top?V(0,62,0):cut?V(65,0,0):V(19,41,47))
  c.lookAt(target)
 }
 if(target){
  orbit=new OrbitControls(c,canvas);orbit.target.copy(target)
  orbit.minDistance=.34;orbit.maxDistance=job>=0?10:160;orbit.minZoom=.48;orbit.maxZoom=8
  orbit.maxPolarAngle=view==='cut'?Math.PI/2:Math.PI*.497;orbit.enableRotate=view!=='cut'
  orbit.update();orbit.addEventListener('change',queue)
 }
 return c
}
function pose(){
 if(!room())return
 cam.rotation.set(clamp(aim.x+rotX,-1.3,1.3),aim.y+rotY,0)
 cam.fov=clamp(fov+zoom,22,Math.min(112,fov+13));cam.updateProjectionMatrix()
}
let testbench,extcam
const controller=controls(preserve,queue)
function render(time){
 frameId=0
 if(!hasContext||!cam)return
 const active=controller.tick(time)
 const v=controller.v
 const red=state.alert||v.kind!=='normal'
 $('video').hidden=true
 renderer.setScissorTest(false);renderer.setViewport(0,0,W,H);renderer.clear()
 renderer.setScissorTest(true)
 for(const {m,x,y,w,h,i,tags}of panels){
  const t=Math.round(W*split)
  if(mode==='wipe'&&(i?t===W:t===0))continue
  renderer.setViewport(x,H-y-h,w,h)
  if(mode==='wipe')renderer.setScissor(i?t:0,0,i?W-t:t,H)
  else renderer.setScissor(x,H-y-h,w,h)
  renderer.clippingPlanes=view==='cut'&&job<0?[clipping]:[]
  if(m.shield){
   m.shield(v);m.lock(view==='lock',controller.row())
   for(const d of m.dials)d.surface.material=d.materials[red?1:0]
   for(const [j,o]of m.signals.entries())o.color.setHex(red?(j%2?0xff4e23:0xff7c48):(j%2?0xffa34b:0x63c6ff))
  }
  if(view==='rig'){
   testbench??=detail();testbench.set(v)
   renderer.render(testbench.scene,cam)
  }else renderer.render(m.scene,cam)
  for(const [b,p]of tags){
   const q=p.clone().project(cam);b.style.left=w*(q.x+1)/2+'px';b.style.top=h*(1-q.y)/2+'px'
   b.hidden=Math.abs(q.x)>.98||Math.abs(q.y)>.98||Math.abs(q.z)>1
  }
 }
 if(v.feed&&mode==='D++'&&room()){
  extcam??=remote()
  const w=Math.round(Math.min(W*.36,320)),h=Math.round(w/2.2),x=W-w-16,y=H-h-54
  renderer.setViewport(x,y,w,h);renderer.setScissor(x,y,w,h);renderer.clear()
  renderer.render(extcam.scene,extcam.camera)
  const f=$('video');f.hidden=false
  Object.assign(f.style,{width:w+'px',height:h+'px',bottom:y+'px',right:'16px'})
 }
 if(active)queue()
 stage.dataset.shot=mode+'/'+(job>=0?'job/'+job:view)
 stage.dataset.camera=JSON.stringify([...cam.position.toArray(),...cam.quaternion.toArray(),...cam.projectionMatrix.elements].map(v=>+v.toFixed(8)))
 $('loading').hidden=true
}
function queue(){if(!frameId)frameId=requestAnimationFrame(render)}
function setup(){
 if(!hasContext)return
 orbit?.dispose();orbit=null;drag=null
 $('labels').replaceChildren();$('tiles').replaceChildren()
 stage.classList.toggle('duo',mode==='all')
 controller.switch(mode!=='D+')
 W=stage.clientWidth;H=stage.clientHeight
 if(!W||!H)return
 annotate()
 renderer.setPixelRatio(Math.min(devicePixelRatio,1.75,2600/Math.max(W,H)));renderer.setSize(W,H,false)
 const duo=mode==='all',columns=duo&&(job>=0||['iso','top'].includes(view))&&W/H>1.03
 const w=columns?Math.floor(W/2):W,h=duo&&!columns?Math.floor(H/2):H
 panels=(multi()?['D+','D++']:[mode]).map((k,i)=>{
  const x=columns?w*i:0,y=duo&&!columns?h*i:0,tags=[],m=model(k)
  applyState(m)
  if(i&&duo){
   const rule=document.createElement('div');rule.className='gridline'
   rule.style.cssText='top:'+y+'px;left:'+x+'px;width:'+(columns?1:w)+'px;height:'+(columns?h:1)+'px'
   $('tiles').appendChild(rule)
  }
  const b=button('tiles','<b>'+k+'</b>　'+(k==='D+'?'原舷壁':'全景'),()=>go(k,view,job))
  b.className='tile'+(k==='D++'?' new':'')
  const gap=W<650?6:13
  b.style.left=(mode==='wipe'&&i?'auto':x+gap+'px');b.style.top=y+gap+'px'
  if(mode==='wipe'&&i){b.style.right=gap+'px';b.style.top='auto';b.style.bottom=gap+'px'}
  if(i===1&&duo||mode==='wipe')$('hint').textContent=''
  if(!multi()&&job<0&&state.number&&['iso','top'].includes(view)){
   for(const r of m.positions){
    const b=button('labels',prefix(r.i),()=>select(r.i))
    b.title=r.name+' · '+r.tool;b.setAttribute('aria-label',r.name+'设备近景');b.className='pin';b.style.setProperty('--team',colors[r.team])
    tags.push([b,V(r.x,r.y+1.54,r.z)])
   }
  }
  return {m,x,y,w,h,i,tags}
 })
 const past=cam;cam=camera(w/h,panels[0].m);pose()
 if(!room()&&keepPose&&past&&orbit){
  cam.position.copy(past.position);cam.zoom=past.zoom
  orbit.target.copy(keepPose);orbit.update();cam.updateProjectionMatrix()
 }
 keepPose=null;queue()
}
let keepPose=null
function preserve(){
 if(orbit)keepPose=orbit.target.clone()
 setup()
}
function reset(){
 rotX=rotY=zoom=0;split=.5;$('split').value=50;stage.style.setProperty('--at','50%');keepPose=null;setup()
}
function readHash(){
 let [k,v,i]=location.hash.slice(1).split('/')
 k=k.replace(/%2B/gi,'+');k=k==='DP'?'D+':k==='DPP'?'D++':k
 const j=v==='job'&&/^([0-9]|1[0-5])$/.test(i)?+i:-1
 const nv=keys.includes(v)?v:'capt'
 const same=job===j&&view===nv
 mode=modes.includes(k)?k:'D++';view=nv;job=j
 if(['rig','lock'].includes(view))mode='D++'
 if(mode!=='D+'&&j<0){
  controller.deep(i)
  if(view==='lock'&&!controller.active()){controller.deep('breach')}
 }
 same?preserve():reset()
}
function focus(){
 const f=document.body.classList.toggle('full')
 $('focus').textContent=f?'↙ 返回':'⛶ 专注';preserve()
}
$('split').oninput=e=>{split=Number(e.target.value)/100;stage.style.setProperty('--at',e.target.value+'%');queue()}
$('reset').onclick=reset;$('focus').onclick=focus
for(const k in state)$(k).onclick=()=>{
 state[k]=!state[k]
 if(state[k]&&(k==='wire'||k==='path')){
  state.number=false
  if(room()){go(mode,k==='wire'?'iso':'top');return}
 }
 if(k==='alert'&&state[k]&&!room()){go(mode,'hall');return}
 if(k==='service'&&state[k]&&!['top','iso','left','right','cut'].includes(view)){go(mode,'left');return}
 preserve()
}
window.addEventListener('keydown',e=>{
 if(e.ctrlKey||e.altKey||e.metaKey||e.target.tagName==='SELECT')return
 if(e.code==='Space'&&e.target.tagName!=='BUTTON'&&mode!=='D++'&&mode!=='D+')return
 if(e.code==='Space'&&mode==='D++'&&!['BUTTON','INPUT'].includes(e.target.tagName)){e.preventDefault();$('cycle').click()}
 if(e.key==='F2'){e.preventDefault();focus()}
 if(e.key.toLowerCase()==='r')reset()
 if(e.key.toLowerCase()==='d')go(mode==='D+'?'D++':'D+',view,job)
 if(e.key==='Escape'){if(document.body.classList.contains('full'))focus();else if(job>=0)go(mode,'top')}
 if(job>=0&&e.target!==$('split')&&['ArrowLeft','ArrowRight'].includes(e.key)){e.preventDefault();select((job+(e.key==='ArrowLeft'?15:1))%16)}
 if(/^[1-9]$/.test(e.key))go(mode,keys[e.key-1])
})
const pointers=new Map()
canvas.onpointerdown=e=>{
 if(!room())return
 canvas.setPointerCapture(e.pointerId);pointers.set(e.pointerId,[e.clientX,e.clientY])
}
canvas.onlostpointercapture=e=>pointers.delete(e.pointerId)
canvas.onpointermove=e=>{
 const prev=pointers.get(e.pointerId)
 if(!prev||!room())return
 const other=[...pointers].find(([id])=>id!==e.pointerId)?.[1]
 if(other){
  const r=(x,y)=>Math.hypot(x-other[0],y-other[1])
  zoom=clamp(zoom+(r(...prev)-r(e.clientX,e.clientY))*.18,22-fov,13)
 }else{
  rotY+=(e.clientX-prev[0])*.004;rotX=clamp(rotX+(e.clientY-prev[1])*.004,-1.3-aim.x,1.3-aim.x)
 }
 pointers.set(e.pointerId,[e.clientX,e.clientY]);pose();queue()
}
canvas.addEventListener('wheel',e=>{
 if(!room())return
 e.preventDefault();zoom=clamp(zoom+e.deltaY*.065,22-fov,13);pose();queue()
},{passive:false})
function fallback(t){$('loading').hidden=false;$('message').textContent=t+'，可打开图册对照两版。'}
canvas.addEventListener('webglcontextlost',e=>{e.preventDefault();hasContext=false;fallback('三维显示中断')})
try{
 renderer=new T.WebGLRenderer({canvas,antialias:true,alpha:true,powerPreference:'low-power',preserveDrawingBuffer:true})
 renderer.setClearColor(0,0);renderer.autoClear=false
 canvas.addEventListener('webglcontextrestored',()=>{hasContext=true;setup()})
 hasContext=true;readHash();window.addEventListener('hashchange',readHash)
 new ResizeObserver(()=>{if(stage.clientWidth!==W||stage.clientHeight!==H)preserve()}).observe(stage)
}catch(e){console.error(e);hasContext=false;fallback('当前设备未能启用 WebGL 2')}
