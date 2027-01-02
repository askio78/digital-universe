import {floor07} from './shaftLimits.js'
import {height} from './flagDeck.js'
import {person} from './gaiaPerson.js'
import {group,title} from './parts/model/primitives.js'
import {worldPoint} from './passagePlot.js'
// A camera can select a uniform mesh. It cannot create a second crew record.
export function pose08(f,q){
 const o=f.root,k=q.sit||0
 o.position.set(q.x,q.y-1.595+(q.z< -42.6?.014:0)+k*(.105+.526*(1-o.scale.y)),q.z)
 o.rotation.set(0,q.angle,0)
 f.pose(q.moving?'walk':'stand',q.s*4.9)
 if(!k)return
 f.body.parent.position.y=.94-.414*k
 for(const j of f.joints)for(const [i,m] of [j.leg,j.knee,j.shoulder,j.elbow].entries())
  m.rotation.x+=([-1.568,1.568,-.51,-.86][i]-m.rotation.x)*k
}
export function watchModels(scene,crew,fit){
 const parent=group(scene),cache=new Map()
 parent.name='盖亚 / 舰员'
 return (inside,p,time)=>{
  parent.visible=inside
  if(!inside)return
  for(const f of cache.values())f.root.visible=false
  for(const a of crew.list){
   if(a.transport&&!a.route05&&!a.route08)continue
   const q=crew.location(a)
   const wing=o=>o.plane==='process'||o.plane==='stairs'||o.plane==='axis'&&o.x>302&&o.x<320&&o.z>14&&o.z<28
   if(q.plane!==p.plane&&!(wing(p)&&wing(q))||Math.hypot(p.x-q.x,p.z-q.z)>23)continue
   const key=a.i*4+a.suit
   if(!cache.has(key)){
    const f=person(parent,a.i,a.suit,false)
    title(f.root,a.r.name,[0,2.02,0],1.04,.18,'#122834','#b4ffee')
    f.root.traverse(o=>o.layers.set(1));cache.set(key,f)
   }
   const f=cache.get(key),o=f.root
   if(a.route08){o.visible=true;pose08(f,q);continue}
   const [x,y,z]=q.plane.startsWith('R0')?[q.x,0,q.z]:worldPoint(q,fit())
   const riding=a.car&&q.to
   const liftY=riding?(worldPoint(q.to,fit())[1]-y)*q.q:0
   o.visible=true;o.position.set(x,y+(q.plane==='axis'&&x>319.85&&x<336.95&&z>=-10.85&&z< -1.25?floor07(x,z):-1.7)+liftY+(q.plane==='bridge'?height(x,z):0),z)
   o.rotation.set(0,a.leg?q.angle:Math.atan2(p.x-x,p.z-z),0)
   f.pose(a.leg&&!a.car?'walk':a.job==='睡眠'?'stand':a.suit!==3?'use':'stand',time*(a.leg?6:1.4))
   if(a.route05){
    o.rotation.y=q.angle
    f.pose(q.moving?'walk':'stand',q.s*4.7)
    continue
   }
   if(a.yield11){o.rotation.y=q.angle;f.pose(q.moving?'walk':'stand',time*5);continue}
   if(a.yield04){o.rotation.y=q.angle;f.pose(q.t===1?'stand':'walk',time*5);continue}
   if(a.yield07){o.rotation.y=q.angle;f.pose(a.yield07.t===1?'stand':'walk',time*5);continue}
   if(!a.leg&&a.job==='睡眠'){
    const d=Math.sign(z-100)
    o.position.set(x-.89,-.81,100+4.22*d)
    o.rotation.set(d*Math.PI/2,0,0,'ZXY')
   }else if(!a.leg){
    if(a.id==='mess'||a.id==='wash')o.position.x+=((a.i%4)-1.5)*1.04
    else if(a.id==='asRx'){o.position.x+=(a.i===10?-1:a.i===7?.2:.92);o.position.z+=.91}
    else if(a.id==='bridge')o.position.z+=(a.r.shift-1)*.72
    if(Math.hypot(p.x-o.position.x,p.z-o.position.z)<2.4)f.greet(time%11)
   }
   if(Math.hypot(p.x-o.position.x,p.z-o.position.z)<.62)o.visible=false
  }
 }
}
