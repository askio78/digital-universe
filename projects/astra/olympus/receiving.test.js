import assert from 'node:assert/strict'
import {Vector3,PerspectiveCamera} from 'three'
import {cargoCell,finish} from './cargoCell.js'
import {samples} from './quarantine.js'
import {socket,deckFrame,approach,guide} from './receiving.js'
import {keelFrame} from './feeder.js'
import {origin,length} from './keel.js'
import {bayX} from './stockWalk.js'
const close=(a,b)=>assert.ok(Math.abs(a-b)<1e-5,a+' / '+b)
close(new Vector3(0,0,origin).applyMatrix4(keelFrame).x,316)
close(new Vector3(0,0,origin-length).applyMatrix4(keelFrame).x,431)
for(const lane of [0,1]){
 const cell=cargoCell()
 const obj=cell.root.getObjectByName(lane?'精矿锭':'净水转运罐')
 let last
 for(let n=0;n<=480;n++){
  const t=106+n/40
  cell.tick(.025)
  const h=cell.pose(finish,t,samples[lane],'shelve',[],'',0,'',[],true).qc.lift
  const point=obj.getWorldPosition(new Vector3()).applyMatrix4(deckFrame(h))
  if(last)assert.ok(point.distanceTo(last)<.09)
  last=point
  if(t<110.65)continue
  const pos=approach(t,h,0)
  close(point.x,431+pos.x);close(point.z,pos.z)
  if(n===480){
   const slot=socket(h.spoke,lane,0)
   close(point.z,slot.z);close(point.x,431+slot.x)
   const cam=new PerspectiveCamera()
   guide(cam,h,t)
   close(cam.position.x,431+bayX(h.spoke));close(cam.position.z,106.09)
   close(cam.position.y,-.05);close(cam.fov,74)
  }
 }
}
