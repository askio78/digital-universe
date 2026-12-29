// The pressure frame now owns the divider posts and pressure seals.
function front(g,d){
 for(const y of [.15,3.12])box(g,ice,d*6,y,.317,2.36,.022,.026,true)
 box(g,ink,d*8.30,1.69,.09,1.57,3.55,.14)
 for(let j=0;j<3;j++){
  box(g,steel,d*(7.78+j*.35),1.67,.229,.31,3.1,.176)
  box(g,j===1?amber:ice,d*(7.78+j*.35),1.67,.333,.042,2.6,.031,true)
 }
 box(g,iron,d*4.65,2.93,.86,.21,.221,.94)
 box(g,steel,d*4.65,2.833,1.303,.43,.137,.243)
 box(g,ice,d*4.65,2.734,1.324,.355,.055,.177,true)
}
import {T,group,box,face,texture} from '../reviews/command-207/equipment.js'
import {pi,both,steel,edge,slate,navy,ink,coal} from '../reviews/command-207/equipment.js'
import {ice,amber,chrome,copper,midnight,iron,beam} from '../reviews/flagship-208/systems.js'
import {faceX,faceY,faceZ,span,rise,frame,cornice} from '../reviews/bulkhead-209/spec.js'

// A closed faceted armour return on each side of the existing frontal opening.
// Positive Z faces aft. No extra window, screen or change to the weather skin.
function cheek(g,d){
 const p=(material,x,y,z,w,h,t,lit=false)=>box(g,material,d*x,y,z,w,h,t,lit)
 const bar=(x,y,u,v,z,w,t,c,lit=false)=>beam(g,[d*x,y,z],[d*u,v,z],w,t,c,lit)
 p(midnight,5.919,1.647,.008,6.13,3.32,.108)
 p(ink,5.40,1.65,.082,4.89,2.95,.075)
 for(let n=0;n<4;n++){
  const x=3.84+n*1.059
  p(n%2?0x344a60:0x3b5167,x,1.645,.128,1.027,2.68,.038)
  p(steel,x,1.675,.155,.985,2.218,.02)
  p(0x243748,x,1.675,.171,.935,2.171,.026)
  for(let j=0;j<6;j++)p(j===3?steel:slate,x,.803+j*.353,.188,.928,.331,.024)
  for(const s of both)for(let j=0;j<4;j++)p(edge,x+s*.391,.723+j*.60,.208,.042,.033,.017)
  p(ink,x,.426,.176,.954,.177,.058)
  for(let i=0;i<11;i++)p(i===3?copper:edge,x-.404+.081*i,.43,.214,.029,.111,.035)
 }
 // Inner bevels, doubled ribs, light rails and maintenance fasteners.
 for(const s of both){
  const y=s>0?2.941:.36
  bar(3.008,1.647+s*.69,3.99,y,.252,.191,.133,slate)
  bar(2.922,1.647+s*.76,3.855,y+s*.074,.319,.108,.097,chrome)
  bar(2.984,1.647+s*.745,3.919,y+s*.037,.372,.035,.043,amber,true)
  p(steel,5.836,1.65+s*1.413,.225,3.87,.168,.182)
  p(ice,5.881,1.65+s*1.406,.32,3.636,.033,.026,true)
  p(ink,5.96,1.65+s*1.227,.221,3.66,.12,.107)
  for(let j=0;j<20;j++)p(j%5?edge:copper,4.29+j*.174,1.65+s*1.229,.29,.111,.047,.038)
 }
 for(let j=0;j<2;j++){
  const x=4.762+1.657*j
  bar(x-.87,.49,x+.44,2.81,.262,.266,.112,midnight)
  bar(x-.81,.49,x+.5,2.81,.322,.155,.085,edge)
  bar(x-.731,.49,x+.589,2.81,.364,.05,.016,navy)
  bar(x+.02,1.96,x+.24,2.35,.371,.128,.023,copper)
 }
 for(let j=0;j<3;j++){
  const x=7.56+.34*j
  p(steel,x,1.641,.225,.26,3.036,.301)
  p(midnight,x,1.641,.392,.18,2.678,.091)
  p(j===1?amber:ice,x,1.642,.449,.036,2.39,.038,true)
  for(let i=0;i<5;i++)p(chrome,x,.55+i*.547,.46,.195,.059,.046)
 }
 // Match the two existing forward wash-light locations with a solid housing.
 for(const dx of [-.41,.41]){
  p(steel,4.65+dx,2.956,.829,.078,.082,1.151)
  p(chrome,4.65+dx,2.855,1.35,.062,.266,.066)
 }
 p(iron,4.65,2.819,1.35,1.079,.132,.264)
 p(ice,4.65,2.721,1.35,.989,.061,.187,true)
 for(const dx of [-.522,.522])p(copper,4.65+dx,2.761,1.35,.065,.182,.258)
 p(ink,3.052,1.702,.171,.268,3.04,.162)
 p(chrome,2.984,1.62,.278,.054,3.02,.049)
 p(ice,3.082,1.66,.281,.029,1.28,.034,true)
}
// The existing 1344 × 760 instrument keeps its aspect ratio on the wider glass.
// Only the edge columns are new. They are static index and alarm repeaters.
function repeaters(base,d,alarm){
 return texture('wall-209/'+d+'/'+alarm,1594,760,(a,w,h)=>{
  const tint=alarm?'#ff8959':'#7edffd',black=alarm?'#26141a':'#061628'
  a.fillStyle=black;a.fillRect(0,0,w,h);a.drawImage(base.map.image,125,0)
  for(const i of [0,1]){
   const x=i?1479:10
   a.fillStyle=alarm?'#411519':'#0a2536';a.fillRect(x,18,105,724)
   a.fillStyle=tint;a.font='bold 23px monospace';a.textAlign='center'
   a.fillText(i?(d<0?'REL':'PWR'):(d<0?'PORT':'STBD'),x+52,57)
   for(let j=0;j<8;j++){
    const y=80+j*78
    a.fillStyle=black;a.fillRect(x+8,y,89,64)
    a.strokeStyle=alarm&&j===3?'#ff4e35':tint;a.lineWidth=3
    a.beginPath();a.arc(x+52,y+31,22,.78*Math.PI,2.22*Math.PI);a.stroke()
    const f=(j*3+i*9+d*4)*.71
    a.beginPath();a.moveTo(x+52,y+32);a.lineTo(x+52+16*Math.sin(f),y+32-16*Math.abs(Math.cos(f)));a.stroke()
    a.fillStyle=j===3?'#ffab51':tint;a.fillRect(x+42,y+49,20,4)
   }
   a.fillStyle=tint;a.fillRect(x+22,717,61,4)
  }
 })
}
function monitor(g,d,original){
 const materials=original.map((m,i)=>repeaters(m,d,!!i))
 const root=group(g,d*faceX,faceY,faceZ)
 root.rotation.y=-d*pi/2
 // Horizontal bezel axis runs along the ship. Positive depth faces inboard.
 const b=(c,x,y,t,w,h,dep,lit=false)=>box(root,c,x,y,t,w,h,dep,lit)
 // Short saddle under the original overhead knee, clear of the display.
 box(g,steel,d*8.6,3.05,3.03,.314,.199,.262)
 const W=frame.end-frame.start,H=frame.high-frame.low
 b(iron,0,0,-.027,W,H,.034)
 b(ink,0,0,-.008,span+.098,rise+.1,.008)
 for(const s of both){
  b(chrome,0,s*(H/2-.019),.005,W,.038,.044)
  b(s<0?amber:ice,0,s*(rise/2+.028),.013,span-.034,.01,.018,true)
  b(slate,s*(W/2-.061),0,.003,.119,H-.083,.048)
  for(let j=0;j<16;j++)b(j===8?amber:j%4?edge:chrome,s*(W/2-.06),-1.029+j*.137,.028,.067,.039,.004,j===8)
  for(let j=0;j<7;j++){
   b(steel,j*.67-2.01,s*(H/2-.078),.012,.645,.073,.016)
   for(let i=0;i<15;i++)b(midnight,j*.67-2.29+i*.04,s*(H/2-.078),.022,.022,.052,.009)
  }
 }
 const surface=face(root,materials[0],0,0,0,span,rise)
 surface.name=d<0?'PORT · TRAFFIC':'STBD · SYSTEMS'
 // Rear rails stop short of both steel ribs, even where the light trim is omitted.
 for(const [z,w] of [[1.54,2.072],[4.079,2.585]]){
  for(const s of both)box(g,iron,d*8.675,faceY+s*.797,z,.158,.11,w)
 }
 return {surface,materials}
}
export function fit(g,boards,pan=false){
 // Reuse both full telemetry maps and the alert state without making an extra screen visible.
 const stock=boards(new T.Group(),true), mounted=[]
 for(const [i,d] of both.entries()){
  if(pan)front(g,d);else cheek(g,d)
  mounted.push(monitor(g,d,stock[i].materials))
 }
 const {x,y,z,w,h}=cornice
 box(g,midnight,0,3.811,.395,9.15,1,.029)
 const materials=stock[2].materials
 mounted.push({surface:face(g,materials[0],x,y,z,w,h),materials})
 return mounted
}
