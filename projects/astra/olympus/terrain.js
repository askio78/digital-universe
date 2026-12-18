export const sites=['赤砂台地','冰川坡地','玄武岩谷']
export const stations=[-1,1].flatMap(k=>[-1,1].map(j=>[k,j]))
export const ease=x=>x<=0?0:x>=1?1:x*x*(3-2*x)
export function ground(site,x,z){
 const {sin,cos,hypot}=Math
 const d=hypot(x,z)
 const relief=(sin(x*.13)*cos(z*.17)+.45*cos(z*.49+x*.17)+sin(z*.07+x*.21))*ease((d-14)/32)
 return 5*relief+[
  .26*sin(.44*x)+.13*cos(.6*z)+.02*x,
  .129*x+.049*z+.1*sin(.46*x+.22*z),
  .52*sin(x*.38+1)*cos(z*.45)+.09*cos(z*1.16)+3.8*Math.exp(-((x-4.6)**2+(z-3.6)**2)/1.9)
 ][site]
}
// Use the same triangulation as the displayed height field.
export function height(site,x,z){
 const i=Math.floor(x),j=Math.floor(z),u=x-i,v=z-j
 const a=ground(site,i,j),b=ground(site,i+1,j),c=ground(site,i,j+1),d=ground(site,i+1,j+1)
 return u+v<=1?a+(b-a)*u+(c-a)*v:d+(b-d)*(1-v)+(c-d)*(1-u)
}
export function survey(site,x,z){
 const feet=stations.map(([k,j])=>{
  const a=x+k*4.6,b=z+j*3.6,h=height(site,a,b)
  const dx=height(site,a+.5,b)-height(site,a-.5,b)
  const dz=height(site,a,b+.5)-height(site,a,b-.5)
  let error=0
  for(let i=0;i<12;i++){
   const u=.54*Math.cos(i*Math.PI/6),v=.54*Math.sin(i*Math.PI/6)
   error=Math.max(error,Math.abs(height(site,a+u,b+v)-h-u*dx-v*dz))
  }
  return {h,dx,dz,error,slope:Math.atan(Math.hypot(dx,dz))*180/Math.PI}
 })
 let peak=-Infinity
 for(let i=-3;i<=3;i++)for(let j=-6;j<=3;j++)peak=Math.max(peak,height(site,x+i,z+j))
 const y=Math.max(peak+5.26,...feet.map(f=>f.h+5.16))
 const safe=feet.every(f=>f.slope<15&&f.error<.13&&y-f.h<=7.35)
 return {x,y,z,feet,safe,clearance:y-peak-4.52}
}
export function choose(site){
 for(const x of [0,-5,5,-9,9])for(const z of [0,-5,5]){
  const p=survey(site,x,z)
  if(p.safe)return p
 }
 return null
}
