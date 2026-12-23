import * as T from 'three'
import {sources,cabinets,hatch,joint,receiver,route,distance,segments,trunkBox,reservations,isBuilt} from './returnRoutes.js'

const $=id=>document.getElementById(id)
const names={M02:'维修间',M01:'分析室',E02:'育苗区'}
const colors={A:'#c7acff',B:'#ffb352'}
const mint='#66ffcf',gold='#ffbc74',pink='#ff80b1',ice='#71e6ff'
const shots={
 ship:[[335,0,0],770,378,[-.37,.46,1]],
 line:[[356,0,0],266,254,[.49,1,.56]],
 top:[[354,0,0],256,247,[0,1,.001]],
 joint:[[427,-1,0],36,32,[1,.35,.34]],
 end:[[312,-5,10],47,43,[-.47,.53,1]],
 branch:[[313,-3,-8],99,78,[.2,1,.72]]
}
const svg=(tag,attrs)=>{
 const node=document.createElementNS('http://www.w3.org/2000/svg',tag)
 for(const [k,v] of Object.entries(attrs))node.setAttribute(k,v)
 $('routeInk').append(node)
 return node
}
export function returnPlan({root,rotors,items,camera,orbit,wake,frame}){
 const ui=$('routeStudy'),dock=$('routeDock')
 const moving=new T.Group(),fixed=new T.Group()
 rotors[431].add(moving);root.add(fixed)
 const layers={crew:true,clearance:false,shell:true}
 let option='B',source='all',shot='line',active=false
 const paths=[],pins=[],objects=[]
 const narrow=()=>innerWidth<=960
 const V=(...p)=>new T.Vector3(...p)
 const shared={transparent:true,depthTest:false,depthWrite:false,toneMapped:false}
 function envelope(box,color,opacity,rotor=false,edge=true){
  const [x,y,z,w,h,d]=box,geo=new T.BoxGeometry(w,h,d)
  const mesh=new T.Mesh(geo,new T.MeshBasicMaterial({...shared,color,opacity}))
  mesh.position.set(x-(rotor?431:0),y,z);mesh.renderOrder=95
  if(edge){
   const wire=new T.LineSegments(new T.EdgesGeometry(geo),new T.LineBasicMaterial({...shared,color,opacity:.82}))
   wire.renderOrder=96;mesh.add(wire)
  }
  ;(rotor?moving:fixed).add(mesh)
  return mesh
 }
 // Reserve service volumes, independent of the exaggerated screen-width strokes.
 for(const plan of ['A','B'])for(const {a,b,rotor} of segments(plan)){
  const line=envelope(trunkBox({a,b}),colors[plan],.4,rotor,false)
  const margin=envelope(trunkBox({a,b},1.6),ice,.13,rotor)
  objects.push({line,margin,plan,a,b})
 }
 for(const [id,box] of reservations){
  objects.push({line:envelope(box,gold,.38),plan:id==='下送井'?'B':null})
 }
 const track=new T.Mesh(new T.TorusGeometry(4.25,.085,6,80).rotateY(Math.PI/2),new T.MeshBasicMaterial({...shared,color:ice,opacity:.8}))
 track.position.x=427;track.renderOrder=97;fixed.add(track)
 envelope([...hatch,1.1,.9,.9],mint,.75,true)
 for(const [code,p] of Object.entries(cabinets))envelope([...p,.88,.92,.45],mint,.95,code==='E02')
 for(const g of [fixed,moving])g.traverse(o=>o.layers.set(12))
 const enabled=(id,value)=>{for(const b of $(id).children){
  const on=b.dataset.value===value
  b.classList.toggle('on',on);b.setAttribute('aria-pressed',on)
 }}
 function offset(){
  const shift=!dock.hidden&&!narrow()?151:0
  camera.setViewOffset(innerWidth,innerHeight,shift,innerHeight*(innerWidth<570?-.024:.005),innerWidth,innerHeight)
  return innerWidth-2*shift
 }
 function focus(next){
  if(next==='joint'&&source.startsWith('M')){source='E02';refresh()}
  shot=next
  const area=next==='line'&&source.startsWith('M')?'branch':next
  const [target,w,h,dir]=shots[area],width=offset()
  orbit.target.set(...target)
  const span=Math.max(w*innerHeight/width,h*innerHeight/Math.max(155,innerHeight-165))
  camera.position.copy(orbit.target).addScaledVector(V(...dir).normalize(),span/(2*Math.tan(camera.fov*Math.PI/360)))
  orbit.update();wake()
  enabled('routeShots',shot==='branch'?'line':shot)
  note()
 }
 function panel(open){
  dock.hidden=!open;ui.classList.toggle('open',open)
  $('routeOpen').setAttribute('aria-expanded',open)
  offset();wake()
 }
 $('routeOpen').onclick=()=>panel(dock.hidden)
 $('routeClose').onclick=()=>panel(false)
 $('routeBack').onclick=()=>frame('shipPlan')
 window.addEventListener('keydown',e=>{
  if(active&&e.key==='Escape'&&!dock.hidden&&!document.body.classList.contains('folded')){e.preventDefault();panel(false)}
 })
 function path(points,color,rotor=false,built=false){
  const back=svg('path',{stroke:'#03101f','stroke-width':built?6:5,opacity:.85})
  const base=svg('path',{stroke:color,'stroke-width':built?3:2.5,opacity:built?.95:.4})
  const flow=built?null:svg('path',{class:'march',stroke:color,'stroke-width':3})
  paths.push({back,base,flow,points,rotor})
 }
 function pin(text,pos,color,action,rotor=false,up=true){
  const dot=svg('circle',{r:4.5,fill:color,stroke:'#051322','stroke-width':1.75})
  const el=document.createElement('button')
  el.textContent=text;el.className='shipPin';el.style.setProperty('--c',color)
  el.onclick=()=>{action();if(narrow())panel(false)}
  $('routePins').append(el)
  pins.push({el,dot,pos,rotor,up})
 }
 function select(code){
  source=code;refresh();focus('line')
 }
 function note(){
  $('clearanceNote').textContent=shot==='joint'?'青色圆环为交接轨迹。旋转端每圈经过下方固定锁一次，须等对位后移交。':shot==='end'?'LC-01 处理翼下方已设 8 × 2.6 × 6 m 密封接收间，四个暂存位。':layers.clearance?'青框为 1.6 m 检修预留宽度。交接锁与穿舱位置仍需校核。':'点标注靠近，拖动旋转，滚轮缩放。实线已建，虚线为拟建走向。'
 }
 function refresh(){
  const primary=option==='B',color=colors[option],all=source==='all'
  const links=segments(option,source)
  ui.style.setProperty('--flow',color)
  enabled('routeChoices',option);enabled('routeSources',source)
  for(const b of $('routeLayers').children)b.setAttribute('aria-pressed',layers[b.dataset.layer])
  $('routeTrade').textContent=primary?'沿 G01 下层独立回运，不占用 K01 车次。B1 已开通 M02 封存浓液回运，M01、E02 待接入。':'复用 K01 空车返程，减少专用铺轨。需增加中途装箱锁、错峰调度与清洁联锁。'
  $('routeNumbers').innerHTML=sources.filter(c=>all||c===source).map(c=>{
   const metres=distance(route(option,c)),delta=metres-distance(route(primary?'A':'B',c))
   return '<div class="studyRow">'+c+' '+names[c]+'<span>'+metres.toFixed(1)+' m</span><small>'+(Math.abs(delta)<.05?'等长':(delta>0?'+':'')+delta.toFixed(1)+' m')+'</small></div>'
  }).join('')
  $('routeInfo').textContent='至 LC-01 的单程估算 · 末列为相对另一方案的差值。'+(source==='E02'?'环上货箱需等下方交接锁对齐。':'浓液、废滤芯分箱回运。')
  note()
  camera.layers.set(12);if(layers.shell)camera.layers.enable(0)
  for(const {id,body,edge,k,planned} of items){
   body.visible=!planned&&(layers.crew||k!==1)
   const area=['M01','M02','K01','检疫加工','G01','径向接驳','主轴'].includes(id)
   body.material.opacity=area?.36:id==='环廊'?.26:.13
   body.renderOrder=area?91:88
   if(edge)edge.material.opacity=area?.6:.26
  }
  for(const {line,margin,plan,a,b} of objects){
   line.visible=(!plan||plan===option)&&(!a||links.some(p=>String(p.a)===String(a)&&String(p.b)===String(b)))
   if(margin)margin.visible=layers.clearance&&line.visible
  }
  $('routeInk').replaceChildren();$('routePins').replaceChildren();paths.length=0;pins.length=0
  path([[316,-5.61,9.65],[431,-5.61,9.65]],pink,false,true)
  for(const link of links){
   const built=primary&&isBuilt(link)
   path([link.a,link.b],built?mint:color,link.rotor,built)
  }
  for(const code of sources)pin(code+' '+names[code],cabinets[code],all||source===code?mint:'#85a0ae',()=>select(code),code==='E02',code!=='E02')
  pin('LC-01 密封接收间',receiver,mint,()=>focus('end'),false,false)
  pin('R02 固定交接锁',joint,ice,()=>focus('joint'),false,false)
  pin('K01 物流干线',[379,-5.61,9.65],pink,()=>focus('line'),false,false)
  if(layers.crew)pin('G01 船员外廊',[313,0,-18.5],ice,()=>focus('branch'))
  pin('旋转端',hatch,mint,()=>focus('joint'),true,true)
  if(primary)pin('下送井',[312,-6,-26.2],color,()=>focus('branch'))
  else pin('转卸锁',[316,-5.61,9.65],color,()=>focus('end'))
  wake()
 }
 for(const [id,callback] of Object.entries({
  routeChoices:value=>{option=value;refresh()},
  routeSources:select,routeShots:value=>{focus(value);if(narrow())panel(false)}
 }))for(const b of $(id).children)b.onclick=()=>callback(b.dataset.value)
 for(const b of $('routeLayers').children)b.onclick=()=>{
  const key=b.dataset.layer;layers[key]=!layers[key];refresh()
 }
 const v=V()
 function project(pos,rotor){
  v.set(...pos)
  if(rotor)v.applyQuaternion(rotors[431].quaternion)
  v.applyMatrix4(camera.matrixWorldInverse)
  if(v.z>=-camera.near)return null
  v.applyMatrix4(camera.projectionMatrix)
  return [(v.x+1)*innerWidth/2,(1-v.y)*innerHeight/2]
 }
 function update(){
  camera.updateMatrixWorld()
  const angle=rotors[431].rotation.x-Math.PI/2
  const gap=Math.acos(Math.cos(angle))*180/Math.PI
  const phase=(gap<1?'后环对位窗口':'后环相差 '+gap.toFixed(0)+'°')+(option==='B'?'　·　B1 已通':'　·　A 备选')
  if($('routePhase').textContent!==phase)$('routePhase').textContent=phase
  for(const {back,base,flow,points,rotor} of paths){
   const [a,b]=points.map(p=>project(p,rotor))
   const d=a&&b?'M'+a+'L'+b:''
   for(const path of [back,base,flow])if(path)path.setAttribute('d',d)
  }
  const placed=[],right=innerWidth-(dock.hidden||narrow()?0:308),small=innerWidth<570
  for(const {el,dot,pos,rotor,up} of pins){
   const local=shot!=='joint'||pos===joint||pos===hatch
   const point=local&&project(pos,rotor),[x,y]=point||[-20,-20]
   dot.setAttribute('cx',x);dot.setAttribute('cy',y)
   el.hidden=true
   if(!point||x<(small?47:60)||x>right-(small?47:60)||y<0||y>innerHeight)continue
   if(pos===hatch&&shot!=='joint'||pos===joint&&shot==='joint'&&gap<5)continue
   if((el.textContent==='下送井'||el.textContent==='转卸锁')&&!['end','branch'].includes(shot)&&source==='all')continue
   for(const f of [1,-1,1.72,-1.72,.58,-.58,2.3,-2.3]){
    const dy=Math.round(Math.min(84,innerHeight*.104)*f*(up?-1:1)),cy=y+dy
    if(cy<(small?122:93)||cy>innerHeight-110||placed.some(([a,b])=>Math.abs(a-x)<(small?94:120)&&Math.abs(b-cy)<34))continue
    el.style.left=x+'px';el.style.top=cy+'px';el.classList.toggle('above',dy<0)
    el.style.setProperty('--leg',Math.abs(dy)+'px');el.hidden=false;placed.push([x,cy]);break
   }
  }
 }
 return {update,toggle(on){
  if(on&&!active)panel(!narrow())
  active=on;fixed.visible=moving.visible=on;ui.hidden=!on
  $('globalPlan').classList.toggle('routing',on)
  if(on){refresh();focus(shot)}
 }}
}
