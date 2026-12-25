import * as T from 'three'
import {Line2} from 'three/addons/lines/Line2.js'
import {LineGeometry} from 'three/addons/lines/LineGeometry.js'
import {LineMaterial} from 'three/addons/lines/LineMaterial.js'
import {media,pipeNetwork,labs,pilotEnd,pilotValve,pump,radius,rotary,collarX} from './poseidon.js'
import {runs,flange as collar,upperPort} from './flowSpec.js'
import {volumes} from './pilotSpec.js'
import {points as b1} from './crossLine.js'

const $=id=>document.getElementById(id),V=a=>new T.Vector3(...a)
const ice='#85e4f0',amber='#ffb563',rose='#ff84b3'
const shots={
 fleet:[[335,0,0],742,338,[-.67,.49,1]],
 hangar:[[334,-4,32],54,46,[.61,.84,1]],
 service:[[526,-4,10],62,45,[-.63,.66,1]],
 bridge:[[100,16,0],59,52,[.64,.54,1]],
 spine:[[354,0,-8],204,120,[.21,1,.52]],
 trial:[[329,-4,-10],62,57,[.28,1,.53]],
 front:[[207,0,0],29,23,[1,.45,.81]],
 rear:[[437,0,0],29,23,[1,.45,.81]],
 plant:[[316,-6,8],44,36,[-.46,.83,1]],
 power:[[548,0,0],184,154,[.71,1,.47]]
}
const [eco,lab,shop]=labs
const names=['前环','后环']
const hubs=[201,431]
const stageNames={all:'现有与拟建',live:'已建管线',plan:'拟建管网'}
// The geometry stays outside the ship tree. Layers, line thickness and
// schematic flow never affect GLB, inventory, navigation or ring speed.
export function pipePlan({root,rotors,items,camera,orbit,wake,frame}){
 const ui=$('poseStudy'),dock=$('pipeDock'),paths=pipeNetwork().filter(l=>!(l.k===3&&l.mode==='plan')&&!(l.k===0&&l.mode==='live')&&!(l.hub===431&&[0,2].includes(l.k)))
 const live=(k,pts,hub=0)=>paths.push({k,pts,hub,mode:'live'})
 live(3,runs.branch);live(2,[...runs.greyTurn].reverse(),431);live(2,runs.grey)
 live(0,[...runs.cleanTurn].reverse(),431);live(0,runs.clean)
 live(0,[upperPort,[434.76,0,97.76],eco],431)
 live(0,[runs.clean.at(-1),[shop[0],2.24,-26.54],[lab[0],2.24,-26.54],lab])
 live(0,[[shop[0],2.24,-26.54],shop])
 const trial=paths.find(l=>l.mode==='pilot'),parents={},pins=[],symbols=[],lines=[]
 const visibility={crew:true,shell:true,cargo:false,space:false,tags:true,pulse:!matchMedia('(prefers-reduced-motion: reduce)').matches}
 let active=false,choice=-1,stage='all',shot='fleet',clock=0,previous=0
 const namedPipe=k=>choice===-2||choice===-1&&k<4||choice===k
 const enabled=l=>namedPipe(l.k)&&(stage==='all'||(stage==='live')===(l.mode!=='plan'))
 const compact=()=>innerWidth<=960
 const opts={transparent:true,depthTest:false,depthWrite:false,toneMapped:false}
 for(const h of [0,...hubs]){
  const g=parents[h]=new T.Group()
  ;(rotors[h]||root).add(g)
  g.position.x=-h
 }
 function glyph(parent,geo,p,color,opacity,order=99){
  const m=new T.Mesh(geo,new T.MeshBasicMaterial({...opts,color,opacity}))
  m.position.set(...p);m.renderOrder=order;parent.add(m)
  return m
 }
 function line(l,color,ref=false){
  const geo=new LineGeometry().setPositions(l.pts.flat())
  const mat=new LineMaterial({...opts,color,linewidth:2.4,dashed:!ref&&l.mode==='plan'})
  const mesh=new Line2(geo,mat)
  mesh.computeLineDistances();mesh.renderOrder=ref?94:l.mode==='live'?106:102
  const g=parents[l.hub||0]
  g.add(mesh)
  const curve=new T.CurvePath()
  for(let i=1;i<l.pts.length;i++)curve.add(new T.LineCurve3(V(l.pts[i-1]),V(l.pts[i])))
  const wide=ref?null:new T.Group()
  if(wide){
   g.add(wide)
   // Preserve each elbow on the pilot when checking service clearance.
   if(l.mode==='pilot'){
    for(const leg of curve.curves)glyph(wide,new T.TubeGeometry(leg,1,.65,12,false),[0,0,0],color,.17,95)
    for(const p of l.pts.slice(1,-1))glyph(wide,new T.SphereGeometry(.65,12,8),p,color,.17,95)
   }else glyph(wide,new T.TubeGeometry(curve,Math.max(l.pts.length*3,24),.65,6,false),[0,0,0],l.mode==='live'?ice:color,.17,95)
  }
  const dot=ref?null:glyph(g,new T.SphereGeometry(1,8,6),l.pts[0],'#ffffff',.96,109)
  lines.push({mesh,mat,wide,dot,l,curve,ref})
 }
 for(const l of paths)line(l,media[l.k][1])
 line({pts:b1},rose,true)
 line({pts:[[316,-5.61,9.65],[431,-5.61,9.65]]},rose,true)
 const ringGeo=(r,t)=>new T.TorusGeometry(r,t,8,84).rotateY(Math.PI/2)
 // Hollow fixed collars and revolving pickup shoes. Each service owns a
 // different axial station, leaving an open bore around the crew axis.
 for(const h of hubs){
  const casing=new T.Group()
  parents[0].add(casing)
  const rotor=new T.Group();parents[h].add(rotor)
  const bank=h+6.34,radius=h===431?collar.seal:5.8
  for(const side of [-1,1]){
   const x=bank+1.9*side
   glyph(casing,ringGeo(radius,.31),[x,0,0],0x466680,.78)
   glyph(casing,ringGeo(radius+.27,.045),[x,0,0],ice,.94,100)
   for(let j=0;j<16;j++){
    const a=Math.PI*j/8
    glyph(casing,new T.BoxGeometry(.31,.16,.3),[x+.25*side,Math.sin(a)*radius,Math.cos(a)*radius],0xc3dfec,.94,101).rotation.x=-a
   }
  }
  for(const k of rotary){
   const x=h===431&&k===1?collarX(h,6):collarX(h,k),c=media[k][1]
   const seal=glyph(casing,ringGeo(radius,.15),[x,0,0],c,.92,101)
   const shoe=glyph(rotor,new T.BoxGeometry(.47,.84,.52),[x,0,radius],c,1,107)
   const fixed=glyph(casing,new T.BoxGeometry(.44,.66,.75),[x,k===2?-radius:radius,0],c,1,107)
   symbols.push({parts:[seal,shoe,fixed],k,planned:h!==431||![0,2].includes(k)})
  }
  glyph(rotor,new T.BoxGeometry(3.33,1.12,.35),[bank,0,radius+.46],0x648899,.75)
  for(const j of [-1,1])glyph(rotor,new T.BoxGeometry(3.18,.07,.12),[bank,j*.52,radius+.68],amber,1,108)
  symbols.push({parts:[casing,rotor],joint:true,planned:h!==431})
 }
 // Reserved interface skids and shut-off valve envelopes.
 for(const [p,k,w] of [[volumes.receiver.slice(0,3),3,1.60],[[320.6,-8.9,4.1],2,1.7],[[322.6,-8.9,3.1],1,1.6],[[333.5,-1,40],6,1.6],[[566,1,8],5,2.4]]){
  const c=media[k][1],g=new T.Group();parents[0].add(g)
  glyph(g,new T.BoxGeometry(w,k===3?.94:1.35,k===3?.94:1.65),p,c,.38)
  const edge=new T.LineSegments(new T.EdgesGeometry(new T.BoxGeometry(w,k===3?.94:1.35,k===3?.94:1.65)),new T.LineBasicMaterial({...opts,color:c}))
  edge.position.set(...p);edge.renderOrder=107;g.add(edge)
  symbols.push({parts:[g],k,planned:k!==3&&p[0]!==320.6&&p[0]!==322.6})
 }
 for(const [x,y,z] of [[343,-6.9,-23.6],pilotValve]){
  const g=new T.Group();parents[0].add(g)
  g.position.set(x,y,z)
  if(x===317.4)g.rotation.y=Math.PI/2
  for(const k of [-1,1])glyph(g,new T.CylinderGeometry(.41,.41,.17,16),[k*.33,0,0],amber,1,107).rotation.z=Math.PI/2
  glyph(g,new T.BoxGeometry(.54,.64,.56),[0,0,0],0x628098,1,107)
  glyph(g,new T.CylinderGeometry(.09,.09,.6,8),[0,.49,0],ice,.94,107)
  glyph(g,new T.TorusGeometry(.42,.059,6,22),[0,.82,0],amber,1,108).rotation.x=Math.PI/2
  symbols.push({parts:[g],k:3,planned:false})
 }
 for(const g of Object.values(parents))g.traverse(o=>o.layers.set(12))
 function offset(){
  const col=!compact()&&!dock.hidden?154:0
  camera.setViewOffset(innerWidth,innerHeight,col,innerWidth<570?-18:2,innerWidth,innerHeight)
  return innerWidth-2*col
 }
 function panel(open){
  dock.hidden=!open;ui.classList.toggle('open',open)
  $('pipeOpen').setAttribute('aria-expanded',open)
  offset();wake()
 }
 function aim(){
  const [pos,w,h,dir]=shots[shot],width=offset()
  const height=Math.max(145,innerHeight-(innerWidth<570?202:162))
  const span=Math.max(w*innerHeight/width,h*innerHeight/height)
  orbit.target.set(...pos)
  camera.position.copy(orbit.target).addScaledVector(V(dir).normalize(),span/(2*Math.tan(camera.fov*Math.PI/360)))
  orbit.update();wake()
 }
 function focus(id){
  if(id==='pump'){
   const pos=V(pump).applyQuaternion(rotors[431].quaternion)
   shots.pump=[pos.toArray(),82,69,[.9,.64,1]]
  }
  shot=id
  if(id==='trial'){choice=3;stage='all';visibility.cargo=true}
  if(id==='front'||id==='rear'){
   if(!rotary.includes(choice))choice=-2
   stage='all'
  }
  if(id==='power'){choice=5;stage='plan'}
  if(id==='plant'&&(choice>3||choice===0||stage==='live')){choice=-1;stage='all'}
  if(id==='spine'&&choice>4)choice=-1
  if(id==='fleet'&&choice===3)visibility.cargo=false
  if(compact())panel(false)
  aim();refresh()
 }
 function select(k){
  choice=k
  if(stage==='live'&&k!==0&&k!==3)stage='all'
  if(k===3){if(stage==='plan')stage='all';shot='trial';visibility.cargo=true}
  else if(k===5)shot='power'
  else if(k===6||shot==='hangar'||shot==='service'||shot==='pump'||shot==='bridge'||shot==='trial'||shot==='power'||shot==='plant')shot='fleet'
  if(compact())panel(false)
  aim();refresh()
 }
 $('pipeAll').onclick=()=>{shot='fleet';select(-2)}
 for(const k of [-1,0,1,2,3,4,5,6]){
  const b=document.createElement('button')
  b.dataset.k=k;b.textContent=k<0?'水循环':media[k][0]
  b.style.setProperty('--c',k<0?ice:media[k][1])
  b.onclick=()=>select(k)
  $('pipeMedia').append(b)
 }
 for(const b of $('pipeStage').children)b.onclick=()=>{
  stage=b.dataset.stage
  if(stage==='live'){choice=-1;shot='spine';aim()}
  else if(stage==='plan'&&shot==='trial'){choice=3;shot='spine';aim()}
  else if(choice===0){choice=-1;shot='fleet';aim()}
  refresh()
 }
 for(const b of $('pipeSwitch').children)b.onclick=()=>{
  const k=b.dataset.layer;visibility[k]=!visibility[k];refresh()
 }
 for(const b of $('pipeShots').children)b.onclick=()=>focus(b.dataset.shot)
 $('pipeOpen').onclick=()=>panel(dock.hidden)
 $('pipeBack').onclick=()=>frame('shipPlan')
 $('pipeTrial').onclick=()=>focus('trial')
 $('pipeClose').onclick=()=>panel(false)
 window.addEventListener('keydown',e=>{
  if(active&&e.key==='Escape'&&!dock.hidden&&!document.body.classList.contains('folded')){e.preventDefault();panel(false)}
 })
 function pin(name,pos,color,go,up=true,h=0){
  const b=document.createElement('button')
  b.className='shipPin';b.style.setProperty('--c',color);b.textContent=name
  b.onclick=()=>focus(go);$('pipePins').append(b);pins.push({b,pos,up,h})
 }
 function labels(){
  $('pipePins').replaceChildren();pins.length=0
  if(!visibility.tags)return
  const live=stage==='live',plan=stage==='plan'
  if(shot==='pump'){
   if(namedPipe(0)&&!plan)pin('W05 泵站',pump,media[0][1],'pump',false,431)
   pin('E02 育苗区',eco,ice,'pump',true,431)
   return
  }
  if(shot==='front'||shot==='rear'){
   const h=shot==='front'?201:431
   if(!live){
    pin('固定侧 · 密封环',[h+6.3,-radius,0],ice,shot,false)
    pin('旋转侧 · 集管',[h+6.3,0,radius],amber,shot,true,h)
   }
   if(visibility.crew)pin('主轴通道',[h,0,0],ice,'spine')
   return
  }
  if(shot==='plant'||shot==='trial'){
   if(namedPipe(3)&&!plan){
    pin('LC-01 独立接收盒',volumes.receiver.slice(0,3),amber,'plant',false)
    pin('M02 油水分离',shop,amber,'trial')
    pin('隔离阀',pilotValve,amber,'plant')
   }
   if(visibility.cargo){
    pin('B1 接收间',b1.at(-1),rose,'plant',false)
    pin('B1 下送井',[312,-6.5,-26.2],rose,'trial')
   }
   if(shot==='plant'&&!live){
    if(namedPipe(1))pin('再生出口',[322.6,-8.9,3.1],media[1][1],'fleet')
    if(namedPipe(2))pin('废水预处理',[320.6,-8.9,4.1],media[2][1],'spine')
   }
   return
  }
  if(namedPipe(5)&&!live){
   pin('P3 动力换热',[566,1,8],media[5][1],'power')
   for(const j of [-1,1])pin('散热阵列 '+(j>0?'A':'B'),[604,-2,41*j],media[5][1],'power',j<0)
  }
  if(namedPipe(6)&&!live){
   pin('H01 设备间',[333.5,-1,40],media[6][1],'hangar',false)
   pin('动力检修',[524,-1,8],media[6][1],'service')
  }
  if(choice>4)return
  if(!live&&choice!==3){
   for(const [i,h] of hubs.entries())pin(names[i]+' · 旋转接头',[h+6,0,0],amber,i?'rear':'front',i===0)
   if(namedPipe(0)||namedPipe(4))pin('舰桥',[91,29,0],ice,'bridge',false)
  }
  if(namedPipe(0)&&!plan)pin('W05 泵站',pump,media[0][1],'pump',false,431)
  if(choice!==4){
   pin('M02 维修间',shop,ice,live?'spine':'trial')
   pin('M01 分析室',lab,ice,'spine')
   if(choice!==3)pin('E02 育苗区',eco,ice,'pump',true,431)
  }
  if(!live&&(namedPipe(1)||namedPipe(2)||namedPipe(3)))pin('LC-01 处理翼',pilotEnd,amber,'plant',false)
 }
 function refresh(){
  const hub=shot==='front'?201:shot==='rear'?431:0,joint=hub!==0
  const shell=visibility.shell&&!joint
  camera.layers.set(12);if(shell)camera.layers.enable(0)
  for(const {body,edge,id,k,planned} of items){
   const on=k===1?visibility.crew:k===5?visibility.cargo:k!==9||namedPipe(3)&&stage!=='plan'
   body.visible=on&&!planned&&(!joint||['主轴','转接舱','径向接驳'].includes(id))
   const emph=['M01','M02','检疫加工','密封接收间','主轴','G01'].includes(id)
   body.material.opacity=emph?.27:id==='环廊'?.23:.09
   body.renderOrder=emph?91:87
   if(edge)edge.material.opacity=emph?.52:.18
  }
  for(const {l,mesh,wide,ref,dot} of lines){
   const near=!joint||l.mode==='plan'&&rotary.includes(l.k)&&l.length<300&&l.pts.some(p=>Math.abs(p[0]-hub)<9)
   mesh.visible=ref?visibility.cargo&&!joint:enabled(l)&&near&&(shot!=='trial'||l.mode==='pilot')
   if(wide)wide.visible=mesh.visible&&visibility.space
   if(dot)dot.visible=mesh.visible&&visibility.pulse&&l.length>4
  }
  for(const {parts,k,joint,planned=true} of symbols){
   const on=(planned?stage!=='live':stage!=='plan')&&(joint?rotary.some(namedPipe):namedPipe(k))
   parts.forEach(o=>o.visible=on)
  }
  const mark=(id,fn)=>{for(const b of $(id).children)b.setAttribute('aria-pressed',String(fn(b.dataset)))}
  mark('pipeMedia',d=>Number(d.k)===choice)
  $('pipeAll').setAttribute('aria-pressed',String(choice===-2&&!joint))
  for(const b of $('pipeSwitch').children)b.disabled=joint&&['shell','cargo'].includes(b.dataset.layer)
  mark('pipeSwitch',d=>visibility[d.layer]&&(!joint||!['shell','cargo'].includes(d.layer)))
  for(const b of $('pipeShots').children)b.classList.toggle('on',b.dataset.shot===shot)
  for(const b of $('pipeStage').children)b.classList.toggle('on',b.dataset.stage===stage)
  ui.style.setProperty('--accent',media[choice]?.[1]||ice)
  $('pipeTitle').textContent=joint?'旋转接头 · 已装与预留':choice<0?choice===-1?'水循环总览':'七类管网':media[choice][0]+'管网'
  $('pipeMetric').textContent=joint?(shot==='rear'?'R 7.15 m':'前环预留'):choice===3?'试验段 '+trial.length.toFixed(2)+' m':stageNames[stage]
  $('pipeDesc').textContent=joint?'后环净水和废水分腔，干带检漏。再生水、供氧及前环留空。主轴中心保留人员通道。':
   stage==='live'?'已建 W05 供水、M01 分管、P-01 和 R02 双环。运行与隔离见分流台。':
   choice===3?'M02 → LC-01 · P-01 试验管已建。B1 箱运独立，X02 支段封帽，M01 轮用下游。':
   media[choice]?.[2]||(stage==='plan'?'仅显示拟建管线和预留接口。选择单一介质或切换到试验段查看布置。':'蓝色实线为 W05 供水路径。橙色实线为 P-01 固定管，虚线待建。点选介质可单独查看。')
  $('pipeNote').textContent=visibility.space?'半透明 1.3 m 为检修参考宽度，人员只走安全侧。':'拖动旋转，滚轮缩放。光点仅作流向示意。泵压与在管量见固定管控制台。'
  labels();wake()
 }
 const vector=new T.Vector3()
 function update(){
  const now=performance.now()
  if(visibility.pulse)clock+=Math.min(.1,(now-previous)/1000)
  previous=now
  const dist=camera.position.distanceTo(orbit.target),px=dist*.5/innerHeight
  if(shot==='pump'){
   const pos=V(pump).applyQuaternion(rotors[431].quaternion)
   camera.position.addScaledVector(orbit.target,-1).add(pos)
   orbit.target.copy(pos);orbit.update()
  }
  const phase=shot==='front'||shot==='rear'?names[Number(shot==='rear')]+'相位 '+Math.floor((rotors[shot==='front'?201:431].rotation.x*180/Math.PI%360+360)%360)+'°　/　拟建接口':
   (choice<0?choice===-1?'水循环':'全部介质':media[choice][0])+'　·　'+(stage==='all'?'实装与预留':stageNames[stage])
  if($('pipePhase').textContent!==phase)$('pipePhase').textContent=phase
  for(const {mesh,mat,dot,curve,l} of lines){
   if(!mesh.visible)continue
   const w=l.mode==='pilot'?3.9:l.mode==='live'?3.1:choice===l.k?2.9:1.95
   mat.linewidth=w*(innerWidth<610?.75:1)
   mat.dashSize=px*9;mat.gapSize=px*4.4
   if(dot?.visible){
    curve.getPoint((clock/Math.max(3,l.length/15))%1,dot.position)
    dot.scale.setScalar(px*(choice===l.k?3.3:2.4))
   }
  }
  camera.updateMatrixWorld()
  const placed=[],right=innerWidth-(!dock.hidden&&!compact()?316:0)
  for(const {b,pos,up,h} of pins){
   vector.set(...pos)
   if(h)vector.applyQuaternion(rotors[h].quaternion)
   vector.project(camera)
   const x=(vector.x+1)*innerWidth/2,y=(1-vector.y)*innerHeight/2
   b.hidden=true
   if(Math.abs(vector.z)>1||x<54||x>right-57||y<0||y>innerHeight)continue
   for(const scale of [1,1.7,-1,-1.7,.55,-.55,2.3,-2.3]){
    const d=Math.round(Math.min(86,innerHeight*.106)*scale*(up?-1:1)),cy=y+d
    if(cy<(innerWidth<570?132:102)||cy>innerHeight-115||placed.some(([a,t])=>Math.abs(a-x)<126&&Math.abs(t-cy)<35))continue
    b.style.left=x+'px';b.style.top=cy+'px';b.classList.toggle('above',d<0)
    b.style.setProperty('--leg',Math.abs(d)+'px');b.hidden=false;placed.push([x,cy]);break
   }
  }
 }
 let first=true
 return {update,toggle(on){
  if(!active&&!on)return
  if(on&&!active)panel(!compact())
  active=on;ui.hidden=!on
  for(const g of Object.values(parents))g.visible=on
  $('globalPlan').classList.toggle('piping',on)
  orbit.minDistance=on?6:38
  if(!on)return
  if(first&&location.hash==='#poseidonPilot')focus('trial')
  else{aim();refresh()}
  first=false
 }}
}
