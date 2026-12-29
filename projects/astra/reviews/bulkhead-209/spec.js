// Review coordinates in metres, identical to 2.08. The wall profile is a candidate.
export const faceX=8.55, faceY=1.66, faceZ=2.95, span=4.72, rise=2.25
export const frame={inner:8.52,outer:8.595,low:.395,high:2.925,start:.46,end:5.44}
export const ribs=[2.68,5.51]
export const drawer=.24
export const original={x:5.81,y:1.61,z:.455,yaw:.114,w:5.95,h:3.12}
export const cornice={x:0,y:3.809,z:.417,w:8.97,h:.86}
export const wall=d=>[d*faceX,faceY,faceZ]
export const center=(d,dplus)=>dplus?wall(d):[d*(original.x-.052*Math.sin(original.yaw)),original.y,original.z+.052*Math.cos(original.yaw)]
