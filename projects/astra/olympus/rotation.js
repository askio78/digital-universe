// Ring drives have no dependency on passenger or door state.
export const speed=.16
export function advanceRings(rings,dt,run,rear=run){
 if(run)rings[0].rotation.x+=dt*speed
 if(rear)rings[1].rotation.x-=dt*speed
}

const pitch=Math.PI/4
const smooth=t=>t*t*(3-2*t)
export const syncTime=2, rideTime=10+syncTime
// R01 uses an independent rotary carrier inside the hub. Select one spoke
// when departing, then follow that same spoke until the return to the hub.
export function carrier(s,angle){
 const time=s.returning?rideTime-s.elapsed:s.elapsed
 const blend=smooth(Math.min(1,Math.max(0,time/syncTime)))
 if(s.spoke==null)s.spoke=Math.round(angle/pitch)
 const spokeAngle=angle-s.spoke*pitch
 if(s.returning&&time<=syncTime&&s.home==null)
  s.home=Math.round(spokeAngle/(2*Math.PI))*2*Math.PI
 s.angle=(s.home??0)*(1-blend)+spokeAngle*blend
 s.syncing=time<syncTime
 return smooth(Math.max(0,(time-syncTime)/(rideTime-syncTime)))
}
