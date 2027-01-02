import {parked04} from './frontSequence.js'
// Render the one physical convoy. The old clinical instrument faces the
// opposite aisle, so it needs a reflection of both position and bearing.
export function place04(p,q,t,moving,clinical=false){
 const angle=clinical?Math.PI-q.angle:q.angle
 p.root.position.set(clinical?161-q.x:q.x,clinical?.01:-1.69,clinical?q.z-100:q.z)
 p.root.rotation.y=-angle
 p.cart.visible=!q.foot
 p.pose(t,0,moving&&q.grip)
 for(const [i,h]of p.team.entries()){
  h.root.visible=!q.noCrew
  if(q.grip)continue
  const [x,z]=q.team[i],dx=(x-q.x)*(clinical?-1:1),dz=z-q.z
  const c=Math.cos(angle),s=Math.sin(angle)
  h.root.position.set(dx*c+dz*s,.014,dz*c-dx*s)
  h.root.rotation.y=Math.atan2(-dx,-dz)+angle
  h.pose(moving?'walk':'stand',t*(i?-4.7:4.7))
 }
}
export function occupants04(m){
 const onboard=m.run?.pose()
 const active=onboard?.front||onboard?.ring04
 const out=active?[onboard]:[]
 if(!active&&['home','clean'].includes(m.q.phase)&&m.front04.s.last?.pose)out.push(m.front04.s.last.pose)
 if(m.w.occupied&&(!active||onboard.foot))out.push({...parked04(),noCrew:!m.crew.list[3]?.transport||!!active})
 return out
}
