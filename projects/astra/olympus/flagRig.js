import {T,box,group,tube,ball,pane,pack,nameplate,both,pi,ink,slate,steel,edge,navy,alu,cyan,orange,green,red,ice,yellow,dark,honey,beam,pipe,luminous} from './flagFrame.js'
import {grade02 as G} from './foreCustody.js'
import {gate} from './flagSpec.js'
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
 for(let j=0;j<2;j++){
  const x=X(3.05+j*2.28)
  box(f,ink,x,.32,mid+.71,.79,.53,.56)
  box(f,0x477a78,x,.61,mid+.71,.78,.077,.563)
  box(f,0x427371,x,.98,mid+.976,.78,.67,.107)
  for(const s of both)box(f,alu,x+s*.226,.986,mid+.909,.043,.692,.039)
 }
 nameplate(f,d<0?'P    /    REFUGE':'S    /    REFUGE',X(4.35),1.51,mid+.989,2.40,.341,lamp,0,pi)
 nameplate(f,'HOLD',X(4.19),.035,mid-1.006,1.54,.234,lamp,-pi/2)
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
  const active=-d===u.d
  a(active?u.entry:0);b(active?u.exit:0)
  sidemen.forEach((v,i)=>v.position.set(d*2.44,0,mid+both[i]*(.273+(active?u.side:0)*.566)))
 }
}

export function liveLock(parent,l,index,section=false){
 // A positive hull Z is a negative local X after the quarter turn.
 const d=-l.d
 parent.position.set(79,28.3,0);parent.rotation.y=pi/2
 const fixed=group(parent),drive=lane(parent,d)
 if(!index)box(fixed,navy,0,1.62,mid,.16,3.24,2.89)
 if(!section)box(fixed,slate,4.46*d,2.82,mid,8.76,1.02,2.90)
 if(!section)for(const z of [16.06,18.02])for(const x of [1.2,4.3]){
  box(fixed,ink,x*d,2.288,z,1.48,.056,.19)
  box(fixed,ice,x*d,2.252,z,1.36,.031,.105,true)
 }
 for(const x of [.62,4.19]){
  for(const s of both)box(fixed,green,x*d+s*(x>1?.88:.39),.031,mid,.025,.012,1.8,true)
 }
 for(const z of [15.02,15.29,16.03,16.36,17.76,18.05,18.77]){
  const x=d*.62
  for(const s of both)beam(fixed,[x,.021,z+.071],[x+s*.128,.021,z-.014],.019,.034,z<near?orange:cyan,true)
 }
 // The two side wells turn outboard before running aft. Fixed rails
 // and the translating pod share the exact carrier route in hull space.
 const tracks=group(parent),pod=group(parent)
 tracks.rotation.y=pod.rotation.y=-pi/2
 tracks.position.set(0,-28.3,-79)
 for(let j=1;j<l.path.length;j++){
  const a=l.path[j-1],b=l.path[j]
  for(const s of both){
   const off=a[0]===b[0]?[s*G.rail,0,0]:[0,0,s*G.rail]
   // Stop short of the perpendicular bogie sweep at each transfer.
   const ends=[a,b].map((p,i)=>p.map((v,k)=>v+off[k]+Math.sign((i?a:b)[k]-v)*(k===1&&v===a[k]?2.13:G.trim)))
   tube(tracks,slate,...ends,G.railRadius)
   tube(tracks,cyan,...ends.map(p=>p.map((v,k)=>v+off[k]*.095)),.017,true)
  }
 }
 const panes=[]
 for(const s of both){
  const x=l.stop+1.23
  box(tracks,green,x,-1.675,-l.d*.58+s*.41,.81,.016,.025,true)
  box(tracks,orange,x+s*.396,-1.675,-l.d*.58,.025,.016,.80,true)
  box(pod,slate,0,s*1.09-.52,0,1.28,.14,1.28)
  box(pod,steel,-.604,-.51,s*.565,.102,2.12,.12)
  box(pod,steel,.604,-.51,s*.565,.102,2.12,.12)
  box(pod,cyan,s*.632,-.51,.566,.028,1.89,.045,true)
  panes.push(box(pod,pane(0x99e4ff,.15),0,-.52,s*.59,1.18,2,.04))
  box(pod,pane(0x99e4ff,.15),s*.59,-.52,0,.04,2,1.18)
 }
 pack(tracks);pack(fixed);pack(pod)
 const covers=both.map(s=>box(parent,slate,d*4.19+s*.425,-.119,mid,.85,.19,1.70))
 const status=box(parent,green,d*4.19,1.98,mid+.86,1.91,.041,.054,true)
 status.material=status.material.clone()
 const update=(sample=l)=>{
  const l=sample
  drive(l)
  const hatch=l.ticket&&l.at[1]>27.1
  covers.forEach((v,j)=>{v.position.x=d*4.19+both[j]*(hatch?1.29:.425);v.position.y=hatch?-.32:-.119})
  pod.visible=!!l.ticket
  // The two sliding panes pocket into the headrail at the flush end
  // station. The cleared through-opening remains while retracting.
  const leaving=l.ticket?.state==='return'&&Math.abs(l.at[2])<1.21
  for(const m of panes)m.visible=!leaving
  pod.position.set(-l.at[2],l.at[1]-28.3+G.eye,l.at[0]-79)
  status.material.color.setHex(!l.valid||l.expired||l.ticket?.reason||!l.receiver.signal?red:l.cut||l.locked||l.ticket?.state==='arrived'?orange:green)
 }
 return Object.assign(update,{pod,tracks,covers})
}
