import * as T from 'three'
import {points,pose,slot,limit,seal} from './crossLine.js'

const steel=0x657d91,ink=0x172938,black=0x09121d,white=0xcbd8de,orange=0xf5842b
const ice=0x87eaff,amber=0xffae43,mint=0x55ffcc
const [cab,foot,bend,base,port]=points
export function crossRig(scene,active=false){
 const rig=new T.Group(),fixed=new T.Group(),geo=new T.BoxGeometry(),mats=new Map()
 rig.name='B1 / M02 → LC-01';rig.add(fixed);scene.add(rig)
 function box(g,c,x,y,z,w,h,d){
  if(!mats.has(c))mats.set(c,[mint,amber,ice].includes(c)?new T.MeshBasicMaterial({color:c}):new T.MeshStandardMaterial({color:c,metalness:.22,roughness:.54}))
  const o=new T.Mesh(geo,mats.get(c));o.position.set(x,y,z);o.scale.set(w,h,d);g.add(o);return o
 }
 const b=(...a)=>box(fixed,...a)
 function group(){const g=new T.Group();rig.add(g);return g}
 function tag(g,text,x,y,z,w,angle=0){
  const c=document.createElement('canvas');c.width=768;c.height=112
  const ctx=c.getContext('2d')
  ctx.fillStyle='#091827';ctx.fillRect(0,0,768,112);ctx.fillStyle='#ff9d46';ctx.fillRect(0,0,12,112)
  ctx.font='bold 65px sans-serif';ctx.textBaseline='middle';ctx.textAlign='center';ctx.fillStyle='#d8faff';ctx.fillText(text,387,57,708)
  const map=new T.CanvasTexture(c);map.colorSpace=T.SRGBColorSpace
  const o=new T.Mesh(new T.PlaneGeometry(w,w*112/768),new T.MeshBasicMaterial({map,toneMapped:false}))
  o.position.set(x,y,z);o.rotation.y=angle;g.add(o)
 }
 // Open inspection side faces +Z along the keel, -X on the transverse run.
 function rail(start,finish,across){
  const len=Math.abs(finish-start)
  const beam=(c,x,y,z,w,h,d)=>across?b(c,312-z,-9+y,start+x,d,h,w):b(c,start+x,-4.25+y,-26.2+z,w,h,d)
  beam(ink,len/2,.12,-.63,len,1.64,.08)
  beam(black,len/2,-.46,0,len,.09,1.28)
  for(const k of [-1,1]){
   beam(steel,len/2,-.33,k*.24,len,.13,.09)
   beam(white,len/2,-.256,k*.24,len,.018,.055)
   beam(steel,len/2,.83,k*.55,len,.09,.12)
  }
  beam(orange,len/2,-.415,.54,len,.07,.09)
  beam(black,len/2,.44,-.51,len,.14,.13)
  for(let i=.45;i<len-.2;i+=1.2){
   beam(steel,i,.06,-.54,.088,1.5,.078)
   beam(ink,i,-.386,.01,.114,.095,1.15)
   beam(ice,i,.76,-.41,.82,.033,.14)
   beam(amber,i,-.39,.59,.21,.045,.03)
   for(const k of [-1,1])beam(steel,i+.24,.14*k,-.555,.78,.215,.032)
  }
  for(let i=2;i<len-1;i+=6){
   const x=across?312.485:start+i,z=across?start+i:-26.68
   tag(fixed,'B1   /   '+(across?'LC-01':'G01')+'   '+String(Math.round(i)).padStart(2,'0'),x,(across?-9:-4.25)+.18,z,.84,across?-Math.PI/2:0)
  }
 }
 rail(312.52,341.14,false);rail(-25.68,6.65,true)
 for(const [top,bottom] of [[cab,foot],[bend,base]]){
  const [x,y,z]=top,h=y-bottom[1],mid=y-h/2
  for(const k of [-1,1]){
   b(steel,x+.43*k,mid,z-.44,.095,h+.65,.14)
   b(ice,x+.432*k,mid,z-.366,.022,h+.55,.014)
  }
  b(ink,x,mid,z-.57,1.08,h+.65,.13)
  for(let j=0;j<h;j+=.26)b(j%1.04<.25?orange:steel,x,mid+h/2-j,z-.482,.51,.056,.053)
  b(black,x,y+.5,z,1.16,.12,1.09)
  tag(fixed,top===cab?'M02    /    B1':'B1    /    02',x,y+.49,z+.56,.83)
  b(steel,x,bottom[1]-.41,z,1.08,.22,1.03)
 }
 // LC-01 enclosed cell. The inspection glass is on the port-facing short wall.
 const [x,y,z]=port
 b(ink,x,-10.35,z,8,.13,6);b(ink,x,-7.68,z,8,.12,6)
 b(steel,316,y,z,.17,2.6,6);b(ink,x,y,12.66,8,2.6,.12)
 for(const k of [-1,1]){
  if(!active||k>0)b(steel,x+k*2.27,y,6.65,3.46,2.6,.13)
  else{
   // Replace only the 0.78 × 0.72 m side panel. Retain the window,
   // overhead hoist and entry jamb. Frame the small opening on four edges.
   for(const [a,c] of [[308,308.51],[309.29,311.46]])b(steel,(a+c)/2,y,6.65,c-a,2.6,.13)
   for(const [a,c] of [[-10.3,-9.54],[-8.82,-7.7]])b(steel,308.9,(a+c)/2,6.65,.78,c-a,.13)
   for(const s of [-1,1]){
    b(orange,308.9+s*.446,-9.18,6.69,.112,.94,.22)
    b(ink,308.9,-9.18+s*.415,6.69,.78,.11,.23)
    for(const d of [-1,1])b(white,308.9+s*.446,-9.18+d*.36,6.816,.042,.04,.03)
   }
  }
  b(black,312+k*.56,y,6.7,.13,1.5,.28)
  b(amber,312+k*.56,y,6.85,.038,1.42,.021)
  b(ink,x,y+k*.99,6.65,1.16,.64,.13)
  b(steel,312+k*.24,-9.33,8.4,.088,.14,3.5)
  b(ice,311+k*1.86,-7.81,z,.13,.04,5.42)
  b(steel,311+k*1.49,-7.94,z,.113,.12,5.56)
  b(orange,311+k*1.49,-8.008,z,.081,.026,5.54)
  b(ink,308,y,9.65+k*2.405,.13,2.61,1.19)
  b(steel,308,y+k*1.13,9.65,.14,.36,3.82)
  b(ice,307.91,y+k*.964,9.65,.02,.03,3.74)
 }
 const pane=new T.Mesh(geo,new T.MeshBasicMaterial({color:ice,transparent:true,opacity:.065,depthWrite:false}))
 pane.position.set(308,-9,9.65);pane.scale.set(.05,2,3.7);rig.add(pane)
 const door=group()
 box(door,steel,0,0,0,1.05,1.36,.085)
 for(const k of [-1,1])box(door,orange,k*.38,0,.05,.09,1.31,.022)
 tag(door,'B1   /   LOCK',0,.1,.068,.69)
 for(let j=0;j<8;j++){
  b(black,315.82,-9,7+j*.75,.23,2.36,.71)
  b(steel,315.66,-9.4,7+j*.75,.13,1.1,.56)
  b(ice,315.58,-8.46,7+j*.75,.045,.09,.37)
  b(steel,311.93,-10.23,7.07+j*.74,7.8,.09,.709)
 }
 tag(fixed,'LC-01    /    密封接收间',315.53,-8.89,9.65,3.55,-Math.PI/2)
 for(let i=0;i<6;i++){
  b(steel,308.75+i*1.25,-9,12.52,1.16,2.26,.1)
  b(ice,308.75+i*1.25,-8.04,12.41,.84,.052,.04)
 }
 function parcel(){
  const g=group()
  box(g,orange,0,0,0,.364,.297,.31)
  for(const k of [-1,1]){
   box(g,ink,k*.139,0,0,.039,.323,.333)
   box(g,steel,0,k*.134,0,.387,.029,.331)
   box(g,white,0,.083,k*.159,.198,.024,.009)
   box(g,black,k*.193,0,0,.016,.128,.18)
   box(g,amber,k*.203,0,0,.01,.04,.12)
  }
  box(g,black,0,0,.16,.202,.085,.012)
  for(let j=0;j<8;j++)box(g,white,-.081+j*.022,0,.168,j%3?.006:.013,.059,.004)
  box(g,ink,0,.15,0,.192,.052,.113)
  box(g,amber,0,.178,0,.12,.006,.047)
  return g
 }
 const loads=[]
 for(let i=0;i<limit;i++){
  const [a,h,c]=slot(i)
  b(ink,a,active?-9.79:-9.78,c,.72,.89,.85)
  b(steel,a,h-(active?.213:.21),c,.84,.102,.91)
  for(const k of [-1,1])b(orange,a,h-.128,c+k*.269,.58,.082,.059)
  tag(fixed,'B1   /   0'+(i+1),a-.373,-9.64,c,.65,-Math.PI/2)
  const lamp=box(rig,ice,a-.43,h-.21,c,.015,.046,.51)
  loads.push({lamp,crate:parcel()})
 }
 const car=group(),crane=group()
 const lifts=[cab,bend].map(()=>{
  const g=group()
  box(g,steel,0,-.348,0,.849,.132,.83)
  for(const k of [-1,1]){
   box(g,orange,k*.39,-.17,-.435,.138,.53,.144)
   box(g,ice,k*.39,-.17,-.358,.071,.23,.019)
   box(g,black,k*.23,-.26,0,.127,.03,.83)
  }
  box(g,black,0,-.343,.427,.719,.085,.019)
  box(g,amber,0,-.342,.441,.441,.018,.016)
  return g
 })
 for(const [a,h,c] of [cab,bend]){
  for(const k of [-1,1]){
   b(steel,a+k*.57,h-1.56,c-.55,.126,4.28,.18)
   b(black,a+k*.57,h-1.56,c-.42,.066,4.25,.09)
   for(let j=0;j<7;j++)b(orange,a+k*.57,h+.38-j*.53,c-.365,.09,.088,.018)
  }
 }
 for(let j=0;j<4;j++){
  for(const k of [-1,1]){
   b(ink,312+k*1.82,-8.93,6.77,.08,.35,.13)
   if(active&&k<0&&j>=2)continue
   b(steel,312+k*(1.25+.65*j),-9,6.735,.572,2.38,.11)
   b(orange,312+k*(1.25+.65*j),-9.64,6.798,.53,.046,.017)
  }
  b(black,312,-9.85,7.04+j*.82,1.12,.74,.175)
  b(orange,312,-9.516,7.04+j*.82,1.16,.048,.21)
 }
 for(const k of [-1,1])for(const j of [-1,1]){
  box(car,steel,k*.24,-.221,j*.24,.117,.075,.095)
 }
 box(car,ink,0,-.212,0,.76,.09,.64)
 box(car,white,0,-.166,0,.55,.023,.48)
 tag(car,'B1   /   01',0,-.201,.329,.37)
 const jaws=[]
 for(const k of [-1,1]){
  box(car,orange,k*.315,-.11,0,.117,.136,.61)
  box(car,ice,k*.315,-.1,.313,.072,.045,.015)
  box(car,mint,k*.377,-.113,0,.015,.033,.36)
  const jaw=box(car,steel,k*.239,-.081,0,.055,.17,.255)
  const claw=box(crane,orange,0,.18,k*.2,.239,.265,.05)
  jaws.push({jaw,claw,k})
 }
 box(crane,ink,0,.326,0,.37,.105,.54)
 box(crane,ice,0,.33,.274,.234,.029,.011)
 const bar=box(rig,steel,0,0,0,3.12,.088,.173)
 const rod=box(rig,white,0,0,0,.087,1,.099)
 const lock=box(rig,orange,0,0,0,.72,.062,.49)
 // Repeated structure is instanced once per finish.
 const batches=new Map()
 for(const o of fixed.children)if(o.geometry===geo){
  if(!batches.has(o.material))batches.set(o.material,[])
  batches.get(o.material).push(o)
 }
 for(const [mat,parts] of batches){
  const mesh=new T.InstancedMesh(geo,mat,parts.length)
  parts.forEach((o,i)=>{o.updateMatrix();mesh.setMatrixAt(i,o.matrix)})
  fixed.remove(...parts);fixed.add(mesh)
 }
 rig.add(new T.HemisphereLight(0xe2f6ff,0x93adc9,1.6))
 const key=new T.DirectionalLight(0xfff0d8,3.35);key.position.set(-4,5,3);rig.add(key)
 rig.traverse(o=>o.layers.set(o.isLight?14:13))
 const home=pose(0,0)
 let prev,old,book,previousSeat
 function sync(state,hiddenSeat=-1){
  const p=state.line||home,rows=state.receipts
  if(prev===p&&old===rows&&book===state.returns&&hiddenSeat===previousSeat)return
  previousSeat=hiddenSeat
  book=state.returns
  prev=p;old=rows
  lifts[0].position.set(cab[0],Math.max(-4.25,p.car[1]),cab[2])
  lifts[1].position.set(bend[0],Math.min(-4.25,p.car[1]),bend[2])
  car.position.set(...p.car);crane.position.set(...p.hook)
  bar.position.set(311,-7.988,p.hook[2])
  const mid=p.hook[1]+.36
  rod.position.set(p.hook[0],(mid-7.985)/2,p.hook[2]);rod.scale.y=Math.max(.02,-7.985-mid)
  door.position.set(312,-9+1.38*p.door,6.65)
  lock.position.set(cab[0]+.77*p.unlock,cab[1]-.294,cab[2])
  for(const {jaw,claw,k} of jaws){
   claw.position.z=k*(.282-.099*p.grip)
   jaw.position.x=k*(.222+.055*p.grip)
  }
  loads.forEach(({crate,lamp},i)=>{
   const pending=state.line?i===p.i&&p.t<seal:i===(state.nextSeat??rows.length)&&(state.cabinet??state.returns?.counts[4]-rows.reduce((a,b)=>a+b,0))>0
   crate.visible=i!==hiddenSeat&&(!!rows[i]||!!pending)
   crate.position.set(...(pending?p.box:slot(i)))
   lamp.material=mats.get(rows[i]?mint:pending?amber:ice)
  })
 }
 function follow(cam,state){
  const p=state.line||home,view=state.lineView
  cam.layers.set(13);cam.layers.enable(14);cam.fov=54;cam.far=100;cam.updateProjectionMatrix()
  let [a,h,c]=p.t>=30&&p.t<40?p.box:p.car
  if(view==='dock'){
   cam.position.set(307.38,-8.49,9.39);cam.lookAt(310.48,-9.18,9.65)
  }else if(view==='shop'){
   cam.position.set(340.35,-2.09,-24.42);cam.lookAt(341.14,-2.06,-26.19)
  }else if(p.t>=27.3&&p.t<42.15){
   cam.position.set(308.72,-8.54,11.16);cam.lookAt(a,h-.07,Math.max(7.1,c))
  }else{
   const u=Math.min(1,Math.max(0,(-4.25-h)/4.75))
   cam.position.set(a-1.13-.7*u,h+.54,c+1.54-.45*u)
   cam.lookAt(a,h-.02,c)
  }
 }
 return {sync,follow,rig,fixed,loads,parcel:()=>loads[0].crate.clone()}
}
