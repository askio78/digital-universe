// All dimensions use hull metres. The cab and sliding doors share this state.
export const X=100,Z=4.5,TOP=30
// Shared footprints for the chair, projection pedestal and instruments.
export const furniture=[
 [91,0,1.22,1.38],[86,0,1.95,2.9],
 ...[-1,1].flatMap(d=>[[87,d*5,3.6,1.3],[92,d*5,3.6,1.3]])
]
export function onBridge(s){return s.y===TOP&&(s.z<=1.2||s.x<97.6)}
function clear(x,z){
 return x>=79.6&&x<=101.5&&Math.abs(z)<=8.55&&(x<97.6||z<=1.2&&z>=-2.1)&&
  furniture.every(([cx,cz,l,w])=>Math.abs(x-cx)>l/2+.32||Math.abs(z-cz)>w/2+.32)
}
export function liftState(failed=()=>false,side=()=>false,blocked=()=>false){
 const s={x:X,z:-.88,y:0,target:0,open:0,want:0}
 let cabY=0,call=null,deck=null
 const away=()=>cabY!==s.y
 const calling=()=>call!==null
 const cabin=()=>({y:cabY,open:s.open,target:call??s.target})
 const inside=()=>near()&&!onBridge(s)&&s.z>=3.05
 const near=()=>Math.abs(s.x-X)<3.1
 const inDoor=()=>near()&&!onBridge(s)&&s.z>1.2&&s.z<3.05
 // A reservation spans approach, door sweep, ride and disembarkation.
 // This never moves the player. The same motor lowers an empty car for a call.
 let owner=null
 const reserved=()=>owner!==null
 function passage(a,n,to,e,dt){
  const ride=e.kind==='lift',floor=n.plane==='bridge'?TOP:0
  const leaving=['bridgeCar','l01'].includes(n.id)&&!ride
  if(!owner){
   if(inside()||inDoor()||s.y!==s.target||calling()||failed())return 0
   owner=a
  }
  if(owner!==a||inside()||inDoor())return 0
  if(!ride){
   if(calling())return 0
   if(cabY!==floor){s.want=0;call=floor;return 0}
   s.want=1
   if(s.open!==1)return 0
   if(leaving&&e.t+dt>=e.total){owner=null;s.want=0}
   return dt
  }
  if(cabY===floor&&!calling()){
   if(failed())return 0
   s.want=0;call=TOP-floor
  }
  // Interpolate the crew model from the actual car encoder, never a second clock.
  return Math.max(0,e.total*Math.abs(cabY-floor)/TOP-e.t)
 }
 function door(){
  if(owner||s.y!==s.target||!near()||calling())return
  if(away()){
   if(!failed()&&(s.y===0||s.y===TOP)){s.want=0;call=s.y}
   return
  }
  s.want=inDoor()?1:1-s.want
 }
 function ride(){
  if(owner||calling()||away()||failed()||!inside()||s.y!==s.target)return
  s.want=0;s.target=s.y?0:TOP
 }
 function step(dt,dx,dz){
  // Substep to keep sprinting and low frame rates from tunnelling through jambs.
  const n=Math.max(1,Math.ceil(Math.hypot(dx,dz)/.045))
  for(let i=0;i<n;i++){
   if(inDoor())s.want=1
   s.open+=Math.sign(s.want-s.open)*Math.min(Math.abs(s.want-s.open),dt*1.3/n)
   if(!s.open&&calling()){
    cabY+=Math.sign(call-cabY)*Math.min(Math.abs(call-cabY),dt*6/n)
    if(cabY===call){call=null;s.want=Number(cabY===s.y&&near()&&!failed())}
   }else if(!s.open&&s.y!==s.target&&s.z>=3.05){
    s.y+=Math.sign(s.target-s.y)*Math.min(Math.abs(s.target-s.y),dt*6/n)
    cabY=s.y
    if(s.y===TOP)s.want=1
   }
   function valid(x,z){
    if(s.y===TOP&&s.target===TOP){
     if(deck?deck(x,z):clear(x,z))return true
     if(x<97.816||z<=1.2)return false
    }
    if(!s.y&&!s.target&&blocked(x,z))return false
    if(!s.y&&!s.target&&side(x,z))return true
    if((owner||failed())&&s.z<=1.2&&z>1.2)return false
    if(z<=1.2)return !s.y&&x>=96.6&&x<=527.4&&z>=-1.2
    if(z>=3.05)return Math.abs(x-X)<=1.48&&z<=5.94
    return !away()&&!calling()&&s.target===s.y&&Math.abs(x-X)<=s.open*.9-.34
   }
   if(valid(s.x+dx/n,s.z))s.x+=dx/n
   if(valid(s.x,s.z+dz/n))s.z+=dz/n
  }
 }
 return {s,deck:f=>{deck=f},calling,cabin,reserved,passage,owns:a=>a===owner,away,near,inside,inDoor,door,ride,step}
}
