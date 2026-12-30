import * as AP from './armourPlates.js'
import * as T from 'three'
import {batch} from './hadesModel.js'
import {commissioned,levels,centres,prefix,label,workPose} from './hangars.js'

const white=0xb3c2c9,silver=0x849baa,slate=0x42576a,steel=0x667e90,black=0x142331,
 ink=0x223449,rust=0xde5922,amber=0xff9c38,ice=0x7ee5ff,mint=0x40d8b1,red=0xb52f20
const glass=new T.MeshStandardMaterial({color:0x79cae4,transparent:true,depthWrite:false,opacity:.14,roughness:.17,side:T.DoubleSide})
export function group(parent,name){
 const g=new T.Group();g.name=name;parent.add(g);return g
}
export function part(parent,name,paint){
 const g=group(parent,name),b=batch(g);paint(b);b.finish();return g
}
export function pane(g,x,y,z,w,h,d){
 const m=new T.Mesh(new T.BoxGeometry(w,h,d),glass)
 m.position.set(x,y,z);g.add(m)
}
const signs=new Map()
export function board(g,text,x,y,z,width,angle=0,colour='#ff954c'){
 const k=colour+text
 if(!signs.has(k)){
  const canvas=document.createElement('canvas')
  canvas.width=512;canvas.height=96
  const c=canvas.getContext('2d')
  c.fillStyle='#0a1b2b';c.fillRect(0,0,512,96)
  c.fillStyle=colour;c.fillRect(0,0,9,96);c.fillRect(503,0,9,96)
  c.font='bold 54px "Microsoft YaHei",sans-serif'
  c.fillStyle='#e5f7ff';c.textAlign='center';c.textBaseline='middle';c.fillText(text,256,49,455)
  const map=new T.CanvasTexture(canvas);map.colorSpace=T.SRGBColorSpace;map.anisotropy=4
  signs.set(k,new T.MeshBasicMaterial({map,toneMapped:false}))
 }
 const plane=new T.Mesh(new T.PlaneGeometry(width,width*3/16),signs.get(k))
 plane.position.set(x,y,z);plane.rotation.y=angle;g.add(plane)
 return plane
}
// Door frames use the same 17 m pitch as the gallery chart. A 15.95 m
// aperture leaves both edges clear of the 12.80 m folded craft.
function doors(root,b){
 const g=group(root,b.id+' / 外闸')
 g.position.set(b.x,b.y,b.z)
 if(b.d<0)g.rotation.y=Math.PI
 const leaves=[-1,1].map(k=>{
  const leaf=part(g,'卷帘 '+k,p=>{
   p.box(ink,0,0,15.5,16.02,5.66,.46)
   for(let j=-2;j<=2;j++){
    const y=j*1.09
    AP.rect(p.parent,prefix(b.d),b.id+"-"+(k>0?"U":"D")+(j+3),b.id+" · 外闸帘板","gate"+b.id,2,1,0,y,15.79,15.77,1.026,.18)
    p.box(j===-2*k?steel:white,0,y,15.79,15.77,1.026,.18)
    for(const d of [-1,1]){
     p.box(rust,6.22*d,y,15.9,.78,1.02,.08)
     p.box(slate,7.51*d,y,15.9,.34,1.02,.09)
    }
   }
   p.box(black,0,-k*2.53,15.97,14.75,.43,.21)
   p.box(rust,0,-k*2.57,16.095,10,.23,.04)
   for(const d of [-1,1]){
    p.box(ice,d*6.88,-k*2.56,16.095,1.4,.16,.048)
    p.box(steel,7.5*d,0,15.19,.45,5.62,.18)
   }
  })
  if(k===1)board(leaf,b.id,0,.1,15.97,6.9)
  if(k===-1)board(leaf,b.id+'   /   EXIT',0,-.1,15.2,5.5,Math.PI)
  return leaf
 })
 const lamp=new T.Mesh(new T.BoxGeometry(4.9,.27,.18),new T.MeshBasicMaterial({color:ice}))
 lamp.position.set(0,5.86,15.96);g.add(lamp)
 return (f,desk,cut)=>{
  const selected=f.berth===b,occupied=selected&&f.locked
  const u=selected?f.gate:0
  lamp.material.color.setHex(desk?.reason(b)?red:occupied?amber:b===desk?.s.target?mint:ice)
  leaves.forEach((m,i)=>{
   m.visible=!cut&&u<1
   m.scale.y=Math.max(.001,1-u);m.position.y=(i?1:-1)*2.83*(1+u)
  })
 }
}
function floor(p,x,y,z,length,width,k){
 p.box(slate,x,y-.29,z,length,.52,width)
 p.box(steel,x,y,z,length-.1,.09,width-.24)
 for(const d of [-1,1]){
  p.box(k,x+d*(length/2-.93),y+.06,z,.19,.035,width-1)
  for(let i=-3;i<=3;i++)p.box(ice,x+d*(length/2-1.27),y+.062,z+i*2.9,.14,.035,.87)
 }
}
// Identical empty berths share static retracted equipment. The active
// sleeve and jaws are driven by the live EX-01 sequence in dock.js.
function emptyClamps(root,set){
 const g=part(root,'备用位 / 收放锁具',p=>{
  for(const k of [-1,1]){
   for(const z of [-3.03,3.03]){
    p.box(ink,k*6.86,-4.2,z,1.33,1.4,1.26)
    p.box(steel,k*6.86,-3.18,z,.86,1.4,1)
    p.box(amber,k*6.47,-2.37,z,1.57,.47,1.09)
    p.box(ice,k*6.48,-2.35,z-.56,.62,.13,.05)
    p.box(steel,k*5.73,-2.05,z,.32,.45,.74)
    p.box(ink,k*5.68,-1.7925,z,.19,.065,.68)
   }
   p.box(steel,k*1.77,0,-10.82,.32,3.77,2.58)
   p.box(steel,0,k*1.83,-10.82,3.59,.22,2.58)
   p.box(rust,k*1.7,0,-9.46,.29,3.7,.24)
  }
  p.box(ink,0,0,-9.64,3.42,3.68,.28)
  p.box(amber,0,.18,-9.471,2.11,.12,.08)
 })
 const source=g.children.slice(),draw=[]
 for(const mesh of source){
  const inst=new T.InstancedMesh(mesh.geometry,mesh.material,set.length)
  inst.frustumCulled=false;g.remove(mesh);g.add(inst);draw.push(inst)
 }
 let current
 const matrix=new T.Matrix4()
 return f=>{
  if(f.berth===current)return
  current=f.berth
  let n=0
  for(const q of set)if(q!==current){
   matrix.makeRotationY(q.d<0?Math.PI:0).setPosition(q.x,q.y,q.z)
   for(const m of draw)m.setMatrixAt(n,matrix)
   n++
  }
  for(const m of draw){m.count=n;m.instanceMatrix.needsUpdate=true;m.computeBoundingSphere()}
 }
}
function bayFrame(p,b){
 const {x,y,d}=b
 // No centre trestle under the drone doors. Set the feet outside the hatch.
 floor(p,x,y-5.76,60.15*d,16.86,26.9,rust)
 for(const k of [-1,1]){
  for(const j of [-1,1]){
   const u=z=>d*(58+j*3.03+z)
   // Cradles meet the four articulated feet at y − 3.44. Side slides
   // support the locking arms without spanning the drone/hatch opening.
   p.box(slate,x+3.34*k,y-4.41,u(0),1.14,1.79,1.21)
   p.box(amber,x+3.34*k,y-3.54,u(0),1.33,.20,1.37)
   p.box(steel,x+5.87*k,y-5.22,u(0),3.37,.64,1.47)
   p.box(ink,x+5.87*k,y-5.50,u(0),3.31,.47,1.18)
   p.box(rust,x+5.94*k,y-5.17,u(.77),2.47,.11,.13)
  }
  p.box(black,x+k*6.08,y-5.64,59*d,1.34,.18,19.32)
  for(let i=-5;i<=5;i++)p.box(steel,x+k*6.08,y-5.53,(59+1.68*i)*d,1.24,.081,1.39)
  // Continuous captive rails carry the vehicle through the aperture without firing jets.
  p.box(ink,x+k*3.65,y-5.48,62*d,.94,.49,21.3)
  p.box(amber,x+k*3.65,y-5.21,62*d,.22,.05,21.1)
  p.box(slate,x+k*5.48,y+5.72,60*d,.96,.65,25.9)
  for(let i=-2;i<3;i++)p.box(ice,x+k*5.48,y+5.37,(60+5*i)*d,.43,.072,3.92)
  for(const j of [-1,1])p.box(black,x+k*5.36,y+j*3.39,46.2*d,4.23,3.23,.45)
  for(const j of [-1,1]){
   p.box(steel,x+k*5.36,y+3.22*j,46.62*d,4.22,2.89,.4)
   p.box(rust,x+k*5.36,y+1.9*j,46.84*d,4.07,.15,.04)
   p.box(white,x+k*2.53,y+3.69*j,46.39*d,1.58,3.56,.8)
  }
  p.box(steel,x+k*2.58,y,46.39*d,1.55,4,.72)
  p.box(ice,x+k*1.78,y,46.78*d,.12,3.83,.14)
  p.box(slate,x+k*7.74,y,46.51*d,1.08,11.25,1.17)
 }
 p.box(ink,x,y-3.15,46.28*d,4.8,2.42,.64)
 p.box(ink,x,y+3.86,46.28*d,4.8,3.84,.64)
 for(const i of [-1,1])p.box(black,x,y+5.98*i,73.14*d,16.2,.67,1.3)
 for(const j of [-1,1])p.box(steel,x,y+5.83*j,73.76*d,16.1,.4,.56)
}
function armour(p,d){
 for(const k of [-1,1]){
  const x=316+52.45*k
  p.slab(steel,x,35,58*d,2.97,28.83,31.5,.66)
  p.box(ink,x+1.45*k,35,58*d,.22,25.75,29.65)
  for(let j=0;j<4;j++){
   const y=24.14+j*7.21
   for(const z of [49,57,66]){
    {const c=prefix(d);AP.rect(p.parent,c,c+"-"+(k<0?"F":"A")+(j+1)+"-"+z,(k<0?"前壁":"后壁")+" · 第 "+(j+1)+" 排",c+"end"+k,0,k,x+1.59*k,y,z*d,.24,6.86,z===66?10:7.74)}
    p.box(j===1?steel:white,x+1.59*k,y,z*d,.24,6.86,z===66?10:7.74)
    if(j===1||j===2)for(let t=-2;t<=2;t++)
     p.box(ink,x+1.76*k,y+t*.81,z*d,.19,.55,4.6)
   }
  }
  p.box(rust,x+1.83*k,35,d*63,.12,28.83,1.67)
  p.box(ice,x+1.82*k,46.85,d*49,.13,.48,6.76)
  p.box(ink,x,35,d*73.63,2.65,27.43,1)
  for(const y of [25.6,36,44.2])p.box(ice,x,y,74.18*d,.48,5.28,.17)
 }
 for(const x of [299,316,333,350,367]){
  p.box(steel,x,35,71*d,1.05,27.4,5.75)
  p.box(ink,x,35,73.98*d,.92,27.28,.41)
  for(const y of [28.5,41.5])p.box(silver,x,y,74.25*d,.55,10.81,.16)
 }
 for(let i=0;i<6;i++){
  const x=273.5+i*17
  p.slab(ink,x,21.33,d*58,16.92,1.58,31.76,.75)
  AP.cap(p.parent,prefix(d),prefix(d)+"-B"+(i+1),"下护板 "+(i+1),prefix(d)+"floor",p.slab(silver,x,20.83,d*59,16.79,.6,29,.9),-1)
  p.box(rust,x,20.51,d*68,16.6,.15,1.9)
  for(const k of [-1,1])p.box(white,x+k*6,21.79,d*73.67,4.17,2.04,.85)
 }
}
function roof(p,d){
 for(let i=0;i<6;i++){
  const x=273.5+i*17
  p.slab(ink,x,48.33,d*58,16.96,1.37,31.76,.9)
  for(let j=0;j<3;j++){
   const z=47.36+j*10.51
   AP.cap(p.parent,prefix(d),prefix(d)+"-T"+(i+1)+(j+1),"顶盖 "+(i+1)+" 列 "+(j+1)+" 排",prefix(d)+"roof",p.slab(j===1?steel:white,x,49.03,d*z,16.76,.86,10.34,.47),1)
   if(j===1)for(const k of [-1,1]){
    p.box(black,x+k*4.1,49.47,d*z,6.62,.08,7.8)
    for(let l=-3;l<=3;l++)p.box(slate,x+k*4.1,49.55,d*(z+l),6.38,.13,.67)
   }
   if(j===2)p.box(rust,x,49.48,d*70,16.76,.13,1.71)
  }
  p.box(i<2?rust:silver,x,48.21,d*73.79,16.85,1.82,.72)
  for(const k of [-1,1])p.box(ice,x+5.75*k,48.13,74.22*d,2.65,.34,.08)
 }
}

