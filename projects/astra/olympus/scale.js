import * as T from 'three'
// 1.78 m reference figure. Its boots and the airlock sill share a datum.
export function survey(scene){
 const suit=new T.Group()
 scene.add(suit);suit.position.set(162.62,-1.7,35.63)
 const ivory=0xeee7d6,orange=0xf2722e,dark=0x233246
 function part(c,x,y,z,w,h,d,round=false){
  const m=new T.Mesh(round?new T.SphereGeometry(.5,24,16):new T.BoxGeometry(1,1,1),new T.MeshStandardMaterial({color:c}))
  m.scale.set(w,h,d);m.position.set(x,y,z);suit.add(m)
 }
 part(ivory,0,1.595,0,.385,.37,.38,true)
 part(0x17314b,0,1.60,.083,.358,.254,.276,true)
 part(orange,0,1.406,0,.367,.064,.338)
 part(ivory,0,1.14,0,.49,.55,.36,true)
 part(dark,0,1.2,-.2,.4,.61,.23)
 part(dark,0,.93,0,.42,.12,.32)
 part(orange,0,1.18,.175,.26,.145,.054)
 for(const d of [-1,1]){
  part(ivory,d*.13,.68,0,.236,.56,.26,true)
  part(dark,d*.135,.49,0,.204,.14,.23)
  part(ivory,d*.14,.3,0,.223,.39,.25)
  part(dark,d*.14,.08,.04,.234,.16,.34)
  part(orange,d*.264,1.28,0,.18,.21,.24,true)
  part(ivory,d*.29,1.06,0,.185,.43,.22,true)
  part(ivory,d*.32,.81,.02,.16,.32,.205,true)
  part(dark,d*.32,.64,.026,.153,.172,.19,true)
 }
 const ruler=document.querySelector('#ruler'),c=ruler.getContext('2d')
 return function(mode,cam){
  const detail=mode==='hatch',active=detail||mode==='measure'
  suit.visible=detail;ruler.hidden=!active
  if(!active)return
  const W=innerWidth,H=innerHeight
  ruler.width=W*2;ruler.height=H*2;c.scale(2,2)
  const point=(x,y)=>[(x-cam.position.x)/cam.right*W/2+W/2,H/2-y/cam.top*H/2]
  function dim(x,y,u,v,msg){
   const [a,b]=point(x,y),[d,e]=point(u,v)
   c.save();c.translate((a+d)/2,(b+e)/2)
   if(a===d)c.rotate(-Math.PI/2)
   const r=Math.hypot(a-d,b-e)/2
   c.strokeStyle='#ffa569';c.lineWidth=1.6;c.beginPath()
   c.moveTo(-r,0);c.lineTo(r,0)
   for(const k of [-r,r]){c.moveTo(k,-6);c.lineTo(k,6)}
   c.stroke();c.font='bold 13px system-ui';c.textAlign='center'
   const w=c.measureText(msg).width+13
   c.fillStyle='#081727';c.fillRect(-w/2,-12,w,24)
   c.fillStyle='#ffae76';c.fillText(msg,0,5);c.restore()
  }
  if(detail){
   dim(158,3.45,164,3.45,'对接环 6 米')
   dim(159.6,-1.7,159.6,.6,'2.3 米')
   dim(160.2,-2.07,161.8,-2.07,'1.6 米')
   dim(163.35,-1.7,163.35,.08,'1.78 米')
  }else{
   dim(0,-138,680,-138,'全长 680 米')
   dim(467,-105,467,105,'环径 210 米')
  }
 }
}
