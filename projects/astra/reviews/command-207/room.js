import {T,group,box,tube,ball,line,pack,pane,ink,navy,steel,edge,white,orange,clean,mint,gold,light,violet,dark,pi,both,coal,slate,alu,paper,texture,face,nameplate,cyl,ring,station,staff} from './equipment.js'
import {bridge} from '../../olympus/bridge.js'
import {seats,steps,slopes,route,eye,projector,service} from './design.js'
const strip=0x9de5ff
function backdrop(g){
 const m=texture('space',3072,1280,(a,w,h)=>{
  let seed=407,rand=()=>((seed=seed*16807%2147483647)/2147483647)
  let b=a.createLinearGradient(0,0,0,h)
  ;['#020511','#10233d','#030c1e','#02142c'].forEach((c,i)=>b.addColorStop(i/3,c))
  a.fillStyle=b;a.fillRect(0,0,w,h)
  for(let i=0;i<5500;i++){
   const x=rand()*w,y=rand()*h,r=rand()**5*2+.48
   a.fillStyle=['#729dcc','#c6edff','#ffdcad','#f7fdff'][i%4];a.globalAlpha=.25+rand()*.75
   a.fillRect(x,y,r,r)
   if(i%75===0){a.fillRect(x-4,y,10,.63);a.fillRect(x,y-4,.63,10)}
  }
  a.globalAlpha=1
  const x=2150,y=2680,r=2070
  const c=a.createRadialGradient(x,y,0,x,y,r+105)
  ;[[0,'#020b12'],[.77,'#030919'],[.896,'#10305a'],[.935,'#226ba0'],[.946,'#68c6ff'],[.951,'#ddffff'],[.953,'#448cff'],[.961,'#275fc09e'],[1,'#2155b700']].forEach(([n,t])=>c.addColorStop(n,t))
  a.fillStyle=c;a.fillRect(0,0,w,h)
  a.beginPath();a.arc(x,y,r-5,0,2*pi);a.clip()
  for(let i=0;i<3000;i++){
   a.strokeStyle=i%5?'#c4eaff16':'#04132628';a.lineWidth=rand()*4
   a.beginPath();let u=rand()*w,v=rand()*540+595
   a.moveTo(u,v);a.quadraticCurveTo(u+rand()*60,v-rand()*12,u+rand()*128,v+(u-2150)*.02);a.stroke()
  }
 })
 face(g,m,0,1.6,-52,182,76)
}
function surface(g,x,z,y,w,d,top=0x394e60){
 box(g,coal,x,y-.105,z,w,.18,d)
 const nx=Math.ceil(w/1.85),nz=Math.ceil(d/1.75)
 for(let i=0;i<nx;i++)for(let j=0;j<nz;j++){
  const u=x+w*((i+.5)/nx-.5),v=z+d*((j+.5)/nz-.5)
  box(g,top,u,y-.014,v,w/nx-.016,.028,d/nz-.016)
  if(w/nx>1&&d/nz>1)for(const s of both)box(g,ink,u+s*(w/nx/2-.13),y+.002,v+d/nz/2-.09,.088,.005,.029)
 }
}
function gates(g){
 for(const d of both){
  const x=d*4.55
  box(g,ink,x,1.65,22.88,4.44,3.3,.19)
  box(g,navy,x,1.15,19.05,6.60,2.3,.17)
  box(g,steel,x,2.806,19.05,6.6,1.02,.17)
  box(g,ink,d*1.865,2.821,21,1.23,1.20,3.97)
  box(g,slate,d*1.865,1.115,19.54,1.23,2.23,1.08)
  box(g,slate,d*1.865,1.115,22.46,1.23,2.23,1.08)
  for(const s of both){
   box(g,steel,d*1.43,1.115,21+s*.451,.15,2.23,.898)
   box(g,orange,d*1.34,1.12,21+s*.873,.041,2.24,.075,true)
  }
  box(g,orange,x,.86,18.944,5.86,.045,.043,true)
  nameplate(g,d<0?'L01    /    A':'L01    /    B',x,1.57,18.944,2.37,.38,strip,0,pi)
  nameplate(g,d<0?'L01    /    A':'L01    /    B',x,3.33,21,3.06,.47,strip,-pi/2)
  for(let j=0;j<10;j++)box(g,gold,d*(1.88+j*.56),.007,18.69,.28,.01,.115,true)
 }
}
function interior(g,roof){
 for(const d of both){
  box(g,ink,d*8.97,1.78,11.5,.24,3.56,23)
  for(let j=0;j<7;j++){
   const z=1.6+j*3.19
   box(g,slate,d*8.825,1.785,z,.09,3.20,3.11)
   box(g,navy,d*8.737,1.55,z,.11,1.99,2.36)
   box(g,ink,d*8.73,.49,z,.19,.30,2.48)
   box(g,alu,d*8.803,1.75,z+1.41,.15,3.5,.21)
   box(g,strip,d*8.71,1.775,z+1.414,.035,1.515,.101,true)
   box(g,orange,d*8.662,1.192,z,.035,.073,2.516,true)
   box(g,coal,d*8.615,.72,z,.1,.19,1.87)
   for(let i=0;i<5;i++)box(g,edge,d*8.553,.72,z-.82+i*.155,.035,.117,.053)
  }
  for(let j=0;j<6;j++)for(let n=0;n<3;n++){
   let x=d*(1.74+n*2.66),z=1.91+j*3.48
   box(roof,slate,x,3.491,z,2.89,.143,3.41)
   box(roof,ink,x,3.402,z,.44,.139,2.76)
   box(roof,n===2?strip:light,x,3.318,z,.227,.04,2.59,true)
   box(roof,ink,x+1.19*d,3.401,z,.121,.168,3.49)
   box(roof,steel,x,3.39,z+1.591,2.722,.209,.17)
  }
 }
 box(roof,ink,0,3.626,11.5,18,.179,23)
 box(g,ink,0,1.74,22.95,18,3.48,.20)
 for(const x of [-9,-6,-3,3,6,9]){
  box(g,alu,x,1.73,.09,.238,3.46,.45)
  box(g,ink,x,1.73,.28,.147,3.42,.16)
 }
 for(const [y,h] of [[.376,.752],[3.17,.682]]){
  box(g,slate,0,y,.076,18,h,.523)
  box(g,ink,0,y,.344,17.86,h*.37,.086)
  box(g,strip,0,y,.395,17.66,.034,.028,true)
 }
 gates(g)
}
function risers(g){
 for(const {lo,hi,y} of steps){
  let z=(lo+hi)/2
  box(g,ink,0,y/2-.048,z,11,y-.06,hi-lo)
  surface(g,0,z,y,11,hi-lo,y===.2?0x495e70:0x586874)
  box(g,orange,0,y-.036,lo-.006,10.98,.051,.012,true)
  box(g,alu,0,y+.002,lo+.04,10.98,.006,.072)
 }
 for(const d of both){
  for(const [a,b,h,k]of slopes){
   const dz=b-a,len=Math.hypot(dz,k-h),s=group(g,6.3*d,(h+k)/2,(a+b)/2)
   s.rotation.x=-Math.atan2(k-h,dz)
   box(s,steel,0,-.068,0,1.60,.136,len)
   for(const j of both)box(s,mint,j*.75,.004,0,.042,.008,len,true)
   for(let i=0;i<9;i++)box(s,edge,0,.005,(i-4)*len/9,1.391,.008,.029)
   if(k>.2)box(g,navy,6.3*d,.063,(a+b)/2,1.59,.117,dz)
  }
  line(g,[[d*7.1,.04,4.05],[d*7.1,.24,6.45],[d*7.1,.24,8.58],[d*7.1,.44,10.98],[d*7.1,.44,13.5]],ink,.053)
  for(const [z,h]of [[4.05,0],[6.45,.2],[8.58,.2],[10.98,.4],[13.5,.4]])tube(g,alu,[7.1*d,h,z],[7.1*d,h+.8,z],.028)
  line(g,[[d*7.1,.8,4.05],[d*7.1,1,6.45],[d*7.1,1,8.58],[d*7.1,1.2,10.98],[d*7.1,1.2,13.5]],alu,.037)
  for(let j=0;j<18;j++)box(g,mint,d*8.34,.007,1.28+j*.91,.063,.01,.60,true)
  box(g,orange,d*3.55,.405,13.437,6.95,.008,.06,true)
 }
}
function double(g){
 surface(g,0,1.7,0,18,3.4)
 for(const d of both){
  surface(g,d*6.9,7.43,0,4.2,8.06)
  for(const z of [3.4,5.42,7.44,9.46,11.46])tube(g,white,[4.84*d,0,z],[4.84*d,1.08,z],.036)
  box(g,pane(0x5acdef,.16),4.84*d,.55,7.43,.06,1.1,8.06)
  box(g,orange,4.84*d,1.08,7.43,.07,.07,8.06,true)
  box(g,pane(0x86c7fc,.11),d*4.83,-6.5,7.43,.07,13,8.06)
  for(const z of [3.45,11.42])box(g,orange,d*4.78,-6.5,z,.084,13,.084,true)
 }
 for(const z of [3.4,11.46]){
  box(g,orange,0,1.08,z,9.68,.074,.074,true)
  for(let x=-4;x<=4;x+=2)box(g,alu,x,.54,z,.059,1.08,.064)
 }
 surface(g,0,15.23,0,18,7.54)
 surface(g,0,9.5,-13,16,13)
 for(const d of both){
  box(g,steel,d*7.94,-11.4,9.5,.128,3.2,13)
  box(g,ink,d*6.4,-9.72,9.5,3.2,.23,13)
  box(g,strip,d*6.4,-9.85,9.5,.183,.03,12.8,true)
 }
 for(const z of [3.04,15.96])box(g,slate,0,-11.4,z,16,3.2,.118)
}
function projection(g,holo){
 cyl(g,ink,0,.27,0,.78,.134)
 cyl(g,navy,0,.575,0,.42,.52)
 cyl(g,steel,0,.86,0,.796,.145)
 ring(g,strip,0,.942,0,.716,.022,pi/2)
 cyl(g,ink,0,.934,0,.68,.024)
 const w=group(holo,0,1.59,0);w.rotation.y=-.55
 for(const z of [-.395,.395]){
  ring(w,strip,0,0,z,.445,.014)
  ring(w,clean,0,0,z+.052,.432,.012)
  for(let i=0;i<8;i++)tube(w,clean,[0,0,z],[Math.cos(i*pi/4)*.444,Math.sin(i*pi/4)*.444,z],.008,true)
 }
 tube(w,strip,[0,0,-.92],[0,0,.96],.044,true)
 for(let j=0;j<5;j++)box(w,clean,0,0,(j-2)*.371,.235,.21,.28,true)
 for(const d of both)box(w,mint,d*.266,0,0,.184,.153,.49,true)
 ring(w,clean,0,-.61,0,.54,.008,pi/2)
}
export function build(k){
 const scene=new T.Scene(),slice=group(scene),g=group(scene),roof=group(scene),space=group(scene),paths=group(scene),holo=group(scene),people=group(scene)
 const sun=new T.DirectionalLight(0xfff9e9,2.05);sun.position.set(7,15,5)
 const rim=new T.DirectionalLight(0xb6dfff,1.35);rim.position.set(-6,7,-9)
 scene.add(sun,rim,new T.HemisphereLight(0xe1eeff,0x697783,1.72))
 backdrop(space)
 const positions=seats(k),hide=[],pods=[],actors=[]
 if(k==='R'){
  const p=group(g,0,0,-79);p.rotation.y=-pi/2
  const b=bridge(p);b.room.position.y=1.7
  b.update({y:30,open:0},false,[{rotation:{x:0}},{rotation:{x:0}}],[false,false],'散热待机','推进待机')
  for(const o of b.room.children)if(o.position.y>1.40&&(o.scale.x>=12||o.scale.z>=15))hide.push(o)
 }else{
  interior(g,roof)
  if(k==='C')double(g)
  else{
   surface(g,0,9.5,0,18,19)
   risers(g);const [pz,pr]=projector(k),m=group(g,0,0,pz),v=group(holo,0,0,pz);m.scale.set(pr/.8,1,pr/.8);v.scale.copy(m.scale);projection(m,v)
   for(const d of both)line(paths,route(d).map(([x,y,z])=>[x,y+.071,z]),d<0?mint:gold,.049,true)
   if(k==="B"){line(paths,service(-1).map(([x,y,z])=>[x,y+.071,z]),violet,.039,true);nameplate(paths,"PM-E",-2.65,.26,8,.7,.165,violet,-pi/2)}
   for(const z of [15.68,18.38])box(paths,clean,0,.036,z,17.31,.035,.053,true)
   for(const z of [15.15,17.45])nameplate(paths,z<16?'BR    /   KEEP CLEAR':'X100    /    L01',0,.046,z,3.08,.45,strip,-pi/2)
  }
  surface(g,0,21,0,2.50,4)
  for(const d of both)surface(g,d*7.80,21,0,2.40,4)
  pack(g);pack(roof)
  for(const r of positions){
   pods.push(station(scene,r))
   if([0,3,5,7,10,13].includes(r.i))actors.push({i:r.i,obj:staff(people,r,r.i%12)})
  }
 }
 if(k==='B'||k==='A'){
  const mid=-.053
  line(slice,[[mid,.015,.38],[mid,.015,4.95],[mid,.215,4.95],[mid,.215,9.12],[mid,.415,9.12],[mid,.415,13.5],[mid,.015,13.5],[mid,.015,19]],gold,.051,true)
  const [x,y,z]=eye(k,true)
  line(slice,[[mid,y,z],[mid,y,.44]],mint,.019,true)
  ball(slice,mint,[mid,y,z],.088,true)
 }
 return {scene,slice,positions,hide,roof,space,paths,holo,people,pods,actors}
}
