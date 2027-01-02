import * as T from 'three'
import {myrmidon} from './myrmidon.js'
import {box,group,teal,orange,ink,steel,light} from './passageRig.js'
// Installed handling gear and cutaway use the very same geometry. The
// telescoping tool bears on the tank cap, clear of the bottom tray.
export function stockTools(parent){
 const root=group(parent),cart=group(root)
 root.name='R02 / B01 · MYR-13 原罐核封'
 const bot=myrmidon()
 bot.configure('B01');bot.exhibit(0,false,0)
 cart.add(bot.root);bot.root.position.set(-.356,-1.692,0);bot.root.rotation.y=Math.PI/2
 const ball=bot.root.getObjectByName('全向球轮')
 box(cart,ink,.107,-1.594,-.037,.505,.089,.561)
 for(const k of [-1,1]){
  box(cart,orange,.12,-1.656,.177*k,.39,.045,.081)
  box(cart,steel,.12+k*.146,-1.657,0,.065,.071,.342)
  box(cart,teal,.12+k*.172,-1.544,.251,.087,.04,.026,1,true)
 }
 const post=box(cart,steel,.145,0,-.293,.069,1,.068)
 const second=box(cart,orange,.145,0,-.293,.054,1,.05)
 const beam=box(cart,light,.145,0,0,.101,.037,1)
 const grip=box(cart,ink,.145,0,0,.176,.014,.17)
 const status=box(cart,teal,.145,0,0,.085,.02,.044,1,true)
 const tank=group(root)
 const cylinder=(c,y,d,h)=>{
  const mesh=new T.Mesh(new T.CylinderGeometry(d/2,d/2,h,20),new T.MeshLambertMaterial({color:c}))
  mesh.position.y=y;tank.add(mesh)
 }
 cylinder(0x368ab5,0,.309,.35)
 for(const s of [-1,1])cylinder(light,.164*s,.34,.047)
 cylinder(teal,.094,.316,.026)
 function sync(p,stop=false){
  root.visible=!!p
  if(!p)return
  const [,y,z]=p.cap,h=y+.216,d=z-p.z-p.pivot
  tank.position.set(...p.tank)
  cart.position.set(p.x,0,p.z+p.pivot)
  ball.rotation.x=p.x/.12;ball.rotation.z=p.z/.12
  post.position.y=(h-1.56)*.5;post.scale.y=h+1.56
  second.position.y=h-.162;second.scale.y=.292
  beam.position.set(.145,h,(d-.293)/2);beam.scale.z=d+.35
  grip.position.set(.145,y+.1946,d)
  status.position.set(.145,h+.002,d+.07)
  status.material.color.setHex(stop?0xff5165:p.loaded?teal:orange)
 }
 return {root,sync,cart,bot,tank}
}
