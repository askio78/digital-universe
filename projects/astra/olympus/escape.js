import {traffic07} from './shaftTraffic.js'
import {axis07,elbow07,doors07} from './shaftLimits.js'
export const S=332.4,X=335.35,N=axis07,Z=elbow07,Y=4.6
export const base=[S,0,-23.95]
export const boxes={
 inletM:[335.5,-.10,-23.95,3,3.20,2.66],
 inletO:[337.5,-.10,-30.50,7,3.20,2.66],
 spur:[S,-.10,-28.82,3.2,3.20,6.56],
 near:[S,2.2,-23.95,3.2,7.8,3.20],
 turn:[X,Y-.10,-23.95,2.7,3.20,3.2],
 crown:[X,Y-.10,-16.6,2.7,3.20,11.50],
 far:[X,2.2,Z,3.2,7.8,3.20],
 land:[328.40,-.10,Z,10.70,3.20,2.55],
 elbow:[N,-.10,Z,3.2,3.20,3.2],
 exit:[N,-.10,-4.975,1.72,3.20,5.35]}
export const aft=[354.9,-.10,-21.26,2.14,3.20,2.82]
export const way=[[S,0,-23.95],[S,Y,-23.95],[X,Y,-23.95],[X,Y,Z],[X,0,Z],[N,0,Z],[N,0,0],[334,0,0],[334,0,.53]]
export const heads={
 M02:[[339.5,0,-23.95],[337,0,-23.95],[334,0,-23.95]],
 O2:[[347,0,-31],[347,0,-30.50],[341,0,-30.50],[338,0,-30.50],[S,0,-30.50]]}
export const pathFor=k=>heads[k].concat(way)
export const distance=(a,b)=>Math.hypot(...a.map((x,i)=>x-b[i]))
export const length=pts=>pts.slice(1).reduce((s,p,i)=>s+distance(pts[i],p),0)
export const limit=900
export const crewScenario=[
 ['O2','forgeWatch'],['M02','forgeMill'],['M02','forgeDuty'],['M02','shopWater'],
 ['O2','O2'],['M02','M02']]
// Sequential conservative service, one clear stretcher party per cycle.
export function rescue(q,interval=86,pace=.7){
 const fixed=length(pathFor('O2'))/pace+3*22+2*16+26
 return fixed+(q-1)*interval
}

// The port chart stays unchanged for the archived pre-048 design viewers.
export function connectRescue({add,link,line,axis}){
 line('M02',add('cm',337,-23.95),add('cm2',334,-23.95),add('cUp',S,-23.95))
 line('O2',add('co',347,-30.5),add('co1',341,-30.5),add('co2',338,-30.5),add('co3',S,-30.5),'cUp')
 link('cUp',add('cs1',S,-23.95,'skyway'),'cross',Y)
 line('cs1',add('cs2',X,-23.95,'skyway'),add('cs3',X,Z,'skyway'))
 link('cs3',add('cDown',X,Z),'cross',Y)
 line('cDown',add('cb',N,Z),add('cb1',N,-5.18),add('cb2',N,-2.32),axis(N))
}
const inRect=(x,z,a,b,c,d)=>x>=a&&x<=b&&z>=c&&z<=d
export const inBypass=p=>p.plane==='skyway'||p.plane==='axis'&&p.z< -1.2&&(
 inRect(p.x,p.z,330.8,337,-32.1,-22.35)||inRect(p.x,p.z,337,341,-31.83,-29.17)||
 inRect(p.x,p.z,319.85,336.95,-10.85,-7.65)||Math.abs(p.x-N)<.88&&p.z>=-9.25)
export function rescueWay(p,dc){
 const state={jam:false,span:true,manual:false,trip:null,elapsed:0,air:1800,call:false,doors:[0,0],passed:0}
 const traffic=traffic07(p,state)
 const near=(x,z,r=1.05)=>Math.hypot(p.x-x,p.z-z)<r
 const shaft=()=>near(S,-23.95)||near(X,Z)
 const closed=()=>state.jam||dc.s.id==='M02'
 const sealed=()=>closed()||!!dc.bypass?.locked||dc.s.id==='G01'
 const local=()=>!!state.trip||p.y===Y||!p.y&&inBypass({...p,plane:'axis'})
 function configure(jam,span=true,manual=false){
  if(state.trip||local()&&!span||!p.y&&(
   near(339.5,-20.5,1.02)||near(347,-27.5,1.02)))return false
  Object.assign(state,{jam,span,manual,call:jam&&!span})
  dc.s.revision++
  return true
 }
 function allowed(a,b){
  const between=(q,r,s)=>Math.min(q,r)<=s&&Math.max(q,r)>=s
  if(!state.span&&(a.plane==='skyway'||b.plane==='skyway'||inBypass(a)||inBypass(b)))return false
  if(a.plane!=='axis'||b.plane!=='axis')return true
  if(sealed()&&between(a.z,b.z,-20.5)&&Math.abs((a.x+b.x)/2-339.5)<2)return false
  if(closed()&&between(a.z,b.z,-27.5)&&Math.abs((a.x+b.x)/2-347)<2)return false
  return true
 }
 function ride(){
  if(traffic.s.active||state.trip||!shaft()||!state.span||![0,Y].includes(p.y))return false
  state.trip={from:p.y,to:p.y?0:Y,t:0,at:p.x}
  return true
 }
 function advance(dt,way,powered){
  const t=state.trip
  if(t&&(powered||state.manual)){
   t.t=Math.min(1,t.t+dt/(state.manual?16:6))
   p.y=p.target=t.from+(t.to-t.from)*t.t*t.t*(3-2*t.t)
   if(t.t>=1){p.y=p.target=t.to;state.trip=null;state.passed++}
  }
  if(state.call){state.elapsed+=dt;state.air=Math.max(0,state.air-dt)}
  const a=state.doors
  // The receiving lock only changes ends after the opposite leaf has seated.
  for(let i=0;i<2;i++){
   const v=doors07[i]
   if(traffic.s.frozen||!powered&&traffic.s.admitted)continue
   const walk=near(N,v,1.42)&&!p.y||traffic.request(i)
   const request=(state.convoy!=null?state.convoy===i+1:walk)&&!a[1-i]
   if(!request&&traffic.onLeaf(i))continue
   a[i]=Math.min(1,Math.max(0,a[i]+(request?1:-1)*dt*2))
  }
  if(sealed())way.doors[0]=0
  if(closed())way.doors[1]=0
 }
 function clear(x,z){
  if(!state.span)return false
  if(p.y===Y)return inRect(x,z,S-1,X+.88,-24.94,-23)||inRect(x,z,X-.82,X+.82,-24.5,Z+.97)
  if(p.y)return false
  if(inRect(x,z,N-.358,N+.358,Z,-1.14)){
   return doors07.every((v,i)=>Math.abs(z-v)>.36||state.doors[i]===1)
  }
  return inRect(x,z,S-.98,S+.98,-31.43,-22.99)||inRect(x,z,S,337.68,-24.79,-23.11)||
   inRect(x,z,S,341.77,-31.34,-29.66)||inRect(x,z,N-.96,X+.96,Z-.77,Z+.77)
 }
 const handles=()=>local()||!p.y&&Math.abs(p.x-N)<.86&&p.z<=0
 return {state,traffic,upper:()=>p.y===Y,advance,closed,configure,allowed,local,clear,handles,ride,shaft,sealed}
}