function workshop(root,d){
 const g=group(root,prefix(d)+' / 通高机务间')
 g.position.set(282,35,58*d)
 if(d<0)g.rotation.y=Math.PI
 const sign=d
 const cargo=part(g,'通高舱 · 隔离门与检修坑',p=>{
  for(const [a,b] of [[-12.98,-8.12],[-4.92,4.92],[8.12,12.98]])p.box(black,0,(a+b)/2,-11.89,33.6,b-a,.71)
  for(let j=-2;j<=2;j++)p.box(slate,j*8,0,-11.89,1.21,25.9,.69)
  for(const k of [-1,1]){
   p.box(black,k*10,10.89,1,1.27,1.65,25)
   p.box(amber,k*10,11.8,1,.82,.26,24)
   for(const j of [-1,1])p.box(steel,0,k*6.5+j*1.7,-11.47,32,.23,.58)
   p.box(steel,16.72*k,0,2,.5,25,26)
   for(let i=0;i<6;i++){
    const z=-8+3.86*i
    p.box(white,k*14.06,-9.6,z,4.6,6.2,3.62)
    p.box(red,k*13.14,-8.7,z,3.4,1.27,3.8)
    p.box(ice,k*11.69,-10.8,z,.3,.4,3.11)
   }
  }
  floor(p,0,-12.15,1,22.45,25.69,rust)
  for(let j=0;j<12;j++){
   p.box(ink,0,-12.06,-10+2*j,7.67,.18,1.86)
   p.box(orangePaint(j),0,-11.95,-10+2*j,1.68,.08,.74)
  }

 })
 function orangePaint(j){return j%2?rust:silver}
 const curtain=part(g,'机务隔离门',p=>{
  p.box(slate,0,0,15.41,33.6,26,.57)
  for(let i=-5;i<=5;i++){
   const x=i*2.79
   p.box(Math.abs(i)===4?rust:ink,x,0,15.88,2.69,24.51,.54)
   for(let j=-3;j<=3;j++)p.box(steel,x,j*3.2,16.17,2.64,.32,.1)
  }
  for(const k of [-1,1]){
   p.box(amber,0,k*11.41,16.26,32,.71,.21)
   p.box(rust,16*k,0,16,1.26,26.2,.51)
   p.box(ice,16*k,1,16.33,.22,20,.24)
  }
  p.box(black,-sign*5,0,16.34,19.94,5.1,.24)
 })
 board(curtain,prefix(d)+'  /  '+(d>0?'整备':'救援'),-sign*5,.12,16.49,17.9)
 for(const k of [-1,1])pane(g,0,6.5*k,-11.96,33.6,3.23,.13)
 const crane=part(g,'H03 / 移动吊架',p=>{
  p.box(rust,0,9.17,0,22,1.25,1.51)
  for(const k of [-1,1]){
   p.box(steel,10*k,9.33,0,2.35,1.47,2.8)
   p.box(ice,k*5.4,8.52,0,7.82,.18,.93)
   p.box(black,k*3,6.7,0,.16,4,.16)
  }
  p.box(amber,0,4.8,0,8,.71,1.38)
 })
 const pad=part(g,'机务升降台',p=>{
  p.slab(steel,0,0,0,14,.7,16,.94)
  for(const k of [-1,1]){
   p.box(amber,k*6.65,.39,0,.17,.08,13.68)
   p.box(black,k*3.65,.61,0,1.15,.58,13.68)
  }
 })
 const recovery=part(pad,'救援接收 / 空载转运舱',p=>{
  p.slab(white,0,1.84,0,5.44,2.93,9.25,.55)
  for(const k of [-1,1]){
   p.box(rust,0,3.35,2.73*k,4.55,.11,.82)
   p.box(0x174c69,0,2.14,4.62*k,3.55,1.16,.08)
   p.box(ink,k*2.75,1.59,0,.23,1.74,6.96)
   p.box(white,k*2.9,1.53,0,.16,.43,1.54)
   p.box(white,k*2.9,1.53,0,.16,1.53,.43)
  }
  p.box(red,0,3.355,0,.68,.1,2.55);p.box(red,0,3.355,0,2.55,.1,.68)
 })
 // The wash bridge straddles the lowered rescue pallet, below the crane hook.
 // Both circuits park behind separate closed barriers during the valve test.
 part(g,'机务消防 / 双侧独立管汇',p=>{
  for(const k of [-1,1]){
   p.box(ink,8.69*k,-11.77,.14,.79,.31,23.42)
   p.box(amber,8.69*k,-11.57,.14,.22,.11,23.42)
   p.box(red,15.92*k,6.84,.74,.58,.64,24.72)
   p.box(red,15.92*k,.15,11.81,.48,13.64,.55)
   p.box(rust,14.65*k,1.17,11.81,2.34,2.3,1.34)
   for(const z of [-8,-2,4,10]){
    p.box(silver,14.14*k,6.84,z,3.11,.43,.49)
    p.box(red,12.46*k,6.84,z,.62,.98,1.07)
    p.box(steel,12.46*k,6.09,z,.48,.72,.5)
   }
  }
 })
 const valves=part(g,'机务消防 / 试验阀组',p=>{
  for(const k of [-1,1])for(const z of [-8,-2,4,10]){
   p.box(amber,12.46*k,5.47,z,.86,.51,.81)
   p.box(ice,12.46*k,5.22,z,.72,.11,.71)
  }
 })
 const stems=part(g,'机务消防 / 阀杆',p=>{
  for(const k of [-1,1])for(const z of [-8,-2,4,10])p.box(steel,12.46*k,-.5,z,.22,1,.22)
 })
 stems.position.y=5.73
 const shower=part(g,'隔离冲洗',p=>{
  for(const k of [-1,1]){
   p.box(steel,8.69*k,-3.94,0,.96,15.14,.66)
   p.box(ice,8.15*k,-3.96,0,.14,15.04,.2)
   for(let j=0;j<=4;j++)p.box(ink,8.27*k,-10.64+j*3,0,1.17,.34,.78)
  }
  p.box(steel,0,3.61,0,18.35,.44,.66)
  p.box(ice,0,3.35,0,16.41,.11,.32)
 })
 const lamp=new T.Mesh(new T.BoxGeometry(6.6,1.67,.26),new T.MeshBasicMaterial({color:mint}))
 lamp.position.set(10.72*sign,0,16.41);g.add(lamp)
 return (w,cut)=>{
  lamp.visible=curtain.visible=!cut
  recovery.visible=w?.task===1||!!w?.dirty
  const q=workPose(w)
  valves.position.y=-1.9*q.valve
  stems.scale.y=.005-valves.position.y
  shower.position.z=q.wash
  crane.position.z=q.crane
  pad.position.y=q.pad
  lamp.material.color.setHex(!w?.power||w.feed?ink:w?.dirty?red:w?.task>=0?amber:mint)
 }
}
function frameSupports(root,d){
 // No braces below the axial deck. The fore/aft trusses bypass G01 and
 // the working cross-ship B1 line. Rungs stay clear of the two lift shafts.
 const supports=part(root,'前后承力架 / '+label(d),p=>{
  for(const [x,k] of [[284,-1],[348,1]]){
   const a=[x,9.34,13.7*d],b=[x+3.4*k,21.1,46*d]
   p.slab(ink,x,9,14*d,8.74,5.6,3.26,.81)
   p.slab(steel,x+3.4*k,21.23,46*d,12,2.33,7.4,1)
   for(const j of [-1,1]){
    const at=(t,v)=>[x+3.4*k*t+j*2.52,a[1]+(b[1]-a[1])*t+v,(13.7+32.3*t)*d]
    for(const y of [-1.69,1.69])p.beam(slate,at(0,y),at(1,y),1.3,1.51)
    for(let n=0;n<6;n++)p.beam(n%2?rust:silver,at(n/6,(n%2?1:-1)*1.69),at((n+1)/6,(n%2?-1:1)*1.69),.62,.73)
    for(const t of [.18,.56,.87])p.box(steel,...at(t,0),1.68,5.07,1.29)
   }
   p.beam(steel,[x-5,10,14*d],[x+3.4*k,19.9,44*d],1.7,1.7)
   p.beam(steel,[x+5,10,14*d],[x+3.4*k,19.9,44*d],1.7,1.7)
   for(let j=0;j<=6;j++)p.box(ink,x+3.4*k*j/6,9.34+11.75*j/6,(13.7+32.3*j/6)*d,6.9,.87,1.5)
  }
 })
 return supports
}
export function hangarModel(ship){
 const world=group(ship,'B / 上置双舷机库'),structures=[],tops=[],gateUpdates=[],workUpdates=[]
 const state={cut:false}
 for(const d of [1,-1]){
  const set=commissioned.filter(b=>b.d===d)
  if(!set.length)continue
  const root=group(world,prefix(d)+' / '+label(d)+'机库')
  const beams=frameSupports(root,d)
  const body=part(root,'外装甲与导轨',p=>{
   armour(p,d)
   for(const b of set)bayFrame(p,b)
   for(const y of levels)for(const x of centres)if(!set.some(b=>b.y===y&&b.x===x))
    p.box(slate,x,y,73.49*d,15.92,12.8,1)
  })
  const top=part(root,'可拆防护顶盖',p=>roof(p,d));tops.push(top)
  gateUpdates.push(emptyClamps(root,set))
  for(const b of set)gateUpdates.push(doors(root,b))
  const updateWork=workshop(root,d)
  workUpdates.push(desk=>updateWork(desk?.shop(d),state.cut))
  structures.push({root,beams,body,top,d})
 }
 let last=null,desk=null
 function update(f,control=desk){
  if(!f)return
  last=f;desk=control
  for(const top of tops)top.visible=!state.cut
  for(const put of gateUpdates)put(f,desk,state.cut)
  for(const put of workUpdates)put(desk)
 }
 function cut(open){state.cut=open;update(last)}
 world.traverse(o=>o.layers.enable(1))
 return {world,structures,state,update,cut}
}
