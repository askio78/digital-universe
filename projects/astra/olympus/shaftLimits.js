// Installed 07 throat. Metres, seconds. The tolerances are simulator limits,
// not measurements of manufactured doors or a certified braking system.
export const profile=Object.freeze({end:2*1.42+.60+.16,side:2*.74+.56+.16,fold:2+.16,width:.65+.16,
 swing:Math.hypot(2,.65)+.16,throat:1.36,turn:2.38,guard:1.4})
export const doors07=Object.freeze([-5.18,-2.32])
export const axis07=321.45,elbow07=-9.25
export const spec07=Object.freeze({halfLeaf:.06,leafError:.01,dockingError:.02,
 speed:.55,delay:.125,decel:1.25,handle:.982,height:.965,span:.24,sideBar:.307,sideGrip:.725,offsetLimit:.05})
export const stopDistance=(v,lag=spec07.delay,a=spec07.decel)=>v*lag+v*v/(2*a)
export function clearance07(offset=0,gear=profile,limits=spec07){
 const {speed,delay,decel,halfLeaf,leafError,dockingError}=limits
 const depth=doors07[1]-doors07[0],swing=(gear.turn-gear.swing)/2-Math.abs(offset)
 const width=(gear.throat-gear.width)/2-leafError-dockingError
 const stop=stopDistance(speed,delay,decel)
 const reserve=(depth-gear.fold)/2-halfLeaf-leafError-dockingError-stop
 const ok=[swing,width,reserve,stop,speed,decel,halfLeaf].every(v=>Number.isFinite(v)&&v>0)
  &&[delay,leafError,dockingError].every(v=>Number.isFinite(v)&&v>=0)
  &&Math.abs(offset)<=spec07.offsetLimit&&gear.width>=profile.width&&gear.fold>=profile.fold
  &&gear.swing>=profile.swing&&gear.turn<=profile.turn&&gear.throat<=profile.throat
 return {swing,width,stop,reserve,ok}
}
// Hands are children of the elbow. Solve both segments in the plane through
// shoulder and end grip, including the palm's +12 mm forward offset.
export function endGrip(h,side=false,reach=1.42-spec07.handle,height=spec07.height){
 const scale=h.root.scale.x
 // A grade changes the grip height and reach. Rotate about the hip
 // before solving the arms in torso coordinates, never stretch the bones.
 const distanceZ=(side?spec07.sideGrip-spec07.sideBar:reach)/scale
 h.body.parent.position.y=.94
 const up=(height-h.root.position.y)/scale-h.body.parent.position.y
 for(const {s,shoulder,elbow} of h.joints){
  const x=s*spec07.span/scale-shoulder.position.x
  const a=-elbow.position.y,b=Math.hypot(.302,.012),y=shoulder.position.y
  const need=(x*x+up*up+distanceZ*distanceZ+y*y-(a+b-.004)**2)/(2*y)
  const lean=need<=up?0:Math.asin(need/Math.hypot(up,distanceZ))-Math.atan2(up,distanceZ)
  if(!Number.isFinite(lean)||lean>.20)return false
  h.body.rotation.x=lean
  const forward=distanceZ*Math.cos(lean)-up*Math.sin(lean)
  const down=y-up*Math.cos(lean)-distanceZ*Math.sin(lean)
  const distance=Math.hypot(x,down,forward)
  if(distance>a+b||distance<Math.abs(a-b)||!Number.isFinite(distance))return false
  const bend=Math.acos((distance*distance-a*a-b*b)/(2*a*b))
  const pitch=Math.atan2(forward,Math.hypot(down,x))-Math.atan2(b*Math.sin(bend),a+b*Math.cos(bend))
  shoulder.rotation.set(-pitch,0,Math.atan2(x,down),'ZXY')
  elbow.rotation.set(Math.atan2(.012,.302)-bend,0,0)
 }
 return true
}

// Landing meets the existing lift sill over 3 m. The other 30 mm change
// is blended through the last metre before the axis.
export function floor07(x,z){
 if(z>=-1.25)return -1.70
 if(z> -2.25)return -1.70+(-1.25-z)*.030
 if(z< -7.65)return -1.67+.12*Math.min(1,Math.max(0,(x-330.75)/3))
 return -1.67
}
