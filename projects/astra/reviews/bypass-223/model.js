// Distance is in metres along continuous passage polylines. Editorial time
// deliberately stretches the locks and compresses the long, clear straights.
export const clamp=(n,a=0,b=1)=>Math.max(a,Math.min(b,n))
export const gap=1.65
export const allowance={person:.90,edge:.10,cart:1.24,length:1.64}
export function measure(car,opening){
 const pair=allowance.person+car+3*allowance.edge
 return {pair,slack:opening-pair,single:opening-Math.max(allowance.person,car)-2*allowance.edge}
}
const dist=(a,b)=>Math.hypot(a[0]-b[0],a[1]-b[1])
export function path(points){
 const legs=[]
 let length=0
 for(let i=1;i<points.length;i++){
  const [x,z]=points[i-1], [u,v]=points[i],len=dist(points[i-1],points[i])
  if(len===0)continue
  legs.push({x,z,dx:(u-x)/len,dz:(v-z)/len,start:length,end:length+len});length+=len
 }
 function at(d){
  const l=legs.find(a=>a.end>=d)||legs.at(-1),s=Math.min(d,length)-l.start
  return [l.x+l.dx*s,l.z+l.dz*s]
 }
 function pose(s){
  const [x,z]=at(s),a=at(s-.38),b=at(Math.min(length,s+.38))
  return {x,z,s,yaw:Math.atan2(b[0]-a[0],b[1]-a[1])}
 }
 return {points,length,legs,pose,at}
}
function lerp(keys,t){
 for(let i=1;i<keys.length;i++){
  const [a,x]=keys[i-1],[b,y]=keys[i]
  if(t<=b)return x+(y-x)*clamp((t-a)/(b-a))
 }
 return keys.at(-1)[1]
}
export const chapters={
 primary:[[0,'X316 出发'],[3,'主轴直行'],[7,'通过后支'],[11,'动力间']],
 alt:[[0,'主轴隔离'],[2.5,'中支入闸'],[8,'外廊绕行'],[13,'后支出闸'],[19,'反向放车'],[27,'接收']],
 front:[[0,'前支分流'],[5,'前支入闸'],[11,'共用外廊'],[18,'后支出闸'],[24,'反向放车'],[32,'接收']],
 refuge:[[0,'双路中断'],[2,'撤销派入'],[6,'前站集结'],[9,'保持待援']]
}
export function scenario(data,id){
 const lost=id==='refuge',direct=id==='primary',front=id==='front',bypass=!lost&&!direct
 const track=path(data[id]),cart=path(data.cart),L=track.length
 const dwell=front?5:0,exit=L-145,arrival=27+dwell
 const keys=lost?[[0,0],[2,0],[7,18],[8,L],[13,L]]:
  direct?[[0,0],[1,0],[3,25],[5,44],[7,76],[11,208],[13,L],[15,L]]:
  [[0,0],[.7,0],[front?5:1.8,front?71:3],[front?10:6.8,front?89.5:21.5],
   [13+dwell,exit-18.5],[18+dwell,exit],[19+dwell,exit+5],[arrival, L-8],[arrival+2,L],[arrival+4,L]]
 const green=19+dwell
 const cartKeys=[[0,0],[3,4],[green,4],[green+1,8],[green+4,26.5],[green+7,100.5],[green+10,119],[green+11,cart.length]]
 const dur=keys.at(-1)[0]
 function sample(t){
  t=clamp(t,0,dur)
  const a=lerp(keys,t),c=lerp(cartKeys,t)
  const lead=track.pose(a),tail=track.pose(a-gap),truck=cart.pose(c)
  const moving=Math.abs(a-lerp(keys,t-.01))>1e-6
  const released=bypass&&t>=green
  const inRange=(x,z)=>bypass&&Math.max(...[lead,tail,...(released?[truck]:[])].map(o=>
   Math.abs(o.x-x)<1.01?clamp((3-Math.abs(o.z-z))/1.38):0))
  const leaves=data.links.flatMap(x=>data.gates.map(z=>+inRange(x,z)))
  const shutters=data.seams.map(x=>bypass?Math.max(...[lead,tail,truck].map(o=>Math.abs(o.z+18.5)<1?clamp((4-Math.abs(o.x-x))/2):0)):0)
  const step=chapters[id].findLastIndex(([s])=>t>=s)
  const event=lost?['AX 与 G01 均不可达','停止派入动力间','撤到 DC-01 前集结站','保持联络，等待接应'][step]:
   direct?['沿 AX 向舰尾出发','连续通过 X341–359','保持主轴方向','转入动力间'][step]:
   [front?'指定 X245 前支分流':'AX 隔离，调度改道',front?'X245 依次过 A、B 门':'X313 依次过 A、B 门','沿 G01 步行至后支','X387 先过 B 门，再过 A 门','队尾已清空，货车反向通行','损管组进入动力间'][step]
  return {lead,tail,truck,leaves,shutters,step,event,t,moving,released,
   done:!lost&&a>=L,focus:released&&c<cart.length?truck:lead}
 }
 return {id,lost,direct,bypass,front,track,cart,dur,sample,green}
}
