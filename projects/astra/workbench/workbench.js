import * as T from 'three'
import {OrbitControls} from 'three/addons/controls/OrbitControls.js'
import {ship,ports,library,rings,jets} from './ship.js'
import './space.js'
const $=id=>document.getElementById(id),V=(...v)=>new T.Vector3(...v)
const canvas=$('view'),renderer=new T.WebGLRenderer({canvas,antialias:true,alpha:true})
const scene=new T.Scene,camera=new T.PerspectiveCamera(30,1,.5,6500)
scene.add(new T.HemisphereLight(0xcde5ff,0x8196b2,1.48))
for(const [x,y,z,c,i] of [[-3,6,2,0xffe5c5,3.25],[3,2,-4,0x92cfff,3.6],[3,-1,3,0xb4d7fc,.7]]){
 const sun=new T.DirectionalLight(c,i);sun.position.set(x,y,z);scene.add(sun)
}
const controls=new OrbitControls(camera,canvas)
controls.enableDamping=true;controls.minDistance=27;controls.maxDistance=4200
let awake=performance.now()+2100
const catalog=new Map(library.map(m=>[m.id,m]))
function button(parent,label,fn){
 const b=document.createElement('button');b.textContent=label;b.onclick=fn;$(parent).append(b);return b
}
// Asset thumbnails are rendered from the same geometry as the installed parts.
renderer.setSize(300,180,false);camera.aspect=5/3;camera.updateProjectionMatrix()
for(const m of library){
 scene.add(m.model)
 const b=new T.Box3().setFromObject(m.model),center=b.getCenter(V())
 camera.position.copy(center).addScaledVector(V(-.55,.55,1).normalize(),Math.max(105,b.getSize(V()).length()*1.63))
 camera.lookAt(center);renderer.render(scene,camera)
 const img=new Image;img.alt='';img.src=canvas.toDataURL()
 m.btn=button('library',m.title,()=>{choice=m;preview=true;sync();if(solo)view('solo')})
 m.btn.prepend(img);scene.remove(m.model)
}
scene.add(ship)
const engineMat=new T.MeshBasicMaterial({color:0x50bfff,transparent:true,opacity:0,depthWrite:false,blending:T.AdditiveBlending})
for(const {y,z} of jets){
 const plume=new T.Mesh(new T.CylinderGeometry(.25,14,68,32,1,true),engineMat)
 plume.rotation.z=-Math.PI/2;plume.position.set(714,y,z);ship.add(plume)
}
let selected=0,choice=library[0],preview=false,solo=false,markers=true,power=false,mode='home'
let config=['TK-01','FR-02','DK-04',null],history=[],future=[],demo,timer,speed=0
const icons=[],lines=[],dots=[]
for(const [i,p] of ports.entries()){
 p.mount=new T.Group;p.mount.position.copy(p.at);p.mount.rotation.x=p.s<0?Math.PI:0
 ship.add(p.mount)
 const select=()=>{selected=i;preview=false;choice=catalog.get(config[i])||choice;if(solo)view('home');sync()}
 p.btn=button('ports','',select)
 const pin=button('pins',p.id,select);pin.className='pin';icons.push(pin)
 for(const type of ['line','circle']){
  const el=document.createElementNS('http://www.w3.org/2000/svg',type);$('links').append(el)
  if(type==='line'){lines.push(el);el.setAttribute('stroke-width','1.2')}else{dots.push(el);el.setAttribute('r','3')}
 }
}
function message(str){clearTimeout(timer);$('msg').textContent=str;timer=setTimeout(()=>$('msg').textContent='',2600)}
function sync(){
 awake=performance.now()+2000
 const active=ports[selected],current=config[selected]
 preview=preview&&current!==choice.id
 let mass=0
 for(const [i,p] of ports.entries()){
  const m=catalog.get(config[i]),pick=selected===i
  mass+=m?.mass||0
  p.btn.innerHTML='<b>'+p.id+'</b>'+(m?.title||'空闲')
  p.btn.classList.toggle('sel',pick);icons[i].classList.toggle('sel',pick)
  const show=pick&&preview?choice:m
  if(p.mount.name!==(show?.id||'')){
   p.mount.clear();p.mount.name=show?.id||''
   if(show){p.mount.add(show.model.clone());p.mount.children[0].position.y=18}
  }
  if(p.mount.children.length)p.mount.children[0].position.y=pick&&preview?10:Math.min(18,p.mount.children[0].position.y)
 }
 if(demo)scene.remove(demo)
 ship.visible=!solo
 if(solo){demo=choice.model.clone();scene.add(demo)}
 for(const m of library)m.btn.classList.toggle('sel',m===choice)
 $('title').textContent=choice.title;$('desc').textContent=choice.desc
 $('weight').textContent=choice.id+' · '+choice.mass+' t'
 $('name').textContent=solo?choice.title+' · 独立预览':preview?active.id+' 试装 · '+choice.title:'远征型 · 改装工作台'
 $('stat').textContent='680 m  /  '+config.filter(Boolean).length+' 已装  /  附加质量 '+mass+' t'
 $('apply').disabled=current===choice.id||choice.type!==active.type
 $('apply').textContent=current===choice.id?'已安装':(current?'替换 ':'安装 ')+active.id
 $('clear').textContent=preview?'取消试装':'拆卸 '+active.id
 $('clear').disabled=!preview&&!current
 $('solo').textContent=solo?'返回全舰':'单独查看'
 $('undo').disabled=!history.length;$('redo').disabled=!future.length
 $('markers').classList.toggle('sel',markers&&!solo)
 $('links').hidden=!markers||solo;$('links').style.display=markers&&!solo?'':'none';$('pins').hidden=!markers||solo
 $('power').textContent=power?'停机':'启动';$('power').classList.toggle('sel',power)
 for(const b of ['power','markers'])$(b).disabled=solo
}
function change(next){
 if(history.length>49)history.shift()
 history.push(config);config=next;future=[];finish()
}
function finish(){
 preview=false;choice=catalog.get(config[selected])||choice
 if(solo)view('home')
 sync()
}
$('apply').onclick=()=>{const next=config.slice();next[selected]=choice.id;change(next);message(ports[selected].id+' 已安装 '+choice.title)}
$('clear').onclick=()=>{
 if(preview){finish();return}
 const next=config.slice();next[selected]=null;change(next);message('已拆卸，组件保留在库中')
}
$('undo').onclick=()=>{future.push(config);config=history.pop();finish()}
$('redo').onclick=()=>{history.push(config);config=future.pop();finish()}
const key='astra.keel.v2.',schema='astra-680/k1'
function valid(item){
 return item?.schema===schema&&Array.isArray(item.slots)&&item.slots.length===ports.length&&item.slots.every((id,i)=>id===null||catalog.get(id)?.type===ports[i].type)
}
function read(i){try{const data=JSON.parse(localStorage.getItem(key+i));if(valid(data))return data}catch{}}
function snapshot(){return {schema,slots:config,date:new Date().toLocaleString('zh-CN')}}
function menu(){
 $('slots').replaceChildren()
 for(let i=1;i<=3;i++){
  const item=read(i),row=document.createElement('div');row.className='row';$('slots').append(row)
  row.innerHTML='<div>方案 0'+i+'<br><small></small></div>'
  row.querySelector('small').textContent=item?item.date:'空位'
  const load=document.createElement('button');load.className='push';load.textContent='载入';load.disabled=!item
  load.onclick=()=>{change(item.slots);$('dialog').close();message('已载入方案 '+i)}
  const save=document.createElement('button');save.className='primary';save.textContent=item?'覆盖':'保存'
  save.onclick=()=>{
   if(item&&save.textContent==='覆盖'){save.textContent='确认覆盖';return}
   try{localStorage.setItem(key+i,JSON.stringify(snapshot()));$('dialog').close();message('方案 '+i+' 已保存')}
   catch{alert('此浏览器无法本地保存，请使用导出配置。')}
  }
  row.append(load,save)
 }
 $('dialog').showModal()
}
$('files').onclick=$('save').onclick=menu
$('close').onclick=()=>$('dialog').close()
$('export').onclick=()=>{
 const a=document.createElement('a');a.href=URL.createObjectURL(new Blob([JSON.stringify(snapshot(),null,2)],{type:'application/json'}));a.download='ASTRA-680.json';a.click();setTimeout(()=>URL.revokeObjectURL(a.href),3000)
}
$('import').onclick=()=>$('input').click()
$('input').onchange=async e=>{
 const file=e.target.files[0];if(!file)return
 try{if(file.size>8192)throw Error();const data=JSON.parse(await file.text());if(!valid(data))throw Error();change(data.slots);$('dialog').close();message('配置已导入')}
 catch{alert('无法读取，请使用本工作台导出的 K1 配置文件。')}
 e.target.value=''
}
function view(id){
 mode=id;solo=id==='solo'
 const target=solo?V(0,16,0):id==='rear'?V(575,0,0):id==='zoom'?V(316,0,0):V(309,0,0)
 const dir=id==='rear'?V(1.3,.4,1):V(-.68,.38,1)
 const span=solo?Math.max(77,95/camera.aspect):id==='rear'?Math.max(260,340/camera.aspect):id==='zoom'?Math.max(190,305/camera.aspect):Math.max(395,746/camera.aspect)
 controls.target.copy(target);camera.position.copy(target).addScaledVector(dir.normalize(),span/2/Math.tan(Math.PI/12))
 controls.update();sync()
}
for(let id of ['home','zoom','rear'])$(id).onclick=()=>view(id)
$('solo').onclick=()=>view(solo?'home':'solo')
$('markers').onclick=()=>{markers=!markers;sync()}
$('orbit').onclick=()=>{$('orbit').classList.toggle('sel',controls.autoRotate=!controls.autoRotate)}
$('power').onclick=()=>{power=!power;sync()}
let w,h
function resize(){
 w=canvas.clientWidth;h=canvas.clientHeight
 renderer.setPixelRatio(Math.min(2,devicePixelRatio,Math.sqrt(3000000/(w*h))))
 renderer.setSize(w,h,false);camera.aspect=w/h;camera.updateProjectionMatrix();view(mode)
}
resize();new ResizeObserver(resize).observe(canvas)

