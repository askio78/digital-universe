import * as T from 'three'
import {travel01,seatOffset} from './berthSpec.js'
import {sweeps} from './hades.js'

// Guides live outside the assembly, only in the close-in analytical view.
// The rings, vessel, actuators and rail are the installed meshes on layer 21.
export function berthStudy(scene,camera,ops){
 const root=new T.Group(),zone=new T.Group(),travel=new T.Group(),jets=new T.Group(),intruder=new T.Group()
 root.name='01 冷移与喷流预判';root.visible=false
 scene.add(root);root.add(zone,travel,jets,intruder)
 const ice=0x6bd9f7,safe=0x6fe9c4,warn=0xff9a55,red=0xff625b
 const v=(...a)=>new T.Vector3(...a)
 const add=(g,o)=>{g.add(o);o.layers.set(21);return o}
 function line(g,points,color,dash=false,alpha=.75){
  const d={color,transparent:true,opacity:alpha,toneMapped:false,depthWrite:false}
  const m=dash?new T.LineDashedMaterial({...d,dashSize:1.14,gapSize:.73}):new T.LineBasicMaterial(d)
  const o=new T.LineSegments(new T.BufferGeometry().setFromPoints(points.map(p=>v(...p))),m)
  if(dash)o.computeLineDistances()
  return add(g,o)
 }
 function wire(g,box,color,alpha){
  const geo=new T.BoxGeometry(...box.slice(3))
  const edge=new T.LineSegments(new T.EdgesGeometry(geo),new T.LineBasicMaterial({color,transparent:true,opacity:.64,toneMapped:false,depthWrite:false}))
  const body=new T.Mesh(geo,new T.MeshBasicMaterial({color,transparent:true,opacity:alpha,toneMapped:false,depthWrite:false}))
  for(const o of [body,edge]){
   o.position.set(...box.slice(0,3));add(g,o)
  }
 }
 const [rx,,rz,rw,rh]=sweeps[1],floor=-rh/2
 // Show only the part crossing the two jet planes. Calculations use the
 // entire keep-out volume, independently of the orientation of the ring.
 wire(zone,[rx,floor+17,rz,rw,34,48],warn,.042)
 const marks=[]
 for(let u=rx-rw/2;u<rx+rw/2-2;u+=3.2)marks.push([u,floor,-23],[u+2,floor,-21],[u,floor,23],[u+2,floor,21])
 line(zone,marks,warn,false,.77)
 const f=ops.s.fit.fleet[0],d=seatOffset(f.length),l=f.length*.5,h=f.box[4]/2,w=f.box[5]/2
 const square=[],bars=[]
 for(const sign of [-1,1]){
  for(const y of [h,-travel01-h]){
   square.push([-l,y,sign*w],[l,y,sign*w],[sign*l,y,-w],[sign*l,y,w])
  }
  for(const z of [-w,w])bars.push([sign*l,h,z],[sign*l,-travel01-h,z])
 }
 const start=-l-7
 for(let j=0;j<=10;j++){
  const y=-j/10*travel01
  bars.push([start,y,0],[start+(j%5===0?4:2),y,0])
 }
 line(travel,square,ice,true,.6)
 line(travel,bars,ice,false,.52)
 line(travel,[[start,0,0],[start,-travel01,0],[start-1.5,-travel01+2.7,0],[start,-travel01,0],[start+1.5,-travel01+2.7,0],[start,-travel01,0]],ice)
 const pointer=line(travel,[[start-2,0,0],[-l,0,0]],safe,false,1)
 const jetMaterials=[]
 for(const j of ops.central.envelope.parked.jets){
  const {length:L,r0:a,r1:b,z}=j
  const body=new T.Mesh(new T.CylinderGeometry(b,a,L,40,1,true).rotateZ(-Math.PI/2),
   new T.MeshBasicMaterial({color:warn,transparent:true,opacity:.095,side:T.DoubleSide,depthWrite:false,toneMapped:false}))
  body.position.set(l+L/2,0,z);add(jets,body)
  const pts=[]
  for(const t of [0,.25,.5,.75,1]){
   const x=l+t*L,r=a+t*(b-a)
   for(let i=0;i<40;i++){
    const p=i*Math.PI/20,q=(i+1)*Math.PI/20
    pts.push([x,Math.cos(p)*r,z+Math.sin(p)*r],[x,Math.cos(q)*r,z+Math.sin(q)*r])
    if(i%5===0&&t===0)pts.push([l,Math.cos(p)*a,z+Math.sin(p)*a],[l+L,Math.cos(p)*b,z+Math.sin(p)*b])
   }
  }
  jetMaterials.push(body.material,line(jets,pts,warn,false,.53).material)
 }
 wire(intruder,[0,0,0,1,1,1],red,.42)
 const pins=document.getElementById('btMarks'),items=[]
 for(let i=0;i<4;i++){
  const pin=document.createElement('span')
  pins.append(pin);items.push(pin)
 }
 const projected=v()
 function place(i,name,x,y,z,style=''){
  const pin=items[i]
  projected.set(x,y,z).project(camera)
  const a=(projected.x+1)*innerWidth/2,b=(1-projected.y)*innerHeight/2
  const max=innerWidth-(document.getElementById('berthPanel').hidden?0:379)
  pin.hidden=!name||projected.z< -1||projected.z>1||a<58||a>max-58||b<104||b>innerHeight-92
  if(pin.hidden)return
  if(pin.textContent!==name)pin.textContent=name
  pin.className=style;pin.style.transform='translate(-50%,-50%) translate('+Math.round(a)+'px,'+Math.round(b)+'px)'
 }
 return (shot,boundaries)=>{
  const on=shot>=5
  root.visible=on&&boundaries;pins.hidden=!root.visible
  if(!root.visible)return
  const c=ops.central,{jet}=c.read()
  const [x,y,z]=ops.s.fit.fleet[0].at,dy=c.drop()
  travel.visible=shot===5
  jets.visible=zone.visible=shot!==6
  travel.position.set(x,y,z);pointer.position.y=-dy
  jets.position.set(x,y-dy,z)
  const blocker=c.envelope.objects.find(o=>o.name.startsWith('模拟'))
  intruder.visible=!!blocker
  if(blocker){
   intruder.position.set(...blocker.box.slice(0,3))
   intruder.scale.set(...blocker.box.slice(3))
  }
  for(const m of jetMaterials)m.color.setHex(jet.clear?safe:c.s.fault==='jet'?red:warn)
  if(shot===6)items[3].hidden=true
  if(shot===7)items[0].hidden=items[1].hidden=true
  if(shot===6){
   place(0,'前锁  '+Math.round(c.s.fore*100)+'%',x-d,y+18,8)
   place(1,'后锁  '+Math.round(c.s.aft*100)+'%',x+d,y+18,8)
   place(2,'登舰廊  '+Math.round(c.s.sleeve*100)+'%',x,y+18,8,'amber')
  }else{
   if(shot===5){
    place(0,'01   远征探索舰',x,y-dy-14,2)
    place(1,'46 m  冷移',x-l+8,y-30,z)
   }
   place(2,'R02  旋转区',rx,floor+13,25,'amber')
   place(3,jet.clear?'预测净距 '+jet.distance.toFixed(1)+' m':jet.distance===0?'预测相交 · 禁止点火':'净距不足 2 m',x+l+29,y-dy-16,11,jet.clear?'safe':'amber')
  }
 }
}
