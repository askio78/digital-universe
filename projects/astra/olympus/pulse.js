// Integrate speed over the frame so short taps travel the same distance
// at different frame rates. Three small impulses, then a smooth ramp.
function travel(t){
 const steps=[0,.06,.16,.30]
 if(t<.6){
  const i=Math.floor(t/.2),x=t-i*.2
  const burn=Math.min(.1,x)
  return [0,.009,.036][i]+steps[i+1]*x-(steps[i+1]-steps[i])*burn*(1-5*burn)
 }
 const u=Math.min(1,(t-.6)/.6)
 return .089+.6*(.3*u+.7*u**3*(1-.5*u))+Math.max(0,t-1.2)
}

export function trim(){
 let last='',elapsed=0
 return (dt,reverse,side,lift)=>{
  const key=reverse||side||lift?[reverse,side,lift].map(Math.sign).join('/'):''
  if(!key||key!==last)elapsed=0
  last=key
  if(!key||dt<=0)return null
  const start=elapsed
  elapsed+=dt
  const mid=start+dt/2
  const fine=mid<.6
  const u=Math.min(1,Math.max(0,(mid-.6)/.6))
  return {
   speed:(travel(elapsed)-travel(start))/dt,
   open:u*u*(3-2*u),
   fire:!fine||mid%.2<.1,
   mode:fine?'脉冲微调':mid<1.2?'持续加速':'持续推进'
  }
 }
}