for(const e of ['pointermove','pointerdown','click','wheel','keydown','resize','change','focus'])window.addEventListener(e,()=>awake=performance.now()+1800,true)
const clock=new T.Clock()
function loop(){
 requestAnimationFrame(loop)
 const dt=Math.min(.16,clock.getDelta())
 if(!power&&speed<.001&&!controls.autoRotate&&performance.now()>awake)return
 if(document.hidden)return
 controls.update(dt)
 speed+=(+power-speed)*(1-Math.exp(-dt*2))
 rings[0].rotation.x+=dt*.18*speed;rings[1].rotation.x-=dt*.18*speed
 engineMat.opacity=speed*(.35+.035*Math.sin(clock.elapsedTime*16))
 for(const [i,p] of ports.entries()){
  const part=p.mount.children[0]
  if(part)part.position.y+=((i===selected&&preview?10:0)-part.position.y)*(1-Math.exp(-dt*9))
 }
 renderer.render(scene,camera)
 if(!markers||solo)return
 const coords=ports.map(p=>p.at.clone().project(camera))
 for(const [i,p] of ports.entries()){
  const pt=coords[i],x=(pt.x+1)*w/2,y=(1-pt.y)*h/2
  const xx=x+(coords[i^1].x-pt.x>0?-1:1)*Math.max(0,30-Math.abs(coords[i^1].x-pt.x)*w/4)
  const yy=y-p.s*Math.min(h*.24,148)
  const hide=pt.z>1||xx<21||xx>w-21||yy<35||yy>h-64
  icons[i].hidden=hide;lines[i].style.display=dots[i].style.display=hide?'none':''
  if(hide)continue
  icons[i].style.left=xx+'px';icons[i].style.top=yy+'px'
  const color=selected===i?'#ff8951':'#81e5e3'
  for(const [attr,v] of Object.entries({x1:x,x2:xx,y1:y,y2:yy,stroke:color}))lines[i].setAttribute(attr,v)
  dots[i].setAttribute('cx',x);dots[i].setAttribute('cy',y);dots[i].setAttribute('fill',color)
 }
}
loop()
