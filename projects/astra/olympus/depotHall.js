import * as T from 'three'
import {myrmidon,handling} from './myrmidon.js'
import {bayX,bayReport,patrol,readDepot} from './stockWalk.js'

export function depotHall(shell,sign){
 const hall=new T.Group()
 hall.name='R02 / 总仓巡检廊'
 shell.add(hall)
 const dark=0x0c1a29,navy=0x213345,steel=0x4b6377,white=0xb1c3c8,orange=0xff782a,cyan=0x77eaff
 const bands=[cyan,0xffc369,orange]
 const geom=new T.BoxGeometry(),mat=new T.MeshStandardMaterial({roughness:.65,metalness:.22})
 const lit=new T.MeshBasicMaterial()
 const part=(g,c,x,y,z,w,h,d,light=false)=>{
  const m=new T.Mesh(geom,light?lit.clone():mat.clone())
  m.material.color.setHex(c);m.position.set(x,y,z);m.scale.set(w,h,d);g.add(m);return m
 }
 const batches=[[],[]]
 const b=(c,x,y,z,w,h,d,light=false)=>batches[+light].push([new T.Matrix4().makeScale(w,h,d).setPosition(x,y,z),new T.Color(c)])
 const title=(t,x,y,z,w,a=Math.PI,bg)=>sign(hall,t,x,y,z,w,a,bg)
 const doors=[]
 for(const s of [-1,1]){
  b(navy,s*8.52,0,103,14.4,3.56,.18)
  b(steel,s*1.42,0,103,.17,3.47,.55)
  b(orange,s*1.315,-.36,102.74,.04,2.65,.037,true)
  b(dark,s*15.69,.02,106.96,.25,3.61,8.17)
  title('R02   /   返回接驳大厅',s*3.36,.11,103.11,3.1,0)
  const door=new T.Group();hall.add(door)
  part(door,steel,0,-.36,103,1.318,2.68,.107)
  for(const f of [-1,1]){
   part(door,navy,0,-.48,103+f*.066,1.178,2.25,.023)
   part(door,cyan,-s*.59,-.36,103+f*.085,.024,2.15,.023,true)
   part(door,orange,0,-.72,103+f*.09,1.18,.104,.019,true)
  }
  doors.push({s,door})
 }
 b(navy,0,1.36,103,2.71,.8,.31)
 title('R02   /   后环总仓',0,1.28,102.825,2.55)
 title('R02   /   接驳大厅',0,1.28,103.18,2.55,0)
 b(steel,0,-1.775,103,2.7,.15,.37)
 b(dark,0,0,110.82,31.49,3.65,.19)
 b(dark,0,1.835,106.91,31.32,.17,7.94)
 b(navy,0,-1.795,106.98,31.44,.16,8.12)
 for(let i=-10;i<=10;i++){
  const x=i*1.5
  for(let j=0;j<5;j++)b(j%2?0x34495a:0x293d4e,x,-1.719,103.64+j*1.09,1.485,.04,1.074)
  b(navy,x,1.669,106.95,.124,.183,7.83)
  if(i%2===0)for(const z of [104.21,106.4,109.24]){
   b(steel,x,1.59,z,2.78,.118,.33)
   b(0xc6f3ff,x,1.516,z,2.52,.033,.155,true)
  }
 }
 for(const x of [-.94,.94])b(cyan,x,-1.691,104.68,.04,.01,3.28,true)
 for(const z of [106.24,107.94])b(orange,0,-1.691,z,31,.01,.041,true)
 for(const z of [108.95,109.19])b(steel,0,-1.697,z,31.1,.042,.112)
 b(navy,0,-1.58,108.24,31.2,.23,.157)
 b(orange,0,-1.45,108.24,31.2,.032,.115,true)
 for(let j=-4;j<=4;j++){
  const x=j*3.75
  b(steel,x,-1.12,108.25,.089,1.15,.13)
  b(dark,x,.02,109.99,.182,3.56,.96)
  b(cyan,x,.17,109.49,.036,1.84,.023,true)
  b(orange,x,-.97,109.48,.112,.296,.03)
 }
 for(const z of [108.25,108.29])b(steel,0,-.598,z,30.11,.052,.044)
 for(const s of [-1,1]){
  b(steel,15.48*s,0,106.1,.12,3.54,5.65)
  title(s>0?'S01 — S04':'S05 — S08',15.39*s,.4,106,3.68,-s*Math.PI/2)
  title('R02　/　总仓巡检廊',15.39*s,-.19,106,2.61,-s*Math.PI/2,'#98451e')
  for(let j=0;j<4;j++){
   const x=s*(5.5+2.45*j)
   b(dark,x,-.15,103.2,2.2,2.96,.24)
   for(let n=0;n<8;n++)b(steel,x,-1.16+n*.128,103.36,1.92,.061,.073)
   b(orange,x,.94,103.328,1.96,.092,.023)
   title('R02   /   物资循环',x,.42,103.34,1.8,0)
  }
 }
 const positions=[]
 for(let id=1;id<=8;id++){
  const center=bayX(id)
  b(steel,center,1.215,109.96,3.52,.48,.746)
  title('S0'+id+'    /    物资仓区',center,1.216,109.568,2.45)
  b(0x93eeff,center,.945,109.688,3.32,.027,.15,true)
  for(let r=0;r<5;r++)b(steel,center,.88-.616*r,110.09,3.48,.078,.946)
  for(let j=0;j<=6;j++)b(j===3?white:steel,center+(3-j)*.573,-.352,110.05,.052,2.51,.84)
  for(let j=0;j<6;j++)for(let r=0;r<4;r++){
   const kind=j>=3?2:r>=2?1:0,index=(kind===2?r:r%2)*3+j%3
   const x=center+(2.5-j)*.573,y=.578-.616*r
   b(navy,x,y,110.39,.5,.56,.041)
   b(dark,x,y-.212,109.99,.454,.05,.637)
   b(bands[kind],x,y-.298,109.605,.47,.025,.016,true)
   positions.push({id,kind,index,x,y})
  }
 }
 for(const [i,list] of batches.entries()){
  const mesh=new T.InstancedMesh(geom,i?lit:mat,list.length)
  list.forEach(([matrix,c],j)=>{mesh.setMatrixAt(j,matrix);mesh.setColorAt(j,c)})
  hall.add(mesh)
 }
 const stock=new T.InstancedMesh(geom,mat,192*5)
 stock.frustumCulled=false;stock.count=0;hall.add(stock)
 const tanks=new T.InstancedMesh(new T.CylinderGeometry(.5,.5,1,20),mat,48*4)
 tanks.frustumCulled=false;tanks.count=0;hall.add(tanks)
 const tags=[-1,1].map(()=>part(hall,0x65ffac,0,0,109.54,.46,.05,.025,true))
 function update(rows){
  tags.forEach(m=>m.visible=false)
  const last=rows.at(-1)
  const ids=Array.from({length:8},(_,i)=>bayReport(rows,i+1).slots)
  stock.count=tanks.count=0
  function put(c,x,y,z,w,h,d,mesh=stock){
   const i=mesh.count++
   mesh.setMatrixAt(i,new T.Matrix4().makeScale(w,h,d).setPosition(x,y,z))
   mesh.setColorAt(i,new T.Color(c))
  }
  for(const {id,kind,index,x,y} of positions){
   if(!ids[id-1].some(s=>s.i===index&&s.kind===kind))continue
   if(id===last.sector&&ids[id-1].slice(-2).some(s=>s.kind===kind&&s.i===index)){
    const tag=tags[Number(kind===2)];tag.visible=true;tag.position.set(x,y+.21,109.54)
   }
   if(!kind){
    put(0x368ab5,x,y-.01,109.98,.309,.35,.309,tanks)
    for(const side of [-1,1])put(white,x,y-.01+side*.164,109.98,.34,.047,.34,tanks)
    put(cyan,x,y+.094,109.98,.316,.026,.316,tanks)
   }else{
    put(kind===1?0xb6a184:orange,x,y-.01,109.98,.41,.345,.405)
    for(const side of [-1,1])put(dark,x+side*.147,y-.01,109.976,.041,.374,.433)
    put(bands[kind],x,y+.049,109.757,.197,.038,.012)
   }
   put(0x83ffc3,x+.166,y-.276,109.584,.105,.045,.018)
  }
  for(const mesh of [stock,tanks]){
   mesh.instanceMatrix.needsUpdate=true
   if(mesh.instanceColor)mesh.instanceColor.needsUpdate=true
  }
 }
 const bots=[0,1].map(i=>{
  const unit=myrmidon()
  hall.add(unit.root);unit.root.rotation.y=Math.PI
  unit.root.name='W0'+(3+i)+' / 仓位巡检'
  const emitter=part(unit.root,cyan,0,.415,-.15,.18,.068,.088,true)
  const beam=part(hall,cyan,0,0,109.581,3.45,.018,.012,true)
  const route=patrol(i)
  return (s,dt)=>{
   if(s.scanBay){route.call(s.scanBay)}
   const q=route.step(dt),active=q.scan>=0
   unit.root.position.set(q.x,-1.673,109.07)
   unit.pose({...handling(0),scan:1,dock:0,z:15+q.x})
   unit.head.rotation.x=active?-.12:.046
   unit.face({mood:active?3:q.done?2:1})
   emitter.visible=beam.visible=active
   beam.position.set(q.x,-1.5+2.33*q.scan,109.57)
   return q
  }
 })
 let loaded=false
 return (s,dt)=>{
  const present=s.hub===431&&s.offset===90&&s.inDepot
  hall.visible=s.hub===431&&s.offset>72
  if(!hall.visible){loaded=false;return}
  for(const {door,s:k} of doors)door.position.x=k*(.66+s.gate*1.30)
  if(!present){loaded=false;return}
  if(!loaded||s.refreshStock){
   s.goods=s.liveStock?s.liveStock.rows():readDepot();update(s.goods);loaded=true;s.refreshStock=false
  }
  s.patrols=bots.map(step=>step(s,dt));s.scanBay=0
 }
}
