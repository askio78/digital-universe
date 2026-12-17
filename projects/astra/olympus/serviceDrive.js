import * as T from 'three'
export function serviceDrive(scene,box,label){
 const dark=0x111d2c,metal=0x465b6b,white=0xe4fbff,amber=0xf87a36
 for(let i=0;i<22;i++){
  const x=528.6+i*4
  box(metal,x,-1.76,8,4,.12,3.52)
  box(dark,x,1.49,8,4,.16,3.52)
  box(0x778895,x,-1.69,8,3.97,.014,2)
  for(const s of [-1,1]){
   box(metal,x,0,8+1.72*s,4,3.5,.14)
   box(white,x,1.34,8+.83*s,3.55,.06,.12)
   box(dark,x-1.8,-.14,8+1.56*s,.19,3,.22)
   box(amber,x,-1.67,8+.95*s,3.93,.024,.06)
   box(0xb87e4b,x,.25,8+1.49*s,4,.15,.15)
  }
  if(i%4===1)label('P3  /  '+Math.round(614-x)+' 米',x,.9,8,1.84,.32,-Math.PI/2)
 }
 box(dark,614.6,0,8,.2,3.5,3.6)
 label('三联主机  /  检修',614.43,.82,8,2.82,.48,-Math.PI/2)
 for(let i=0;i<3;i++){
  const z=7+i
  box(metal,614,-.47,z,.66,2.36,.94)
  box(dark,613.62,-.33,z,.14,1.7,.88)
  label('0'+(i+1),613.53,.17,z,.66,.21,-Math.PI/2)
  for(let j=0;j<6;j++)box(j<4?0x6dd8ff:amber,613.52,-.23-j*.09,z,.04,.042,.55)
 }
 const gate=new T.Mesh(new T.BoxGeometry(.12,3.2,3.4),new T.MeshBasicMaterial({color:0x354759}))
 gate.position.set(526.66,-.1,8);scene.add(gate)
 label('P3  /  检修通道',526.46,1.21,8,2.5,.42,-Math.PI/2)
 return locked=>gate.visible=locked
}
