// The actuators animate rigid leaves. Changing the viewing camera does not reset their positions.
import {T,group,box,face,texture,pack,pane,steel,slate,ink,edge,navy,both,pi,coal,nameplate} from '../command-207/equipment.js'
import {chrome,amber,ice,iron,midnight,copper,galaxy} from '../flagship-208/systems.js'
import {bays,slide,step,layers,sheets} from './protection.js'
const tint=[0x70e2fd,0x5ee2b1,0xffae57]
function cladding(b,d,n){
 const big=b.code==='C'
 return texture('SHUTTER-'+b.code+'/'+d+'/'+n,big?2304:768,160,(a,w,h)=>{
  function fill(x,y,u,v,c){a.fillStyle=c;a.fillRect(x,y,u,v)}
  function path(points,c){
   a.beginPath();a.fillStyle=c
   for(const [i,[x,y]] of points.entries())i?a.lineTo(x,y):a.moveTo(x,y)
   a.closePath();a.fill()
  }
  const bg=a.createLinearGradient(0,0,0,h)
  bg.addColorStop(0,'#9db6c5');bg.addColorStop(.07,'#50687a');bg.addColorStop(.35,'#455969');bg.addColorStop(.89,'#273b4e');bg.addColorStop(1,'#172935')
  fill(0,0,w,h,'#111c26')
  const N=big?6:2
  for(let j=0;j<N;j++){
   const x=j*w/N,W=w/N
   fill(x+2,2,W-4,h-5,bg)
   path([[x+21,110],[x+21,41],[x+39,23],[x+W-20,23],[x+W-20,114],[x+W-40,132],[x+21,132]],'#162838')
   path([[x+26,112],[x+26,44],[x+42,28],[x+W-25,28],[x+W-25,110],[x+W-42,126],[x+26,126]],'#344b60')
   for(const end of [9,W-10])for(const y of [20,78,140]){
    fill(x+end-4,y-4,8,10,'#151e27');fill(x+end-3,y-4,6,3,'#ccdae1')
   }
   if(j!==N/2&&j!==N/2-1){
    for(let q=0;q<5;q++)fill(x+105,46+q*12,174,5,'#233444')
   }
  }
  for(const s of both){
   a.save()
   if(s>0){a.translate(w,0);a.scale(-1,1)}
   for(let i=0;i<(big?8:4);i++){
    const x=33+i*26
    path([[x,95],[x+14,95],[x+46,52],[x+32,52]],i%2?'#e69143':'#ffbf62')
   }
   fill(0,147,w*.32,3,'#7391a5')
   if(big)for(const x of [387,405,w*.375,w*.375+22])fill(x,3,11,151,'#cc7b3a')
   a.restore()
  }
  if(n===1){
   a.fillStyle='#c5d8e5';a.font='bold 40px monospace';a.textAlign='center'
   a.fillText(d>0?(big?'O L Y M P U S   /   0 1':b.code+'  /  01'):(big?'F O R W A R D    •    C':b.code+'  /  02'),w/2,94)
  }else if(n===2){
   fill(5,d>0?119:4,w-10,37,'#132130')
   for(let i=0;i<20;i++)fill(w*.08+i*w*.043,d>0?134:19,w*.026,7,'#ffa456')
   const y=d>0?95:62,k=d>0?1:-1
   for(const x of [w*.32,w*.5,w*.68])path([[x-35,y-k*20],[x,y],[x+35,y-k*20],[x+35,y],[x,y+k*20],[x-35,y]],'#ffc783')
  }else{
   for(let x=0;x<w;x+=170)fill(x,78,90,5,'#7690a3')
  }
 })
}
function fractured(b){
 return texture('FRACTURE-'+b.code,1360,480,(a,w,h)=>{
  const cx=w*.51,cy=h*.56
  for(let j=0;j<14;j++){
   let x=cx,y=cy
   for(let i=1;i<=6;i++){
    const r=i*38,t=j*2.399+.08*Math.sin(j*41+i*6.86)
    a.lineWidth=3.4-i*.43;a.strokeStyle='#d7f2ff';a.beginPath();a.moveTo(x,y)
    x=cx+Math.cos(t)*r;y=cy+Math.sin(t)*r
    a.lineTo(x,y);a.stroke()
   }
  }
  a.strokeStyle='#ff9157';a.lineWidth=4;a.beginPath();a.arc(cx,cy,33,0,pi*2);a.stroke()
 })
}
function outline(g,b,z,c,thick=.022,rim=.005){
 for(const d of both){
  box(g,c,b.x+d*(b.w/2+rim),b.y,z,thick,b.h+.064,.024,true)
  box(g,c,b.x,b.y+d*(b.h/2+rim),z,b.w,thick,.024,true)
 }
}
function createUnit(g,b,index,exploded){
 const hold=group(g)
 const plates=[],faultLight=[],marks=[]
 const depth=exploded?-2.85:0
 // Outside, 3 independent cassettes above and below. Show the interior of the cassettes in the exploded view.
 const mount=group(hold,0,0,depth)
 for(const d of both){
  const y=b.y+d*(b.h/2+.331)
  box(mount,ink,b.x,y,-.606,b.w+.19,.688,.046)
  box(mount,chrome,b.x,y+d*.333,-.398,b.w+.20,.037,.472)
  if(!exploded){
   box(mount,navy,b.x,y,-.18,b.w+.135,.66,.031)
   box(mount,steel,b.x,y,-.163,b.w+.11,.41,.011)
  }
  for(const e of both){
   const x=b.x+e*(b.w/2+.095)
   box(mount,iron,x,y,-.395,.091,.686,.42)
   box(mount,copper,x,y,-.186,.079,.51,.042)
   box(mount,chrome,x,b.y,-.393,.054,b.h+.046,.442)
   box(mount,midnight,x,b.y,-.163,.027,b.h+.018,.026)
  }
  // Lintel or sill, external lid lip and closed-position indicators
  box(mount,steel,b.x,b.y+d*(b.h/2+.025),-.188,b.w+.135,.066,.036)
  for(const e of both){
   const spot=box(mount,ice,b.x+e*(b.w/2-.15),b.y+d*(b.h/2-.015),-.15,.173,.027,.012,true)
   spot.material=spot.material.clone();spot.name='limit';faultLight.push(spot)
  }
 }
 for(const [d,n] of sheets(b)){
  const t=slide(b,d,n,0),o=group(mount,t.x,t.y,t.z)
  box(o,iron,0,0,0,t.w,t.h,.048)
  const finish=cladding(b,d,n)
  for(const s of both){
   face(o,finish,0,0,s*.0252,t.w-.006,t.h-.007,0,s<0?pi:0)
   box(o,edge,s*(t.w/2-.015),0,0,.028,t.h,.063)
   box(o,steel,s*(t.w/2+.011),0,0,.022,.186,.046)
  }
  plates.push({d,n,o})
 }
 // Pack only stationary details, never the moving leaves.
 const seals=group(hold)
 const crack=fractured(b)
 crack.transparent=true;crack.depthWrite=false
 for(const [j,l]of layers.entries()){
  const z=l.z+(exploded?(j===0?2.05:-.32):0)
  const c=tint[j]
  const glass=box(seals,pane(c,exploded?.12:.012),b.x,b.y,z,b.w,b.h,l.t)
  glass.material.side=T.FrontSide
  for(const d of both){
   box(seals,slate,b.x+d*(b.w/2+.041),b.y,z,.081,b.h+.16,l.t+.012)
   box(seals,slate,b.x,b.y+d*(b.h/2+.041),z,b.w,.081,l.t+.012)
   box(seals,c,b.x+d*(b.w/2+.041),b.y+.129,z+.029,.033,.084,.011,true)
  }
  outline(seals,b,z+.017,c,.014,.002)
  const broken=face(seals,crack,b.x,b.y,z+.023,b.w*.95,b.h*.95)
  marks.push(broken)
  if(exploded&&index===1)nameplate(seals,j?'02   /   OUTER':'01   /   INNER',0,b.y+b.h/2+.315,z,2.6,.302,c)
 }
 if(exploded&&index===1)nameplate(mount,'03   /   GUARD',0,b.y+b.h/2+.94,-.25,2.6,.302,amber)
 pack(seals)
 return (v)=>{
  const q=step(v.travel[index]),bad=v.affected===index
  for(const {d,n,o} of plates)o.position.y=slide(b,d,n,q).y
  marks[0].visible=bad&&['breach','outage'].includes(v.kind)
  marks[1].visible=bad&&v.kind==='outer'
  for(const m of faultLight)m.material.color.setHex(['power','outage'].includes(v.kind)?0x435261:bad?0xff6038:q===1?0x82f6c5:q===0?0x81d8fd:0xffab57)
 }
}
export function assembly(scene,exploded=false){
 const g=group(scene)
 const update=bays.map((b,j)=>createUnit(g,b,j,exploded))
 return v=>{for(const fn of update)fn(v)}
}
export function detail(){
 const scene=new T.Scene()
 scene.add(new T.HemisphereLight(0xf2faff,0x587c9e,2))
 const sun=new T.DirectionalLight(0xfff3df,2.32);sun.position.set(6,8,3);scene.add(sun)
 const set=assembly(scene,true)
 return {scene,set}
}
// Synthetic independent external camera, never used as an opening in the armour.
export function remote(){
 const scene=new T.Scene(),camera=new T.PerspectiveCamera(34,2.2,.02,220)
 camera.position.set(0,1.3,-1.1);camera.lookAt(0,1,-42)
 const stars=group(scene);galaxy(stars)
 return {scene,camera}
}

