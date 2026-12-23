// Flight paths are kinematic. Resolve each step into the same local axes as
// craft.rotation (XYZ), including the half-turn outside the dock.
export function position(s){
 return [s.x,s.r*Math.sin(s.a),s.r*Math.cos(s.a)]
}
export function thrust(s,prev,dt,axes){
 const [x,y,z]=position(s).map((v,i)=>v-prev[i])
 const b=s.bank,u=Math.max(0,Math.min(1,(s.r-76)/69))
 const yaw=s.yaw??Math.PI*u*u*(3-2*u)
 const depth=z*Math.cos(b)+y*Math.sin(b)
 // Positive side means pilot right, opposite the model's local X axis.
 const local=[depth*Math.cos(yaw)+x*Math.sin(yaw),depth*Math.sin(yaw)-x*Math.cos(yaw),y*Math.cos(b)-z*Math.sin(b)]
 const active=dt>0&&!s.guided&&s.r>66&&['自由飞行','绕舰巡航','返航','离舰','进坞'].includes(s.phase)
 const [main,side,lift]=local.map((v,i)=>{
  if(!active||Math.abs(v)<1e-8||axes&&v*axes[i]<=0)return 0
  return Math.round(Math.min(1,Math.max(-1,v/(80*dt)))*10000)/10000
 })
 s.output.fill(Math.max(0,main))
 s.reverse=Math.max(0,-main)
 s.side=side
 s.lift=lift
}
