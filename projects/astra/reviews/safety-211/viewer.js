import {T,group,box,pane,V,plateBank,cartridge,skeleton,shell,cyan,orange,red,green} from './hardware.js'
import {build} from '../flagship-208/room.js'
import {eye} from '../flagship-208/design.js'
import {rescue} from './refuge.js'
import {evacuation,scenario,ranges,bays,boxCases,budget,flexure,windowCases,gasket,clamp} from './spec.js'
import {OrbitControls} from 'three/addons/controls/OrbitControls.js'
const $=id=>document.getElementById(id),stage=$('stage'),canvas=$('canvas')
const chapters=['结构承力','双层气密','失电救援','布局复核']
const listings=[
 {frame:'整体传力',cross:'侧面剖视',skin:'原壳叠合',beam:'迎面正视'},
 {seal:'分解轴测',profile:'双层侧视',window:'三段联动'},
 {rescue:'双列短闸',lane:'转运近景',plan:'平面复核',joint:'舰桥接续'},
 {capt:'舰长落座',hall:'大厅纵深',deck:'通路俯视',side:'侧廊回望'}
]
const addresses=['frame/deep','seal/outer/1','rescue/local','capt']
const button=(id,key,title,fn,on=false)=>{
 const b=document.createElement('button');b.textContent=title;b.dataset.key=key;b.onclick=fn
 b.setAttribute('aria-pressed',String(on));$(id).append(b);return b
}
const set=(k,t)=>$(k).textContent=t,fmt=x=>x.toFixed(2),percent=x=>Math.round(x*100)+'%'
const viewNames=Object.assign({},...listings)
const find=v=>listings.findIndex(n=>Object.hasOwn(n,v))
let v='frame',ch=0,kind='deep',pick=1,hand=-1,q=0,on=false,back=false,labels=true,cropped=false,showFlow=true,showPockets=true
let cam,controls,w,h,renderer,activeScene,frame,stamp=0,plan,room,bank,hull,lock,overlay,marks=[],rendered='',prev,matte
let warnings=[],shapes={},units={}
const tech=new T.Scene(),content=group(tech)
const sun=new T.DirectionalLight(0xfdeed9,2.07),rim=new T.DirectionalLight(0x97caff,1.5)
sun.position.set(-6,12,8);rim.position.set(4,6,-8)
tech.add(new T.HemisphereLight(0xe6f6ff,0x7893af,1.52),sun,rim)
function go(view,mode=kind,i=pick,d=hand){
 const j=find(view)
 const path='#'+view+(j===3?'':'/'+mode)+(j===1?'/'+i:j===2&&d>0?'/right':'')
 if(path!==location.hash)location.hash=path
 else read()
}
function read(){
 const [oldChapter,oldKind,oldHand,tick,playing]=[ch,kind,hand,q,on]
 const [a,b,d]=location.hash.slice(1).split('/')
 v=find(a)>=0?a:'frame';ch=find(v)
 kind=ch===0?(b==='shallow'?'shallow':'deep'):ch===1?(Object.hasOwn(windowCases,b)?b:'sound'):ch===2?(Object.hasOwn(scenario,b)?b:'local'):'reference'
 pick=ch===1&&['0','1','2'].includes(d)?+d:1;hand=d==='right'?1:-1
 q=ch===1&&v!=='window'?.94:ch===0&&v==='cross'?.5:0
 on=ch===2;back=false;stamp=performance.now();cropped=false
 showFlow=v!=='skin';showPockets=true;rendered=''
 if(ch===2&&oldChapter===2&&oldKind===kind&&oldHand===hand){q=tick;on=playing}
 prepare();panel();perspective();queue()
}
function prepare(){
 content.clear();marks=[];activeScene=tech
 stage.classList.toggle('diagram',ch<3)
 if(ch===0){
  plan=shapes[kind]??=skeleton(kind)
  content.add(plan.g)
  bank??=plateBank();content.add(bank.g)
  hull??=shell();hull.visible=v==='skin';content.add(hull)
  if(v==='skin')marks=[
   ['左翼 · 命中',[-6,1.65,.22],.18,.19,'#ff9973'],['中央 · 样线无命中',[0,1.65,0],.48,.83],['右翼 · 命中',[6,1.65,.22],.79,.19,'#ff9973']]
  else if(v==='cross')marks=[['装甲盒',[-.5,3.64,-.38],.18,.21,'#ffb971'],['承压层',[0,1.68,0],.14,.61],['回接座',[-4.85,-2.29,2.86],.78,.83,'#87efd3']]
  else marks=[['上缘箱梁',[-1.7,plan.c.top,.36],.30,.145],['接回舰首肋位',[4.85,plan.c.top+.26,2.92],.742,.15,'#89f6cb'],['分隔框节点',[-4.65,.49,.34],.235,.853,'#ffbf79'],['下缘箱梁',[2,plan.c.low,.38],.69,.88]]
 }else if(ch===1&&v!=='window'){
  plan=units[pick]??=cartridge(pick);content.add(plan.g)
  const x=plan.b.w/2
  marks=[['内层 · 舱侧',()=>[-x*.69,.31,plan.g.children[1].position.z],.183,.793],['外层 · 真空侧',()=>[x*.71,1.24,plan.g.children[0].position.z],.762,.18,'#72f4cc'],['夹层测压',[x+.49,-.76,.1],.822,.807,'#ffbf79']]
 }else if(ch===2&&!['joint'].includes(v)){
  lock??=rescue();content.add(lock.g)
  if(kind==='current')marks=[['BR 受损侧',[0,.01,15.68],.28,.80,'#ffbf79'],['安全侧',[0,.01,18.38],.72,.22]]
  else if(v==='lane'){const dir=kind==='bypass'?1:hand;marks=[['入口',[dir*.62,1,15.68],.224,.806,'#ffb971'],['后门',[dir*.62,1,18.38],.75,.156],['侧门',[dir*2.44,1.36,17.03],dir===1?.18:.805,.453,'#7aeec5']]}
  else marks=[['独立气源',[-6.81,1.91,17.03],.815,.20,'#ffbe7a'],['侧向待援室',[4.14,.67,17.03],.209,.784,'#75ffd0'],['候梯方向',[0,0,19.6],.38,.156],['受损侧',[0,0,15.62],.60,.835,'#ffb671']]
 }else{
  if(!room){
   room=build('D',true,true);room.plate=plateBank();room.scene.add(room.plate.g)
  }
  const walk=v!=='deck'&&v!=='joint'
  activeScene=room.scene
  room.roof.visible=walk;room.space.visible=walk;room.people.visible=true
  room.holo.visible=false;room.paths.visible=v==='deck';room.slice.visible=false;room.wire.visible=false
  if(v==='joint'){lock??=rescue();room.scene.add(lock.g);lock.g.visible=true}
  else if(lock&&lock.g.parent===room.scene)lock.g.visible=false
  if(v==='joint'||v==='deck')marks=[['左井 L01',[-4.55,2.1,21],.21,.837],['应急井 L01-B',[4.55,2.1,21],.797,.84],['三段观察窗',[0,2,0],.68,.144,'#ffbf79']]
 }
 if(ch===2)lock.g.visible=true
 if(ch===0||ch===1&&v!=='window'||ch===2&&v!=='joint'){
  if(lock&&ch!==2)lock.g.visible=false
 }
 tagSetup()
}
function panel(){
 for(const id of ['chapters','views','alternatives','choices','switches'])$(id).replaceChildren()
 chapters.forEach((t,j)=>{const b=button('chapters',j,t,()=>{location.hash=addresses[j]},j===ch);b.innerHTML='<b>0'+(j+1)+'</b>'+t})
 for(const [key,t]of Object.entries(listings[ch]))button('views',key,t,()=>go(key),v===key)
 const add=(id,k,t)=>button(id,k,t,()=>go(v,k),kind===k)
 const toggle=(k,t,val,change)=>{const b=button('switches',k,t,()=>{change();b.setAttribute('aria-pressed',String(!val));val=!val;queue()},val)}
 let n,why,body,sub,key
 if(ch===0){
  for(const c of boxCases)add('alternatives',c.key,(c===boxCases[0]?'A　':'B　')+c.name)
  toggle('loads','传力箭头',showFlow,()=>showFlow=!showFlow)
  toggle('seats','接头与预留',showPockets,()=>showPockets=!showPockets)
  if(v!=='cross')toggle('skin','原壳',hull.visible,()=>hull.visible=!hull.visible)
  const c=plan.c,r=flexure(c)
  n='舰首闭合承力框';why='为什么把主梁绕到装甲盒外'
  sub='同一组梁按支点中心距 9.30 米计算，荷载取中央窗矩形全高。B 增加前后方向截面深度，避开板片行程，减少弯曲。图中绿色接头是拟回接位置，原肋承力尚未核定。'
  body='名义 101 kPa 压差，按上下梁均分、简支、弹性模量 200 GPa 试算。只计两根 14.92 米主梁，未含耳板、立柱、窗体、装甲和补强。'
  body+=v==='skin'?'|红线为原舰首与窗区包络相交的三角面。左右两条视线在前后 0.22 米处有交点，中央样线没有。网格仅作定位。':'|切换 A / B 看截面、质量与挠度。两端封帽仅作改装预留。须核焊缝、肋位、偏心扭矩、热变形和配平。'
  stats([['整窗压差合力','3.955 MN'],['箱截面 · 高 × 深',Math.round(c.h*1e3)+' × '+Math.round(c.d*1e3)+' mm'],['箱壁厚度',c.t*1000+' mm'],['跨中弯曲应力',fmt(r.stressMPa)+' MPa'],['线弹性挠度',fmt(r.deflectionMM)+' mm'],['两梁估计质量',fmt(r.pairT)+' t']])
  status((kind==='deep'?'推荐 B 进入细化':'A 为对照')+'。载荷与变形为简化估算，未通过强度审核。',true)
  key=v==='skin'?'<em>红色</em> 原壳交叠　　<b>蓝灰</b> 相邻网格':'<b>青色</b> 窗边反力　　<em>橙色</em> 梁端传力　　绿色　回接座'
 }else if(ch===1){
  bays.forEach((b,i)=>button('alternatives',i,b.name,()=>go(v,kind,i),pick===i))
  for(const [k,t]of Object.entries(windowCases))add('choices',k,t)
  n='分段双层承压窗';why='不能把 34 毫米示意厚度当作规格'
  sub='以中央单层全压、1 米宽竖条简支作敏感性筛查，34 毫米示意层的线弹性小挠度假设失效。必须另验真实材料、曲率、夹层、四边支承及破片防护，不能按图采购。'
  const b=bays[pick],data=gasket(b,kind),force=x=>x===null?'未知':fmt(x)+' kN'
  stats([['名义开口',b.w.toFixed(2)+' × '+b.h.toFixed(2)+' m'],['夹层参考压力',data.mid===null?'不可判定':data.mid+' kPa'],['内层合力',force(data.innerKN)],['外层合力',force(data.outerKN)],['单层最坏需求',force(data.forceKN)],['单层密封周长',fmt(data.perimeter)+' m']])
  status(({sound:'夹层 50.5 kPa 为受控中压假设。两层仍各按全压设计。',outer:'夹层趋向真空。内层承受全压，锁定该段。',inner:'夹层趋向舱压。外层承受全压，锁定该段。',both:'两层同时破损。隔离 BR，装甲闭合仍会漏气。',probe:'测点信号无效。禁止解除隔离，转独立复核。'})[kind],kind!=='sound')
  body='三窗各自设置双道密封、夹层监测口及独立压紧框。读数为稳态边界示例，未测漏率。分解图沿纵向放大层距、错开框体。|切换三段联动查看装甲位置。封闭只提供遮护。更换前须卸压、设临时承压盲板、分层检漏并人工复核。'
  key=v==='window'?'原装甲位置　·　防护与密封独立':'<b>蓝</b> 内层　　绿色　外层　　<em>金色</em> 夹层　　红色　失效'
  if(kind==='both')button('switches','next','进入救援 →',()=>go('rescue','local'))
 }else if(ch===2){
  for(const [k,t]of Object.entries(scenario))add('choices',k,t)
  if(!['current','bypass'].includes(kind))for(const s of [-1,1])button('switches',s,s<0?'左列':'右列',()=>go(v,kind,1,s),hand===s)
  button('switches','again','重播',()=>{q=0;on=true;stamp=performance.now();queue()})
  n='失电与独立接应';why='同一条主轴，不能重复计作两条出口'
  sub='双列使用原 2.70 米缓冲区。出口对准原双井之间的通路。两井最终共用 X100，主轴受损时不得放行。侧室只供暂避，尚需独立接应与续航验证。'
  body=kind==='current'?'现役模型在失电工况下封闭双闸，20 秒内人员未转移。橙色、青色面为原闸状态示意。':'非现役能力。假设一人已穿压力防护服、有独立供气和接应确认。以现役失压曲线驱动，补气 2 kPa/s 为拟定值。'
  body+='|'+({normal:'常压单人双向通道概念，本例演示向后通过。',manual:'人工核表、机械联锁、手动驱动，依赖独立储气。人工动作时长未标定。',bypass:'左列设障，先横向改走右列。受阻列保持隔离。',hold:'不打开通向 X100 的门。均压后改走侧室，等待独立接应。',empty:'只剩 4 m³ 等效常压气量。未达到保守单轮配额，拒绝开始。',stop:'模拟门槛持续被占。不得强行夹闭或打开另一侧。',lost:'独立压差证据缺失，所有门保持锁定。'}[kind]||'18 m³ 为每列拟留常压等效气量。未验证全员撤出、伤员过弯和能耗。')
  key=kind==='current'?'现役回放　·　保持关闸':'<em>橙</em> 舰桥　　<b>青</b> 候梯　　绿　待援　　金　人员'
 }else{
  n='已确认的 D++ 布局';why='确认范围'
  sub='中央窗 9.00 米，两翼各 2.40 米，分隔框各 0.30 米。保留舰长眼点、1.50 米高差、16 个岗位和双舷壁屏。此处展示批准布局的原始模型，不将拟增构件伪装成现役。'
  stats([['舰长眼高','1.18 m'],['至前壁纵深','13.62 m'],['水平开口角合计','53.27°'],['左右舷壁大屏','4.72 × 2.25 m'],['装甲板','3 组 · 18 片']])
  status('D++ 空间布局已定。三项安全工程等待舰长另行确认。',false)
  body='当前画面保留 2.10 原始座席与视点。调整下方装甲行程可复核前窗。|查看「失电救援 → 舰桥接续」检查双列短闸、侧室和双井的位置关系。'
  key='2.10 布局原稿　·　不含新增安全部件'
 }
 $('title').innerHTML='<small>OLY　/　0'+(ch+1)+'　　'+['STRUCTURE','SEAL','RESCUE','BRIDGE'][ch]+'</small><h2>'+n+'</h2>'
 $('explain').innerHTML=body.split('|').map(s=>'<p>'+s+'</p>').join('')
 set('intro',why);set('rationale',sub);$('keyline').innerHTML=key
 set('what',ch===2?'进度':ch===1&&v!=='window'?'分解':'装甲')
 set('stamp',viewNames[v]+'　/　'+[kind==='deep'?'B 案':'A 案',bays[pick].name,ch===2?scenario[kind]:'','D++'][ch])
}
function stats(list){
 const html=list.map(([a,b])=>'<div class="metric"><span>'+a+'</span><b>'+b+'</b></div>').join('')
 if(rendered!==html){$('metrics').innerHTML=html;rendered=html}
}
function status(s,warn){
 if($('state').textContent!==s)set('state',s)
 $('state').classList.toggle('danger',warn)
}
function perspective(){
 w=stage.clientWidth;h=stage.clientHeight
 if(!w||!h)return
 renderer.setPixelRatio(Math.min(devicePixelRatio,1.65,2500/Math.max(w,h)));renderer.setSize(w,h,false)
 controls?.dispose();controls=null
 const a=w/h
 const ortho=(target,pos,wide,high)=>{
  const y=Math.max(high,wide/a),x=y*a
  cam=new T.OrthographicCamera(-x/2,x/2,y/2,-y/2,.04,200)
  cam.position.copy(V(...target).add(V(...pos)))
  if(v==='deck'||v==='joint')cam.up.set(0,0,-1)
  cam.lookAt(...target)
  controls=new OrbitControls(cam,canvas);controls.target.set(...target);controls.minZoom=.48;controls.maxZoom=7
  controls.update();controls.addEventListener('change',queue)
 }
 if(ch===0){
  const p=v==='cross'?[52,5,5]:v==='beam'?[0,0,55]:v==='skin'?[21,13,47]:[21,17,46]
  ortho([0,1.06,1.1],p,v==='cross'?11:19.75,v==='cross'?11.3:12.46)
 }else if(ch===1&&v!=='window'){
  const wide=pick===1
  ortho([0,0,0],v==='profile'?[33,7,3]:[26,20,41],v==='profile'?10:wide?14.8:9.9,wide?8.3:7.54)
 }else if(ch===2&&v!=='joint'){
  const d=kind==='bypass'?1:hand
  if(v==='lane')ortho([d*.97,1,17.04],[d*12,37,-20],8.79,7.98)
  else ortho([0,1.15,17.28],v==='plan'?[0,55,-.025]:[7,43,-32],20.4,10.68)
 }else if(v==='joint'||v==='deck')ortho([0,1.1,11.5],v==='deck'?[0,57,0]:[23,47,17],v==='deck'?21:34,28)
 else{
  const hall=v==='hall',cap=v==='capt',side=v==='side'
  const fov=Math.min(106,Math.max(hall?54:cap?64:side?50:51,2*Math.atan((hall?1.10:cap?1.12:.99)/a)*180/Math.PI))
  cam=new T.PerspectiveCamera(fov,a,.023,220);cam.rotation.order='YXZ'
  cam.position.set(...(hall?[0,2.73,16.29]:cap?eye('D','capt'):side?[-6.65,2.82,14.59]:[0,1.55,8.6]))
  if(v==='window')cam.lookAt(0,1.67,0)
  else cam.rotation.set(side?-.30:hall?-.209:-.143,side?-.784:hall?0:room.positions[14].yaw,0)
 }
 prev=null;queue()
}
const colors=['#9deafe','#86efd0','#ffca83']
function tagSetup(){
 $('tags').replaceChildren()
 const ns='http://www.w3.org/2000/svg',svg=document.createElementNS(ns,'svg')
 $('tags').append(svg)
 marks=marks.map(([text,anchor,x,y,c=colors[0]])=>{
  const b=document.createElement('span');b.style.setProperty('--c',c);b.textContent=text;$('tags').append(b)
  const point=document.createElementNS(ns,'circle'),line=document.createElementNS(ns,'path')
  for(const [el,key,val]of [[point,'fill',c],[point,'r','3.1'],[line,'stroke',c],[line,'opacity','.69'],[line,'fill','none']])el.setAttribute(key,val)
  svg.append(line,point)
  return {b,anchor,x,y,line,point}
 })
}
function project(){
 $('tags').hidden=!labels
 if(!labels)return
 for(const [j,{b,anchor,x,y,line,point}]of marks.entries()){
  const p=V(...(typeof anchor==='function'?anchor():anchor)).project(cam)
  const a=(p.x+1)*w/2,d=(1-p.y)*h/2
  const tx=Math.max(b.offsetWidth/2+8,Math.min(w*x,w-b.offsetWidth/2-8)),ty=Math.min(h-45,Math.max(54,h*y))
  const ok=Math.abs(p.x)<1&&Math.abs(p.y)<1&&(w>540||j<2)
  line.style.display=point.style.display=b.style.display=ok?'':'none'
  b.style.left=tx+'px';b.style.top=ty+'px'
  line.setAttribute('d','M'+a+' '+d+'L'+tx+' '+ty)
  point.setAttribute('cx',a);point.setAttribute('cy',d)
 }
}
const cuts=[[1,0,0,10],[-1,0,0,10],[0,0,1,3.5],[0,0,-1,3.5],[0,1,0,2.9],[0,-1,0,5.7]].map(([x,y,z,d])=>new T.Plane(V(x,y,z),d))
const half=new T.Plane(V(-1,0,0),0)
function draw(time){
 frame=0
 if(!cam)return
 const dt=Math.max(0,Math.min(1,(time-stamp)/1000));stamp=time
 const total=ch===2?ranges[kind]:4
 if(on){
  q+=dt*(ch===2?5:1)*(back?-1:1)/total
  if(q>=1||q<=0){q=clamp(q);if(ch===2&&q===1)on=false;else back=q>=1}
 }
 renderer.clippingPlanes=ch===0?(v==='cross'?[half]:hull.visible?cuts:[]):[]
 let u
 if(ch===0){
  plan.flow.visible=showFlow;plan.pads.visible=showPockets;bank.set(q)
 }else if(ch===1&&v!=='window')plan.set(kind,q)
 else if(ch===2){
  u=evacuation(kind,q*total,BR_CURVE,hand);lock.set(u,kind,v!=='joint')
  if(v==='joint')room.plate.set(0)
  const gateLabel=x=>x===0?'闭':x===1?'开':'移动'
  stats([['舰桥压力',u.br.toFixed(1)+' kPa'],['短闸压力',kind==='lost'?'无可信值':u.p.toFixed(1)+' kPa'],['入口 / 后门 / 侧门',[u.entry,u.exit,u.side].map(gateLabel).join(' / ')],['独立气余量',u.original?'现役原账':fmt(u.remaining)+' m³'],['人员位置',u.outcome]])
  status(u.stage,['stop','lost','empty','current','hold'].includes(kind))
 }else room.plate.set(q,ch===3?'normal':kind==='both'?'breach':kind,pick)
 renderer.render(activeScene,cam);project()
 $('range').value=Math.round(q*1000)
 set('value',ch===2?(q*total).toFixed(1)+' s':percent(q))
 set('play',on?'Ⅱ 暂停':q===1&&ch===2?'↻ 重播':ch===2?'▶ 5× 回放':'▶ 演示')
 stage.dataset.shot=location.hash.slice(1)||'frame'
 stage.dataset.result=JSON.stringify({v,kind,pick,q,on,u})
 stage.dataset.camera=JSON.stringify([...cam.position.toArray(),...cam.quaternion.toArray(),...cam.projectionMatrix.elements].map(n=>+n.toFixed(8)))
 $('loading').hidden=true
 if(on)queue()
}
function queue(){if(!frame)frame=requestAnimationFrame(draw)}
$('range').oninput=e=>{q=+e.target.value/1000;on=false;back=q===1;queue()}
$('play').onclick=()=>{if(q===1&&ch===2)q=0;on=!on;stamp=performance.now();queue()}
$('labels').onclick=()=>{labels=!labels;$('labels').setAttribute('aria-pressed',labels);queue()}
$('reset').onclick=perspective
$('focus').onclick=()=>{const f=document.body.classList.toggle('full');set('focus',f?'↙ 返回':'⛶ 专注');perspective()}
canvas.onpointerdown=e=>{if(controls)return;prev=[e.clientX,e.clientY];canvas.setPointerCapture(e.pointerId)}
canvas.onpointermove=e=>{
 if(!prev||controls)return
 cam.rotation.y+=(e.clientX-prev[0])*.004;cam.rotation.x=T.MathUtils.clamp(cam.rotation.x+(e.clientY-prev[1])*.004,-1.34,1.34)
 prev=[e.clientX,e.clientY];queue()
}
canvas.onpointerup=canvas.onpointercancel=()=>prev=null
canvas.addEventListener('wheel',e=>{
 if(controls)return
 e.preventDefault();cam.fov=T.MathUtils.clamp(cam.fov+e.deltaY*.05,24,102);cam.updateProjectionMatrix();queue()
},{passive:false})
addEventListener('keydown',e=>{
 if(e.ctrlKey||e.altKey||e.metaKey)return
 if(e.key==='F2'||e.key==='Escape'&&document.body.classList.contains('full')){e.preventDefault();$('focus').click()}
 if(e.key.toLowerCase()==='r')perspective()
 if(e.code==='Space'&&!['BUTTON','INPUT'].includes(e.target.tagName)){e.preventDefault();$('play').click()}
})
function fail(e){on=false;$('loading').hidden=false;set('message','无法显示三维模型，请启用 WebGL 2 或打开图册');console.error(e)}
try{
 renderer=new T.WebGLRenderer({canvas,alpha:true,antialias:true,preserveDrawingBuffer:true,powerPreference:'low-power'})
 renderer.setClearColor(0,0)
 canvas.addEventListener('webglcontextlost',e=>{e.preventDefault();fail('WebGL context lost')})
 canvas.addEventListener('webglcontextrestored',read)
 addEventListener('hashchange',read)
 new ResizeObserver(()=>{if(w!==stage.clientWidth||h!==stage.clientHeight)perspective()}).observe(stage)
 read()
}catch(e){fail(e)}
