// O2-02 • hull metres. These are simulation assumptions, not flight ratings.
export const cell=[355.08,-.035,-26.68,1.06,1.22,.78]
export const lock=[355.08,.085,-27.87,.72,.91,1.44]
export const guide=[355.08,-.35,-33.47,1.46,1.98,10.7]
export const bridge=[351.48,-.5,-37.78,9.36,3.9,2.1]
export const units={cell,lock,guide,bridge}
export const aperture=[cell[0],.04,-27.50,.80,1.04,.20]
export const cassette=[.42,.15,.32], pocket=[.56,.36,1.17]
export const plate=[348.6,-1.657,-37.78]
export const stock={draw:16,blank:15,slag:1,cover:12,chips:3,old:12} // 100 g
export const posts=[
 ['forgeDuty',349.90,-22.86,'雅典娜 · 交班台','接警与检查供电证据'],
 ['forgeMill',354.98,-25.28,'赫菲斯托斯 · 制件台','验零、核料、封闭加工与旧件签收'],
 ['forgeWatch',345,-31,'O2 · 02 换件监护','核对清场、紧固确认和复扫']]
export const reserved={
 duty:[349.9,-.58,-22.86,1.46,2.14,.64],suit:[352.3,-.58,-22.86,1.46,2.14,.64],
 tools:[350.4,-.58,-25.4,1.86,2.14,1.06],turn:[353.95,-.52,-23.95,2.4,2.3,2.4],
 watch:[345,-.58,-31.18,1.86,2.14,1.2],service:[354.98,-.58,-25.4,1.1,2.14,.85]}
export const strip=[355.08,-.10,-25.87,1.06,1.32,1.38]
export const tool=[355.13,.04,-27.16,.71,.72,.14]
export const sideTool=[356.79,.04,-26.67,.14,.72,.71]
export const frame=[[-.455,.04,.11,1.26],[.455,.04,.11,1.26],[0,.615,.80,.11],[0,-.535,.80,.11]]
 .map(([x,y,w,h])=>[x+cell[0],y,-27.50,w,h,.26])
// Cut only the aft wall. The upper shelf, drive disk and all B1 / P-01 surfaces stay.
export function wall(draw,c,x,y,z,w,h,d){
 const [X,Y,,W,H]=aperture
 for(const [l,r] of [[x-w/2,X-W/2],[X+W/2,x+w/2]])draw(c,(l+r)/2,y,z,r-l,h,d)
 for(const [l,r] of [[y-h/2,Y-H/2],[Y+H/2,y+h/2]])draw(c,X,(l+r)/2,z,W,r-l,d)
}
// Conservative 1-D bending screen. Members are hollow rectangular sections.
// Pressure tributary spans the entire opening. Loss of a support means no run.
export function loads({pressure=101000,g=19.62,cart=72,beamMass=400,sideMass=740,frameMass=160}={}){
 const E=69e9,allow=95e6,X=aperture[3],Y=aperture[4],F=pressure*1.5*X*Y
 function member(span,width,height,skin,point,distributed,cantilever=false){
  const I=(width*height**3-(width-2*skin)*(height-2*skin)**3)/12
  const M=span*(cantilever?point+distributed/2:point/4+distributed/8)
  const stress=M*height/(2*I),deflection=span**3*(cantilever?point/3+distributed/8:point/48+5*distributed/384)/(E*I)
  return {stressMPa:stress/1e6,mm:deflection*1000,margin:allow/stress,ok:stress<allow&&deflection<span/350}
 }
 // One jamb takes half of the full design force plus transient rail reaction.
 const jamb=member(Y,.11,.23,.009,(sideMass+cart)*g,F/2)
 const lintel=member(X,.11,.23,.009,(sideMass+cart)*g,F/2)
 const track=member(10.23,.16,.27,.012,cart*g,sideMass*g/2)
 const cross=member(8.96,.24,.25,.012,cart*g,beamMass*g)
 const leg=member(3.0,.32,.36,.018,(cart+beamMass+sideMass/2)*g,215*g,true)
 // Eight through-pins, derate to six sharing shear. No joint stiffness credit.
 const shear=(F+(frameMass+cart+sideMass)*g)/6/(Math.PI*.032**2/4)
 const ok=pressure>0&&g>0&&[jamb,lintel,track,cross,leg].every(e=>e.ok)&&shear<55e6
 return {F,shearMPa:shear/1e6,jamb,lintel,track,cross,leg,ok}
}
