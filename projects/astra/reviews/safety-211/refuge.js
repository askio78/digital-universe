import {T,box,group,tube,ball,pane,pack,nameplate,both,pi,ink,slate,steel,edge,navy,alu,cyan,orange,green,red,ice,yellow,dark,honey,beam,pipe,luminous} from './hardware.js'
import {person} from '../../olympus/gaiaPerson.js'
import {gate} from './spec.js'
const {mid,near,far,axis}=gate
function wheel(g,x,y,z,c){
 const mesh=new T.Mesh(new T.TorusGeometry(.127,.015,6,24),new T.MeshStandardMaterial({color:c}))
 mesh.position.set(x,y,z);g.add(mesh)
 for(let j=0;j<3;j++){
  const a=2*pi*j/3
  tube(g,c,[x,y,z],[x+.124*Math.cos(a),y+.124*Math.sin(a),z],.012)
 }
 tube(g,slate,[x,y,z-.044],[x,y,z+.043],.032)
}
function panel(p,w,accent,flip){
 const o=group(p)
 box(o,steel,0,1.075,0,w,2.15,.078)
 for(const s of both){
  box(o,slate,0,.985,.046*s,w-.095,1.808,.024)
  for(const v of both)box(o,accent,v*(w/2-.07),1.05,.064*s,.042,1.94,.019,true)
  for(let j=0;j<3;j++)box(o,edge,0,.31+.123*j,s*.069,w*.61,.067,.018)
  box(o,navy,0,1.567,.068*s,w*.73,.446,.021)
  box(o,0x5395ae,0,1.567,.081*s,w*.60,.367,.018)
  if(w>.8)wheel(o,0,1.04,.12*s,yellow)
 }
 if(flip)o.rotation.y=pi/2
 pack(o)
 return o
}
function threshold(g,x,z,n,c,sign){
 box(g,dark,x,2.26,z,1.23,.17,.212)
 luminous(g,c,x,2.246,z+.114,.79,.034)
 for(const d of both)box(g,alu,x+d*.559,1.09,z,.058,2.18,.21)
 for(let i=0;i<7;i++)box(g,c,x+(i-3)*.143,.043,z,.086,.012,.167,true)
 nameplate(g,n,x,2.36,z,1.15,.24,c,-pi/2)
 const leaf=panel(g,1.10,c,false)
 return v=>leaf.position.set(x+sign*1.12*v,0,z)
}
function cassettes(f,d){
 const X=x=>d*x
 // Receiver and independent bank are located beside the lane, not in the elevator pit.
 for(const z of [near,far]){
  const sign=z===near?-1:1
  box(f,slate,X(5.57),1.16,z,6.54,2.32,.177)
  box(f,steel,X(5.57),2.323,z,6.54,.081,.204)
  for(let j=0;j<9;j++){
   const x=X(2.67+.715*j)
   box(f,navy,x,1.08,z-sign*.102,.668,1.94,.038)
   box(f,steel,x,.97,z-sign*.128,.567,1.31,.024)
   box(f,ice,x,1.96,z-sign*.14,.371,.043,.026,true)
  }
  for(const a of [2.46,6.28,7.26,8.72])box(f,edge,X(a),1.16,z,.112,2.32,.31)
 }
 for(const a of [6.28,7.26,8.72]){
  box(f,navy,X(a),1.13,mid,.105,2.26,2.56)
  box(f,edge,X(a),2.265,mid,.156,.089,2.56)
 }
 for(let j=0;j<4;j++){
  const x=X(6.75),z=mid+(j-1.5)*.551
  tube(f,j<2?alu:steel,[x,.27,z],[x,1.82,z],.21,false,16)
  for(const yy of [.27,1.82])ball(f,alu,[x,yy,z],.207)
  for(const yy of [.46,1.60])tube(f,orange,[x,yy,z],[x,yy+.083,z],.222)
  pipe(f,.028,green,[[x,2,z],[x,2.09,z],[X(6.19),2.09,z]],true)
 }
 const lamp=0x91ffcf
 for(let j=0;j<3;j++){
  const x=X(3.38+j*.848)
  box(f,ink,x,.32,mid+.71,.79,.53,.56)
  box(f,0x477a78,x,.61,mid+.71,.78,.077,.563)
  box(f,0x427371,x,.98,mid+.976,.78,.67,.107)
  for(const s of both)box(f,alu,x+s*.226,.986,mid+.909,.043,.692,.039)
 }
 nameplate(f,d<0?'P    /    REFUGE':'S    /    REFUGE',X(4.35),1.51,mid+.989,2.40,.341,lamp,0,pi)
 nameplate(f,'HOLD',X(4.4),.035,mid-.471,1.537,.289,lamp,-pi/2)
 nameplate(f,'RESERVE',X(7.99),.052,mid,.98,.217,yellow,-pi/2)
 for(const s of both){
  box(f,yellow,X(7.99),.035,mid+s*.891,1.18,.018,.062,true)
  box(f,yellow,X(7.99+s*.569),.035,mid,.047,.018,1.84,true)
  const x=X(5.88)
  box(f,steel,x,.89,mid+s*.46,.438,1.664,.645)
  box(f,s<0?green:cyan,x,1.74,mid+s*.46,.305,.047,.447,true)
 }
 pipe(f,.036,green,[[X(6.16),1.74,mid-.94],[X(6.16),2.14,mid-.94],[X(2.43),2.14,mid-.94]])
 pipe(f,.035,orange,[[X(6.15),1.9,mid+.944],[X(6.15),2.14,mid+.944],[X(2.43),2.14,mid+.944]])
}
function lane(g,d){
 const f=group(g),P=d<0?'P':'S'
 const a=threshold(g,d*axis,near,P+' / BR',orange,d)
 const b=threshold(g,d*axis,far,P+' / L',cyan,d)
 for(const z of [near,far]){
  for(const s of both)box(f,navy,d*1.80,1.108,z+s*.104,1.14,2.216,.026)
  box(f,steel,d*1.80,2.24,z,1.21,.18,.23)
 }
 for(const s of both){
  box(f,slate,d*2.44,1.112,mid+s*.903,.128,2.224,.712)
  box(f,alu,d*2.44,1.134,mid+s*.579,.16,2.268,.064)
  box(f,green,d*2.44,1.15,mid+s*.565,.168,1.94,.022,true)
 }
 box(f,navy,d*2.44,2.25,mid,.151,.16,2.65)
 for(const z of [near+.307,far-.30]){
  box(f,ink,d*1.96,.762,z,.44,1.514,.33)
  box(f,steel,d*1.96,1.511,z,.453,.076,.36)
  box(f,cyan,d*1.96,1.562,z,.338,.045,.236,true)
 }
 const sidemen=both.map(s=>panel(g,.546,green,true))
 cassettes(f,d);pack(f)
 return (u,kind)=>{
  const active=d===u.lane
  a(active?u.entry:0);b(active?u.exit:0)
  sidemen.forEach((v,i)=>v.position.set(d*2.44,0,mid+both[i]*(.273+(active?u.side:0)*.566)))
 }
}
function deck(g){
 for(let i=0;i<18;i++){
  const x=-8.5+i
  for(let j=0;j<4;j++){
   const z=15.243+j*.901
   box(g,ink,x,-.087,z,1,.155,.902)
   box(g,Math.abs(x)<2?0x476479:Math.abs(x)<6?0x235053:slate,x,-.014,z,.971,.028,.88)
  }
 }
 box(g,navy,0,-.08,20.04,2.48,.16,2.73)
 for(const d of both){
  const x=d*.62
  for(let i=0;i<16;i++){
   const z=15.06+i*.348
   const c=z<near?orange:z>far?cyan:yellow
   for(const s of both)beam(g,[x,.021,z+.071],[x+s*.128,.021,z-.014],.019,.034,c,true)
  }
  for(const i of [0,1,2,3])box(g,cyan,d*1.176,.03,19.22+.50*i,.04,.017,.35,true)
 }
}
export function rescue(){
 const g=new T.Group(),floor=group(g),hardware=group(g),existing=group(g),marker=group(g),laneMark=group(g)
 deck(floor);pack(floor)
 const sides=both.map(d=>lane(hardware,d))
 box(hardware,navy,0,1.155,mid,.16,2.31,2.86)
 box(hardware,ice,0,2.342,mid,.173,.072,2.867)
 for(const d of both){
  const z=d<0?near:far
  const c=d<0?orange:cyan
  box(existing,c,0,.032,z,17.6,.018,.058,true)
  for(let k=-8;k<=8;k++)box(existing,c,k,1.181,z,.034,2.362,.065)
  box(existing,pane(c,.54),0,1.178,z,17.6,2.356,.066)
 }
 const human=person(g,0,2,false)
 const ring=new T.Mesh(new T.TorusGeometry(.351,.022,8,36),new T.MeshBasicMaterial({color:yellow}))
 ring.rotation.x=pi/2;g.add(ring)
 box(marker,0xef6238,-.62,.331,near-.37,.72,.61,.58)
 for(const d of both)box(marker,ink,-.62+d*.197,.356,near-.37,.073,.64,.621)
 const zone=box(laneMark,pane(0x58ecd0,.26),0,.049,mid,2.298,.034,2.47)
 return {g,floor,hardware,existing,set(u,k,standalone=true){
  floor.visible=standalone
  hardware.visible=!u.original;existing.visible=u.original
  existing.scale.y=Math.max(.001,1-u.entry)
  marker.visible=k==='bypass';zone.visible=!u.original;zone.position.x=u.lane*1.23
  human.root.position.set(u.x,.035,u.z);ring.position.set(u.x,.051,u.z)
  human.root.rotation.y=u.refuge&&u.phase==='walk'&&u.p===101&&u.z>=mid?u.lane*pi/2:0
  const walk=u.phase==='walk'&&k!=='stop'&&!u.original&&!['lost','empty'].includes(k)
  human.pose(walk?'walk':'stand',u.t*4.65)
  for(const fn of sides)fn(u,k)
 }}
}