// Retained BR pressure bounds drawn as translucent state indicators, not new load-bearing gates.
export function replay(scene){
 const g=group(scene),doors=[]
 const {innerZ,outerZ,span}=BR_TRACE
 const base=box(g,pane(0xffbd6a,.16),0,.058,(innerZ+outerZ)/2,span,.025,outerZ-innerZ)
 for(const [j,z]of [outerZ,innerZ].entries()){
  const color=j?0xff9e59:0x55ffde
  box(g,color,0,.073,z,span,.03,.07,true)
  const sheet=group(g,0,0,z)
  const f=box(sheet,pane(color,.42),0,1.6,0,span,3.20,.051)
  for(const d of both)box(sheet,color,d*span/2,1.6,0,.034,3.2,.058,true)
  box(sheet,color,0,.013,0,span,.034,.055,true)
  for(let i=-8;i<=8;i++)box(sheet,color,i,1.6,0,.012,3.2,.068,true)
  doors.push(sheet)
 }
 const pin=group(g,-1.01,.10,13.62)
 box(pin,amber,0,.72,0,.105,1.45,.105,true)
 const body=new T.Mesh(new T.SphereGeometry(.205,12,8),new T.MeshBasicMaterial({color:0xfff590}))
 body.position.y=1.51;pin.add(body)
 for(let j=0;j<17;j++)box(g,amber,-1.01,.097,13.62+j*.344,.058,.03,.18,true)
 g.visible=false
 return (visible,row)=>{
  g.visible=visible
  if(!visible)return
  pin.position.z=row[5]-79
  doors.forEach((door,i)=>{door.scale.y=1-row[2+i];door.visible=door.scale.y>.001})
 }
}
