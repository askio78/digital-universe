import * as T from 'three'
import {ink,navy,steel,white,ice,gold,rust,jade,silver,group,part} from './parts/model/structure.js'
import {intake as workshop} from './parts/model/intake.js'
import {lifts,apron,upper,lockLevels} from './hadesSpec.js'
import {serial,laneTitle} from './hadesLedger.js'

export const deckLayer=27,wellLayer=28,trackLayer=29,outerLayer=30
const half=Math.PI/2, base=-10.7,black=0x091628
export function layer(root,...indices){
 root.traverse(o=>{o.layers.set(indices[0]);for(const i of indices.slice(1))o.layers.enable(i)})
 return root
}
// Physical plates and console faces remain attached to the compartment
// under section cuts, a changed viewpoint, and a static GLB export.
export function sign(g,title,x,y,z,w,h,angle=0,accent='#8feafa',flat=false){
 const cv=document.createElement('canvas');cv.width=768;cv.height=Math.max(86,Math.round(768*h/w))
 const c=cv.getContext('2d')
 c.fillStyle='#0c1d31';c.fillRect(0,0,cv.width,cv.height)
 c.fillStyle=accent;c.fillRect(0,0,14,cv.height)
 const tex=new T.CanvasTexture(cv);tex.colorSpace=T.SRGBColorSpace;tex.anisotropy=4
 const m=new T.Mesh(new T.PlaneGeometry(w,h),new T.MeshBasicMaterial({map:tex,toneMapped:false}))
 m.name=title;m.position.set(x,y,z);m.rotation.y=angle
 if(flat)m.rotateX(-half)
 g.add(m)
 let last
 function draw(t,sub='',pct=0,color=accent){
  const key=t+sub+pct+color
  if(key===last)return
  last=key
  c.fillStyle='#0b1b2b';c.fillRect(15,0,768,cv.height)
  c.fillStyle=color;c.fillRect(0,0,15,cv.height)
  c.textBaseline='middle';c.textAlign='center'
  c.fillStyle='#edfbff';c.font='bold '+Math.round(cv.height*(sub?.31:.6))+'px system-ui,sans-serif'
  c.fillText(t,387,cv.height*(sub?.28:.49),704)
  if(sub){
   c.font='bold '+Math.round(cv.height*.215)+'px system-ui,sans-serif'
   c.fillStyle=color;c.fillText(sub,387,cv.height*.67,707)
   c.fillStyle='#324b63';c.fillRect(39,cv.height-18,696,8)
   c.fillStyle=color;c.fillRect(39,cv.height-18,696*pct,8)
  }
  tex.needsUpdate=true
 }
 draw(title)
 return draw
}
function floorPlate(b,col,y,z,w,h,d,r,ports){
 // The box lift crosses two slots in the floor. Split the panel into
 // octagonal faces with genuine through-holes in both cosmetic layers.
 const a=w/2,u=d/2,face=new T.Shape()
 for(const [i,[x,v]] of [[a-r,u],[-a+r,u],[-a,u-r],[-a,-u+r],[-a+r,-u],[a-r,-u],[a,-u+r],[a,u-r]].entries()){
  if(i)face.lineTo(x,v);else face.moveTo(x,v)
 }
 face.closePath()
 for(const t of ports){
  const p=new T.Path(),x=308.82-316,v=z-t,k=.454
  p.moveTo(x-k,v-k);p.lineTo(x+k,v-k);p.lineTo(x+k,v+k);p.lineTo(x-k,v+k);p.closePath()
  face.holes.push(p)
 }
 const geo=new T.ExtrudeGeometry(face,{depth:h,bevelEnabled:false}).rotateX(-half)
 b.put(col,geo,316,y-h/2,z)
}
export function cleanRoom(parent){
 const room=workshop(parent,true),f=base
 const cabin=group(room,'平层 / 穿板与气密围护')
 part(cabin,'下穿净空与器材区',b=>{
  floorPlate(b,navy,f-.46,-60,39.45,.82,35.65,4.9,[-44.8,-59])
  floorPlate(b,silver,f-.083,-60,39.2,.16,35.3,4.91,[-44.8,-59])
  floorPlate(b,0x3a5d72,f,-48.35,34.6,.12,11.2,2.95,[-44.8])
  floorPlate(b,0x593f33,f,-65.5,36.8,.12,22.25,4.52,[-59])
  for(const [a,c] of [[301.73,302.91],[306.09,308.31],[309.33,315.53],[318.71,322.13],[322.87,330.32]]){
   b.box(steel,(a+c)/2,-8.87,-42.48,c-a,3.78,.35)
   b.box(white,(a+c)/2,-8.68,-42.71,c-a,2.91,.12)
   b.box(navy,(a+c)/2,-9.02,-42.82,c-a,.56,.1)
   b.box(ice,(a+c)/2,-7.56,-42.82,c-a,.055,.1)
  }
  for(const s of [-1,1]){
   const x=316+19.12*s
   b.box(navy,x,-8.83,-60,.31,3.81,24.58)
   b.box(steel,x-.2*s,-8.95,-60,.12,2.73,23.93)
   b.box(rust,x-.28*s,-8.8,-60,.1,.48,23.85)
   for(let i=0;i<10;i++){
    b.box(ink,x-.31*s,-8.86,-49-i*2.42,.32,3.5,.31)
    b.box(ice,x-.5*s,-8.98,-49-i*2.42,.065,.89,.086)
   }
   for(const z of [-74.63,-45.37]){
    const d=z<-60?-1:1
    for(const [c,h,y] of [[steel,3.9,-8.8],[navy,.64,-9.13],[gold,.08,-8.74],[ice,.055,-7.48]]){
     const inset=c===steel?0:.17
     b.put(c,new T.BoxGeometry(7.62,h,c===steel?.32:.09).rotateY(s*d*Math.PI/4),316+s*(16.515-inset),y,-60+d*(14.88-inset))
    }
   }
  }
  b.box(navy,316,-8.76,-77.41,28.33,3.97,.32)
  for(let i=0;i<13;i++){
   const x=303.1+2.15*i
   b.box(steel,x,-8.92,-77.23,2.06,2.99,.16)
   for(let j=0;j<6;j++)b.box(ink,x,-8.44-.19*j,-77.05,1.68,.092,.24)
   b.box(gold,x,-7.66,-77.08,1.48,.07,.1)
  }
  // Partition closes the deck up to the overhead liner.
  b.box(ink,316,-7.275,-54,38.36,.52,.29)
  for(let i=0;i<9;i++){
   const x=299.165+4.21*i
   b.box(ice,x,-7.59,-53.79,3.71,.065,.09)
   b.box(steel,x,-9.8,-53.73,3.64,.08,.16)
   for(let j=0;j<8;j++)b.box(j%2?rust:navy,x-1.54+j*.44,-10.43,-53.8,.43,.16,.135)
  }
  for(const [i,x] of lifts.entries()){
   for(const d of [-1,1]){
    b.box(steel,x+1.42*d,-8.86,-42.67,.21,3.65,1.17)
    b.box(navy,x+1.35*d,-8.75,-43.44,.17,3.52,.16)
    b.box(i?jade:ice,x+1.29*d,-8.93,-43.54,.11,2.61,.07)
   }
   b.box(navy,x,-7.42,-42.8,3.12,.77,1.33)
   for(const d of [-1,1]){
    b.box(gold,x-2.62+d*.9,f+.089,-45.68,.06,.02,2.2)
    b.box(gold,x-2.62,f+.089,-45.68+d*1.1,1.82,.02,.05)
   }
  }
  for(const d of [-1,1]){
   b.box(jade,311.56+1.3*d,f+.087,-45.35,.06,.021,2.8)
   b.box(jade,311.56,f+.087,-45.35+d*1.4,2.6,.02,.06)
   // A four-seat emergency bay carries its own bottles and battery.
   b.box(steel,329.85+d*1.89,-8.76,-45.76,.21,3.38,3.61)
   b.box(navy,329.85+d*1.33,-7.41,-45.76,1.03,.61,3.67)
   b.box(jade,329.85+d*1.33,-7.73,-45.76,.16,.03,3.25)
   for(const k of [-1,1]){
    const a=329.85+d*1.41+.16*k
    b.put(silver,new T.CylinderGeometry(.155,.155,1.27,14),a,-8.52,-44.63)
    b.box(jade,a,-8.21,-44.63,.32,.085,.32)
   }
  }
  b.box(navy,329.85,-8.77,-44,3.93,3.42,.26)
  b.box(white,329.85,-8.92,-44.18,1.84,1.15,.16)
  b.box(steel,329.85,-7.47,-47.56,3.88,.56,.26)
  b.box(navy,325.5,f+1.37,-45.6,.83,.4,.12)
  b.box(ice,325.5,f+1.38,-45.674,.71,.26,.035)
  // Removable cladding, leaving a 2.60 × 2.80 m pull-out.
  for(const d of [-1,1]){
   b.box(steel,308.82+d*1.29,-9.03,-44.78,.16,3.33,3.13)
   b.box(ink,308.82+d*.97,-9.03,-44.78,.41,3.33,3.04)
   b.box(gold,308.82+d*1.39,-8.56,-44.78,.05,.11,2.88)
  }
  b.box(navy,308.82,-9.03,-46.29,2.47,3.32,.14)
  b.box(rust,308.82,-8.46,-46.42,2.48,.13,.08)
  for(let i=0;i<9;i++)b.box(steel,308.82,-9.24-i*.11,-46.41,1.96,.047,.11)
  b.box(steel,322.5,-9.16,-42.5,.72,3.04,.39)
  b.box(0x9968cd,322.5,-10.3,-42.03,.61,.61,.16)
  for(const [i,x] of [304,316,328].entries())for(let s=0;s<3;s++){
   const u=x+(s-1)*2.71
   for(const z of [-68.34,-70.76]){
    b.box(navy,u,-7.83,z,1.61,.19,1.33)
    b.box(i===0?jade:i===1?gold:0xc891f5,u,-7.72,z,.84,.03,.71)
    for(const d of [-1,1])b.box(steel,u+d*.39,-7.66,z,.099,.156,.86)
   }
  }
 })
 const displays=lifts.map((x,i)=>{
  const col=i?'#78efcd':'#79ebff'
  sign(room,i?'HX-B    /    备用井':'HX-A    /    主井',x,-7.65,-43.55,2.37,.36,Math.PI,col)
  sign(room,i?'B    复核':'A    查箱',x,f+.17,-51.03,1.88,.49,0,col,true)
  sign(room,'WAIT',x-2.62,f+.12,-45.74,1.39,.44,0,'#f4b16b',true)
  return sign(room,i?'HAD-01    复核':'HAD-01    接收',x-.23,-9.404,-52.466,1.25,.381,0,col)
 })
 sign(room,'检修净区',311.56,f+.137,-45.44,2.07,.59,Math.PI,'#7beed5',true)
 const service=sign(room,'LC-01',310.249,-9.14,-45.11,2.17,.795,half,'#ffb359')
 sign(room,'X02    /    密封下送',308.82,-8.85,-46.456,2.09,.41,Math.PI)
 sign(room,'HAD-01    /    交班',325.5,-8.62,-42.902,3.05,.56,Math.PI)
 sign(room,'工具柜     /     PPE',331.88,-7.94,-52.14,3,.48)
 sign(room,'04    /    应急避难',329.85,-7.47,-47.707,3.07,.4,Math.PI,'#7beed5')
 const beacon=sign(room,'HX-S',329.85,-8.94,-44.27,1.72,.86,Math.PI,'#7beed5')
 sign(room,'X02      /      HADES     +     接收与分类',316,-7.35,-53.74,8.25,.52)
 for(const [i,x] of [304,316,328].entries()){
  sign(room,['O     有机预留','I     工业浓液','Q     异常隔离'][i],x,-8.82,-66.302,5.58,.77,0,['#74edc6','#ffae54','#dfaaff'][i])
  sign(room,['O    预留','I    工业','Q    隔离'][i],x,f+.15,-65.01,5,1,0,['#74edc6','#ffae54','#dfaaff'][i],true)
 }
 const roof=part(parent,'清洁区顶板与检修梁',b=>{
  b.slab(ink,316,-6.996,-60,39.25,.11,35.2,5.36)
  for(let i=0;i<11;i++){
   const x=300+i*3.2
   b.box(steel,x,-7.13,-50,.21,.26,10.25)
   b.box(white,x,-7.068,-49,2.95,.112,6.67)
   for(const d of [-1,1])b.box(ice,x+d*.81,-7.14,-49,.126,.073,5.77)
  }
  for(let j=0;j<6;j++)b.box(gold,316,-7.094,-56-j*3.4,28.58,.061,.086)
 })
 layer(roof,1)
 layer(room,1,deckLayer)
 function sync(info,air){
  const {job:j,pose:p,industrial,quarantine,received}=info
  displays[0]('HAD-01    /    '+(info.demo?'演练':'实采'),j?serial(j.id)+'   '+(j.hold?'制动':p.phase):'LC-01   '+received+' kg    ·    E 操作',j?Math.floor(p.fraction*100)/100:received/16)
  displays[1]('I    '+industrial+'/6       Q    '+quarantine+'/6',j?laneTitle[j.lane]+'   '+(j.index+1)+' 位':'暂存 '+info.held+' kg   ·   E 复核',(industrial+quarantine)/12)
  const t=info.inspection
  service('LC-01   /   侧取检修',t?(t.hold?'制动保位':info.tool.phase)+'    '+info.tool.dy.toFixed(2)+' m':
   j?'箱轨占用    /    检修锁定':info.alarm?'报警    /    检修锁定':'回座    /    E 检查双闸',info.tool?.fraction||0)
  const a=air.s.shelter
  beacon(a.beacon?'信标已发   ·   '+a.people+' 人':'HX-S   /   避难通信',Math.floor(a.air)+' s    '+a.battery.toFixed(2)+' MJ',a.air/1800,a.expired?'#ff7155':'#7beed5')
 }
 return {room,roof,sync}
}

