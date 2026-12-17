const pitch=Math.PI/4
export const speed=.16
export const gap=angle=>Math.round(angle/pitch)*pitch-angle
export function dockingRequired(s,atStation){
 // The outer landing rotates with the car. Only the inner gate meets the fixed spine.
 if(s.offset===0)return atStation||s.open>0
 return s.moving&&s.returning&&s.offset<=12
}
export function advanceRings(rings,dt,run,docking){
 const front=rings[0].rotation
 if(docking){
  const delta=gap(front.x)
  front.x+=Math.sign(delta)*Math.min(Math.abs(delta),dt*.22)
 }else if(run)front.x+=dt*speed
 if(run)rings[1].rotation.x-=dt*speed
}
