import * as T from 'three'
import {Line2} from 'three/addons/lines/Line2.js'
import {LineGeometry} from 'three/addons/lines/LineGeometry.js'
import {LineMaterial} from 'three/addons/lines/LineMaterial.js'
import {armour,cradle,deck} from './hadesModel.js'
import {variants,links,zones,bounds,corridor,sweeps,review} from './hades.js'
import {pipeNetwork,lengthOf} from './poseidon.js'
import {points as b1} from './crossLine.js'
const $=id=>document.getElementById(id),V=p=>new T.Vector3(...p)
const ice='#81eaff',amber='#ffae6a',mint='#7decae',pink='#ff86b8'
const colors={crew:ice,cargo:pink,pipe:'#ff953f',safe:'#ffcb70',flight:mint}
const shots={
 fleet:[[352,-5,0],790,316,[.45,-.51,-1]],
 compare:[[316,-11,-6],196,150,[.43,-1,-.68]],
 top:[[316,0,-6],146,165,[0,1,.0001]],
 under:[[316,0,-6],146,165,[0,-1,.0001]],
 end:[[316,-10,-6],177,106,[1,-.06,-.002]],
 close:[null,84,56,[.62,-.68,-1]],
 decks:[null,82,73,[.51,.45,-1]],
 l1:[null,69,53,[.32,1,-.57]],l2:[null,69,53,[.32,1,-.57]],l3:[null,91,61,[.15,1,-.5]]
}
const group=p=>{const g=new T.Group();p.add(g);return g}
const compact=()=>innerWidth<=960
const transparent={transparent:true,depthTest:false,depthWrite:false,toneMapped:false}
function envelope(g,box,color,opacity=.09){
 const geo=new T.BoxGeometry(...box.slice(3))
 const m=new T.Mesh(geo,new T.MeshBasicMaterial({...transparent,color,opacity}))
 const e=new T.LineSegments(new T.EdgesGeometry(geo),new T.LineBasicMaterial({...transparent,color,opacity:.8}))
 m.position.set(...box.slice(0,3));m.add(e);m.renderOrder=95;e.renderOrder=96;g.add(m)
}
function route(g,pts,color,dashed=true){
 const geo=new LineGeometry().setPositions(pts.flat())
 const m=new Line2(geo,new LineMaterial({...transparent,color,linewidth:dashed?3.2:2,dashed,dashSize:2,gapSize:.85}))
 m.computeLineDistances();m.renderOrder=103;g.add(m)
 for(const p of [pts[0],pts.at(-1)]){
  const pin=new T.Mesh(new T.SphereGeometry(.68,10,8),new T.MeshBasicMaterial({...transparent,color}))
  pin.position.set(...p);pin.renderOrder=105;g.add(pin)
 }
}
export function hadesPlan({root,items,camera,orbit,wake,frame,mounts,shade}){
 const ui=$('hStudy'),dock=$('hDock'),world=group(root),module=group(world),shell=group(module),racks=group(module)
 let active=false,id=location.hash.match(/^#hades([ABC])$/)?.[1]||'B',shot=location.hash==='#hadesDeck'?'decks':'compare',expanded=false
 const visible={crew:false,cargo:false,pipe:false,safe:false,flight:false,pins:true}
 const decks=Array.from({length:4},(_,i)=>{const d=group(module);deck(d,i);return d})
 const exploded=()=>shot==='decks'||shot.startsWith('l')
 const index=()=>Number(shot[1])-1
 const pins=[],options={},guard=group(world),light=new T.HemisphereLight(0xe1f1ff,0x8090a3,2.1)
 world.add(light)
 const sun=new T.DirectionalLight(0xffebd5,3.2)
 sun.position.set(8,12,-7);world.add(sun)
 armour(shell);deck(racks,3);racks.position.y=-14.6
 // Shared three-dimensional approach reservations. No additional live ship.
 envelope(guard,corridor,mint,.055)
 for(const [x] of sweeps){
  const m=new T.Mesh(new T.CylinderGeometry(106,106,48,80,1,true).rotateZ(Math.PI/2),new T.MeshBasicMaterial({...transparent,color:mint,opacity:.085,side:T.DoubleSide}))
  m.position.x=x;guard.add(m)
  for(const s of [-1,1]){
   const r=new T.Mesh(new T.TorusGeometry(106,.48,6,96).rotateY(Math.PI/2),new T.MeshBasicMaterial({...transparent,color:mint,opacity:.85}))
   r.position.x=x+24*s;guard.add(r)
  }
 }
 const common=group(world),cargo=group(common),pipe=group(common)
 route(cargo,b1,pink,false);route(cargo,[[316,-5.61,9.65],[431,-5.61,9.65]],pink,false)
 route(pipe,pipeNetwork().find(l=>l.mode==='pilot').pts,colors.pipe)
 for(const k of Object.keys(variants)){
  const g=group(world),safe=group(g),extra=group(g),port={}
  cradle(g,k)
  for(const [name,points] of Object.entries(links(k))){
   port[name]=group(g);route(port[name],points,colors[name])
  }
  bounds(k,true).forEach((box,i)=>envelope(i?extra:safe,box.map((n,j)=>j<3?n:n+4),colors.safe,.075))
  options[k]={g,safe,extra,port}
 }
 world.traverse(o=>o.layers.set(12))
 function offset(){
  const col=!compact()&&!dock.hidden?157:0
  camera.setViewOffset(innerWidth,innerHeight,col,innerWidth<570?-10:4,innerWidth,innerHeight)
  return innerWidth-2*col
 }
 function panel(open){
  dock.hidden=!open;ui.classList.toggle('open',open)
  $('hOpen').setAttribute('aria-expanded',open);offset();wake()
 }
 function aim(){
  const [p,w,h,dir]=shots[shot],width=offset()
  const height=Math.max(125,innerHeight-(innerWidth<570?223:185))
  const span=Math.max(w*innerHeight/width,h*innerHeight/height)
  orbit.target.copy(p?V(p):module.position)
  if(shot==='decks'&&expanded)orbit.target.y-=3
  if(shot==='close'&&expanded)orbit.target.y-=3
  camera.position.copy(orbit.target).addScaledVector(V(dir).normalize(),span/(2*Math.tan(camera.fov*Math.PI/360)))
  orbit.update();wake()
 }
 function focus(view){
  shot=view
  if(compact())panel(false)
  refresh();aim()
 }
 function pin(title,p,color,go,up=true){
  const b=document.createElement('button')
  b.textContent=title;b.className='shipPin';b.style.setProperty('--c',color);b.onclick=()=>focus(go)
  $('hPins').append(b);pins.push({p,b,up})
 }
 function labels(){
  $('hPins').replaceChildren();pins.length=0
  if(!visible.pins)return
  const at=(x,y,z)=>module.position.clone().add(new T.Vector3(x,y,z))
  if(exploded()){
   const positions=[[-9,0,6],[-12,0,3],[0,0,-4],[12,0,6],[0,0,-7]]
   for(const [i,[num,title,c,l]] of zones.entries()){
    if(!decks[l].visible)continue
    const pos=at(...positions[i]).add(decks[l].position)
    pin('HAD-'+num+' · '+title,pos,'#'+c.toString(16),'l'+(l+1),i!==4&&i!==2)
   }
   if(expanded&&decks[3].visible)pin('扩容阵列 · +12',at(7,0,-7).add(decks[3].position),amber,'l3',false)
   return
  }
  pin('X02 · 哈迪斯 '+id,at(0,shot==='end'?-7:0,-12),amber,'close',shot==='top'||(id==='B'&&shot!=='end'&&shot!=='under'))
  pin('X01 · D01 船坞',V([316,0,51]),ice,'compare',shot!=='top'&&(shot!=='compare'||id!=='B'))
  if(expanded)pin('塔尔塔罗斯扩容',at(9,-18,-3),amber,'l3',false)
  if(visible.flight)pin('EX-01 起降',V([316,0,78]),mint,'end')
  if(visible.cargo)pin('B1 密封接收间',V(b1.at(-1)),pink,'compare',false)
  if(visible.pipe)pin('波塞冬 · M02',V([344,0,-26.5]),colors.pipe,'top')
  if(visible.crew)pin('G01 人员外廊',V([285,0,-18.5]),ice,'top')
  if(shot==='fleet'){
   pin('R01 居住环',V([201,48,-86]),ice,'compare')
   pin('R02 生态环',V([431,48,-86]),ice,'compare')
  }
 }
 const k1=[]
 function inspectMounts(){
  k1.length=0
  for(const m of mounts){
   const b=new T.Box3().setFromObject(m,true)
   if(!b.isEmpty())k1.push([...b.getCenter(new T.Vector3()).toArray(),...b.getSize(new T.Vector3()).toArray()])
  }
 }
 function refresh(){
  const {name,at,note}=variants[id],open=exploded(),all=shot==='decks'
  const {rings,flight,service,installed,harbour}=review(id,expanded,items,k1)
  camera.near=1;camera.far=6000;camera.updateProjectionMatrix()
  camera.layers.set(12);if(!open)camera.layers.enable(0)
  light.visible=sun.visible=open
  module.position.set(...at)
  shell.visible=!open;racks.visible=!open&&expanded
  decks.forEach((d,i)=>{
   d.visible=open&&(all||Math.min(i,2)===index())&&(i<3||expanded)
   d.position.set(0,all?[14,0,-14,-22][i]:0,0)
   if(shot==='l3'&&expanded)d.position.x=i===3?-22:14
  })
  for(const [key,{g,safe,extra,port}] of Object.entries(options)){
   g.visible=!open&&key===id;safe.visible=visible.safe;extra.visible=visible.safe&&expanded
   for(const k of Object.keys(port))port[k].visible=visible[k]
  }
  guard.visible=!open&&visible.flight;common.visible=!open
  cargo.visible=visible.cargo;pipe.visible=visible.pipe
  for(const {body,k,id:code,planned,owner} of items){
   body.visible=owner!=='X02'&&!open&&!planned&&(visible.safe&&k===7||k===1&&visible.crew||k===5&&visible.cargo||visible.safe&&['M01','M02','O2','设备间','检疫加工','泊位'].includes(code))
   body.material.opacity=.32;body.renderOrder=93
  }
  for(const b of $('hOptions').children)b.classList.toggle('on',b.dataset.opt===id)
  for(const b of ui.querySelectorAll('[data-view]'))b.classList.toggle('on',b.dataset.view===shot)
  for(const b of $('hCapacity').children)b.setAttribute('aria-pressed',+b.dataset.size===+expanded)
  for(const b of $('hLayers').children)b.setAttribute('aria-pressed',visible[b.dataset.key])
  $('hViews').hidden=open;$('hLevels').hidden=!open
  $('hPhase').textContent=id+' / '+name+'　·　'+(open?(all?'分层示意 · 层距已拉开':shot==='l3'&&expanded?'封存阵列 · 并列展示':'甲板分区示意'):shot==='end'?'轴向截取 · 中段 94 m':'40 × 22 × 36 m　·　规划模型')
  $('hName').textContent=id+'　'+name;$('hNote').textContent=note
  $('hSlots').textContent=expanded?'向下延伸 7 m':'基础舱体'
  $('hMoment').textContent='浓液支管约 '+lengthOf(links(id).pipe).toFixed(1)+' m。每增载 1 t，横向质量矩 '+(at[2]>0?'+':'')+at[2]+' t·m。正值偏船坞侧，未计全舰重心。'
  const margin=n=>n<=0?'包围盒相交':n.toFixed(1)+' m'
  $('hValues').textContent=open?(all?'上层　接收分类与控制\n中层　有机处理、工业拆解与隔离\n底层　塔尔塔罗斯 · '+(expanded?24:12)+' 位':zones.filter(a=>a[3]===index()).map(a=>a[0]+'　'+a[4]).join('\n')):
   '重力环预留区　'+margin(rings)+'　/　起降 '+margin(flight)+'\n最近净距　'+margin(service)+'　/　检修预留 2 m\nK1 挂件　'+(Number.isFinite(installed)?margin(installed):'未装载')
  $('hExplain').textContent=open?'仅展示分区与封存位，尚未开放通行。切换联合图层可返回舰体。':
   (harbour<2?'与舰腹母港 C 的检修空间冲突，需重新布置。':service<2?'检修余量不足，需复核挂件。':'')+'仅粗查舱体包围盒，支架、管路待复核。虚线为拟建接口。'
  $('hDeck').textContent=open?'返回挂载比选　↗':'展开三层甲板　↗'
  labels();wake()
 }
 for(const b of $('hOptions').children)b.onclick=()=>{
  const prev=V(variants[id].at);id=b.dataset.opt
  if(!shots[shot][0]){
   const delta=V(variants[id].at).sub(prev)
   camera.position.add(delta);orbit.target.add(delta)
  }
  refresh()
 }
 for(const b of $('hCapacity').children)b.onclick=()=>{expanded=!!+b.dataset.size;refresh()}
 for(const b of $('hLayers').children){
  const k=b.dataset.key
  if(colors[k])b.style.setProperty('--c',colors[k])
  b.onclick=()=>{
   visible[k]=!visible[k]
   if(k!=='pins'&&exploded())focus('compare')
   else refresh()
  }
 }
 for(const b of ui.querySelectorAll('[data-view]'))b.onclick=()=>focus(b.dataset.view)
 $('hOpen').onclick=()=>panel(dock.hidden)
 $('hClose').onclick=()=>panel(false)
 $('hBack').onclick=()=>frame('shipPlan')
 $('hDeck').onclick=()=>focus(exploded()?'compare':'decks')
 window.addEventListener('keydown',e=>{
  if(active&&e.key==='Escape'&&!dock.hidden&&!document.body.classList.contains('folded')){e.preventDefault();panel(false)}
 })
 const v=new T.Vector3()
 function update(){
  // Clip to the midship bay in the axial view so drives and rings cannot obscure the section.
  if(shot==='end'){
   const d=camera.position.distanceTo(orbit.target)
   camera.near=Math.max(1,d-47);camera.far=d+47;camera.updateProjectionMatrix()
  }
  const occupied=[],right=innerWidth-(!dock.hidden&&!compact()?324:0)
  camera.updateMatrixWorld()
  for(const {p,b,up} of pins){
   v.copy(p).project(camera)
   const x=(v.x+1)*innerWidth/2,y=(1-v.y)*innerHeight/2
   b.hidden=true
   if(Math.abs(v.z)>1||x<72||x>right-72||y<0||y>innerHeight)continue
   for(const factor of [1,-1,1.6,-1.6,.58,-.58,2,-2]){
    const dy=Math.round(Math.min(78,innerHeight*.09)*factor*(up?-1:1)),cy=y+dy
    if(cy<(innerWidth<570?136:102)||cy>innerHeight-127||occupied.some(([u,w])=>Math.abs(u-x)<145&&Math.abs(w-cy)<34))continue
    b.style.left=x+'px';b.style.top=cy+'px';b.classList.toggle('above',dy<0)
    b.style.setProperty('--leg',Math.abs(dy)+'px');b.hidden=false;occupied.push([x,cy]);break
   }
  }
 }
 return {update,toggle(on){
  if(!active&&!on)return
  const first=!active;active=on;world.visible=on;ui.hidden=!on;shade.visible=!on
  $('globalPlan').classList.toggle('hades',on)
  orbit.minDistance=on?12:38
  if(!on){camera.near=1;camera.far=6000;camera.updateProjectionMatrix();return}
  if(first)panel(!compact())
  inspectMounts();refresh();aim()
 }}
}
