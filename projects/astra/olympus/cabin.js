import * as T from 'three'
import {RoundedBoxGeometry} from 'three/addons/geometries/RoundedBoxGeometry.js'
import {seats} from './sortie.js'

// Local coordinates in metres, floor Y = -1.70, forward +Z.
export function cabin(craft,base,box,sign){
 const dark=0x12202c,metal=0x43576a,pale=0xb6bfbb,orange=0xf16a24,pad=0x243847,light=0x89ebff
 function part(name,x,y,z,ry=0){
  const g=new T.Group()
  g.position.set(x,y,z);g.rotation.y=ry;g.name=name;g.userData.interior=true;craft.add(g);return g
 }
 const trim=part('EX-01 / 内饰',0,0,0)
 const controls=[],screens=[]
 for(const [i,{x,z,angle,name}] of seats.entries()){
  const g=part(name,x,-1.7,z,angle)
  box(g,metal,0,.06,0,.82,.12,.78)
  box(g,dark,0,.26,0,.55,.36,.54)
  box(g,pale,0,.48,0,.82,.13,.79)
  box(g,pad,0,.59,.06,.68,.13,.62)
  box(g,pale,0,1.06,-.34,.81,1.23,.14)
  box(g,dark,0,1.12,-.24,.69,.95,.13)
  box(g,pad,0,1.59,-.22,.53,.31,.24)
  box(g,orange,0,1.79,-.32,.72,.06,.18)
  sign(g,name,0,1.27,-.413,.66)
  for(const k of [-1,1]){
   box(g,metal,k*.417,.81,-.06,.095,.63,.13)
   box(g,dark,k*.417,.94,.03,.13,.11,.62)
   box(g,pale,k*.36,1.54,-.19,.1,.44,.33)
   box(g,i<2?orange:0xc77c38,k*.156,1.08,-.13,.069,.84,.048,-k*.23)
   box(g,metal,k*.07,.74,-.09,.14,.13,.07)
  }
 }
 const sample=part('S01 / 取样箱',1.92,-.21,-4.96)
 box(sample,metal,0,0,0,.42,.64,1.08)
 for(const z of [-.38,.38])box(sample,orange,0,0,z,.44,.66,.075)
 sign(sample,'I–01   /   ICE',-.22,0,0,.68,-Math.PI/2)
 const shutter=part('S01 / 储物柜卷帘',1.62,1.04,-4.96)
 for(let j=0;j<12;j++)box(shutter,pale,0,-.1-j*.2,0,.055,.187,1.28)
 box(shutter,orange,-.035,-2.25,0,.05,.08,.58)
 const sticks=[]
 for(const k of [-1,1]){
  box(trim,dark,2.22*k,-.19,-4.96,.12,2.9,1.48)
  for(const z of [-5.64,-4.28])box(trim,pale,1.91*k,-.19,z,.64,2.9,.085)
  for(const y of [-1.38,-.6,.19,1.08])box(trim,metal,1.91*k,y,-4.96,.62,.07,1.39)
  sign(craft,k>0?'S01  /  储物':'O₂  /  应急',1.58*k,1.13,-4.96,1.25,-k*Math.PI/2)
  for(const z of [-4.02,-2.52,-1.02,.48]){
   box(trim,metal,k*2.11,-.13,z,.26,3.12,.115)
   box(trim,pale,k*1.79,1.12,z,.17,.98,.12,k*.8)
   box(trim,orange,k*1.91,.04,z,.065,.74,.07)
   for(const y of [-.32,.4])box(trim,metal,k*1.97,y,z,.2,.07,.08)
  }
  box(trim,metal,k*1.69,1.27,-1.75,.83,.42,4.58)
  for(let j=0;j<3;j++){
   const z=-3.25+1.5*j
   box(trim,pale,k*1.24,1.27,z,.09,.35,1.44)
   box(trim,dark,k*1.18,1.24,z,.055,.06,.25)
   sign(craft,'EX   /   0'+(3+j*2+(k<0?1:0)),k*1.96,.68,z,1.03,-k*Math.PI/2)
  }
  for(const z of [-5,-3,-1,1,3]){
   box(trim,metal,k*.56,-1.685,z,1.1,.022,1.975)
   box(trim,orange,k*.58,-1.66,z,.034,.023,1.91)
   box(trim,light,k*.86,1.43,z,.08,.06,1.83)
  }
  box(trim,pale,k*1.54,-.14,.73,1.35,3.12,.18)
  box(trim,dark,k*.87,-.14,.73,.12,3.12,.26)
  box(trim,light,k*.81,.22,.73,.025,.89,.12)
  box(trim,dark,k*1.22,-1.18,3.46,1.65,.96,.68)
  const panel=part('EX-01 / 仪表台',k*1.22,0,0)
  const shell=(x,y,z,w,h,d,r,color,pitch=0)=>{
   const m=new T.Mesh(new RoundedBoxGeometry(w,h,d,2,r),new T.MeshStandardMaterial({color,metalness:.38,roughness:.43}))
   m.position.set(x,y,z);m.rotation.x=pitch;panel.add(m)
  }
  shell(0,-.768,3.32,1.67,.215,1.07,.078,0x283744)
  shell(0,-.717,2.816,1.53,.023,.056,.009,0xb7743f)
  shell(-.045,-.47,3.588,1.46,.528,.37,.067,0x435463)
  shell(-.045,-.46,3.41,1.357,.467,.07,.032,0x0d161e)
  shell(-.045,-.214,3.413,1.416,.044,.174,.019,0x192733)
  shell(-.065,-.684,3.06,1.14,.073,.411,.032,0x0e171e,-.26)
  for(const side of [-1,1]){
   for(let j=0;j<5;j++)box(panel,metal,side*.756,-.65,3.06+j*.048,.08,.014,.017)
   box(panel,orange,-.045+side*.646,-.395,3.369,.012,.105,.015)
  }
  if(k<0)for(let j=0;j<6;j++){
   box(trim,j===0?orange:j===4?light:metal,k*1.22-.55+j*.134,-.64,3,.085,.06,.108)
  }
  for(const [r,h,y,c] of [[.113,.058,-.63,metal],[.092,.052,-.59,dark],[.072,.023,-.558,orange]]){
   const collar=new T.Mesh(new T.CylinderGeometry(r*.92,r,h,24),new T.MeshStandardMaterial({color:c}))
   collar.position.set(.626,y,3.065);panel.add(collar)
  }
  const stick=part(k>0?'主操纵杆':'副操纵杆',k*1.22+.626,-.55,3.065)
  sticks.push(stick)
  box(stick,metal,0,.072,0,.044,.17,.046)
  const grip=new T.Mesh(new RoundedBoxGeometry(.091,.204,.118,3,.033),new T.MeshStandardMaterial({color:dark}))
  grip.position.y=.182;grip.rotation.x=.16;stick.add(grip)
  box(stick,orange,0,.249,-.047,.048,.033,.046)
 }
 for(const [z,c] of [[-5.32,0xbb3522],[-4.88,pale],[-4.51,pale]]){
  const tank=new T.Mesh(new T.CylinderGeometry(.145,.145,.58,16),new T.MeshStandardMaterial({color:c}))
  tank.position.set(-1.87,-.27,z);craft.add(tank)
  box(trim,dark,-1.87,.07,z,.15,.1,.14)
  box(trim,orange,-1.8,.119,z,.26,.033,.084)
  box(trim,metal,-1.71,-.32,z,.05,.078,.36)
 }
 box(trim,dark,0,1.04,.73,1.74,.9,.2)
 sign(craft,'01　/　驾驶舱',0,.74,.615,1.55)
 box(trim,metal,0,1.28,2,.97,.5,2.22)
 for(let i=0;i<7;i++)box(trim,i%3?dark:orange,(i-3)*.112,1.015,2,.077,.07,.55)
 const status=new T.MeshBasicMaterial()
 for(const z of [38.75,40.54]){
  const g=z<40?base:craft,local=z<40?z:z-46,x=z<40?1.69:1.49
  box(g,dark,x,-.35,local,.21,.78,.47)
  const lamp=new T.Mesh(new T.BoxGeometry(.038,.27,.32),status)
  lamp.position.set(x-.11,-.23,local);g.add(lamp)
  box(g,orange,x-.11,-.52,local,.045,.09,.24)
 }
 // Raised, labelled keys on the commander's console.
 for(const [i,id] of ['supply','drive','launch','lamp'].entries()){
  const label=['电源 P','推进 I','离舰 E','灯光 L'][i]
  const button=new T.Mesh(new RoundedBoxGeometry(.238,.035,.211,2,.014),new T.MeshStandardMaterial({color:0x35444d,roughness:.44}))
  button.name=label;button.userData.command=id;button.rotation.x=-.29
  button.position.set(1.552-i*.266,-.613,3.051)
  const legend=document.createElement('canvas');legend.width=384;legend.height=256
  const ink=legend.getContext('2d')
  ink.fillStyle=i===2?'#603a21':'#16242f';ink.fillRect(0,0,384,256)
  ink.fillStyle=i===2?'#ffc185':'#97bfd1';ink.font='500 38px sans-serif'
  ink.fillText(['01   PWR','02   ENG','03   DEP','04   LUX'][i],24,57)
  ink.fillStyle='#f1faff';ink.font='bold 69px sans-serif'
  ink.fillText(label.slice(0,2),22,176)
  ink.fillStyle='#9fb7c2';ink.font='48px monospace';ink.fillText(label.at(-1),307,170)
  const map=new T.CanvasTexture(legend);map.colorSpace=T.SRGBColorSpace
  const face=new T.Mesh(new T.PlaneGeometry(.222,.179),new T.MeshBasicMaterial({map}))
  face.rotation.set(-Math.PI/2,0,Math.PI);face.position.y=.018
  const bar=new T.Mesh(new T.BoxGeometry(.166,.005,.009),new T.MeshBasicMaterial())
  bar.position.set(0,.019,-.093)
  button.add(face,bar);craft.add(button);controls.push(button)
 }
 const cv=document.createElement('canvas');cv.width=768;cv.height=216
 const ctx=cv.getContext('2d'),texture=new T.CanvasTexture(cv)
 texture.colorSpace=T.SRGBColorSpace
 const screen=new T.MeshBasicMaterial({map:texture})
 for(const k of [-1,1]){
  const m=new T.Mesh(new T.PlaneGeometry(1.2,.4),screen.clone());screens.push(m)
  m.rotation.y=Math.PI;m.position.set(k*1.22-.045,-.454,3.37);craft.add(m)
 }
 let last='',lighting=''
 function update(s){
  lighting=s.light
  screens.forEach((mesh,i)=>mesh.material.color.setScalar(s.power==='断电'?.001:s.power==='通电'?Math.min(1,Math.max(.001,(s.timer-(i?0:.75))*2)):1))
  const lamps=[s.power!=='断电'?0x55ffbd:0xffad52,s.power==='就绪'?0x55ffbd:s.power==='断电'?dark:orange,
   s.power==='就绪'&&s.phase==='就座'?0x55ffbd:dark,lighting==='应急'?0xff4422:light]
  controls.forEach((button,i)=>button.children[1].material.color.setHex(lamps[i]))
  for(const stick of sticks)stick.rotation.set(s.thrust*.32,0,s.steer*.37)
  status.color.setHex(s.hatch===1&&s.link===1?0x60ffbd:s.hatch||s.link?0xffac40:0xff6132)
  shutter.scale.y=1-.98*s.storage
  const starting=['通电','自检','预热','停机'].includes(s.power)
  const percent=starting?Math.min(100,Math.floor(100*s.timer/({通电:1.6,自检:2,预热:3,停机:1.8})[s.power])):0
  const values=s.output.map(v=>Math.round(v*100))
  const key=[...values,s.limit,s.phase,s.power,percent,Math.round(s.r),Math.round(s.a*57.296),s.hatch===0].join('/')
  if(key===last)return
  last=key
  ctx.fillStyle='#071922';ctx.fillRect(0,0,768,216)
  ctx.fillStyle='#123345';ctx.fillRect(0,0,768,49)
  ctx.fillStyle='#79e8ff';ctx.font='bold 29px sans-serif'
  ctx.fillText('EX–01     /     '+(s.phase==='就座'?s.power:s.phase),22,36)
  ctx.fillText(s.hatch?'尾门开启':'尾门密封',588,36)
  ctx.fillRect(0,49,768,2)
  if(starting){
   ctx.fillStyle='#ffbc62';ctx.font='bold 42px sans-serif'
   ctx.fillText(({通电:'总线初始化',自检:'舱门与锁定自检',预热:'推进器预热',停机:'推进器停机'})[s.power],22,127)
   ctx.fillText(percent+'%',597,127);ctx.fillRect(22,151,7.22*percent,14)
   texture.needsUpdate=true;return
  }
  ctx.font='25px sans-serif';ctx.fillStyle='#85baca'
  ctx.fillText('距舰轴',22,91);ctx.fillText('绕舰角',240,91)
  ctx.font='bold 51px monospace';ctx.fillStyle='#f1fcff'
  ctx.fillText(Math.round(s.r)+' m',22,151)
  ctx.fillText(((Math.round(s.a*180/Math.PI)%360+360)%360)+'°',240,151)
  ctx.fillStyle='#284353';ctx.fillRect(215,70,2,88);ctx.fillRect(406,70,2,88)
  ctx.font='bold 25px monospace'
  for(const [i,v] of values.entries()){
   const y=80+i*51
   ctx.fillStyle='#ffb770';ctx.fillText(i?'R':'L',432,y+20)
   for(let n=0;n<16;n++){
    ctx.fillStyle=n<v*.16?(n>=13?'#ffad57':'#65e5e9'):'#294457'
    ctx.fillRect(462+13*n,y,10,22)
   }
   ctx.fillStyle='#e1f8ff';ctx.fillText(v+'%',680,y+20)
  }
  texture.needsUpdate=true
 }
 update.controls=controls
 return update
}
