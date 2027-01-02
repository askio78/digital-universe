import {borePanel} from './pilotSpec.js'
import {dropX} from './recovery.js'
import {circuits,stageName,readings} from './recycling.js'
import * as T from 'three'
import {handling,myrmidon} from './myrmidon.js'
import {destinations,capacity} from './delivery.js'

const navy=0x142633,steel=0x526b81,white=0xb4c5cb,orange=0xff893e,ice=0x77edff
const cube=new T.BoxGeometry(),drum=new T.CylinderGeometry(.5,.5,1,24)
const materials=new Map()
function part(g,c,x,y,z,w,h,d,shape=cube){
 if(!materials.has(c))materials.set(c,c===ice||c===orange?new T.MeshBasicMaterial({color:c}):new T.MeshStandardMaterial({color:c,roughness:.6,metalness:.21}))
 const m=new T.Mesh(shape,materials.get(c));g.add(m);m.position.set(x,y,z);m.scale.set(w,h,d)
 return m
}
const bulb=new T.SphereGeometry(.5,12,8)
// Reuse one draw per geometry/material pair for repeated fixed fittings.
function batchFittings(group,animated=[]){
 const sets=new Map()
 for(const m of group.children){
  if(!m.isMesh||animated.includes(m))continue
  const key=m.geometry.id+'/'+m.material.id
  if(!sets.has(key))sets.set(key,[])
  sets.get(key).push(m)
 }
 for(const parts of sets.values()){
  if(parts.length<2)continue
  const mesh=new T.InstancedMesh(parts[0].geometry,parts[0].material,parts.length)
  parts.forEach((p,j)=>{p.updateMatrix();mesh.setMatrixAt(j,p.matrix)})
  group.remove(...parts);group.add(mesh)
 }
}
// Each receiver has a short floor lane in front of its service plinth.
// The helper and the two trays share one pose in station-local metres.
function buildCollector(root,i){
 const g=new T.Group();root.add(g)
 const dx=dropX[i],floor=-1.668,h=floor+.57
 const b=(...p)=>part(g,...p)
 const dark=0x091724
 b(navy,dx/2,floor-.034,1.38,Math.abs(dx)+.94,.063,.744)
 for(const k of [-1,1]){
  b(steel,dx/2,floor-.014,1.45+k*.215,Math.abs(dx)+.89,.029,.075)
  b(k>0?orange:ice,dx/2,floor+.002,1.45+k*.278,Math.abs(dx)+.89,.007,.014)
 }
 for(let n=0;n<12;n++)b(white,dx*n/11,floor+.005,1.766,.095,.008,.023)
 // Plinths and rear conduits connect the sealed ports to their worktops.
 for(const x of [0,dx]){
  b(steel,x,-1.598,.314,.845,.172,.389)
  b(navy,x,-.617,.148,.627,.217,.292)
  if(!i)b(steel,x,-1.11,-.158,.734,.938,.609)
 }
 const ports=[0,dx].map((x,j)=>{
  const feed=i===2&&j
  if(feed){
   b(navy,x,h,.107,.872,.91,.052)
   for(const k of [-1,1])b(navy,x+k*.39,h,.32,.092,.91,.38)
  }else{
   b(navy,x,h,.32,.872,.91,.379)
   b(dark,x,h,.522,.506,.446,.019)
  }
  for(const k of [-1,1]){
   b(steel,x+k*.294,h,.519,.072,.89,.099)
   b(white,x,h+k*.416,.532,.838,.067,.07)
   b(j?ice:orange,x+k*.389,h,.527,.023,.653,.024)
   for(let a=-1;a<=1;a++)b(steel,x+k*.349,h+a*.105,.544,.064,.016,.031)
  }
  const panel=document.createElement('canvas');panel.width=640;panel.height=110
  const tex=new T.CanvasTexture(panel);tex.colorSpace=T.SRGBColorSpace
  const screen=new T.Mesh(new T.PlaneGeometry(.526,.091),new T.MeshBasicMaterial({map:tex}))
  screen.position.set(x,h+.309,.554);g.add(screen)
  const c=panel.getContext('2d')
  const gate=b(steel,x,h,.536,.508,.436,.019)
  const tray=b(white,x,h-.181,.52,.416,.043,.42)
  const foot=b(steel,x,h-.23,.52,.23,.058,.23)
  const led=b(j?ice:orange,x,h-.204,.74,.348,.016,.009)
  let last=''
  return (q,text,line)=>{
   if(feed&&line){
    const opening=Math.max(0,Math.min(1,line.t*3,(3.2-line.t)*3))
    q=.2*opening
    tray.visible=foot.visible=led.visible=false
   }else tray.visible=foot.visible=led.visible=true
   const u=Math.min(1,q*5),d=Math.max(0,(q-.2)/.8)
   gate.scale.y=.436*(1-u)+.001;gate.position.y=h+.218*u
   tray.position.z=.31+.52*d;led.position.z=tray.position.z+.216
   foot.scale.z=.14+.43*d;foot.position.z=.411+.216*d
   if(last===text)return
   last=text;c.fillStyle='#061421';c.fillRect(0,0,640,110)
   c.fillStyle=j?'#90f4fc':'#ffc073';c.font='bold 64px sans-serif'
   c.textAlign='center';c.fillText(text,320,78,616);tex.needsUpdate=true
  }
 })
 const bot=myrmidon()
 bot.root.name='W06 / '+destinations[i].code+' 回收工蚁'
 bot.root.rotation.y=Math.PI;g.add(bot.root)
 const parcel=new T.Group();g.add(parcel)
 const box=(...p)=>part(parcel,...p)
 box(dark,0,0,0,.354,.31,.296)
 for(const k of [-1,1]){
  box(white,0,k*.14,0,.368,.036,.314)
  box(steel,k*.18,0,0,.008,.193,.167)
  box(orange,k*.136,.149,0,.037,.031,.318)
 }
 const bottle=box(orange,0,0,0,.284,.239,.316,drum)
 const cores=[0,1,2,3].map(()=>box(ice,0,0,.144,.054,.214,.054,drum))
 const face=box(steel,0,0,.153,.305,.247,.01)
 const tag=box(orange,0,0,.16,.214,.083,.012)
 const top=box(orange,0,.162,0,.243,.008,.178)
 let prev,prevKg
 return state=>{
  const p=state?.collect?.i===i?state.collect:null
  const book=state?.returns
  const dispatch=i===2&&state?.line
  const free=i===2?state?.cabinet:undefined
  if(!dispatch&&!p&&prev===book&&prevKg===free)return
  prevKg=free
  prev=p||dispatch?null:book
  const x=p?.x??dx
  bot.root.position.set(x,floor,1.45)
  bot.pose({reach:p?.reach||0,grip:p?.grip||0,inset:p?.inset||0,lift:p?.lift||0,
   scan:p?.grip?0:.46,travel:0,z:15-x,dock:p?0:1,carrying:p?.grip===1})
  const q=book?.pending[i]||[0,0]
  ports[0](p?.extend||0,destinations[i].code+'  /  '+q[0]+' kg · '+q[1]+' 枚')
  const totals=book?.counts
  const signed=totals&&(totals[2*i]||totals[2*i+1])
  const stored=free??totals?.[2*i]-(i===2?(state?.accepted??(state?.receipts||[]).reduce((s,n)=>s+n,0)):0)
  ports[1](p?.receive||0,dispatch?'B1 / '+(dispatch.t<3?'出柜':dispatch.t<40?'途中':'返空'):p?.receive?'核对封签':signed?'柜内 '+stored+' kg · '+totals[2*i+1]+' 枚':'W06  /  隔离柜',dispatch)
  parcel.visible=!!p?.visible
  if(!p)return
  parcel.position.set(p.cargoX,h+.095*p.lift,p.cargoZ)
  bottle.visible=!p.k
  cores.forEach((c,j)=>{c.visible=!!p.k&&j<p.qty;c.position.x=.076*(j-(p.qty-1)/2)})
  face.visible=tag.visible=!p.k
  top.material=materials.get(p.k?ice:orange)
 }
}
// Compact, sealed work cell between the receiver and the local return cartridge.
export function station(root,i,blank){
 const {code,x,z,label}=destinations[i],spec=circuits[i]
 const g=new T.Group();g.position.set(x,0,z);root.add(g);g.name=code+' / '+spec.task
 const b=(...p)=>part(g,...p)
 const runCollector=buildCollector(g,i)
 const dark=0x071824,turquoise=0x199fce,amber=0xf68a34
 b(navy,0,.01,-.065,1,.99,.22)
 if(i){
  const floor=i===1?-.58:-.645
  for(const side of [-1,1])b(steel,side*.38,(floor-.48)/2,0,.094,-.48-floor,.25)
  const plate=[navy,0,floor+.017,0,1.05,.034,.37]
  if(blank)borePanel(b,(c,u,y,v,w,h,d)=>blank(c,x+u,y,z+v,w,h,d),...plate,0,0,.062)
  else b(...plate)
 }
 b(steel,-.241,.99,0,.071,1.09,.071,drum)
 for(const s of [-1,1]){
  b(steel,s*.474,.01,.104,.047,.99,.168)
  b(white,0,.01+s*.488,.066,1.03,.078,.35)
  b(navy,s*.399,-.478,.245,.093,.041,.014)
  b(steel,s*.399,-.478,.254,.023,.023,.01,drum).rotation.x=Math.PI/2
 }
 b(dark,-.145,-.126,.05,.57,.56,.032)
 b(steel,-.151,-.366,.174,.558,.065,.23)
 b(steel,-.151,.131,.174,.558,.046,.23)
 b(ice,-.151,.106,.235,.466,.006,.02)
 for(const k of [-1,1])b(steel,-.151+k*.272,-.113,.179,.022,.46,.209)
 // Fresh and spent columns have separate ports and outlet collars.
 const gauges=[.219,.377].map((u,j)=>{
  b(dark,u,-.127,.162,.115,.422,.115,drum)
  for(const s of [-1,1]){
   b(white,u,-.127+s*.214,.162,.135,.049,.135,drum)
   b(steel,u,-.127+s*.257,.162,.059,.041,.059,drum)
  }
  for(let k=0;k<5;k++)b(white,u-.032,-.29+.081*k,.224,k%2?.02:.035,.005,.005)
  b(j?orange:ice,u,-.41,.156,.096,.012,.033)
  return b(j?amber:turquoise,u,0,.162,.119,1,.119,drum)
 })
 const rotor=new T.Group();rotor.position.set(-.151,-.301,.177);g.add(rotor)
 const r=(...p)=>part(rotor,...p)
 r(navy,0,-.012,0,.416,.047,.156)
 if(!i){
  r(0x344d40,0,.013,0,.436,.058,.174)
  for(const a of [-1,0,1]){
   const h=a?.129:.184
   r(0x86bb52,a*.141,h/2+.03,0,.01,h,.01,drum)
   for(let j=0;j<4;j++){
    const k=j%2?1:-1
    const leaf=r(j<2?0x4eb765:0x92dc65,a*.141+.032*k,.071+h*(.18+j*.21),0,.103,.039,.048,bulb)
    leaf.rotation.z=k*(.38+j*.13)
   }
  }
 }else if(i===1){
  r(steel,0,.008,0,.405,.036,.153)
  for(let j=-2;j<=2;j++){
   const u=j*.081
   r(white,u,.111,0,.053,.195,.053,drum)
   r(turquoise,u,.082,0,.055,.094,.055,drum)
   r(steel,u,.214,0,.066,.022,.066,drum)
   r(dark,u,.226,0,.044,.005,.044,drum)
  }
 }else{
  // Spindle and bearing tie the rotating part to the rear wall.
  r(steel,0,.164,-.066,.071,.162,.071,drum).rotation.x=Math.PI/2
  const gear=new T.Group();rotor.add(gear);gear.position.y=.164
  for(const [c,d,thick] of [[steel,.275,.067],[dark,.21,.07],[orange,.115,.082],[navy,.06,.088]])
   part(gear,c,0,0,0,d,thick,d,drum).rotation.x=Math.PI/2
  for(let j=0;j<12;j++){
   const a=j*Math.PI/6
   part(gear,white,.142*Math.sin(a),.142*Math.cos(a),0,.035,.041,.055).rotation.z=-a
  }
  batchFittings(gear);rotor.userData.gear=gear
 }
 // Five nozzles discharge downwards into a slotted drain behind safety glazing.
 const drops=new T.Group();g.add(drops)
 for(let j=-2;j<=2;j++){
  const u=-.151+j*.081
  b(steel,u,.078,.182,.036,.058,.036,drum)
  for(let k=0;k<4;k++)part(drops,ice,u,0,.191,.005,.022,.005)
 }
 for(let j=-5;j<=5;j++)b(dark,-.151+j*.042,-.366,.293,.026,.015,.007)
 const glass=new T.Mesh(cube,new T.MeshBasicMaterial({color:0x8bcfee,transparent:true,opacity:.075,depthWrite:false}))
 glass.scale.set(.517,.443,.004);glass.position.set(-.151,-.112,.292);g.add(glass)
 // Service cartridge slides out from the lower rail.
 b(dark,0,-.425,.243,.877,.044,.047)
 for(const k of [-1,1])b(orange,k*.424,-.425,.274,.022,.038,.011)
 const cells=[]
 for(let j=0;j<12;j++)cells.push(b(ice,.395-.072*j,-.425,.272,.049,.011,.025))
 batchFittings(g,[...cells,...gauges]);batchFittings(rotor)
 const cv=document.createElement('canvas');cv.width=960;cv.height=280
 const c=cv.getContext('2d'),map=new T.CanvasTexture(cv);map.colorSpace=T.SRGBColorSpace
 const m=new T.Mesh(new T.PlaneGeometry(.867,.253),new T.MeshBasicMaterial({map}))
 m.position.set(0,.307,.16);g.add(m)
 let last=''
 return state=>{
  runCollector(state)
  const book=state?.books?.[i],job=state?.jobs?.[i],p=state?.pose
  const {clean:n,grey}=readings(book||{clean:0,grey:0},job),t=job?.progress||0
  const active=p?.to===i&&p.flow>0&&p.flow<1
  const line=job?stageName(job):active?'接收中':grey?'待回收':spec.task
  const id=[n,grey,line,state?.demo,Math.floor(t*60)].join('/')
  if(!job&&id===last)return
  const spray=job&&!job.filter&&t>.14&&t<.8
  const work=Math.min(1,Math.max(0,(t-.14)/.66))
  const running=!!job&&job.filter
  drops.visible=!!spray
  if(spray)drops.children.forEach((d,k)=>d.position.y=.043-((t*11+k*.25+Math.floor(k/4)*.15)%1)*(i===1?.109:.236))
  if(i===2)rotor.userData.gear.rotation.z=job&&!running?Math.PI*4*work:0
  for(const [j,h] of [n,grey].entries()){
   const mesh=gauges[j];mesh.visible=h>.001
   mesh.scale.y=.384*h/(j?5:capacity);mesh.position.y=-.319+mesh.scale.y/2
  }
  cells.forEach((cell,j)=>cell.visible=running&&((j+Math.floor(t*36))%6<3))
  if(id===last)return
  last=id
  c.fillStyle='#061926';c.fillRect(0,0,960,280)
  c.fillStyle='#a4f4ff';c.font='bold 46px sans-serif';c.fillText(code+'   '+label,24,65)
  c.fillStyle='#eafaff';c.font='bold 66px sans-serif';c.fillText(line,22,170)
  c.fillStyle='#66c5dd';c.font='36px sans-serif';c.fillText((state?.demo?'演练':'实采')+'  /  '+spec.filter,24,240)
  c.font='bold 40px sans-serif'
  for(const [j,k] of [n,grey].entries()){
   const a=546+j*207
   c.fillStyle=j?'#ffb675':'#86efff';c.fillText(j?'废水':'净水',a,70)
   c.font='bold 54px sans-serif';c.fillText(k+' kg',a,166,182)
   c.font='bold 40px sans-serif';c.fillRect(a,211,169,8)
  }
  if(job){c.fillStyle='#68e8fc';c.fillRect(0,267,960*t,13)}
  map.needsUpdate=true
 }
}
export function picker(hall,b,sign){
 // The rail carries the tray. W05 has no wheel travel relative to it.
 const parkedZ=handling(0).z
 const bot=myrmidon(),g=new T.Group()
 g.name='W05 / 取罐工蚁';hall.add(g);g.add(bot.root)
 b(navy,0,1.324,108.68,30.67,.149,.295)
 b(orange,0,1.31,108.526,30.6,.022,.008,true)
 part(g,steel,0,1.258,108.68,.54,.172,.379)
 part(g,ice,0,1.24,108.48,.3,.024,.018)
 const rail=part(g,steel,0,0,108.423,.113,1,.122)
 const tray=part(g,white,0,0,108.63,.54,.052,.54)
 const fork=part(hall,steel,0,0,0,.26,.038,.61)
 // The pump draws from above, leaving two floor patrol lanes clear.
 b(navy,0,1.11,109.09,.68,.42,.49)
 sign('W05  /  清洗泵站',0,1.092,108.835,.63)
 const valve=part(hall,white,0,0,109.09,.105,1,.105,drum)
 const tip=part(hall,orange,0,0,109.09,.172,.06,.172,drum)
 const wash=part(hall,ice,0,.87,109.09,.408,.024,.408,drum)
 const tank=new T.Group();hall.add(tank)
 const fluid=part(tank,0x248bca,0,0,0,.308,1,.308,drum)
 part(tank,navy,0,0,0,.3,.33,.3,drum)
 for(const s of [-1,1]){
  part(tank,white,0,s*.158,0,.34,.049,.34,drum)
  part(tank,orange,s*.171,0,0,.024,.155,.152)
 }
 const gauge=part(tank,ice,0,.1,0,.315,.021,.315,drum)
 return (p,park=0)=>{
  const x=p?.x??park,y=(p?.y??.27)-.57
  g.position.x=x
  bot.root.position.set(0,y,108.71)
  bot.pose({reach:p?.reach||0,grip:p?.grip||0,lift:p?.lift||0,inset:p?.inset||0,scan:0,travel:0,carrying:p?.grip===1,z:parkedZ})
  tray.position.y=y-.026;rail.position.y=(y+1.28)/2;rail.scale.y=1.28-y
  const end=p?.hoist?Math.min(.89,.547+.87*p.hoist):.825-.278*(p?.sealValve||0)
  valve.scale.y=1-end;valve.position.y=(1+end)/2;tip.position.y=end
  wash.visible=!!p?.clamped
  tank.visible=!!p&&p.hoist!==1;fork.visible=!!p&&!p.clamped
  if(!p)return
  const a=p.source.slot
  fork.position.set(a.x,a.y-.203,109.98-.65*p.fork)
  tank.position.set(p.grip===1?x:a.x,p.grip===1?p.y+.095*p.lift:a.y,p.z)
  if(p.clamped)tank.position.set(0,.365+.87*p.hoist,109.09)
  gauge.position.y=-.12+.214*p.level;gauge.visible=p.level>0
  fluid.visible=p.level>0;fluid.scale.y=.294*p.level;fluid.position.y=-.147+fluid.scale.y/2
 }
}
