import {fit} from './flagWall.js'
import {T,group,box,tube,line,pack,pane,ball,steel,ink,slate,white,edge,navy,orange,light,clean,mint,alu,paper,gold,violet,dark,coal,pi,both,cyl,ring,texture,face,nameplate,station,staff} from '../reviews/command-207/equipment.js'
// D++ production fork of the approved room. The original comparisons stay reproducible.
import {width,outer,forward,foreEdge,helm,ramp,cross,aftStair,midStair,table,rim,turn,stations,rails} from './flagFloor.js'
import {band} from '../reviews/flagship-208/design.js'
import {ice,amber,fire,cyan,copper,chrome,midnight,iron,galaxy,boards,beam,plank,holoTable} from '../reviews/flagship-208/systems.js'
const strip=ice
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
  box(g,ink,x,1.65,22.98,4.44,3.3,.14)
  box(g,navy,x,1.15,19.05,6.60,2.3,.17)
  box(g,steel,x,2.806,19.05,6.6,1.02,.17)
  box(g,ink,d*1.865,2.821,21,1.23,1.20,3.97)
  box(g,slate,d*1.865,1.115,19.54,1.23,2.23,1.08)
  box(g,slate,d*1.865,1.115,22.46,1.23,2.23,1.08)
  for(const s of both){
   // Live landing leaves follow the actual L01 and L01-B encoders.
   box(g,orange,d*1.34,1.12,21+s*.873,.041,2.24,.075,true)
  }
  box(g,orange,x,.86,18.944,5.86,.045,.043,true)
  nameplate(g,d<0?'L01    /    A':'L01    /    B',x,1.57,18.944,2.37,.38,strip,0,pi)
  nameplate(g,d<0?'L01    /    A':'L01    /    B',x,3.33,21,3.06,.47,strip,-pi/2)
  for(let j=0;j<10;j++)box(g,gold,d*(1.88+j*.56),.007,18.69,.28,.01,.115,true)
 }
}
function patch(g,x0,x1,z0,z1,y,c){
 surface(g,(x0+x1)/2,(z0+z1)/2,y,x1-x0,z1-z0,c)
}
const deck=(g,x0,x1,z0,z1,y,c)=>patch(g,x0,x1,z0,z1,y,c)
function solid(g,x0,x1,z,y1,y2,c){
 box(g,iron,(x1+x0)/2,(y1+y2)/2,z,x1-x0,y2-y1,.051)
 box(g,c,(x1+x0)/2,y2-.037,z-.034,x1-x0,.043,.019,true)
}
function guard(g,p,q,h=.90){
 const offset=(v,x)=>[v[0],v[1]+x,v[2]]
 const low=p[2]===helm&&p[1]===0
 beam(g,offset(p,h),offset(q,h),low?.042:.068,low?.054:.079,low?slate:chrome)
 if(!low)beam(g,offset(p,h-.053),offset(q,h-.053),.030,.04,ice,true)
 beam(g,offset(p,.111),offset(q,.111),.075,.078,iron)
 beam(g,offset(p,.49),offset(q,.49),.034,.038,steel)
 const span=Math.ceil(Math.hypot(q[0]-p[0],q[2]-p[2])/1.65)
 for(let i=0;i<=span;i++){
  const v=p.map((n,j)=>n+(q[j]-n)*i/span)
  beam(g,v,offset(v,h),.064,.07,slate)
 }
}
function slope(g,x,w,a,b,y,v,band=ice){
 const h=v-y,len=Math.hypot(b-a,h),q=group(g,x,(y+v)/2,(a+b)/2)
 q.rotation.x=-Math.atan2(h,b-a)
 box(q,iron,0,-.104,0,w,.198,len)
 box(q,0x526170,0,-.013,0,w-.073,.028,len-.008)
 for(const d of both){
  box(q,band,d*(w/2-.104),.003,0,.033,.007,len,true)
  box(q,chrome,d*(w/2-.04),.026,0,.052,.066,len)
 }
 const n=Math.floor(len/.218)
 for(let i=0;i<n;i++)box(q,slate,0,.003,(i+.5)*len/n-len/2,w-.33,.006,.042)
}
// Extruded return on the open side of a sloped tread. The profile, not an
// overlay texture, carries all the way down to the landing below.
function skirt(g,p,q,bottom,c,t=.055){
 const dx=q[0]-p[0],dz=q[2]-p[2],length=Math.hypot(dx,dz)
 const profile=new T.Shape()
 profile.moveTo(0,bottom);profile.lineTo(length,bottom)
 profile.lineTo(length,q[1]);profile.lineTo(0,p[1]);profile.closePath()
 const geo=new T.ExtrudeGeometry(profile,{depth:t,bevelEnabled:false})
 geo.translate(0,0,-t/2)
 const mesh=new T.Mesh(geo,new T.MeshStandardMaterial({color:c,metalness:.43,roughness:.64}))
 mesh.rotation.y=-Math.atan2(dz,dx);mesh.position.set(p[0],0,p[2]);g.add(mesh)
}
function stairs(g,s,d=1){
 const {w,n,low,high,start,end}=s,x=s.u*d
 const run=(end-start)/n,h=(high-low)/n
 for(let i=0;i<n;i++){
  const nose=start+i*run,top=low+(i+1)*h
  // A closed riser meets the previous tread. No coplanar front or underside.
  box(g,0x536578,x,(low-.16+top)/2,nose+run/2,w,top-low+.16,run)
  box(g,i===0||i===n-1?amber:ice,x,top-.032,nose-.006,w-.085,.029,.015,true)
  for(const f of [.18,.37,.56])box(g,iron,x,top+.001,nose+run*f,w-.18,.004,.018)
  for(const side of both)box(g,steel,x+side*(w*.5-.032),top+.014,nose+run/2,.064,.038,run)
 }
 for(const side of both){
  const a=x+side*w/2
  skirt(g,[a,low+.16,start],[a,high+.04,end],low-.16,navy,.058)
 }
}
function flagship(g){
 const S=aftStair,M=midStair,B=foreEdge,A=helm,J=S.u-S.w/2
 const sym=(u,v,w,d,y,c)=>{for(const s of both)deck(g,s<0?-v:u,s<0?-u:v,w,d,y,c)}
 // Continuous inner sole behind joints. It stops before both rescue wells,
 // clears the nose bearing pads and never blankets the animated covers.
 const lining=group(g)
 lining.name='D++ / 连续内底与围壁'
 const liner=(x,y,z,w,h,d)=>{
  const o=box(lining,0x243546,x,y,z,w,h,d)
  o.name='D++ / 内底衬板'
 }
 liner(0,-1.78,7.965,17.92,.10,15.75)
 liner(0,-.864,.415,17.94,1.75,.070)
 liner(0,-.85,15.70,17.94,1.75,.115)
 for(const d of both)liner(d*8.89,-.84,7.956,.16,1.82,15.78)
 // The actual deck, including the two square openings under the pressure hatches.
 for(const [lo,hi] of [[15.68,16.18],[17.88,19]])deck(g,-9,9,lo,hi,0,0x2b3c4a)
 for(const [lo,hi] of [[-9,-5.04],[-3.34,3.34],[5.04,9]])deck(g,lo,hi,16.18,17.88,0,0x2b3c4a)
 deck(g,-outer,outer,ramp.end,15.68,0,0x384650)
 deck(g,-width,width,S.end,ramp.end,0,0x3f515d)
 deck(g,-J,J,A,S.end,0,0x405160)
 deck(g,-width,width,M.end,A,-.85,0x2b4152)
 sym(M.w/2,width,B,M.end,-.85,0x3c5261)
 deck(g,-rim,rim,forward,M.start,-1.5,0x354958)
 sym(M.w/2,rim,M.start,B,-1.5,0x354958)
 // Low-level transverse link. A solid tapered web closes the varying height
 // at the foot of the glass. The starboard end turns onto the flight floor.
 const link=group(g,0,0,(cross.back+cross.front)/2);link.rotation.y=pi/2
 slope(link,0,cross.back-cross.front,-cross.half,cross.half,cross.from,cross.to)
 skirt(g,[-cross.half,cross.from,forward],[cross.half,cross.to,forward],-1.713,slate)
 box(g,iron,-(rim+cross.half)/2,-1.18,forward,rim-cross.half,.68,.057)
 for(const d of both){
  const tile=(a,b,c,e,y,mat)=>deck(g,d<0?-b:a,d<0?-a:b,c,e,y,mat)
  tile(outer,9,.45,15.68,0,0x293949)
  tile(width,outer,.45,ramp.start,-.85,0x3c5261)
  tile(cross.half,width,cross.front,forward,d<0?-.85:-1.50,0x425767)
  const split=d<0?forward:turn
  tile(rim,width,split,B,-.85,0x3c5261)
  if(d>0){
   tile(rim,width,forward,turn,-1.5,0x354958)
   box(g,iron,width,-1.179,(cross.front+turn)/2,.05,.66,turn-cross.front)
   box(g,iron,(rim+width)/2,-1.179,turn,width-rim,.66,.05)
  }
  box(g,iron,d*rim,-1.179,(split+B)/2,.056,.66,B-split+.035)
  solid(g,d<0?-rim:M.w/2,d<0?-M.w/2:rim,B,-1.50,-.85,ice)
  slope(g,ramp.u*d,ramp.w,ramp.start,ramp.end,ramp.low,ramp.high,ice)
  skirt(g,[d*width,ramp.low,ramp.start],[d*width,ramp.high,ramp.end],-1.067,steel)
  box(g,iron,d*7.26,-.45,7.67,.055,1.04,14.45)
  for(let j=0;j<8;j++){
   const z=1.43+1.8*j
   box(g,slate,d*7.93,.031,z,1.03,.061,1.64)
   for(const b of both)box(g,edge,d*7.93,.067,z+b*.61,.66,.01,.043)
  }
  const z=d<0?11:15
  box(g,iron,7.70*d,1.29,z,.65,2.58,.66)
  for(let j=-1;j<=1;j++)box(g,j?copper:amber,7.364*d,1.27,z+.142*j,.025,2.41,.049,j===0)
  nameplate(g,d<0?'Z3   /   KEEP':'A3   /   KEEP',d*7.694,2.604,z,.584,.113,amber,-pi/2)
  // A triangular return follows each run. No opening beside the first step.
  stairs(g,S,d)
  box(g,steel,d*J,-.45,(S.start+S.end)/2,.075,.9,S.end-S.start)
  box(g,slate,d*(width-.05),-.453,(A+S.end)/2,.105,.912,S.end-A)
  box(g,amber,d*2.20,.009,13.48,.033,.009,2.56,true)
  box(g,edge,d*2.22,.009,14.53,3.1,.009,.046)
  for(let j=0;j<12;j++)box(g,j===5?amber:steel,d*(2.52+j*.239),.015,14.705,.099,.015,.05,j===5)
 }
 stairs(g,M)
 solid(g,-J,J,A,-.85,0,amber)
 for(const r of rails)guard(g,r.p,r.q,r.h)
 nameplate(g,'OLYMPUS    /    01',0,-.39,A-.043,2.94,.411,amber,0,pi)
 for(const d of both){
  for(let j=0;j<5;j++)box(g,j===2?amber:edge,d*(1.65+.11*j),-.407,A-.041,.043,.46,.024,j===2)
  for(const z of [2.44,5.30])box(g,ice,d*2.77,-1.496,z,3.29,.008,.021,true)
  // Flush lane inlays mark the route through both landings.
  box(g,cyan,4.80*d,-.844,9.86,.035,.012,4.15,true)
  for(const z of [8.64,11.49]){
   box(g,edge,2.34*d,-.844,z,4.67,.009,.029)
   for(let j=0;j<3;j++)box(g,cyan,d*(4.28+.17*j),-.843,z,.078,.013,.068,true)
  }
  // The two forward seats share an accessible, flush service pedestal.
  box(g,slate,2.25*d,-1.24,4.615,.32,.52,1.23)
  box(g,ink,2.25*d,-.965,4.615,.32,.054,1.204)
  box(g,cyan,2.25*d,-1.138,5.237,.138,.025,.018,true)
 }
}
function sideWalls(g,k,wall,pan){
 const D=k==='D'
 for(const d of both){
  box(g,midnight,d*8.99,1.73,11.5,.23,3.62,23)
  for(let j=0;j<8;j++){
   const z=1.36+j*2.83
   box(g,iron,d*8.829,1.71,z,.136,3.25,2.71)
   box(g,steel,d*8.73,1.827,z+1.32,.246,3.612,.135)
   if(!wall||j>=2){
   box(g,midnight,d*8.724,1.7,z,.118,2.25,2.115)
   box(g,slate,d*8.642,1.435,z,.074,1.49,1.976)
   for(const s of both){
    box(g,steel,d*8.595,1.468,z+s*.84,.043,1.352,.13)
    box(g,copper,d*8.525,1.519,z+s*.841,.069,.59,.083)
   }
   for(let i=0;i<6;i++)box(g,i===0?ice:iron,8.584*d,2.318+i*.077,z,.052,.044,1.87,i===0)
   box(g,midnight,d*8.592,.924,z,.111,.259,1.29)
   for(let i=0;i<8;i++)box(g,i===4?amber:edge,8.529*d,.923,z-.44+i*.13,.034,.142,.046,i===4)
   }
   if(D){
    if(!wall||j!==1){
    box(g,chrome,d*8.418,1.592,z-1.16,.186,3.053,.238)
    box(g,ice,d*8.304,1.562,z-1.16,.046,2.125,.106,true)
    }
    beam(g,[8.47*d,2.95,z-1.16],[7.84*d,3.532,z-1.16],.236,.31,slate)
    beam(g,[8.27*d,2.97,z-1.16],[7.78*d,3.416,z-1.16],.062,.081,amber,true)
    if(j<5&&(!wall||j>=2))nameplate(g,'0'+(j+1)+'   /   '+(d>0?'STB':'PRT'),8.57*d,1.69,z,1.18,.197,ice,0,-d*pi/2)
   }
  }
  box(g,midnight,d*8.71,.22,11,.34,.37,22)
  box(g,ice,d*8.52,.29,11,.03,.031,21.98,true)
 }
 box(g,ink,0,1.695,22.95,18,3.39,.19)
 box(g,iron,0,D?-1.353:-.22,.0,18,D?2.85:1.15,.257)
 for(const d of both){
  if(pan)continue
  box(g,chrome,d*2.825,D?1.67:1.76,.077,.16,3.46,.249)
  box(g,amber,d*2.716,1.63,.196,.042,2.74,.046,true)
  for(let j=0;j<6;j++){
   box(g,midnight,d*(.23+.434*j),.199,.151,.407,.29,.176)
   box(g,ice,d*(.23+.434*j),.215,.243,.372,.027,.036,true)
  }
 }
 box(g,iron,0,D?3.32:3.20,.05,18,D?.216:.609,.218)
 if(!pan)box(g,strip,0,D?3.18:2.857,.17,5.49,.043,.061,true)
 if(D){
  box(g,ink,0,4.42,.01,18,2.39,.212)
  box(g,steel,0,4.792,.193,11.1,.632,.331)
  nameplate(g,'O  L  Y  M  P  U  S     —     0 1',0,4.72,.374,4.3,.465,amber)
 }
}
function ceiling(g,D){
 if(!D){
  box(g,ink,0,3.621,11.5,18,.218,23)
  for(let i=0;i<7;i++)for(let j=-3;j<=3;j++){
   let x=j*2.50,z=1.571+3.227*i
   box(g,slate,x,3.506,z,2.423,.112,3.161)
   box(g,midnight,x,3.413,z,.50,.11,2.419)
   box(g,ice,x,3.333,z,.208,.044,2.224,true)
  }
  return
 }
 // Repeated transverse frames, recessed service tracks and bolted luminous cassettes.
 const panels=[[-9,3.48],[-7.6,3.48],[-5.40,4.78],[-3.25,5.395],[3.25,5.395],[5.4,4.78],[7.6,3.48],[9,3.48]]
 for(let i=1;i<panels.length;i++){
  const [x,h]=panels[i-1],[u,v]=panels[i]
  beam(g,[x,h+.11,7.51],[u,v+.11,7.51],.181,15.04,0x233442)
  for(let j=0;j<6;j++){
   const z=.31+2.802*j
   beam(g,[x,h-.071,z],[u,v-.071,z],.25,.233,iron)
   beam(g,[x,h-.18,z-.103],[u,v-.18,z-.103],.047,.029,j%2?chrome:steel)
   if((i===2||i===6)&&j%2===0)beam(g,[x,h-.207,z+.012],[u,v-.207,z+.012],.036,.088,amber,true)
  }
 }
 const badge=texture('bridgeBadge',1536,216,(a,w,h)=>{
  a.fillStyle='#0b1923';a.fillRect(0,0,w,h)
  a.fillStyle='#ffb56e'
  a.beginPath();a.moveTo(695,167);a.lineTo(768,34);a.lineTo(841,167);a.lineTo(768,118);a.fill()
  a.fillStyle='#88dbed';a.beginPath();a.moveTo(730,171);a.lineTo(768,143);a.lineTo(806,171);a.lineTo(768,189);a.fill()
  a.font='bold 58px monospace';a.textAlign='center'
  a.fillStyle='#ffbd7d';a.fillText('O L Y M P U S',338,124)
  a.fillStyle='#c5edff';a.fillText('C O M M A N D',1196,124)
  for(let i=0;i<2;i++)a.fillRect(43,18+180*i,1450,5)
 })
 face(g,badge,0,4.273,14.936,9.38,1.318,0,pi)
 for(const side of both){
  box(g,chrome,side*5.86,4.24,14.94,1.79,.068,.18)
  for(let i=0;i<8;i++)box(g,i===0?amber:slate,side*(5.07+i*.19),4.25,14.809,.107,.827,.248,i===0)
 }
 for(const d of both){
  for(const [x,y]of [[1.027,5.053],[3.257,5.06],[5.418,4.444],[7.513,3.22]]){
   box(g,midnight,d*x,y,7.5,.371,.249,15)
   for(let j=0;j<5;j++){
    const z=1.723+2.802*j
    box(g,steel,d*x,y-.137,z,.287,.111,2.31)
    box(g,x>5?ice:light,d*x,y-.201,z,.147,.028,2.105,true)
    for(const end of both)box(g,amber,d*x,y-.207,z+end*1.125,.216,.034,.046,true)
   }
  }
  for(const x of [2.76,4.86,6.26,6.77]){
   const y=x<3?5.053:x<5?4.61:x<6.5?3.875:3.601
   tube(g,x===6.77?copper:slate,[x*d,y,.33],[x*d,y,14.95],.094)
   for(let j=0;j<9;j++)tube(g,chrome,[x*d,y,1.6*j+.41],[x*d,y,1.6*j+.483],.128)
  }
 }
 for(let j=0;j<5;j++){
  const z=1.76+j*2.8
  box(g,midnight,0,5.21,z,1.36,.123,2.16)
  for(let i=0;i<9;i++)box(g,steel,0,5.121,z-.86+i*.215,1.13,.078,.078)
 }
 box(g,iron,0,4.33,15.16,17.96,2.30,.381)
 box(g,ink,0,3.57,19,18,.266,8)
 for(let i=0;i<7;i++)box(g,ice,(i-3)*2.6,3.399,19,.183,.065,7.52,true)
 // Gimballed perimeter light over the centre of the operations pit.
 for(const [i,r]of [2.26,2.31,2.428,2.62].entries()){
  ring(g,i===1?amber:i===3?ice:iron,0,4.71-i*.055,8.2,r,i%2?.022:.08,pi/2)
 }
 for(let j=0;j<12;j++){
  const p=j*pi/6,x=Math.sin(p)*2.45,z=Math.cos(p)*2.45+8.2
  box(g,steel,x,4.886,z,.176,.713,.189).rotation.y=p
  box(g,chrome,x,4.585,z,.132,.163,.548).rotation.y=p
 }
}
const point=(r,x,y,z)=>[r.x+x*r.span*Math.cos(r.yaw)+z*r.depth*Math.sin(r.yaw),r.y+y,r.z+z*r.depth*Math.cos(r.yaw)-x*r.span*Math.sin(r.yaw)]
function joinTeams(g,list,D){
 for(let i=0;i<4;i++){
  for(const side of i===3?[0]:both){
   const seats=list.filter(r=>band(r.i)===i&&(!side||Math.sign(r.x)===side)).sort((p,q)=>p.x-q.x)
   for(let j=0;j<seats.length;j++){
    const r=seats[j],s=seats[j+1],c=r.color
    if(s){
     for(const [y,z,d,h,m] of [[.22,-.93,.344,.31,iron],[.50,-1.13,.13,.44,slate],[.724,-.917,.76,.07,steel],[.791,-.916,.756,.06,ink],[.834,-.889,.617,.024,midnight],[.849,-.692,.029,.009,c]]){
      plank(g,point(r,.53,D&&i===3?y*.80:y,z),point(s,-.53,D&&i===3?y*.8:y,z),d*r.depth,h,m)
     }
     for(const y of [.249,.339,.442,.541])beam(g,point(r,.499,y,-1.15),point(s,-.50,y,-1.15),.056,.054,y===.339?copper:iron)
    }
    const chair=group(g,r.x,r.y,r.z);chair.rotation.y=r.yaw
    const q=group(chair);q.scale.set(r.span,1,r.depth)
    box(q,ink,0,.466,-1.218,1.29,.621,.065)
    box(q,chrome,0,.761,-1.286,1.376,.054,.033)
    for(const d of both){
     box(q,steel,d*.59,.418,-1.278,.055,.526,.062)
     box(q,c,d*.585,.473,-1.317,.022,.211,.019,true)
    }
    for(let j=0;j<9;j++)box(q,midnight,.114*j-.456,.389,-1.269,.059,.251,.04)
    box(q,iron,0,.618,-1.289,1.06,.083,.033)
    box(q,c,0,.637,-1.313,.915,.019,.016,true)
    if(D){
     const q=chair
     box(q,ink,0,.852,.375,.525,.549,.092)
     box(q,slate,0,.778,.426,.417,.226,.054)
     for(let a=0;a<4;a++)box(q,midnight,0,.709+.047*a,.459,.327,.021,.028)
     for(const d of both){
      box(q,chrome,.262*d,.843,.422,.036,.481,.066)
      box(q,c,d*.249,.826,.462,.014,.215,.012,true)
     }
     if(i===3){
      for(const d of both){
       box(q,copper,.338*d,1.071,.284,.058,.701,.153)
       box(q,ink,.35*d,.418,.015,.095,.52,.49)
       box(q,amber,.344*d,1.346,.376,.051,.16,.043,true)
      }
      box(q,midnight,0,1.323,.321,.634,.223,.162)
      box(q,copper,0,1.393,.411,.552,.042,.025)
      nameplate(q,r.i===14?'01  /  CAPT':'02  /  EXEC',0,1.308,.421,.481,.081,amber)
      for(const d of both){
       const p=group(q,d*.527,.917,-.244);p.rotation.y=-d*.32;p.rotation.x=-.78
       box(p,iron,0,0,0,.202,.281,.056)
       for(let j=0;j<4;j++)box(p,j===3?amber:ice,0,-.084+j*.054,.03,.136,.025,.008,true)
      }
     }
    }
    if(i===3)box(q,copper,0,.049,-.921,1.47,.079,.692)
   }
  }
 }
}
const shadeMaterial=()=>{
 const m=texture('contact',128,128,a=>{
  const c=a.createRadialGradient(64,64,0,64,64,64)
  c.addColorStop(0,'rgba(1,5,11,.84)');c.addColorStop(.55,'rgba(1,5,11,.47)');c.addColorStop(1,'rgba(1,5,11,0)')
  a.fillStyle=c;a.fillRect(0,0,128,128)
 })
 m.transparent=true;m.depthWrite=false;return m
}
export function build(k,wall=false,pan=false){
 const D=k==='D',scene=new T.Group(),g=group(scene),roof=group(scene),slice=group(scene),wire=group(scene)
 const space=group(scene),paths=group(scene),holo=group(scene),people=group(scene)
 const positions=stations,pods=[],actors=[],signals=[]
 sideWalls(g,k,wall,pan);ceiling(roof,D);gates(g)
 patch(g,-1.25,1.25,19,23,0,slate)
 // Continuous upper landing sill between the shell and the two moving cars.
 for(const d of both)patch(g,d>0?1.25:-2.62,d>0?2.62:-1.25,20.07,21.93,0,slate)
 for(const d of both)patch(g,d<0?-9:6.6,d<0?-6.6:9,19,23,0,iron)
 flagship(g)
 joinTeams(g,positions,D)
 const mount=group(g,0,0,table.v-8.99*table.scale)
 mount.scale.set(table.scale,1,table.scale)
 holoTable(mount,holo,k)
 holo.position.copy(mount.position);holo.scale.copy(mount.scale)
 const dials=wall?fit(g,boards,pan):boards(g,D)
 for(const d of both){
  const lamp=new T.PointLight(0x63c6ff,D?38:19,13,1.82);lamp.position.set(d*4.65,2.7,1.35);scene.add(lamp)
  const spill=new T.PointLight(0xffa34b,15,9,1.9);spill.position.set(d*3.01,D?4.22:3.14,12.8);scene.add(spill)
  signals.push(lamp,spill)
 }
 const pool=new T.PointLight(0xfff3d9,D?61:23,12,1.91)
 pool.position.set(0,D?4.47:3.13,8.20);scene.add(pool)
 for(const r of positions){
  const p=station(scene,r)
  {
   // Both unbatched screens and their instanced hardware use the same transform.
   // Keep the crew, chair, headrest and approved command eye at full scale.
   const m=new T.Matrix4(),scale=new T.Matrix4().makeScale(r.span,r.i>=14?.80:1,r.depth)
   p.children[0].applyMatrix4(scale)
   for(const obj of p.children)if(obj.isInstancedMesh){
    for(let i=0;i<obj.count;i++){
     obj.getMatrixAt(i,m)
     if(m.elements[14]<-.453)obj.setMatrixAt(i,m.premultiply(scale))
    }
    obj.instanceMatrix.needsUpdate=true
    obj.computeBoundingSphere()
   }
  }
  pods.push(p)
  const shade=shadeMaterial()
  face(p,shade,0,.014,-.21,1.58,1.69,-pi/2)
  face(p,shade,0,.019,-.93,1.93,1.092,-pi/2)

 }

 pack(g);pack(roof);pack(paths)
 return {scene,positions,hide:[],slice,roof,space,paths,wire,holo,people,pods,actors,dials,signals}
}
