import * as T from 'three'
import {OrbitControls} from 'three/addons/controls/OrbitControls.js'
import {assets,colors,outline,group} from './rig.js'
const V=T.Vector3,z=new V(0,0,1),u=new V(),v=new V(),helper=new T.Object3D()
const bytes=s=>Uint8Array.from(atob(s),c=>c.charCodeAt(0))
function geo(s){
 const g=new T.BufferGeometry()
 g.setAttribute('position',new T.BufferAttribute(Float32Array.from(new Int16Array(bytes(s).buffer),x=>x/40),3))
 return g
}
export async function stage(canvas,raw,data,wake){
 const renderer=new T.WebGLRenderer({canvas,alpha:true,antialias:true,powerPreference:'low-power',preserveDrawingBuffer:false})
 renderer.setPixelRatio(Math.min(1.6,devicePixelRatio))
 const scene=new T.Scene(),camera=new T.OrthographicCamera(-1,1,1,-1,.01,4200)
 const orbit=new OrbitControls(camera,canvas)
 orbit.minZoom=.17;orbit.maxZoom=100;orbit.zoomToCursor=true
 orbit.addEventListener('change',wake)
 const hemi=new T.HemisphereLight(0xe5f4ff,0x799bac,1.8)
 scene.add(hemi)
 for(const [p,c,b] of [[[-3,6,5],0xffffff,1.79],[[4,1,-5],0x80ceff,1.5]]){
  const l=new T.DirectionalLight(c,b);l.position.set(...p);scene.add(l)
 }
 const decoded=await new Response(new Blob([bytes(raw)]).stream().pipeThrough(new DecompressionStream('gzip'))).json()
 const parts=[],ship=group(scene),actors=assets(scene,data)
 for(const [idx,[tri,lines,name]]of Object.entries(decoded)){
  const i=+idx,g=group(ship),m=geo(tri)
  g.name=name;m.computeVertexNormals()
  const hue=[1,2,14].includes(i)?0x4292ac:[4,5,6,24,12].includes(i)?0x638baa:0x497896
  const fill=new T.Mesh(m,new T.MeshStandardMaterial({color:hue,side:T.DoubleSide,flatShading:true,roughness:.76,metalness:.22}))
  const edge=new T.LineSegments(geo(lines),new T.LineBasicMaterial({color:i===1||i===2?0x7cf4e0:0x91caf1,transparent:true,depthWrite:false}))
  fill.material.forceSinglePass=true
  g.add(fill,edge);parts.push({i,g,fill,edge})
 }
 const net=new T.LineSegments(new T.BufferGeometry().setFromPoints(data.edges.flatMap(e=>e.p.slice(1).flatMap((p,i)=>[new V(...e.p[i]),new V(...p)]))),new T.LineBasicMaterial({color:0x68f7e2,transparent:true,depthTest:false,opacity:.47,depthWrite:false}))
 net.renderOrder=3;scene.add(net)
 const rods=new T.InstancedMesh(new T.BoxGeometry(),new T.MeshBasicMaterial({transparent:true,depthTest:false,depthWrite:false,opacity:.92}),4096)
 rods.renderOrder=10;rods.frustumCulled=false;scene.add(rods)
 const beads=new T.InstancedMesh(new T.SphereGeometry(1,18,12),new T.MeshBasicMaterial({transparent:true,depthTest:false,depthWrite:false}),120)
 beads.renderOrder=31;beads.frustumCulled=false;scene.add(beads)
 const halo=new T.InstancedMesh(new T.SphereGeometry(1,16,10),new T.MeshBasicMaterial({transparent:true,depthTest:false,depthWrite:false,opacity:.13,side:T.FrontSide}),120)
 halo.renderOrder=30;halo.frustumCulled=false;scene.add(halo)
 const palette=Object.fromEntries(Object.entries(colors).map(([k,c])=>[k,new T.Color(c)]))
 const zones=[]
 function dot(p,r,c='gold'){
  helper.position.set(...p);helper.quaternion.identity()
  for(const b of [beads,halo]){
   helper.scale.setScalar(b===beads?r:r*2.7);helper.updateMatrix()
   b.setColorAt(b.count,palette[c]||palette.teal);b.setMatrixAt(b.count++,helper.matrix)
  }
 }
 function path({pts,c,w}){
  for(let j=1;j<pts.length;j++){
   u.set(...pts[j]);v.set(...pts[j-1])
   helper.position.lerpVectors(u,v,.5)
   u.sub(v);const n=u.length()
   if(!n)continue
   helper.scale.set(w,w,n+w*.22);helper.quaternion.setFromUnitVectors(z,u.normalize());helper.updateMatrix()
   rods.setColorAt(rods.count,palette[c]||palette.teal);rods.setMatrixAt(rods.count++,helper.matrix)
  }
 }
 let h=0,w=0,aim=new V(),span=700,mode='',f,shown='normal'
 const controls=(kind='fit')=>{
  if(!f)return
  if(kind==='+'||kind==='-'){camera.zoom=Math.min(100,Math.max(.17,camera.zoom*(kind==='+'?1.38:1/1.38)))}
  else if(kind==='shell'){shown=({normal:'xray',xray:'hide',hide:'normal'})[shown];mode=''}
  else{
   aim.set(...f.aim);orbit.target.copy(aim);camera.zoom=1
   const d=kind==='top'?[0,1,.0002]:kind==='side'?[0,.06,1]:kind==='bow'?[1,.1,.015]:f.eye
   camera.position.copy(new V(...d).normalize().multiplyScalar(1250)).add(aim)
  }
  camera.updateProjectionMatrix();orbit.update();wake();return shown
 }
 const nodes=document.querySelector('#pins'),svg=document.querySelector('#wires')
 let pool=[],tags=[]
 function label(l,x,y,i,pin){
  let tag=tags[i]
  if(!tag){tag=document.createElement('button');nodes.append(tag);tags.push(tag);tag.tabIndex=-1}
  if(tag.textContent!==l.s)tag.textContent=l.s
  tag.hidden=false;tag.className=(pin?'pin ':'tag ')+(l.level||'')
  if(l.href){tag.dataset.go=l.href;tag.tabIndex=0}else{delete tag.dataset.go;tag.tabIndex=-1}
  tag.style.transform='translate('+Math.round(x)+'px,'+Math.round(y)+'px) translate(-50%,-50%)'
  return tag
 }
 function labels(f,show){
  for(const t of tags)t.hidden=true
  let count=0,lines=[]
  if(show){
   const project=p=>{u.set(...p).project(camera);return [(u.x+1)*w/2,(1-u.y)*h/2]}
   const compact=w<760,rect=[]
   for(const l of f.labels){
    const [a,b]=project(l.p)
    if(a<0||a>w||b<0||b>h)continue
    const x=Math.max(52,Math.min(w-52,a))
    let y=Math.min(h-35,Math.max(68,b-32))
    if(l.row!=null){
     const ix=l.row%6
     const px=w*((ix+.5)/6),py=l.row<6?(compact?65:78):h-(compact?49:59)
     label({...l,s:compact?l.s.slice(0,2):l.s},px,py,count++,true)
     lines.push([a,b,px,py,l.level]);continue
    }
    for(let n=0;n<5&&rect.some(([tx,ty])=>Math.abs(x-tx)<112&&Math.abs(y-ty)<26);n++)y+=y+29>h-15?-82:28
    if(y<15||y>h-10)continue
    rect.push([x,y]);label(l,x,y,count++,false);lines.push([a,b,x,y,l.level])
   }
  }
  for(let i=0;i<lines.length;i++){
   const [x,y,a,b,c]=lines[i]
   if(!pool[i]){let s=document.createElementNS('http://www.w3.org/2000/svg','path');svg.append(s);pool.push(s)}
   const s=pool[i];s.style.display='';s.setAttribute('class',c||'')
   s.setAttribute('d','M'+x+' '+y+'L'+a+' '+b+'M'+(x-2.4)+' '+y+'a2.4 2.4 0 1 0 4.8 0a2.4 2.4 0 1 0 -4.8 0')
  }
  for(let i=lines.length;i<pool.length;i++)pool[i].style.display='none'
 }
 function draw(frame,reset,show){
  f=frame
  const wide=f.type==='map',ring=f.type==='ring',newMode=[f.type,f.id,f.rise,shown,f.soft].join('/')
  if(mode!==newMode){
   const subset=ring?[1,14]:({1:[38,31,32],2:[31,32,35,11,34],9:[17,37,30],10:f.rise===24?[24]:[],12:[3,25,4,5,6]})[f.id]||[]
   for(const {g,i,fill,edge}of parts){
    g.visible=shown!=='hide'&&(wide||subset.includes(i));g.rotation.x=0
    if(!g.visible)continue
    const solid=wide&&!f.soft&&shown==='normal'
    fill.material.transparent=!solid;fill.material.depthWrite=solid
    fill.material.opacity=solid?1:shown==='xray'?.036:wide?.039:ring?.16:f.id===1?.012:f.id===9?.019:.049
    edge.material.opacity=solid?.32:shown==='xray'?.115:wide?.096:f.id===1?.032:f.id===9?.035:.16
    fill.material.needsUpdate=true
   }
   net.visible=wide&&shown!=='hide';net.material.opacity=f.soft?.14:.54
   mode=newMode
  }
  if(ring)parts.find(o=>o.i===1).g.rotation.x=f.ring.rot
  actors(wide?null:f)
  const a=canvas.clientWidth,b=canvas.clientHeight
  if(a<1||b<1)return
  if(w!==a||h!==b){w=a;h=b;renderer.setSize(w,h,false)}
  if(reset)controls()
  else{v.set(...f.aim).sub(aim);orbit.target.add(v);camera.position.add(v);aim.set(...f.aim)}
  span=f.span*Math.max(1,w/h*(f.ratio??(wide?.54:ring?.95:.68)))
  camera.left=-span/2;camera.right=span/2;camera.top=span*h/w/2;camera.bottom=-camera.top
  camera.updateProjectionMatrix();orbit.update();camera.updateMatrixWorld()
  const px=span/camera.zoom/w
  beads.count=halo.count=rods.count=0
  for(const p of f.paths)path({...p,w:Math.max(px*1.5,p.w)})
  for(const q of f.dots||[])dot(q.p,px*(q.r||4),q.c)
  if(!wide&&f.span>32)for(const q of f.actors)dot(q.p,Math.min(f.span/100,px*3.4),q.kind==='pack'?'gold':q.n?'white':'teal')
  for(const b of [beads,halo,rods]){
   b.instanceMatrix.needsUpdate=true
   if(b.instanceColor)b.instanceColor.needsUpdate=true
  }
  zones.forEach(g=>g.visible=false)
  f.marks.forEach(({p,size,c},i)=>{
   const o=zones[i]??=outline(scene,colors[c],0,0,0,1,1,1,.16)
   o.visible=true;o.position.set(...p);o.scale.set(...size)
   for(const m of o.children)m.material.color.set(colors[c]||colors.yellow)
  })
  renderer.render(scene,camera);labels(f,show)
  const base=10**Math.floor(Math.log10(px*77)),value=[5,2,1].find(n=>n*base<px*90)*base
  const scale=document.getElementById('scale')
  scale.textContent=(+value.toPrecision(2))+' m';scale.style.width=value/px+'px'
 }
 return {draw,controls}
}
