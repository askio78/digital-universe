import * as T from 'three'
import {defaults,designs,layoutOf,checkSpace,drill,vessels,rackDrive,jointPose,walkway} from './harbour.js'
import {harbourModel} from './harbourModel.js'
import {sequence,plant,bays} from './fleet.js'
import {sweeps} from './hades.js'
const el=k=>document.getElementById('hb'+k),buttons=k=>Array.from(el(k).children)
const slim=()=>innerWidth<=960,V=a=>new T.Vector3(...a),modes=Object.keys(designs)
const views=[
 [[330,-8,0],790,336,[-.38,-.54,1]],
 [[316,-24,0],348,213,[-.49,-.7,1]],
 [[316,-51,0],208,145,[1,-.31,.53]],
 [[316,-30,0],210,166,[1,0,0],86],
 [[316,-57,0],212,182,[0,-1,.0001]],
 [[316,-43,0],145,97,[1,-.12,.28]],
 [[316,-72,0],278,175,[1,-.12,.12]],
 [[316,-58,0],193,113,[1,-.095,.21],90],
 [[316,-55,39],103,83,[1,-.03,.055],78]
]
function overlays(world){
 const hints=new T.Group();world.add(hints)
 function mesh(obj,order){
  obj.layers.set(12);obj.renderOrder=order;hints.add(obj);return obj
 }
 const style={depthTest:false,depthWrite:false,transparent:true,toneMapped:false}
 function box(c){
  const m=mesh(new T.Mesh(new T.BoxGeometry(),new T.MeshBasicMaterial({...style,color:c,opacity:.07})),91)
  const e=mesh(new T.LineSegments(new T.EdgesGeometry(m.geometry),new T.LineBasicMaterial({...style,color:c,opacity:.7})),92)
  return (b,visible)=>{
   for(const o of [m,e]){o.visible=visible;o.position.set(...b.slice(0,3));o.scale.set(...b.slice(3))}
  }
 }
 const zones=[...sweeps,plant('B'),...bays('B',24).map(b=>b.box)]
 const zonesDraw=zones.map((_,i)=>box(i===2?0xffa750:0x7ed6ec))
 const paths=[...vessels,vessels[0]].map(([,l,s,color],index)=>{
  const b=box(color)
  const mat=new T.MeshBasicMaterial({...style,color,opacity:.94})
  const parts=Array.from({length:18},()=>mesh(new T.Mesh(new T.CylinderGeometry(.46,.46,1,10),mat),96))
  const nodes=Array.from({length:19},()=>mesh(new T.Mesh(new T.SphereGeometry(1.1,12,8),mat),97))
  const y=new T.Vector3(0,1,0)
  return (f,mode,step,show,transfer)=>{
   b(f.lane,show[0]&&index!==3)
   if(!show[1]||index===3&&mode!=='C'){
    for(const o of [...nodes,...parts])o.visible=false
    return
   }
   const coords=mode==='C'?walkway(f,s||(index===3?-1:1)):[[316,0,0],[316,-24,0]]
   if(mode!=='C'){
    if(!s)coords.push([f.at[0],-25,0])
    else coords.push([316,mode==='A'?-31:-36,s*({A:16,B:38,D:21}[mode])])
    coords.push(f.point(19))
   }
   coords.push(f.point(16.5-9*sequence(step).sleeve*(s?transfer:1)))
   nodes.forEach((o,i)=>{
    o.visible=show[1]&&i<coords.length
    if(o.visible)o.position.set(...coords[i])
   })
   parts.forEach((o,i)=>{
    o.visible=show[1]&&i<coords.length-1
    if(!o.visible)return
    const a=V(coords[i]),d=V(coords[i+1]).sub(a)
    o.position.copy(a).addScaledVector(d,.5);o.scale.y=d.length()
    o.quaternion.setFromUnitVectors(y,d.normalize())
   })
  }
 })
 return (fleet,mode,pos,show,transfer)=>{
  zonesDraw.forEach((draw,i)=>draw(zones[i],show[0]))
  paths.forEach((draw,i)=>draw(fleet[i%3],mode,pos[i%3],show,transfer))
 }
}
export function harbourPlan({root,camera,orbit,wake,frame,items,shade,mounts,berth,stages}){
 const ui=el('Study'),dock=el('Dock'),model=harbourModel(root,berth.craft),guides=overlays(model.world)
 const conf=defaults(),drive=rackDrive(conf),sim=drill(),show=[false,false,true],masked=[]
 conf.mode=location.hash.match(/^#harbour([ABCD])$/)?.[1]||'C'
 let shot=location.hash==='#harbourEnd'?3:location.hash==='#harbourGate'?5:2
 let open=false,active=false,target=1,chosen=0,last=0,fleet,limits,narrow=slim()
 if(['#harbourShell','#harbourC','#harbourD','#harbourLoop','#harbour'].includes(location.hash))shot=7
 if(location.hash==='#harbourPath'){shot=7;show[1]=true}
 const loopViews={
  2:[[316,-65,0],225,151,[1,-.23,.59],108],
  3:[[316,-42,0],230,211,[1,0,0],93],
  5:[[316,-64,0],177,147,[1,-.05,.095],88],
  6:[[316,-97,0],302,222,[1,-.05,.12],105],
  7:[[316,-67,0],202,151,[1,0,0],96]
 }
 const wideStern=[[316,-92,0],288,209,[1,0,0],99]
 const angleFor=i=>conf.mode==='C'&&i===7&&occupied()?wideStern:conf.mode==='C'&&loopViews[i]||views[i]
 if(location.hash==='#harbourDrive'){conf.mode='D';shot=7;drive.preview()}
 // Hide whole outlying assemblies in close views so rings never slice through a carrier.
 const outer=[]
 function isolate(enabled){
  if(!!outer.length===enabled)return
  if(enabled){
   for(const g of [...stages[1].slice(0,2),...stages[2],...stages[3]])g.traverse(o=>{
    if(o.layers.isEnabled(0)){outer.push(o);o.layers.disable(0)}
   })
  }else{
   for(const o of outer)o.layers.enable(0)
   outer.length=0
  }
 }
 const moving=()=>drive.active()
 const occupied=()=>sim.queue.length>0||sim.pos.some(Boolean)
 const panel=open=>{
  dock.hidden=!open;ui.classList.toggle('open',open);el('Open').setAttribute('aria-expanded',open);offset();wake()
 }
 function offset(){
  const dx=!slim()&&!dock.hidden&&!document.body.classList.contains("folded")?163:0
  camera.setViewOffset(innerWidth,innerHeight,dx,innerWidth<570?16:28,innerWidth,innerHeight)
  return innerWidth-dx*2
 }
 new MutationObserver(()=>{if(active){offset();wake()}})
  .observe(document.getElementById('fold'),{attributes:true,attributeFilter:['aria-expanded']})
 function aim(i,close=true){
  shot=i;isolate([2,3,5,6,7,8].includes(i))
  if(close&&slim())panel(false)
  const [p,w,h,dir]=angleFor(i)
  const stern=conf.mode==='C'&&i===7
  camera.zoom=stern?2.35:1
  model.outskirts.visible=!stern
  const span=Math.max(w*innerHeight/offset(),h*innerHeight/Math.max(200,innerHeight-(innerWidth<570?292:239)))
  orbit.target.copy(V(p))
  camera.position.copy(orbit.target).addScaledVector(V(dir).normalize(),span*camera.zoom/(2*Math.tan(camera.fov*Math.PI/360)))
  orbit.update()
  buttons('Views').forEach((b,j)=>b.classList.toggle('on',i===j))
  wake()
 }
 function controls(){
  const d=conf.mode==='D',busy=sim.queue.length>0,lock=!!occupied()||moving()
  const allow=!busy&&!moving()&&(!d||conf.spread===1)
  el('Aux').hidden=!d&&conf.mode!=='C'
  el('Focus').textContent=d?'机械臂特写':'舰尾正视'
  el('Action').textContent=d?(drive.demo?'结束演示':moving()?'运动中':'收放演示'):open?'恢复外甲':'隐藏外甲'
  el('Action').disabled=d&&!drive.demo&&lock
  buttons('Modes').forEach((b,i)=>b.classList.toggle('on',conf.mode===modes[i]))
  buttons('Tilt').forEach((b,i)=>{
   b.disabled=lock||conf.mode==='B'||d&&conf.spread!==1
   b.setAttribute('aria-pressed',conf.mode!=='B'&&(!d||conf.spread===1)&&conf.angle===15*(i+1))
  })
  el('Arms').hidden=!d
  buttons('Arms').forEach((b,i)=>{b.disabled=lock;b.setAttribute('aria-pressed',i===target&&!moving())})
  el('Trace').hidden=d;el('Trace').textContent=show[1]?'关闭路线':'登舰路线'
  buttons('Layers').forEach((b,i)=>b.setAttribute('aria-pressed',show[i]))
  el('Lower').disabled=el('Trim').disabled=lock
  el('Ship').disabled=busy
  el('Single').disabled=el('All').disabled=!allow
  el('Single').textContent=sim.pos[chosen]?'单舰回接':'单舰脱离'
  el('All').textContent=sim.pos.every(Boolean)?'依次回接':'依次释放'
  el('Note').textContent=busy?'收廊、解锁、沿舰腹法向脱离 46 m。回接按相反顺序。':!allow?'请先展开挂架，锁定后才能释放。':'切换方案会复位演示。仅规划，原 D01 与下挂 K1 暂时隐藏。'
 }
 function refresh(){
  fleet=layoutOf(conf);limits=checkSpace(fleet)
  const {width,between,ring,plant:factory,bay,lanes}=limits
  el('Title').textContent=conf.mode+'　'+designs[conf.mode][0]
  el('DriveInfo').hidden=!['C','D'].includes(conf.mode)
  if(conf.mode==='D')el('DriveInfo').textContent='肘部夹角 '+jointPose(fleet[1]).bend.toFixed(1)+'°　·　臂长 20 ＋ 22 m'
  if(conf.mode==='C')el('DriveInfo').textContent=open?'外甲已隐藏，可查看前后承力框和内部通廊':'共用一座母港　·　中央舰低于侧舰 '+(fleet[1].at[1]-fleet[0].at[1])+' m'
  el('Info').textContent=designs[conf.mode][1]
  el('Deg').textContent=fleet[1].degrees.toFixed(moving()?1:0)+'°'
  el('Offset').textContent=conf.trim?(conf.trim<0?'前移 ':'后移 ')+Math.abs(conf.trim)+' m':'居中'
  el('Depth').textContent=conf.lower+' m'
  el('Read').innerHTML=[['三舰宽',width],['舰间',between],['重力环',ring],['哈迪斯',factory],['机库',bay],['脱离',Math.min(...lanes)]].map(([k,v])=>'<span>'+k+'<b>'+v.toFixed(1)+'</b></span>').join('')
  el('Help').textContent=show[1]?'彩线从龙骨经接驳厅到各舰舱口。路线示意，暂不可步行。':show[0]?'彩框为各舰脱离包围盒，蓝框为环区与机库，橙框为哈迪斯。':'只计算子舰与脱离区包围盒，未计母港和臂架。载荷与喷流待核。'
  model.update(fleet,conf.mode,sim.pos,open,drive.transfer)
  guides(fleet,conf.mode,sim.pos,show,drive.transfer);controls();wake()
 }
 function reset(){
  sim.reset();drive.reset();target=1;open=false;conf.angle=Math.round(conf.angle/15)*15;refresh()
 }
 buttons('Modes').forEach((b,i)=>b.onclick=()=>{const before=conf.mode;conf.mode=modes[i];reset();if(shot===8||[before,conf.mode].includes('C'))aim(shot===8?7:shot,false)})
 buttons('Tilt').forEach((b,i)=>b.onclick=()=>{const angle=(i+1)*15
  if(['C','D'].includes(conf.mode))drive.change(1,angle)
  else conf.angle=angle
  refresh()})
 buttons('Arms').forEach((b,i)=>b.onclick=()=>{target=i;drive.change(i);controls();wake()})
 buttons('Layers').forEach((b,i)=>b.onclick=()=>{show[i]=!show[i];refresh()})
 buttons('Views').forEach((b,i)=>b.onclick=()=>aim(i))
 for(const k of ['Lower','Trim'])el(k).oninput=e=>{conf[k.toLowerCase()]=+e.target.value;refresh()}
 el('Trace').onclick=()=>{show[1]=!show[1];refresh()}
 el('Focus').onclick=()=>aim(conf.mode==='C'?7:8)
 el('Action').onclick=()=>{
  if(conf.mode==='D'){
   if(drive.demo){reset();return}
   drive.preview();target=1
   if(shot!==8)aim(7)
  }else open=!open
  refresh()
 }
 el('Open').onclick=()=>panel(dock.hidden)
 el('Close').onclick=()=>panel(false)
 el('Back').onclick=()=>frame('shipPlan')
 el('Reset').onclick=()=>{el('Lower').value=el('Trim').value=conf.lower=conf.trim=0;conf.angle=30;reset();aim(shot,false)}
 el('Ship').onchange=e=>{chosen=+e.target.value;controls();wake()}
 function run(all){
  sim.start(all?[0,1,2]:[chosen])
  controls();aim(6)
 }
 el('Single').onclick=()=>run(false);el('All').onclick=()=>run(true)
 const pins=vessels.map(([name,l,s,color],i)=>{
  const t='0'+(i+1)+' · '+name+'　'+l+' m'
  el('Ship').add(new Option(t,i))
  const b=document.createElement('button')
  b.className='shipPin';b.style.setProperty('--c','#'+color.toString(16));b.textContent=t
  b.onclick=()=>{if(sim.queue.length)return;el('Ship').value=chosen=i;controls();panel(true);dock.scrollTop=dock.scrollHeight}
  el('Pins').append(b);return b
 })
 window.addEventListener('keydown',e=>{
  if(active&&e.key==='Escape'&&!dock.hidden&&!document.body.classList.contains('folded')){panel(false);e.preventDefault()}
 })
 function labels(){
  const places=[],max=innerWidth-(!slim()&&!dock.hidden?333:0)
  for(const [i,b] of pins.entries()){
   b.hidden=true
   if(!show[2]||shot===5||shot===0||shot>=7)continue
   const f=fleet[i],v=V(f.point(-sequence(sim.pos[i]).drop))
   if(shot===4)v.x+=i===1?-18:i===2?18:0
   v.project(camera)
   const x=(v.x+1)*innerWidth/2,y=(1-v.y)*innerHeight/2
   if(x<82||x>max-82||Math.abs(v.z)>1)continue
   for(const sign of [1,-1,1.6,-1.6,.62,-.62]){
    const dy=sign*(i===0||shot===4&&i===2?1:-1)*Math.min(80,innerHeight*.1),cy=y+dy
    if(cy<(innerWidth<570?136:95)||cy>innerHeight-175||places.some(([u,w])=>Math.abs(u-x)<165&&Math.abs(w-cy)<34))continue
    b.style.left=x+'px';b.style.top=cy+'px';b.style.setProperty('--leg',Math.abs(dy)+'px')
    b.classList.toggle('above',dy<0);b.hidden=false;places.push([x,cy]);break
   }
  }
 }
 function update(){
  const now=performance.now(),dt=Math.max(0,Math.min(.1,(now-last)/1000));last=now
  if(moving()){
   drive.step(dt);refresh()
  }
  if(sim.queue.length){
   sim.step(dt);model.update(fleet,conf.mode,sim.pos,open,drive.transfer);guides(fleet,conf.mode,sim.pos,show,drive.transfer)
   if(!sim.queue.length){controls();if(shot===7&&!occupied())aim(7,false)}
   wake()
  }
  const phase=moving()?drive.phase:conf.mode==='D'&&conf.spread!==1?conf.spread===0?'远航收拢':'调平检修':sim.state()
  const text=(conf.mode==='C'&&shot===7?'舰尾正视　/　':'上置双舷　/　')+fleet[1].degrees.toFixed(0)+'°　/　'+phase
  if(el('Phase').textContent!==text)el('Phase').textContent=text
  const d=orbit.target.distanceTo(camera.position),clip=angleFor(shot)[4]
  camera.near=clip?Math.max(1,d-clip):1;camera.far=clip?d+clip:6000
  camera.updateProjectionMatrix();camera.updateMatrixWorld();labels()
 }
 return {update,toggle(on){
  if(!active&&!on)return
  const first=!active;active=on;model.world.visible=on;ui.hidden=!on;shade.visible=!on
  document.getElementById('globalPlan').classList.toggle('harbour',on)
  orbit.minDistance=on?20:38
  if(!on){
   isolate(false)
   for(const o of masked)o.layers.enable(0)
   masked.length=0;camera.zoom=1;camera.near=1;camera.far=6000;camera.updateProjectionMatrix();return
  }
  if(first){
   for(const g of [berth.base,berth.craft,...mounts.slice(2)])g.traverse(o=>{
    if(o.layers.isEnabled(0)){masked.push(o);o.layers.disable(0)}
   })
  }
  if(first||slim()!==narrow){
   narrow=slim();panel(!narrow)
  }
  for(const item of items)item.body.visible=false
  camera.layers.set(12);camera.layers.enable(0);last=performance.now()
  refresh();aim(shot,false);update()
 }}
}
