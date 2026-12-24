// Hull coordinates in metres. Positive Z is port. Each vestibule has independent doors.
export const PORT=161,INNER=26,OUTER=34.6
export const sites=[['龙骨',316,85],['动力舱',584,147],['舰尾',756,130],['舰首',52,136]]
export const nameOf=d=>d===1?'左舷 P01':'右舷 S01'
const clamp=(v,a,b)=>Math.max(a,Math.min(b,v))
const approach=(v,t,d)=>v+clamp(t-v,-d,d)
const chamber=()=>({inner:0,outer:0,pressure:101,mode:'ready'})
function cycleDoor(c,dt){
 const move=(key,end,next,rate=1.2)=>{
  c[key]=approach(c[key],end,dt*rate)
  if(c[key]===end)c.mode=next
 }
 switch(c.mode){
  case 'admit':move('inner',1,'entry');break
  case 'shut':move('inner',0,'ready');break
  case 'sealIn':move('inner',0,'pump');break
  case 'pump':move('pressure',0,'release',38);break
  case 'release':move('outer',1,'vacuum');break
  case 'sealOut':move('outer',0,'fill');break
  case 'fill':move('pressure',101,'admit',38);break
  case 'park':move('outer',0,'restore');break
  case 'restore':move('pressure',101,'ready',38);break
 }
}
// Conservative swept volumes protect the rotating spokes and interchangeable K1 modules.
export function clearance(x,harbour=0){
 if(x< -3||x>683)return 0
 if(Math.abs(x-201)<=16||Math.abs(x-431)<=16)return 109
 if(x>=148&&x<185)return 36
 if(x<148)return x<60?25:54
 if(x>447)return 66
 if(Math.abs(x-316)<=64)return Math.max(70,harbour)
 return 70
}
export function airlock(p,portRadius=()=>0,blocked=()=>false,isolated=()=>false){
 const chambers={1:chamber(),'-1':chamber()}
 const s={height:0,auto:false,flight:false,side:1,target:1,leg:'',blocked:false,site:0,tour:false}
 for(const key of ['inner','outer','pressure','mode'])Object.defineProperty(s,key,{get:()=>chambers[s.side][key]})
 const v=[0,0,0]
 const near=()=>s.flight||(!p.y&&!p.target&&Math.abs(p.x-PORT)<3)
 const outside=()=>s.flight
 const moving=()=>s.auto||v.some(Math.abs)||Object.values(chambers).some(c=>!['ready','entry','vacuum'].includes(c.mode))
 // Keep ignition inhibited throughout depressurization and repressurization,
 // even when the exterior camera or another vestibule is selected.
 const exposed=()=>s.flight||s.auto||Object.values(chambers).some(c=>
  c.outer>0||c.pressure<101||!['ready','entry','admit','shut'].includes(c.mode))
 function action(){
  if(!near()||s.auto||s.flight)return
  const c=chambers[s.side],z=p.z*s.side
  if(!isolated(s.side)&&z>=INNER-3&&z<INNER-.5&&c.mode==='ready')c.mode='admit'
  else if(z>INNER+.5&&z<OUTER-.5){
   if(c.mode==='entry'&&!blocked())c.mode='sealIn'
   else if(c.mode==='vacuum')c.mode='sealOut'
  }
 }
 function cycle(dt){
  for(const d of [1,-1]){
   const c=chambers[d]
   cycleDoor(c,dt)
   const here=!s.flight&&Math.abs(p.x-PORT)<3&&p.z*d>INNER-4
   if(c.mode==='entry'&&!here)c.mode='shut'
   if(s.flight&&s.target===d&&!isolated(d)&&c.mode==='ready')c.mode='pump'
   if(c.mode==='vacuum'&&!here&&(!s.flight||s.target!==d))c.mode='park'
  }
 }
 function walk(dx,dz){
  const n=Math.max(1,Math.ceil(Math.hypot(dx,dz)/.05))
  function valid(x,z){
   const a=Math.abs(z)
   if(a<=1.2)return true
   const offset=Math.abs(x-PORT),c=chambers[Math.sign(z)]
   if(offset>1.16)return false
   if(Math.abs(a-INNER)<.53)return offset<.46&&c.mode==='entry'&&c.inner===1
   if(Math.abs(a-OUTER)<.53)return offset<.46&&c.mode==='vacuum'
   return a<=36.1
  }
  for(let i=0;i<n;i++){
   if(valid(p.x+dx/n,p.z))p.x+=dx/n
   if(valid(p.x,p.z+dz/n))p.z+=dz/n
   if(Math.abs(p.z)>1.2)s.target=s.side=Math.sign(p.z)
   if(Math.abs(p.z)>=36){s.flight=true;break}
  }
 }
 function stop(){s.auto=false;s.tour=false;s.leg='';v.fill(0)}
 function enter(){
  stop();s.flight=false;s.side=s.target;s.height=0
 }
 function select(){
  if(!s.flight||s.auto||isolated(-s.target))return
  s.target*=-1
 }
 function guide(dt){
  const radius=Math.hypot(p.z,s.height),transit=Math.max(125,portRadius())
  const theta=Math.atan2(s.height,p.z)
  const goal=s.target===1?0:(theta<0?-Math.PI:Math.PI)
  const gap=goal-theta
  const stride=(distance)=>dt*clamp(distance*1.6,3,54)
  function radial(r,a){p.z=r*Math.cos(a);s.height=r*Math.sin(a)}
  if(s.tour){
   const [label,x,target]=sites[s.site],r=Math.max(target,clearance(x,portRadius()))
   s.leg='前往'+label
   if(Math.abs(p.x-x)>.01){
    if(radius<transit)radial(Math.min(transit,radius+dt*32),theta)
    else p.x=approach(p.x,x,stride(Math.abs(p.x-x)))
   }else{
    radial(approach(radius,r,stride(Math.abs(r-radius))),theta)
    if(Math.abs(radius-r)<.05){stop();s.site=(s.site+1)%sites.length}
   }
   return
  }
  if(Math.abs(p.x-PORT)>.01&&radius<transit){
   s.leg='远离舰体'
   radial(Math.min(transit,radius+dt*32),theta)
  }else if(Math.abs(p.x-PORT)>.01){
   s.leg='沿舰轴返航'
   p.x=approach(p.x,PORT,stride(Math.abs(p.x-PORT)))
  }else if(Math.abs(gap)>.0001){
   s.leg='绕行至目标舷'
   const r=Math.max(36,radius)
   radial(r,approach(theta,goal,stride(Math.abs(gap)*r)/r))
  }else{
   const ready=chambers[s.target].mode==='vacuum'
   s.leg=ready?'对准入口':'等待外门开启'
   const next=approach(radius,ready?30:40,stride(radius-30))
   radial(next,goal)
   if(next<=30.05&&ready)enter()
  }
 }
 function fly(dt,axes,boost){
  s.blocked=false
  if(s.auto){v.fill(0);guide(dt);return}
  const keep=portRadius()
  const k=(boost?54:2.6)/Math.max(1,Math.hypot(...axes))
  for(let i=0;i<3;i++){
   v[i]+=(axes[i]*k-v[i])*(1-Math.exp(-dt*5))
   if(Math.abs(v[i])<.01)v[i]=0
  }
  const n=Math.max(1,Math.ceil(dt*Math.hypot(...v)/.25))
  for(let i=0;i<n;i++){
   const x=clamp(p.x+v[0]*dt/n,-240,920)
   if(Math.hypot(p.z,s.height)>=clearance(x,keep))p.x=x
   else {s.blocked=true;v[0]=0}
   const h=clamp(s.height+v[1]*dt/n,-520,520),z=clamp(p.z+v[2]*dt/n,-520,520)
   const r=Math.hypot(z,h),limit=clearance(p.x,keep)
   if(r<limit){
    if(Math.abs(p.x-PORT)<.46&&Math.abs(h)<.18&&Math.sign(z)===s.target&&chambers[s.target].mode==='vacuum'){
     p.z=z;enter();return
    }
    s.blocked=true
    const f=(limit+.001)/r
    p.z=z*f;s.height=h*f
   }else{p.z=z;s.height=h}
  }
 }
 return {s,chambers,near,outside,exposed,action,moving,cycle,walk,fly,select,stop}
}
