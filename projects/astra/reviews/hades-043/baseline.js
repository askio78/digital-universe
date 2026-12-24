import * as T from 'three'
import { ship,stages,homePort,berth,mounts,library,rings,crewHall } from '../../olympus/hull.js'
import { engineering } from '../../olympus/engineering.js'
import { fitModule } from '../../olympus/portStructure.js'
import { fittings } from '../../olympus/portTransit.js'
import { sortie } from '../../olympus/sortie.js'
import { crossRig } from '../../olympus/crossRig.js'
import { pressure } from '../../olympus/pressure.js'
import { pressureRig } from '../../olympus/pressureRig.js'
import { rescueRail } from '../../olympus/rescueRail.js'
import { rescueLift } from '../../olympus/rescueLift.js'
export function baseline(active=false) {
 const root=new T.Group(),line=new T.Group(),empty={x:100,y:0,z:0}
 const lock=pressure(fittings(24)),emergency=rescueRail(rescueLift(empty)),dc=pressureRig(lock,emergency)
 // This study compares against V0.42.0. Exclude the later HAD and
 // common-gallery lock hardware from its before-installation mesh.
 for(const e of dc.entries)if(['HAD','G01'].includes(e.id))e.parent.removeFromParent()
 const transport=crossRig(line,active)
 transport.sync({receipts:[2,0,0,0]}) // review prop only
 const boat=sortie(empty)
 const slots=engineering().s.slots
 function refit(i,id) {
  mounts[i].clear()
  if(id)fitModule(mounts[i],i,library.find(m=>m.id===id))
 }
 slots.forEach((id,i)=>refit(i,id))
 for(const stage of stages) for(const o of stage)o.visible=true
 function arch(rise){
  const fit=fittings(rise)
  homePort.sync(fit.fleet,[0,0,0])
  lock.refit(fit)
  dc.sync()
 }
 berth.update(boat.s,boat.desk)
 arch(24)
 root.add(ship,line,dc.root,emergency.root)
 return {root,ship,lock,transport,controls:dc,stages,homePort,berth,mounts,library,rings,crewHall,line,dc:dc.root,emergency:emergency.root,refit,arch}
}
