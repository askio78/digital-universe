import * as T from 'three'
import {OrbitControls} from 'three/addons/controls/OrbitControls.js'
import {LineSegmentsGeometry} from 'three/addons/lines/LineSegmentsGeometry.js'
import {LineSegments2} from 'three/addons/lines/LineSegments2.js'
import {LineMaterial} from 'three/addons/lines/LineMaterial.js'
import {sites} from './sites.js'
const $=id=>document.getElementById(id)
const V=(...p)=>new T.Vector3(...p), stage=$('stage'), canvas=$('world'), scene=new T.Scene()
const cam=new T.OrthographicCamera(-1,1,1,-1,.01,5000)
const renderer=new T.WebGLRenderer({canvas,antialias:true,alpha:true,powerPreference:'high-performance'})
const gpu=renderer.getContext(),debug=gpu.getExtension('WEBGL_debug_renderer_info'),soft=debug&&/swiftshader|llvmpipe/i.test(gpu.getParameter(debug.UNMASKED_RENDERER_WEBGL))
renderer.setPixelRatio(Math.min(1.75,devicePixelRatio))
renderer.setClearColor(0,0)
const control=new OrbitControls(cam,canvas)
control.screenSpacePanning=true;control.enableDamping=false
control.zoomSpeed=1.16;control.autoRotateSpeed=.8
const N=NET.nodes,E=NET.edges
let W=900,H=700,dirty=true,frame=0,depth=0,markers=[],lastT=0,pinOn=true,mode=0,prog=0,play=false,duration=12,focusNow=null,clock=0,pathLen=0,cameraMode='home',moveTo=null,tools={}
let overview=false,track=[],dots=[],cargos=false,scaleNow=0
const resetDir=[.45,.46,1],home=[338,0,0]
const colours={walk:'#54ebee',ride:'#ffbd65',rescue:'#74edac',fault:'#ff665e',route:'#ffdf73',cargo:'#ea9cff',pipe:'#a5afff',site:'#ffab54',station:'#d3f4ff',aux:'#748da4'}
const hull=new T.Group(),layer=new T.Group(),goods=new T.Group(),detail=new T.Group()
scene.add(hull,layer,goods,detail)
function geo(src){
 const bytes=Uint8Array.from(atob(src),s=>s.charCodeAt(0))
 const out=new T.BufferGeometry()
 out.setAttribute('position',new T.BufferAttribute(Float32Array.from(new Int16Array(bytes.buffer),n=>n/40),3))
 return out
}
const tones={ring:0x6386a3,truss:0x7397b4,drive:0x597594,bay:0x7593a9,port:0x5b7f9b,skin:0x6587a3,inside:0x7197ac}
const pieces=[]
for(const [key,[tri,line]] of Object.entries(MODEL)){
 const g=geo(tri);g.computeVertexNormals()
 const m=new T.MeshPhongMaterial({color:tones[key],side:T.DoubleSide,flatShading:true,shininess:20,specular:0x22415b,transparent:false})
 const body=new T.Mesh(g,m)
 const edges=new T.LineSegments(geo(line),new T.LineBasicMaterial({color:0x99c7ea,transparent:true,opacity:.26,depthWrite:false}))
 edges.renderOrder=1
 const echo=new T.LineSegments(edges.geometry,new T.LineBasicMaterial({color:0x88b6d5,transparent:true,depthWrite:false,depthTest:false,opacity:.061}))
 echo.renderOrder=2;hull.add(body,edges,echo);pieces.push({body,edges,echo,key})
}
const sun=new T.DirectionalLight(0xfff4da,2.15),side=new T.DirectionalLight(0x78ccff,1.5)
sun.position.set(-300,500,280);side.position.set(540,130,-300)
scene.add(sun,side,new T.HemisphereLight(0xc0dfff,0x526c9c,1.1))
function release(g){
 for(const c of [...g.children]){g.remove(c);c.geometry?.dispose();c.material?.dispose()}
}
function lines(set,col,width=2,alpha=1,order=4,parent=layer,behind=false){
 const pts=[]
 for(const p of set)for(let j=1;j<p.length;j++)if(p[j].some((v,i)=>v!==p[j-1][i]))pts.push(...p[j-1],...p[j])
 if(!pts.length)return
 const g=new LineSegmentsGeometry();g.setPositions(pts)
 const mat=new LineMaterial({color:col,linewidth:width,transparent:true,opacity:alpha,depthTest:behind,depthWrite:false})
 const l=new LineSegments2(g,mat);l.frustumCulled=false;l.renderOrder=order;parent.add(l);return l
}
function points(pts,col,size=4,opacity=1,order=8,parent=layer){
 if(!pts.length)return
 const g=new T.BufferGeometry().setFromPoints(pts.map(p=>V(...p)))
 const o=new T.Points(g,new T.PointsMaterial({color:col,size,transparent:true,opacity,sizeAttenuation:false,depthWrite:false,depthTest:false}))
 o.renderOrder=order;o.frustumCulled=false;parent.add(o);return o
}
NET.cargo.forEach((p,i)=>{lines([p],i?colours.pipe:colours.cargo,3,.96,10,goods);points([p[0],p.at(-1)],'#ffe2ff',6,1,11,goods)})
const sphere=new T.Mesh(new T.SphereGeometry(1,18,12),new T.MeshBasicMaterial({color:0xffffff,transparent:true,depthTest:false,depthWrite:false}))
const halo=new T.Mesh(sphere.geometry,new T.MeshBasicMaterial({color:0xffb84a,transparent:true,depthTest:false,depthWrite:false,opacity:.28}))
sphere.renderOrder=20;halo.renderOrder=19;scene.add(sphere,halo);sphere.visible=halo.visible=false
function applySkin(){
 hull.visible=mode!==2
 for(const {body,edges,echo,key} of pieces){
  const solid=mode===1
  body.material.color.setHex(tones[key]).multiplyScalar(solid?1.36:overview?.47:.22)
  edges.material.opacity=solid?.15:overview?.31:.22;echo.visible=!solid
  echo.material.opacity=overview?.055:.038
 }
 for(const l of layer.children)if(l.material.isLineMaterial||l.material.isPointsMaterial)l.material.depthTest=mode===1
 $('skin').innerText=['透视舰体','实体舰体','隐藏舰体'][mode]
 dirty=true
}
const short=['双井','前轴','气闸','医疗','绕行','机库','窄闸','避难','物流','母港','总仓','主推']
function setPins(list){
 $('pins').replaceChildren()
 const svg=document.createElementNS('http://www.w3.org/2000/svg','svg')
 $('pins').append(svg)
 markers=list.map(([pos,name,color,idx,kind='place'],j)=>{
  const b=document.createElement(idx==null?'div':'button')
  b.className='mark '+(idx==null?kind:'')
  if(idx!=null){b.dataset.site=idx;b.title=sites[idx].name;b.setAttribute('aria-label',sites[idx].n+' '+sites[idx].name)}
  b.innerHTML=idx!=null?'<b>'+sites[idx].n+'</b><span>'+short[idx]+'</span>':name
  const node=document.createElementNS(svg.namespaceURI,'g')
  node.innerHTML='<path fill="none" stroke="'+color+'" stroke-opacity=".73" stroke-width="1"/><circle fill="'+color+'" r="3.7" stroke="#091a29" stroke-width="1.45"/>'
  svg.append(node);$('pins').append(b)
  return {p:V(...pos),b,node,n:j,idx}
 })
 dirty=true
}
function screen(p){
 const q=p.clone().project(cam)
 return [(q.x+1)*W/2,(1-q.y)*H/2,q.z]
}
function placePins(){
 const compact=W<715||H<500,wide=W>520
 $('pins').hidden=!pinOn
 $('pins').style.display=pinOn?'block':'none'
 if(!pinOn)return
 const used=[],free=(x,y,w,h)=>!used.some(([a,b,c,d])=>Math.abs(a-x)<(w+c)*.5+4&&Math.abs(b-y)<(h+d)*.5+5)
 const low=H-(H<440?55:87),high=W<565||H<500?72:104
 const choices=[-1,1,-1,1,-1,-1,1,1,1,1,1,-1]
 for(const {b,node,p,n,idx} of markers){
  const [x,y,z]=screen(p),valid=x>=-2&&x<=W+2&&y>0&&y<=H&&Math.abs(z)<=1.005
  if(!valid){b.style.display='none';node.style.display='none';continue}
  if(idx!=null)b.lastChild.style.display=compact?'none':'inline'
  b.style.display='flex';node.style.display=''
  const w=b.offsetWidth,h=b.offsetHeight,flip=idx!=null?choices[idx]:n%2?1:-1
  const rad=overview?(compact?35:Math.min(145,Math.round(H*.17))):(wide?37:26)
  let bx,by,best=Infinity
  for(let i=0;i<9;i++)for(const dir of [flip,-flip])for(const s of [0,1,-1,2,-2,3,-3]){
   const dx=s*(w*.68+5),dy=dir*(rad+i*(h+5))
   const px=T.MathUtils.clamp(x+dx,w/2+5,W-w/2-8-(y>H-235?41:1)),py=T.MathUtils.clamp(y+dy,high,low)
   const score=Math.hypot(px-x,py-y)+Math.abs(s)*6+(dir===flip?0:24)+(Math.abs(py-y)<h?36:0)
   if(score>=best||!free(px,py,w,h))continue
   best=score;bx=px;by=py
  }
  if(bx==null){b.style.display='none';node.style.display='none';continue}
  used.push([bx,by,w,h])
  b.style.left=bx+'px';b.style.top=by+'px'
  node.children[0].setAttribute('d','M'+x+','+y+' L'+bx+','+by)
  node.children[1].setAttribute('cx',x);node.children[1].setAttribute('cy',y)
 }
}
function look(ctr,span,eye,cut=0,animate=true){
 const to=V(...ctr),dir=V(...eye).normalize()
 const zoom=T.MathUtils.clamp(1/span,1/1800,1/2.3)
 const target={to,pos:to.clone().addScaledVector(dir,1300),z:zoom}
 depth=cut
 if(animate&&!soft&&!matchMedia('(prefers-reduced-motion: reduce)').matches&&cam.zoom!==1){
  moveTo={t:performance.now(),start:control.target.clone(),eye:cam.position.clone(),zoom:cam.zoom,...target}
 }else{
  moveTo=null;control.target.copy(to);cam.position.copy(target.pos);cam.zoom=zoom;control.update()
 }
 dirty=true
}
function fullView(id='home',immediate=false){
 cameraMode=id
 const dir={home:resetDir,side:[0,.001,1],top:[0,1,.0001],front:[-1,.1,.08]}[id]
 const span=id==='front'?Math.max(278,280*W/H):Math.max(id==='home'?729:785,(id==='home'?366:324)*W/H)
 look(home,span,dir,0,!immediate)
 document.querySelectorAll('[data-camera]').forEach(b=>b.classList.toggle('on',b.dataset.camera===id))
}
function fit(){
 if(!tools.site&&!tools.q){fullView();return}
 cameraMode='local'
 document.querySelectorAll('[data-camera]').forEach(b=>b.classList.remove('on'))
 if(tools.site){
  const s=tools.site;look(s.center,Math.max(s.span,s.span*.86*W/H),s.eye,s.span*.85)
 }else{
  const {q,from,to}=tools
  const p=q.pass?q.legs.flatMap(e=>e.p):tools.base?.legs.flatMap(e=>e.p)||[]
  p.push(N[from].p,N[to].p)
  const box=new T.Box3().setFromPoints(p.map(a=>V(...a)))
  const ctr=box.getCenter(V()),sz=box.getSize(V()),near=Math.max(...sz.toArray())
  const dir=sz.z>sz.x*.9?[1,.60,.38]:sz.y>sz.x?[.55,.30,1]:[.31,.46,1]
  const m=new T.Matrix4().lookAt(V(...dir),V(),V(0,1,0)).invert()
  const flat=new T.Box3().setFromPoints(p.map(v=>V(...v).sub(ctr).applyMatrix4(m)))
  const size=flat.getSize(V())
  const span=Math.max(14,size.x*1.32,size.y*W/H*(H<500?1.8:1.47))
  look(ctr.toArray(),span,dir,Math.max(12,near))
 }
}
function adjust(){
 W=stage.clientWidth;H=stage.clientHeight
 if(!W||!H)return
 renderer.setSize(W,H,false);cam.left=-.5;cam.right=.5;cam.top=H/W/2;cam.bottom=-H/W/2
 control.minZoom=1/2450;control.maxZoom=1/1.4
 if(cameraMode==='local')fit();else fullView(cameraMode,true)
 dirty=true
}
let lastLegend=[]
function legend(items){
 lastLegend=items.slice();items=items.slice()
 if(goods.visible)items.push(['cargo','B1 箱轨'],['pipe','P-01 管线'])
 $('legend').innerHTML=items.map(([k,t])=>'<span><i style="color:'+colours[k]+'"></i>'+t+'</span>').join('')
}
function addMark(pt,sz,colour=colours.site){
 const edges=new T.EdgesGeometry(new T.BoxGeometry(...sz))
 const box=new T.LineSegments(edges,new T.LineBasicMaterial({color:colour,depthTest:false,transparent:true,opacity:.8}))
 box.position.copy(V(...pt));box.renderOrder=14;detail.add(box)
 const fill=new T.Mesh(new T.BoxGeometry(...sz),new T.MeshBasicMaterial({color:colour,transparent:true,opacity:.11,depthTest:false,depthWrite:false}))
 fill.position.copy(box.position);fill.renderOrder=13;detail.add(fill)
}
function show(opt={},reframe=true){
 tools=opt
 const {site,plan,q,from,to,base,kit,alternate}=opt
 overview=!site&&!q
 release(layer);release(detail);dots=[];track=[];pathLen=0
 play=false;prog=0;sphere.visible=halo.visible=false
 const list=[],ls=[],special=[[],[],[],[]],blocked=new Set(q?.blocked||[])
 const optional=id=>['KB1','KB2'].includes(id)
 const showGoods=cargos||!!(site&&site.n==='09'&&plan&&!opt.noGoods)
 goods.visible=showGoods;$('cargo').classList.toggle('on',showGoods)
 for(const [i,e] of E.entries()){
  if(!kit&&(optional(e.a)||optional(e.b)))continue
  if(e.k==='pod'||e.k==='eva'){
   if(overview||site&&(['01','02'].includes(site.n)&&e.k==='pod'||site.n==='03'&&e.k==='eva'))special[2].push(e.p)
  }else if(blocked.has(i))special[3].push(e.p)
  else special[e.k==='walk'?0:e.k==='rescue'?2:1].push(e.p)
 }
 const thick=W<520?1.4:1.9
 special.forEach((a,i)=>{
  const co=[colours.walk,colours.ride,colours.rescue,colours.fault][i]
  if(i===3||overview)lines(a,co,i===3?7:5,i===3?.3:.075,3)
  lines(a,co,i===3?3.8:thick,i===3?1:q?.19:site?.72:.96,4+i)
 })
 points(NET.places.filter(id=>kit||!optional(id)).map(id=>N[id].p),colours.station,overview?3.7:4.3,q?.26:.95)
 if(overview){
  sites.forEach((s,i)=>{if(!opt.filter||s.tag===opt.filter)list.push([N[s.id].p,s.n,colours.site,i])})
  ls.push(['walk','步行'],['ride','换乘'],['rescue','应急 / 舱外'],['site','评审点'])
  $('focus').innerHTML='通行网络 <small>V0.51.4　 /　 680 m 级　 ·　 点击编号查看现场</small>'
 }else if(site){
  const s=site
  const raw=s.marks.map(([id,t])=>[N[id].p,t,plan?colours.site:colours.walk])
  for(const [p,t,c] of raw)list.push([p,t,c])
  if(plan){
   for(const [id] of s.marks)addMark(N[id].p,s.n==='07'&&id==='cb'?[2.38,1,2.38]:s.n==='01'?[1.1,1.8,1.06]:[2.4,2.3,2.4])
   if(s.n==='07'){
    const [x,y,z]=N.cb.p
    const actual=NET.meters
    const stretcher=new T.Mesh(new T.BoxGeometry(2,.18,.65),new T.MeshBasicMaterial({color:0x8bebea,transparent:true,opacity:.8,depthTest:false,depthWrite:false}))
    stretcher.position.set(x,.12,z);stretcher.rotation.y=-Math.PI*.24;stretcher.renderOrder=15;detail.add(stretcher)
    const circle=Array.from({length:73},(_,i)=>[x+Math.cos(i*Math.PI/36)*NET.meters.swing/2,y,z+Math.sin(i*Math.PI/36)*NET.meters.swing/2])
    lines([circle],colours.route,2,1,14,detail)
    addMark([x,0,-3.75],[NET.meters.throat,1.7,2.86],'#ff7968')
   }
  }
  ls.push(['walk','人行'],['ride','换乘'])
  if(['01','02','03'].includes(s.n))ls.push(['rescue','应急 / 舱外'])
  if(plan)ls.push(['site','核验范围示意'])
  $('focus').innerHTML=s.n+'　'+s.name+'<small>'+s.zone+'　·　'+(plan?'建议布置，未施工':'现有通路')+'</small>'
 }else{
  const p=q.pass?q:alternate
  if(base?.pass&&base.ids.join()!==q.ids.join()){
   lines(base.legs.map(e=>e.p),'#a7cde9',2.5,.42,5)
   ls.push(['aux','原路线'])
  }
  if(p?.pass){
   const arr=p.legs.map(e=>e.p)
   lines(arr,colours.route,10,.17,11);lines(arr,colours.route,3.6,1,12)
   for(const pts of arr)for(const v of pts){
    let point=V(...v)
    if(track.length){const delta=point.distanceTo(track.at(-1).v);if(delta<1e-6)continue;pathLen+=delta}
    track.push({v:point,d:pathLen})
   }
   if(track.length>1){duration=T.MathUtils.clamp(pathLen/34,7,24);sphere.visible=halo.visible=true}
   ls.push(['route',q.pass?'选中路线':'去避难位'])
  }
  if(blocked.size)ls.push(['fault','受限段'])
  const tag=(id,prefix)=>prefix+' '+(N[id].name||id).split(' · ').at(-1).slice(0,9)
  list.push([N[from].p,tag(from,'起'),'#99fff4',null,'end'])
  if(from!==to)list.push([N[to].p,tag(to,q.pass?'终':'阻'),'#ffbb67'])
  if(alternate)list.push([N.shelter.p,'就地避难',colours.site])
  $('focus').innerHTML=opt.name+'<small>'+opt.txt+'</small>'
 }
 setPins(list);legend(ls);applySkin()
 if(reframe)fit()
 dirty=true
}
function zoom(f){
 moveTo=null;cam.zoom=T.MathUtils.clamp(cam.zoom*f,control.minZoom,control.maxZoom);dirty=true
}
function frameAt(pt,size=12,view=[.12,1,.26]){
 look(pt,Math.max(size,size*W/H*.79),view,size*.46)
 cameraMode='local'
}
function act(key){
 if(['plus','minus'].includes(key))zoom(key==='plus'?1.32:1/1.32)
 if(key==='auto'){control.autoRotate=!control.autoRotate;$('auto').classList.toggle('on',control.autoRotate)}
 if(key==='tags'){pinOn=!pinOn;$('tags').classList.toggle('on',pinOn)}
 if(key==='skin'){mode=(mode+1)%3;applySkin()}
 if(key==='cargo'){cargos=!goods.visible;if(!cargos&&tools.site?.n==='09')tools={...tools,noGoods:true};goods.visible=cargos;$('cargo').classList.toggle('on',cargos);legend(lastLegend)}
 if(key==='bare')document.body.classList.toggle('bare')
 if(key==='fit')fit()
 if(key==='tight')frameAt([321.45,0,-7.3],10,[0,1,.0001])
 if(key==='play')playNow(!play)
 dirty=true
}
function playNow(on){
 play=on&&track.length>1
 if(play&&prog>=1)prog=0
 if($('play'))$('play').textContent=play?'暂停':prog===1?'再走一次':'播放路线'
 dirty=true
}
function seek(v){playNow(false);prog=v;dirty=true}
function render(t){
 requestAnimationFrame(render)
 const dt=Math.min(.12,(t-lastT)/1000);lastT=t
 if(moveTo){
  let u=Math.min(1,(t-moveTo.t)/490);u=Math.max(u,0);u=u*u*(3-2*u)
  const m=moveTo
  cam.position.lerpVectors(m.eye,m.pos,u);control.target.lerpVectors(m.start,m.to,u)
  cam.zoom=Math.exp(Math.log(m.zoom)*(1-u)+Math.log(m.z)*u)
  if(u===1)moveTo=null
  control.update();dirty=true
 }
 if(control.autoRotate&&!moveTo)control.update(dt)
 if(play){prog=Math.min(1,prog+dt/duration);if(prog===1)playNow(false);dirty=true}
 if(!dirty)return
 dirty=false
 const r=cam.position.distanceTo(control.target)
 const range=depth?Math.max(depth,1/cam.zoom*.59):0
 cam.near=range?Math.max(.05,r-range):.1;cam.far=range?r+range:5000;cam.updateProjectionMatrix();cam.updateMatrixWorld()
 scaleNow=1/cam.zoom/W
 if(sphere.visible){
  let d=prog*pathLen,i=1;while(i<track.length-1&&track[i].d<d)i++
  const a=track[i-1],b=track[i];sphere.position.lerpVectors(a.v,b.v,(d-a.d)/(b.d-a.d))
  sphere.scale.setScalar(5*scaleNow);halo.scale.setScalar(10*scaleNow);halo.position.copy(sphere.position)
  if($('seek')){$('seek').value=Math.round(prog*1000);$('progress').textContent=d.toFixed(1)+' m'}
 }
 const m=[.01,.02,.05,.1,.2,.5,1,2,5,10,20,50,100,200,500].filter(n=>n/scaleNow<=Math.min(90,W*.18)).at(-1)||.01
 $('scale').innerHTML='<i style="width:'+m/scaleNow+'px"></i>'+m+' m'
 placePins()
 renderer.render(scene,cam)
 if(!frame++)$('veil').hidden=true
}
function nearest(x,y){
 const rect=canvas.getBoundingClientRect()
 let result='',best=22
 for(const id of NET.places){
  if(!tools.kit&&['KB1','KB2'].includes(id))continue
  const [a,b,z]=screen(V(...N[id].p)),d=Math.hypot(a-x+rect.left,b-y+rect.top)
  if(d<best&&Math.abs(z)<=1){result=id;best=d}
 }
 return result
}
canvas.addEventListener('dblclick',e=>{
 const rc=canvas.getBoundingClientRect(),hit=nearest(e.clientX,e.clientY)
 const p=hit?V(...N[hit].p):V((e.clientX-rc.left)/W*2-1,1-(e.clientY-rc.top)/H*2,control.target.clone().project(cam).z).unproject(cam)
 look(p.toArray(),Math.max(2,1/cam.zoom*.4),cam.position.clone().sub(control.target).toArray(),depth)
})
control.addEventListener('change',()=>{dirty=true})
control.addEventListener('start',()=>{moveTo=null;control.autoRotate=false;$('auto').classList.remove('on')})
$('tags').classList.add('on')
new ResizeObserver(adjust).observe(stage);adjust();requestAnimationFrame(render)
export {show,act,seek,nearest,fullView,frameAt}
