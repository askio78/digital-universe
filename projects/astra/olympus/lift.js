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
 let cabY=0,call=null
 const away=()=>cabY!==s.y
 const calling=()=>call!==null
 const cabin=()=>({y:cabY,open:s.open,target:call??s.target})
 const inside=()=>near()&&!onBridge(s)&&s.z>=3.05
 const near=()=>Math.abs(s.x-X)<3.1
 const inDoor=()=>near()&&!onBridge(s)&&s.z>1.2&&s.z<3.05
 function door(){
  if(s.y!==s.target||!near()||calling())return
  if(away()){
   if(!failed()&&(s.y===0||s.y===TOP)){s.want=0;call=s.y}
   return
  }
  s.want=inDoor()?1:1-s.want
 }
 function ride(){
  if(calling()||away()||failed()||!inside()||s.y!==s.target)return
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
     if(clear(x,z))return true
     if(x<97.6||z<=1.2)return false
    }
    if(!s.y&&!s.target&&blocked(x,z))return false
    if(!s.y&&!s.target&&side(x,z))return true
    if(failed()&&s.z<=1.2&&z>1.2)return false
    if(z<=1.2)return !s.y&&x>=96.6&&x<=527.4&&z>=-1.2
    if(z>=3.05)return Math.abs(x-X)<=1.48&&z<=5.94
    return !away()&&!calling()&&s.target===s.y&&Math.abs(x-X)<=s.open*.9-.34
   }
   if(valid(s.x+dx/n,s.z))s.x+=dx/n
   if(valid(s.x,s.z+dz/n))s.z+=dz/n
  }
 }
 return {s,calling,cabin,away,near,inside,inDoor,door,ride,step}
}
