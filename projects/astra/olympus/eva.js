// Hull coordinates in metres. Positive Z is port. Each vestibule has independent doors.
import {evaControl} from './evaControl.js'
import {cell03,limits03 as G} from './evaSeal.js'
export const PORT=161,INNER=26,OUTER=34.6
export const sites=[['龙骨',316,85],['动力舱',584,147],['舰尾',756,130],['舰首',52,136]]
export const nameOf=d=>d===1?'左舷 P01':'右舷 S01'
const clamp=(v,a,b)=>Math.max(a,Math.min(b,v))
const approach=(v,t,d)=>v+clamp(t-v,-d,d)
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
export function airlock(p,portRadius=()=>0,blocked=()=>false,isolated=()=>false,env={}){
 const chambers={1:cell03(),'-1':cell03()}
 const s={height:0,auto:false,flight:false,side:1,target:1,leg:'',blocked:false,site:0,tour:false,
  armed:false,t:0,serial:0,ticket:null,receipts:[],expired:false,spent:0,oxygen:0,exhaust:0,note:''}
 const ctrl=evaControl(p,s,chambers,{PORT,INNER,OUTER},blocked,isolated,env)
 for(const key of ['inner','outer','pressure','mode'])Object.defineProperty(s,key,{get:()=>chambers[s.side][key]})
 const v=[0,0,0]
 const near=()=>s.flight||(!p.y&&!p.target&&Math.abs(p.x-PORT)<3)
 const outside=()=>s.flight
 const moving=()=>s.auto||v.some(Math.abs)||Object.values(chambers).some(c=>!['ready','entry','vacuum'].includes(c.mode))
 // Keep ignition inhibited throughout depressurization and repressurization,
 // even when the exterior camera or another vestibule is selected.
 const exposed=()=>s.flight||s.auto||s.armed&&s.ticket?.out&&!s.ticket?.verified||Object.values(chambers).some(c=>
  c.outer>0||c.pressure<101||!['ready','entry','admit','shut'].includes(c.mode))
 function action(){return ctrl.authorize(s.side)}
 const cycle=ctrl.cycle
 function depart(){
  if(!s.ticket||!s.armed||!ctrl.open(s.side,'outer'))return false
  s.ticket.out=true;s.ticket.depart=s.t;s.flight=true
  chambers[s.side].request='receive'
  return true
 }
 function walk(dx,dz){
  if(s.flight||s.auto||p.y||p.target||!Number.isFinite(dx+dz))return
  const n=Math.max(1,Math.ceil(Math.hypot(dx,dz)/.05))
  function valid(x,z){
   const a=Math.abs(z)
   if(a<=1.2)return true
   const offset=Math.abs(x-PORT),c=chambers[Math.sign(z)]
   if(offset>G.lane)return false
   // Full walking step plus frame, not a point crossing at the eye.
   // An occupied threshold can retreat even after a proof is lost.
   for(const [z0,k] of [[INNER,'inner'],[OUTER,'outer']]){
    const gap=Math.abs(a-z0),prior=Math.abs(Math.abs(p.z)-z0)
    if(gap<G.threshold)return offset<=G.guide&&(ctrl.open(Math.sign(z),k)||
      c[k]===1&&prior<G.threshold&&gap>prior&&(a-z0)*(Math.abs(p.z)-z0)>=0||
      c[k]===1&&c.mode==='hold'&&a<Math.abs(p.z)&&Math.abs(p.z)>z0-G.threshold&&
       (k==='outer'?!c.inner&&c.pressure===0:!c.outer&&c.pressure===101))
   }
   if(a>OUTER&&(offset>G.guide||a>Math.abs(p.z)&&!ctrl.open(Math.sign(z),'outer')))return false
   return a<=36.1
  }
  for(let i=0;i<n;i++){
   if(valid(p.x+dx/n,p.z))p.x+=dx/n
   if(valid(p.x,p.z+dz/n))p.z+=dz/n
   if(Math.abs(p.z)>1.2)s.target=s.side=Math.sign(p.z)
   if(Math.abs(p.z)>=36){depart();break}
  }
 }
 function stop(){s.auto=false;s.tour=false;s.leg='';v.fill(0)}
 function enter(sheltered=false){
  if(!s.ticket||!sheltered&&!ctrl.open(s.target,'outer'))return false
  stop();s.flight=false;s.side=s.target;s.height=0
  Object.assign(s.ticket,{returned:true,arrive:s.t,to:s.side})
  chambers[s.side].request='receive';return true
 }
 function select(){
  if(!s.flight||s.auto||isolated(-s.target)||Math.hypot(s.height,p.z)<36)return false
  if(!ctrl.retarget(-s.target))return false
  s.target*=-1;return true
 }
 function guide(dt){
  const radius=Math.hypot(p.z,s.height),transit=Math.max(125,portRadius()+G.clear)
  const theta=Math.atan2(s.height,p.z)
  const goal=s.target===1?0:(theta<0?-Math.PI:Math.PI)
  const gap=goal-theta
  const stride=(distance)=>dt*clamp(distance*1.6,3,54)
  function radial(r,a){p.z=r*Math.cos(a);s.height=r*Math.sin(a)}
  // The X161 apron is a radial channel until even the boot pack
  // has cleared the hull. Never sidestep or orbit in that channel.
  if(radius<G.turn-1e-8&&(s.tour||Math.abs(gap)>.0001||Math.abs(p.x-PORT)>.01)){
   s.leg='沿径向退出'
   radial(Math.min(G.turn,radius+dt*1.4),theta);return
  }
  if(s.tour){
   const [label,x,target]=sites[s.site],r=Math.max(target,clearance(x,portRadius()))
   s.leg='前往'+label
   if(Math.abs(p.x-x)>.01){
    if(radius<transit-1e-8)radial(Math.min(transit,radius+dt*32),theta)
    else p.x=approach(p.x,x,stride(Math.abs(p.x-x)))
   }else{
    radial(approach(radius,r,stride(Math.abs(r-radius))),theta)
    if(Math.abs(radius-r)<.05){stop();s.site=(s.site+1)%sites.length}
   }
   return
  }
  if(Math.abs(p.x-PORT)>.01&&radius<transit-1e-8){
   s.leg='远离舰体'
   radial(Math.min(transit,radius+dt*32),theta)
  }else if(Math.abs(p.x-PORT)>.01){
   s.leg='沿舰轴返航'
   p.x=approach(p.x,PORT,stride(Math.abs(p.x-PORT)))
  }else if(Math.abs(gap)>.0001){
   s.leg='绕行至目标舷'
   const speed=Math.min(stride(Math.abs(gap)*radius),dt*16)
   radial(radius,approach(theta,goal,speed/radius))
  }else{
   // If protection trips after the centre has passed the outer
   // sill, finish clearing inward. No crossing of a closed leaf.
   const sheltered=radius<OUTER&&Math.abs(s.height)<.1
   const ready=sheltered||ctrl.open(s.target,'outer')
   s.leg=ready?'对准入口':'等待外门开启'
   const next=approach(radius,ready?30:40,Math.min(stride(radius-30),radius<41?dt*2.4:Math.max(dt*2.4,radius-41)))
   radial(next,goal)
   if(next<=30.05&&ready)enter(sheltered)
  }
 }
 function fly(dt,axes,boost){
  if(!s.flight||!(dt>0&&Number.isFinite(dt)))return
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
   const distance=(x)=>Math.max(clearance(x,keep)+(x< -3||x>683?0:G.clear),x>=148&&x<185?G.turn:0)
   if(Math.hypot(p.z,s.height)>=distance(x))p.x=x
   else {s.blocked=true;v[0]=0}
   const h=clamp(s.height+v[1]*dt/n,-520,520),z=clamp(p.z+v[2]*dt/n,-520,520)
   const r=Math.hypot(z,h),limit=distance(p.x)
   if(r<limit){
    const aligned=Math.abs(p.x-PORT)<=G.guide&&Math.sign(z)===s.target&&ctrl.open(s.target,'outer')
    if(aligned&&Math.abs(h)<.09&&r<36){
     p.z=z;enter();return
    }
    if(Math.abs(p.x-PORT)<=G.guide&&Math.abs(s.height)<.09&&Math.abs(p.z)<limit+.001){
     s.blocked=!!(v[0]||v[1]);v[0]=v[1]=0;s.height=approach(s.height,0,dt/n)
     p.z=Math.sign(p.z)*Math.max(36,Math.abs(z))
     continue
    }
    s.blocked=true
    if(!r)continue
    const f=(limit+.001)/r
    p.z=z*f;s.height=h*f
   }else{p.z=z;s.height=h}
  }
 }
 return {s,chambers,near,outside,exposed,action,moving,cycle,walk,fly,select,stop,dark:cycle,...ctrl}
}
