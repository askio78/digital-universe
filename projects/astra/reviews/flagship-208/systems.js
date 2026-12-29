// All symbols, reticles and telemetry here are drawn for the review. No live commands.
import {T,box,group,tube,mat,ring,line,ball,face,texture,nameplate,pi,both,coal,steel,navy,edge,light,ink,orange,gold,mint,alu,slate,white,dark,clean,pack} from '../command-207/equipment.js'
export const ice=0xb6edff,amber=0xffad54,chrome=0xa2b2bd,copper=0xc57d41,fire=0xff653d,cyan=0x4cdfff,midnight=0x0c1621,iron=0x273642
const TAU=2*pi
function prng(seed=128){
 return ()=>{seed=seed*16807%2147483647;return seed/2147483647}
}
function brush(a){
 const rect=(x,y,w,h,c)=>{a.fillStyle=c;a.fillRect(x,y,w,h)}
 const path=(p,c,b=2)=>{a.strokeStyle=c;a.lineWidth=b;a.beginPath();for(const [j,[x,y]]of p.entries())j?a.lineTo(x,y):a.moveTo(x,y);a.stroke()}
 const circle=(x,y,r,c,b=2,start=0,end=TAU)=>{a.lineWidth=b;a.strokeStyle=c;a.beginPath();a.arc(x,y,r,start,end);a.stroke()}
 const txt=(s,x,y,c,size=18,align='left')=>{a.fillStyle=c;a.textAlign=align;a.font='bold '+size+'px monospace';a.fillText(s,x,y)}
 return {rect,path,circle,txt}
}
export function galaxy(g){
 const m=texture('aurelia',4096,1936,(a,w,h)=>{
  const {rect,circle}=brush(a),rand=prng()
  const sky=a.createLinearGradient(0,0,w,h)
  sky.addColorStop(0,'#020818');sky.addColorStop(.35,'#041125');sky.addColorStop(.62,'#123252');sky.addColorStop(.92,'#090e20')
  rect(0,0,w,h,sky)
  for(let i=0;i<740;i++){
   const x=rand()*w,y=x*-.3+1455+(rand()+rand()+rand()-1.5)*383,r=40+rand()*210
   const p=a.createRadialGradient(x,y,0,x,y,r)
   p.addColorStop(0,i%3?'rgba(57,107,153,.038)':'rgba(133,91,200,.047)');p.addColorStop(1,'rgba(15,18,39,0)');rect(x-r,y-r,r*2,r*2,p)
  }
  for(let i=0;i<12800;i++){
   const x=rand()*w,y=rand()*h,s=.74+rand()**8*3.4
   a.globalAlpha=.28+.72*rand()
   rect(x,y,s,s,['#c7e7ff','#ffdfa7','#86b6db','#e1ffff'][i%4])
   if(!(i%74)){rect(x-6,y,14,.85,'#ccefff');rect(x,y-6,.85,14,'#ccefff')}
  }
  a.globalAlpha=1
  const x=3050,y=3594,r=2830
  const glow=a.createRadialGradient(x,y,0,x,y,r+179)
  for(const [p,c]of [[0,'#040e23'],[.77,'#081833'],[.875,'#1c4e7c'],[.925,'#4d92c1'],[.936,'#89e1ff'],[.939,'#efffff'],[.941,'#6ec7ff'],[.946,'#3887edde'],[.96,'#266cd54c'],[1,'#226df900']])glow.addColorStop(p,c)
  rect(0,0,w,h,glow)
  a.save();a.beginPath();a.arc(x,y,r-9,0,TAU);a.clip()
  for(let i=0;i<2440;i++){
   const u=rand()*w,v=rand()*780+720
   a.strokeStyle=i%7?'#d5f8ff19':'#01142339';a.lineWidth=rand()*6
   a.beginPath();a.moveTo(u,v);a.quadraticCurveTo(u+rand()*150,v+rand()*19-21,u+rand()*194,v+(u-x)*.021);a.stroke()
  }
  a.restore()
  const ax=1580,ay=794
  let b=a.createRadialGradient(ax-15,ay-16,1,ax,ay,53)
  b.addColorStop(0,'#ffd8ab');b.addColorStop(.47,'#b4836d');b.addColorStop(.72,'#443c49');b.addColorStop(1,'#151b2d')
  a.fillStyle=b;a.beginPath();a.arc(ax,ay,44,0,TAU);a.fill()
  circle(ax,ay,44,'#ffebc1',3,pi*.83,pi*1.73)
 })
 face(g,m,0,1,-44,113,53.4)
}
function dashboard(side,alert){
 return texture('map'+side+alert,1344,760,(a,w,h)=>{
  const {rect,path,circle,txt}=brush(a),random=prng(side<0?39:97)
  const cool=alert?'#ffae74':'#75e3fa',hot=alert?'#ff5944':'#ffb15b',bright='#d9f2f5',dim=alert?'#853e36':'#30516c',soft=alert?'#ffd6af':'#8eb4c8',base=alert?'#210e14':'#031422'
  const g=a.createLinearGradient(0,0,w,h)
  g.addColorStop(0,base);g.addColorStop(.6,alert?'#3d1618':'#09263a');g.addColorStop(1,base)
  rect(0,0,w,h,g)
  for(let j=0;j<32;j++)rect(12+42*j,69,1,627,dim)
  for(let j=0;j<16;j++)rect(12,69+42*j,1320,1,dim)
  rect(0,0,w,59,base);rect(0,0,w,5,cool);rect(17,17,26,25,hot)
  txt(side<0?'01   /   ORBITAL  TRAFFIC':'02   /   VEHICLE  SYSTEMS',62,41,bright,26)
  txt(alert?'INTERLOCK   /   DRILL':'OLYMPUS   /   SIM',1317,40,hot,23,'right')
  const cx=522,cy=387
  for(let i=0;i<120;i++){
   const p=TAU*i/120,r=i%5?294:281
   path([[cx+Math.cos(p)*r,cy+Math.sin(p)*r],[cx+Math.cos(p)*301,cy+Math.sin(p)*301]],i%5?dim:cool,i%5?1.6:3.1)
  }
  if(side<0){
   for(const d of [78,143,222,276,309])circle(cx,cy,d,d===276?cool:dim,d===276?2.35:1.85)
   for(let i=0;i<7;i++){
    const p=i*pi/7+.08
    path([[cx-302*Math.cos(p),cy-302*Math.sin(p)],[cx+302*Math.cos(p),cy+302*Math.sin(p)]],dim,1.5)
   }
   for(let j=0;j<5;j++){
    a.save();a.translate(cx,cy);a.rotate(-.24+j*.23)
    a.strokeStyle=[hot,cool,soft,dim,'#4892b9'][j];a.lineWidth=j===0?5:2
    a.beginPath();a.ellipse(0,0,393-j*31,100+j*14,.04,0,TAU);a.stroke();a.restore()
   }
   const planet=a.createRadialGradient(cx-48,cy-57,0,cx,cy,100)
   planet.addColorStop(0,'#b5efff');planet.addColorStop(.75,'#227698');planet.addColorStop(.92,'#102e4b')
   a.fillStyle=planet;a.beginPath();a.arc(cx,cy,70,0,TAU);a.fill()
   circle(cx,cy,71,bright,2);circle(cx,cy,84,cool,5,3.8,5.8)
   for(let j=0;j<8;j++){
    const p=.45+j*1.47,r=153+random()*170,x=cx+r*Math.cos(p),y=cy+r*.81*Math.sin(p),c=j===3?hot:cool
    path([[x-10,y],[x,y-10],[x+10,y],[x,y+10],[x-10,y]],c,2.8)
    path([[x+9,y-6],[x+24,y-22],[x+67,y-22]],c,1.8);txt('T0'+(j+1),x+31,y-26,bright,15)
   }
   path([[68,600],[313,389],[762,231],[925,112]],hot,4)
   for(let j=0;j<93;j++)rect(39+random()*887,88+random()*579,2,2,bright)
  }else{
   for(const r of [85,140,209,266])circle(cx,cy,r,dim,1.1)
   a.save();a.translate(cx,cy);a.rotate(-.24)
   for(const u of [-191,174]){
    for(let i=0;i<4;i++){
     a.strokeStyle=i===0?bright:cool;a.lineWidth=i===0?4:2
     a.beginPath();a.ellipse(u+6*i,0,55,198,0,0,TAU);a.stroke()
    }
    for(let i=0;i<16;i++){
     const p=i*TAU/16
     path([[u,0],[u+56*Math.cos(p),199*Math.sin(p)]],i%2?cool:dim,1.7)
    }
   }
   path([[-371,0],[372,0]],bright,7)
   for(let i=-4;i<=4;i++){
    rect(i*77-27,-17,54,34,base)
    a.strokeStyle=cool;a.lineWidth=3;a.strokeRect(i*77-27,-17,54,34)
   }
   for(const d of both){
    for(const j of [0,1,2])rect(-70+j*55,45*d-12,48,24,alert&&j===1?hot:cool)
    for(const n of [0,1,2]){rect(289+n*32,d*57-17,24,34,cool);rect(360+n*8,d*57-9,36,8,hot)}
    path([[-290,0],[-330,d*31],[-383,d*19],[-404,0]],bright,3)
    path([[-17,0],[-40,d*100],[20,d*130],[63,0]],cool,4)
   }
   a.restore()
   for(const [x,y,c,v] of [[193,463,hot,'BR'],[324,300,cool,'R01'],[663,340,cool,'R02'],[836,339,hot,'PM'],[522,460,cool,'PORT']]){
    circle(x,y,9,c,4);path([[x,y],[x+28,y+64],[x+91,y+64]],c,2);txt(v,x+32,y+57,bright,19)
   }
  }
  for(let i=0;i<2;i++){
   const x=i===0?22:1014,W=i===0?126:309
   rect(x,84,W,592,base);rect(x,84,W,3,dim)
   if(!i){
    txt(side<0?'VECTOR':'ZONES',x+12,117,cool,19)
    for(let j=0;j<13;j++){const y=144+39*j;rect(x+12,y,7,17,j===6?hot:dim);txt((j+1+'').padStart(2,'0'),x+27,y+15,soft,16);rect(x+65,y+5,49*random()+6,6,j===6?hot:cool)}
   }else{
    const tags=side<0?['RANGE','RADIAL','TRACKS','LINK','RETURN']:['REACTOR','BUS / E','THERMAL','PRESSURE','RESERVE']
    for(const [j,t] of tags.entries()){
     const y=99+115*j
     txt(t,x+16,y+19,soft,18);txt(j===3&&alert?'CHECK':'SIM',x+286,y+18,j===3?hot:cool,18,'right')
     const pts=[]
     for(let z=0;z<62;z++){
      const px=x+17+z*4.4
      const py=y+55+17*Math.sin(z*.18+j*.46)+8*Math.cos(z*.31)+random()*6
      pts.push([px,py]);if(z%2===0)rect(px,y+90,6,7,z<42?dim:cool)
     }
     path(pts,j===3?hot:cool,2.6)
    }
   }
  }
  rect(0,701,w,59,base);rect(21,701,w-42,2,dim)
  txt(alert?'LOCAL ISOLATION    //    TRAINING ONLY':side<0?'NAV   /   RELATIVE MOTION       ·       MODEL  08':'ENGINEERING   /   POWER, AIR & HEAT       ·       MODEL  08',26,739,cool,21)
  for(let i=0;i<29;i++)rect(1010+10*i,722,6,14,i<22?dim:hot)
 })
}
function crown(alert){
 return texture('ribbon'+alert,2048,196,(a,w,h)=>{
  const {txt,rect,path}=brush(a),c=alert?'#ff8562':'#88e3fc',b=alert?'#3c1415':'#0a2233'
  rect(0,0,w,h,b);rect(0,4,w,5,c)
  for(let i=0;i<=100;i++)rect(24+i*20,143,i%5?2:4,i%5?12:33,i%5?'#5c7986':c)
  for(let i=-4;i<=4;i++)txt(String((360+i*10)%360).padStart(3,'0'),1024+i*200,128,c,26,'center')
  path([[1000,155],[1024,178],[1048,155]],'#ffb657',7)
  txt(alert?'ISOLATION DRILL     /     COMMAND HOLD':'OLYMPUS     •     01     /     FLIGHT DECK',1024,70,'#f6e7ce',40,'center')
  txt('SIM   2.08',25,58,c,28)
  txt('ZEUS   /   ATHENA',2018,58,c,28,'right')
 })
}
export function boards(parent,large){
 const dials=[]
 for(const d of both){
  const w=large?5.95:5.17,h=large?3.12:2.09
  const g=group(parent,d*(large?5.81:5.87),large?1.61:1.8,large?.455:.44)
  g.rotation.y=-d*(large?.114:.117)
  box(g,iron,0,0,-.156,w+.25,h+.26,.32)
  box(g,midnight,0,0,.013,w+.114,h+.108,.056)
  for(const side of both){
   box(g,chrome,0,side*(h/2+.123),-.019,w+.28,.048,.115)
   box(g,copper,side*(w/2+.112),0,.032,.065,h+.12,.118)
   for(let i=0;i<10;i++)box(g,i%4?steel:ice,side*(w/2+.112),h*(.42-i*.091),.102,.053,.12,.024,i%4===0)
  }
  dials.push({surface:face(g,dashboard(d,false),0,0,.052,w,h),materials:[dashboard(d,false),dashboard(d,true)]})
 }
 if(large){
  box(parent,midnight,0,3.811,.24,9.15,1.00,.32)
  dials.push({surface:face(parent,crown(false),0,3.809,.417,8.97,.86),materials:[crown(false),crown(true)]})
 }
 return dials
}
export function beam(g,a,b,w,d,c,lit=false){
 const l=new T.Vector3(...b).sub(new T.Vector3(...a))
 const p=box(g,c,...a,w,l.length(),d,lit)
 p.position.addScaledVector(l,.5)
 p.quaternion.setFromUnitVectors(new T.Vector3(0,1,0),l.normalize());return p
}
export function plank(g,a,b,w,h,c){
 const l=new T.Vector3(...b).sub(new T.Vector3(...a))
 const v=box(g,c,...a,Math.hypot(l.x,l.z),h,w)
 v.position.addScaledVector(l,.5);v.rotation.y=-Math.atan2(l.z,l.x);return v
}
export function holoTable(g,holo,k){
 const x=0,z=k==='D'?8.99:5.76,y=k==='D'?-.85:.2
 const base=group(g,x,y,z),fig=group(holo,x,y+1.6,z)
 for(const [i,r]of [.69,.48,.61,.76,.68].entries())tube(base,[iron,steel,iron,chrome,midnight][i],[0,[0,.105,.52,.715,.815][i],0],[0,[.105,.52,.715,.815,.844][i],0],r,false,12)
 ring(base,ice,0,.851,0,.616,.018,pi/2)
 for(let j=0;j<24;j++){
  const phi=j*pi/12
  box(base,j%3?steel:amber,.531*Math.cos(phi),.856,.531*Math.sin(phi),.049,.01,.037,true).rotation.y=-phi
 }
 ring(base,cyan,0,.856,0,.405,.009,pi/2)
 fig.rotation.y=-.87;fig.rotation.z=.09
 for(const side of both){
  const z=side*.44
  for(const [i,r]of [.469,.46,.408].entries())ring(fig,[ice,cyan,cyan][i],0,0,z+.038*i,r,.010)
  for(let i=0;i<12;i++){
   const phi=i*pi/6
   tube(fig,cyan,[0,0,z],[.46*Math.cos(phi),.46*Math.sin(phi),z],.008,true,6)
  }
  box(fig,amber,side*.25,0,0,.19,.12,.42,true)
 }
 tube(fig,ice,[0,0,-1.04],[0,0,1.04],.038,true)
 for(let i=-4;i<=4;i++)box(fig,i%2?ice:cyan,0,0,.226*i,.124,.14,.19,true)
 for(let j=0;j<4;j++)ring(fig,j===3?ice:cyan,0,-.662+j*.067,0,.415+j*.112,.005,pi/2)
}