// A call moves an empty car. The landing opposite the rider remains
// shut even if the other car is under maintenance or the view is folded.
export function personnel(parent,xport,dc){
 const root=group(parent,'HX / 两井与疏散廊')
 const hull=group(root,'井壁与独立管廊'),inner=group(root,'气密廊与轿厢')
 const units=[]
 for(const [i,x] of lifts.entries()){
  const tint=i?jade:ice,txt=i?'#75ecc7':'#89edff',id=i?'HX-B':'HX-A'
  const well=part(hull,id+' 井筒',b=>{
   for(const d of [-1,1]){
    b.box(navy,x+d*1.57,-4.5,upper,.24,12.6,3)
    b.box(silver,x+d*1.684,-4.5,upper,.032,12.34,.83)
    b.box(steel,x,-4.5+d*6.19,upper,3.38,.22,3)
    b.box(navy,x+d*1.53,-9,-32.75,.24,3.39,18.5)
    if(d<0){
     b.box(steel,x,-9-1.715,-32.75,3.18,.17,18.5)
     b.box(ink,x,-9-1.793,-32.75,2.61,.019,18.5)
    }
    for(const z of [upper-1.452,upper+1.452]){
     b.box(steel,x+d*1.439,-4.5,z,.36,12.58,.094)
     b.box(tint,x+d*1.325,-4.5,z,.082,12.3,.1)
    }
   }
   for(let i=0;i<5;i++){
    for(const d of [-1,1])b.box(i%2?steel:rust,x+d*1.594,1.57-3*i,upper,.212,.32,3)
   }
   for(const d of [-1,1]){
    const y=d>0?-6.23:-2.77
    b.box(navy,x,y,upper+d*1.416,2.79,9.02,.168)
    b.box(steel,x,y,upper+d*1.445,2.06,8.9,.104)
    for(let j=0;j<5;j++)b.box(ink,x,y-3.22+j*1.58,upper+d*1.48,2.23,.21,.04)
    b.box(silver,x+d*1.393,-4.5,upper,.11,12.3,.22)
    const z=upper+d*1.43,level=d>0?0:apron
    b.box(ink,x,level+1.456,z,2.78,.61,.13)
    b.box(tint,x,level+1.17,z,1.84,.063,.143)
    b.box(steel,x,level-1.689,z,2.76,.12,.134)
   }
   for(let n=0;n<8;n++){
    const z=-24.01-2.38*n,door=lockLevels.some(u=>Math.abs(z-u)<.6)
    for(const d of [-1,1]){
     b.box(door?rust:steel,x+d*1.615,-9,z,.17,3.6,.32)
     b.box(tint,x+d*1.658,-8.75,z-.92,.05,.36,1.08)
     if(d<0)b.box(door?rust:steel,x,-9-1.72,z,3.4,.16,.32)
    }
   }
  })
  layer(well,0,1,wellLayer,outerLayer)
  // The cutaway omits only this roof. Keep both 9 m shafts intact.
  layer(part(hull,id+' 廊顶',b=>{
   b.box(steel,x,-9+1.715,-32.75,3.18,.17,18.5)
   b.box(silver,x,-9+1.793,-32.75,2.61,.019,18.5)
   for(let n=0;n<8;n++){
    const z=-24.01-2.38*n,door=lockLevels.some(u=>Math.abs(z-u)<.6)
    b.box(door?rust:steel,x,-9+1.72,z,3.4,.16,.32)
    b.box(tint,x,-7.21,z-.92,.16,.02,.93)
   }
  }),0,1,outerLayer)
  const cab=part(inner,id+' 轿厢',b=>{
   for(const d of [-1,1]){
    b.box(steel,x+1.31*d,0,upper,.117,3.3,2.54)
    b.box(white,x+1.233*d,0,upper,.049,2.75,2.41)
    b.box(navy,x+1.19*d,-.18,upper,.05,.55,2.4)
    b.box(tint,x+1.155*d,-.36,upper,.04,.044,2.4)
    b.box(steel,x+1.15*d,-.78,upper,.082,.087,2.22)
    b.box(rust,x+1.218*d,-1.24,upper,.058,.2,2.43)
    b.box(steel,x+1.217*d,-.13,upper+1.23,.11,3,.13)
    b.box(steel,x+1.217*d,-.13,upper-1.23,.11,3,.13)
    b.box(tint,x+.874*d,1.415,upper,.16,.059,2.38)
    b.box(gold,x+.955*d,-1.571,upper,.079,.027,2.32)
   }
   b.box(ink,x,-1.643,upper,2.67,.107,2.657)
   b.box(silver,x,-1.586,upper,1.77,.018,2.47)
   b.box(navy,x,1.53,upper,2.61,.16,2.61)
  })
  sign(cab,id+'     /     R',x,-1.564,upper,1.49,.37,0,txt,true)
  const leaves=[]
  for(const d of [-1,1]){
   const z=d>0?-20.572:-23.428,y=d>0?0:apron
   for(const side of [-1,1]){
    const o=part(inner,'井口门 '+id,b=>{
     b.box(steel,-side*.681,0,0,1.363,3.16,.084)
     b.box(navy,-side*.681,-.097,0,1.26,2.57,.123)
     b.box(white,-side*.681,.471,0,1.19,1.34,.15)
     b.box(rust,-side*.681,-.44,0,1.2,.15,.164)
     b.box(tint,-side*1.24,-.17,0,.056,1.59,.171)
    })
    o.position.set(x+1.363*side,y-.107,z)
    leaves.push({o,y})
   }
   const f=d>0?0:Math.PI
   sign(inner,id+(i?'     备用井':'     接收主井'),x,y+1.44,z+.175*d,2.53,.397,f,txt)
   sign(inner,d>0?'G01      ↑':'HAD-01      ↓',x,y+1.43,z-.16*d,2.14,.365,f+Math.PI,txt)
  }
  layer(part(root,id+' 廊顶灯带',b=>{
   for(let j=0;j<8;j++){
    const z=-24.60-j*2.3
    b.box(white,x,-7.389,z,2.7,.11,2.263)
    b.box(navy,x,-7.468,z,.88,.06,2.24)
    b.box(tint,x,-7.511,z,.36,.041,1.97)
   }
  }),1)
  part(inner,id+' 疏散廊',b=>{
   for(let j=0;j<8;j++){
    const z=-24.60-j*2.3
    b.box(0x4b667b,x,-10.551,z,2.73,.08,2.27)
    for(const d of [-1,1]){
     b.box(silver,x+d*1.412,-8.91,z,.11,3.01,2.26)
     b.box(ink,x+d*1.318,-9.265,z,.079,.51,2.244)
     b.box(tint,x+d*1.267,-9.46,z,.028,.071,2.23)
     b.box(navy,x+d*1.312,-10.12,z,.095,.55,2.28)
     b.box(tint,x+d*.92,-10.489,z,.066,.02,2.09)
     if(j%2)b.box(rust,x+d*.78,-10.485,z,.112,.024,.31)
    }
   }
  })
  sign(inner,id+'      ↓      X02',x,-10.478,-27.74,1.64,.58,0,txt,true)
  sign(inner,'↑      G01',x,-10.478,-40.67,1.58,.58,Math.PI,txt,true)
  units.push({cab,leaves,car:xport.cars[i]})
 }
 layer(inner,1,wellLayer)
 const sync=()=>{
  for(const {cab,leaves,car} of units){
   cab.position.y=car.y
   for(const {o,y} of leaves){
    const open=!dc.bypass?.locked&&dc.s.id!=='G01'&&Math.abs(y-car.y)<.001?car.gate:0
    o.visible=open<1
    o.scale.x=Math.max(.001,1-open)
   }
  }
 }
 sync()
 return {root,hull,inner,units,sync}
}
