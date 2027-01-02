// R01 unfolded deck, metres and ship seconds. Clearances refer to the
// protected envelope, not to the centre line or to the whole-deck preview.
import {ward} from './medicalSpec.js'
import {profile,stopDistance} from './shaftLimits.js'
export const guide04=Object.freeze({speed:.49,creep:.16,lag:.125,brake:1.25,
 leaf:.08,leafError:.01,dockError:.02,pivot:55.10,axis:3.40,carDepth:3.80,
 entry:2.50,room:19.5,jamb:1.49,bunk:19.83,lock:1.5,air:900})
export function clearance04(g=profile,r=guide04,shift=ward.roomShift){
 const stop=stopDistance(r.speed,r.lag,r.brake),crawl=stopDistance(r.creep,r.lag,r.brake)
 const err=r.dockError+r.leafError
 const bed=ward.cabinetEdge-ward.dock-g.width/2
 const bunk=r.bunk-r.room+shift-g.width/2
 const jamb=(r.jamb-g.width)/2-shift
 const budget={
  cabinet:bed-err-crawl,bunk:bunk-err,jamb:jamb-err,
  leaf:(ward.clear-g.width)/2-err,
  entrance:(r.entry-g.fold)/2-err,
  buffer:(ward.B-ward.A-g.end)/2-r.leaf-err-stop,
  pivot:Math.min(r.axis-1.955,ward.cabinetEdge-r.axis)-g.swing/2-err,
  car:(r.carDepth-g.end)/2-err-crawl
 }
 const ok=Object.values(budget).every(x=>Number.isFinite(x)&&x>0)&&
  [r.lag,r.dockError,r.leafError,r.leaf].every(x=>Number.isFinite(x)&&x>=0)&&
  r.speed>0&&r.speed<=guide04.speed&&r.creep>0&&r.creep<=guide04.creep&&r.brake>0&&
  g.width>=profile.width&&g.fold>=profile.fold&&g.end>=profile.end&&g.swing>=profile.swing&&
  Math.abs(shift-ward.roomShift)<1e-6
 return {ok,stop,crawl,bed,bunk,jamb,budget}
}
export function fit04(v){
 return v.people===3&&v.fold===true&&v.sight&&v.brake&&v.signal&&v.latches&&v.clear&&
  !v.blocked&&Math.abs(v.error04??0)<=guide04.dockError&&clearance04(v.gear).ok
}
