// Same local datum as D++ geometry. u = -hull Z, v = hull X - 79.
// One set of dimensions for steelwork, steps, handrails, seats and movement.
import {seats} from '../reviews/flagship-208/design.js'
export const width=5.60,outer=7.24,forward=2.20,foreEdge=5.38,helm=12.00
export const ramp={u:6.42,w:1.64,start:4.30,end:14.50,low:-.85,high:0}
export const cross={half:3.9,front:.45,back:forward,from:-.85,to:-1.5}
export const aftStair={u:4.70,w:1.60,start:helm,end:13.70,low:-.85,high:0,n:5}
export const midStair={u:0,w:1.72,start:5.15,end:6.35,low:-1.5,high:-.85,n:4}
export const table={v:9.98,scale:.655}
export const rim=4.51,turn=3.09
export const radius=.30
// Shallow the consoles, narrowing the flight and wing consoles. All chair,
// crew, command-console and eye dimensions are retained.
export const stations=seats('D').map(r=>{
 const i=r.i,side=Math.sign(r.x)
 const half=i<4?Math.min(i,3-i):i<10?Math.min(i,13-i):Math.min(i,23-i)
 const pos={
  0:[2.96,4.58,.158],1:[1.53,4.72,.088],
  4:[4.65,7.65,.105],5:[3.15,7.68,.076],6:[1.65,7.74,.05],
  10:[3.70,10.48,.14],11:[2.23,10.52,.093]
 }[half]
 if(i<14){r.x=pos[0]*side;r.z=pos[1];r.yaw=pos[2]*side}
 return {...r,span:i<4?.91:i>=10&&i<14?.94:1,depth:i<14?.91:1}
})
export const offset=(p,x,z)=>[p.x+x*Math.cos(p.yaw)+z*Math.sin(p.yaw),p.z+z*Math.cos(p.yaw)-x*Math.sin(p.yaw)]
const unit=s=>Math.min(1,Math.max(0,s))
function stairs(s,v,eye){
 const i=s.n*(v-s.start)/(s.end-s.start)
 // The feet sit on the tread. Only the first-person eye is eased over the nose.
 const t=unit((eye?i+.5:Math.floor(i+1e-8)+1)/s.n)
 return s.low+(s.high-s.low)*t
}
export function surfaceLevel(u,v,eye=false){
 const x=Math.abs(u)
 if(v>=ramp.end)return 0
 if(x>=width)return ramp.low*unit((ramp.end-v)/(ramp.end-ramp.start))
 if(v<forward)return cross.from+(cross.to-cross.from)*unit((u+cross.half)/(2*cross.half))
 if(v>=aftStair.end)return 0
 if(v>=helm&&x<aftStair.u-aftStair.w/2)return 0
 if(Math.abs(x-aftStair.u)<=aftStair.w/2&&v>=aftStair.start-.17)return stairs(aftStair,v,eye)
 if(x<=midStair.w/2&&v>=midStair.start-.15&&v<=midStair.end)return stairs(midStair,v,eye)
 if(v>=foreEdge||x>=rim&&(u<0||v>=turn))return -.85
 return -1.50
}
// Railing centrelines. Include the end posts, never extend an invisible wall
// past them. Side stair top and bottom remain clear between their end posts.
export const rails=[]
function guard(x,z,a,b,h=.84,base=0,rise=base){
 rails.push({p:[x,base,z],q:[a,rise,b],h})
}
for(const s of [-1,1]){
 guard(s*7.22,.57,s*7.22,ramp.start,.86,-.85)
 for(const u of [5.60,7.22])guard(s*u,ramp.start,s*u,ramp.end,.85,-.85,0)
 guard(s*rim,s<0?forward:turn,s*rim,foreEdge,.81,-.85)
 guard(s*midStair.w/2,foreEdge,s*rim,foreEdge,.74,-.85)
 for(const t of [aftStair,midStair]){
  for(const edge of t.u?[-1,1]:[1]){
   const u=s*(t.u+edge*t.w/2)
   guard(u,t.start,u,t.end,.83,t.low+.14,t.high)
  }
 }
}
guard(-3.9,helm,3.9,helm,.79)
guard(-cross.half,forward,cross.half,forward,.76,-.85,-1.5)
guard(-rim,forward,-cross.half,forward,.76,-.85)
guard(5.60,.55,5.60,turn,.73,-.85)
guard(rim,turn,width,turn,.73,-.85)
const bars=rails.map(({p:[x,,z],q:[u,,v]})=>[Math.min(x,u),Math.max(x,u),Math.min(z,v),Math.max(z,v)])
const furniture=stations.map(p=>({...p,c:Math.cos(p.yaw),s:Math.sin(p.yaw)}))
function touches(x,z,x0,x1,z0,z1,r){
 const a=Math.max(x0-x,0,x-x1),b=Math.max(z0-z,0,z-z1)
 return a*a+b*b<r*r
}
export function clearFloor(u,v){
 const x=Math.abs(u)
 if(v<.82||x>outer-radius-.06)return false
 // The recessed PM-E face sits just forward of the aft pressure wall.
 if(v>15.18&&touches(u,v,-4.03,-2.81,15.49,15.58,radius+.009))return false
 // Glass, the centre plinth, armrests and the railings have different envelopes.
 for(const [a,b,c,d] of bars)if(touches(u,v,a,b,c,d,radius+.056))return false
 if(u*u+(v-table.v)**2<(table.scale*.76+radius+.015)**2)return false
 // The pair of flight seats shares a central service pedestal.
 if(touches(x,v,2.09,2.41,4.00,5.23,radius))return false
 for(const p of furniture){
  const dx=u-p.x,dz=v-p.z
  if(Math.abs(dx)>1.65||dz>1.2||dz< -2.1)continue
  const a=p.c*dx-p.s*dz,b=p.s*dx+p.c*dz
  if(touches(a,b,-.737*p.span,.737*p.span,-1.35*p.depth,-.438*p.depth,radius))return false
  const chair=p.i>=14?.646:.395
  if(touches(a,b,-chair,chair,-.45,.48,radius))return false
 }
 return true
}
