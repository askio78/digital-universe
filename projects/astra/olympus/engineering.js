// Side galleries lead to the upper and lower K1 service manifolds.
export const bays=[
 {x:268,d:1,name:'A1'},{x:364,d:1,name:'A2'},
 {x:268,d:-1,name:'B1'},{x:364,d:-1,name:'B2'},
 {x:524,d:1,name:'动力间'}
]
// Two standing positions beside the existing PM-01 console. Keep the
// centre line free all the way to the cooler (the 05 team walks past it).
export const turnout12=Object.freeze({x:522.68,z:8.47})
export const duty12=Object.freeze({x:522.72,z:6.68})
export const crew12=(a,node)=>a.i===8&&node?.id==='grid'?{...node,...duty12}:node
export const power=4
export const inTunnel=p=>p.y===0&&p.x>526.14&&p.z>=6.65&&p.z<=9.35
export function engineering(grid){
 const s={slots:['TK-01','FR-02',null,null],tested:Array(4).fill(false),loop:0}
 if(grid)Object.defineProperty(s,'thermal',{get:()=>!grid.main()?'E 应急散热':grid.s.assist?'冷却 A+B 并联':null})
 if(grid)Object.defineProperty(s,'loop',{get:()=>grid.s.lead,set:v=>grid.select(v),enumerable:true})
 const available=i=>i===power||!!s.slots[i]
 const near=p=>p.z< -10?-1:inTunnel(p)?power:p.y===0?bays.findIndex(b=>Math.abs(b.x-p.x)<3.7):-1
 const occupied=p=>inTunnel(p)?power:Math.abs(p.z)>1.2&&near(p)>=0?bays.findIndex(b=>Math.abs(b.x-p.x)<3.7&&b.d*p.z>1.2):-1
 function install(next,person){
  const i=occupied(person)
  if(i>=0&&i<power&&next[i]!==s.slots[i])return false
  s.tested=s.tested.map((v,k)=>v&&next[k]===s.slots[k])
  s.slots=next.slice()
  return true
 }
 function step(p,dx,dz,locked=false,entry){
  function valid(x,z){
   if(entry&&!entry.allow(p,x,z))return false
   if((!locked||entry&&inTunnel(p)&&x<=p.x)&&x>=526&&x<=613.08&&z>=6.79&&z<=9.21)return true
   if(Math.abs(z)<=1.2)return x<=527.4
   return bays.some(({x:a,d},i)=>{
    const r=z*d
    return available(i)&&r>1.2&&r<=(i===power?12.35:8.35)&&Math.abs(x-a)<=(r<3.35?.64:r<6?1.22:2.14)
   })
  }
  const n=Math.max(1,Math.ceil(Math.hypot(dx,dz)/.04))
  for(let k=0;k<n;k++){
   if(valid(p.x+dx/n,p.z))p.x+=dx/n
   if(valid(p.x,p.z+dz/n))p.z+=dz/n
  }
 }
 function act(p,attached){
  const i=occupied(p)
  if(inTunnel(p)||i<0||!available(i)||Math.abs(p.z)<(i===power?10:6.3))return
  if(i===power)s.loop=1-s.loop
  else s.tested[i]=attached[i]===s.slots[i]
 }
 return {s,near,occupied,step,install,act,available}
}
export const loopName=s=>s.loop?'B':'A'
export const thermal=s=>s.thermal||'冷却 '+loopName(s)+' 路运行'
