// A traversal replaces the actual three consecutive graph edges. The point
// with |Z|=4.40 remains a route reference. Docking uses the built car centre.
import {bound06 as unit,seconds06,motion06} from './liftLimits.js'
const lerp=(a,b,t)=>a+(b-a)*unit(t)
const smooth=t=>t*t*(3-2*t)
const ramp=t=>t<.1?t*t/.18:t>.9?1-(1-t)**2/.18:(t-.05)/.9
function follow(path,u){
 const lengths=path.slice(1).map(([x,z],i)=>Math.hypot(x-path[i][0],z-path[i][1]))
 let remaining=unit(u)*lengths.reduce((a,b)=>a+b,0)
 for(const [i,n] of lengths.entries()){
  if(remaining<=n&&n>0)return path[i].map((v,j)=>lerp(v,path[i+1][j],remaining/n))
  remaining-=n
 }
 return path.at(-1)
}
export function append06(legs,i,add){
 const seq=legs.slice(i,i+3),[first,lift,last]=seq
 const rev=lift.a.plane==='axis',m=(rev?lift.b:lift.a).dock06
 const bridge=rev?last:first,axis=rev?first:last
 if(!m||first.kind!=='walk'||last?.kind!=='walk'||first.b!==lift.a||lift.b!==last.a||
    (rev?axis.a:axis.b).z!==0||(rev?bridge.b:bridge.a).x!==m.x)throw Error('06 · 梯前与接收位必须连续')
 const end=Math.abs((rev?bridge.b:bridge.a).z)
 const dir=Math.sign((rev?legs[i-1]?.a:legs[i+3]?.b)?.x-m.x)||-1
 const spec={m,rev,end,dir,seq}
 const steps=[
  ['bridge','进入独占人员桥','离开独占人员桥',(end-m.center-5.55)/.625,bridge],
  ['swap','停车 · 端握换侧握','停车 · 恢复端握',5,bridge],
  ['roll','双侧握 · 进梯','双侧握 · 出梯',14,bridge],
  ['secure','核两端扣锁','停稳解锁',2,bridge],
  ['gateOut','机库端闭锁','机库端开门',1,bridge],
  ['drive','双锁下行','双锁上行',seconds06(m.y),lift],
  ['gateIn','主轴端开门','主轴端闭锁',1,axis],
  ['lead','G04 先出接应','G04 后入复核',9,axis],
  ['guide','导向车单独出梯','导向车单独入梯',11,axis],
  ['rear','G07 后出复核','G07 先入接应',9,axis],
  ['turn','主轴回转 · 恢复端握','驻车对正导轨',6,axis]
 ]
 if(rev)steps.reverse()
 for(const [action,fwd,back,seconds,edge] of steps){
  if(!(seconds>0))throw Error('06 · 缺少停车与换握位')
  add(action==='drive'?'ride':action==='secure'&&!rev||action==='lead'&&rev?'lock':'transfer',
   '06 · '+(rev?back:fwd),seconds,edge,{spec06:spec,action,index:m.i})
 }
}
const before=['bridge','swap','roll','secure','gateOut']
const inside=['gateIn','lead','guide','rear','turn']
// Independent anchors, including the walk around each bed corner and a
// stationary handoff before the pivot. No extra passenger in the doorway.
export function pose06(e,f,emergency){
 const {m,rev,end,dir}=e.spec06,{d,x,center:c}=m,a=e.action,t=rev?1-f:f
 const outer=before.includes(a),k=inside.indexOf(a)
 const lerpStep=name=>a===name?ramp(t):+(k>inside.indexOf(name))
 const ride=motion06(m.y,0,t*e.time,e.time)
 let y=outer?m.y:a==='drive'?ride.y:0
 let gate=a==='drive'?0:a==='gateOut'?1-t:a==='gateIn'?t:1
 if(emergency&&a==='drive'){y=emergency.y;gate=0}
 const exit=lerpStep('guide'),approach=a==='bridge'?lerp(end,c+5.55,ramp(t)):c+5.55
 const z=outer?(a==='roll'?lerp(approach,c,ramp(t)):['secure','gateOut'].includes(a)?c:approach):c*(1-exit)
 const turn=a==='turn'?smooth(unit(t*1.5)):0,away=a==='turn'?smooth(unit(t*3-2)):0
 const u=a==='bridge'?0:a==='swap'?smooth(t):1
 const angle=-d*Math.PI/2+d*dir*turn*Math.PI/2
 const team=[-1,1].map(b=>{
  let X,Z
  if(outer||a==='drive'){
   const p=follow([[0,1.42],[.77,1.42],[.78,1.16],[.725,0]],u)
   X=p[0];Z=z+b*p[1]
  }else{
   const path=b<0?[[.725,c],[.75,c-.91],[.62,c-1.29],[.46,c-1.56],[.46,1.6],[1.69,1.19],[1.69,0]]:
    [[.725,c],[.56,c-.95],[.45,2.03],[.61,1.61],[1.69,1.19],[1.69,0]]
   ;[X,Z]=follow(path,lerpStep(b<0?'lead':'rear'))
   X-=.27*away
  }
  return [x-dir*b*X,d*Z]
 })
 const side=a==='turn'?0:u
 return {x,y,z:z*d,team,angle,side,plane:y===m.y?m.plane:'axis',gate,spec06:e.spec06,action:a,
  locked:['drive','gateIn','gateOut','lead'].includes(a)||a==='secure'&&t>=.5,
  speed:a==='drive'?(emergency?.speed??ride.speed*(rev?-1:1)):0,
  grip06:a==='bridge'||a==='turn'&&t>=1||a==='swap'&&!u?'end':
    ['roll','secure','gateOut','gateIn','drive'].includes(a)||a==='swap'&&u===1?'side':'',
  walking:['bridge','roll','swap'].includes(a)?[0,1]:a==='lead'?[0]:a==='rear'?[1]:a==='turn'&&t>2/3?[0,1]:[]}
}
