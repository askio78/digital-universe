import assert from 'node:assert/strict'
import {passages} from '../../olympus/passages.js'
import {hoists,levels,commissioned} from '../../olympus/hangars.js'
import {crewAccess} from '../../olympus/hangarCrew.js'
import {pressure} from '../../olympus/pressure.js'
import {worldPoint} from '../../olympus/passagePlot.js'
import {planCarry,footprint,convoy} from '../../olympus/medicalRoute.js'
import {exercise} from '../../olympus/medicalPlant.js'
import {drill05,bypassPlant} from '../../olympus/bypassPlant.js'
import {inspect} from './measure.mjs'

const snap=x=>+x.toFixed(5)
export const map=passages(undefined,undefined,true,true,true)
const pos=k=>worldPoint(k,map.fit).map(snap)
const ship=()=>pressure(map.fit,true)
// Explicit, isolated controller samples. Failure of both power feeds and a
// manual rescue release are proposals, outside the installed lift controller.
function ride(m,y,up){
 const p={x:m.x,y:up?0:y,z:m.center*m.d},dc=ship(),u=crewAccess(p,{},dc)
 const car=u.cars.find(c=>c.x===m.x&&c.d===m.d)
 car.y=p.y
 assert(u.ride(up?y:0))
 const rows=[[0,car.y,1]]
 while(car.trip){
  u.tick(.025)
  rows.push([rows.length*.025,snap(car.y),snap(car.gate)])
  if(rows.length>450)throw Error('lift timing')
 }
 assert(car.gate===1&&car.y===(up?y:0))
 return rows
}
function checkLinks(){
 const run=drill05(map,'fault'),a=exercise(map)
 run.tick(1)
 assert(run.active()&&run.actors().some(r=>r.i===3&&r.order05))
 a.dc.bypass=run.control
 a.crew.list[3].order05=run.actors().find(r=>r.i===3).order05
 assert(!a.command('reserve',true)&&!a.q.bed)
 const b=exercise(map)
 assert(b.command('reserve',true))
 const x=bypassPlant({chart:()=>map,crew:b.crew,dc:b.dc,way:{},grid:{powered:()=>true},medical:b})
 assert(x.ready().includes('医疗')&&!x.command('dispatch'))
 const locked=drill05(map,'dual',false)
 assert(locked.control.locked)
 const idle=exercise(map)
 assert(idle.clinic.ready()&&idle.clinic.sealed())
 idle.w.fan=false
 assert(!idle.command('reserve',true)&&!idle.q.bed)
 const ward=exercise(map)
 assert(ward.command('reserve',true)&&!ward.command('reserve',true))
 const ax=exercise(map)
 assert(ax.dc.isolate('AX','isolate',{x:201,y:0,z:0,plane:'axis'}))
 assert(!ax.command('reserve',true)&&!ax.q.bed)
 const badDoor=exercise(map)
 badDoor.w.A=1
 assert(!badDoor.clinic.sealed())
 const dispatchWithOpenDoor=!!badDoor.command('reserve',true)
 const unloaded=exercise(map)
 unloaded.dc.bypass=locked.control
 assert(unloaded.command('reserve',true))
 const stopped=ship()
 stopped.escape={allowed:(a,b)=>!(a.plane!==b.plane&&(a.plane==='R01'||b.plane==='R01'))}
 assert(!planCarry(map,stopped,'HL28.5shop'))
 assert(!planCarry(map,stopped,'asBed','HR-08'))
 return {g04:a.s.note,counter:x.ready(),lock:locked.control.locked,exhaust:idle.s.note,bed:ward.s.note,isolated:ax.s.note,dispatchWithOpenDoor,trafficLockAloneAllowed:true,stopped:true}
}
export function capture(){
 const measures=inspect(),routes={},profiles={},inputs=[...commissioned.map(b=>b.id),...['HL','HR'].flatMap(p=>levels.map(y=>p+y+'shop'))]
 assert.equal(inputs.length,20)
 for(const m of measures)for(const y of levels)for(const up of [false,true]){
  const k=[m.d,m.i,y,+up].join('/')
  profiles[k]=ride(m,y,up)
 }
 let count=0,blocks=0
 for(const id of inputs){
  const dc=ship(),bad=ship(),src=map.nodes.get(id)
  const side=id.slice(0,2),d=side==='HL'?1:-1,y=+src.plane.slice(2)
  assert(bad.fail(side))
  const group=routes[id]={d,y,paths:[]}
  for(const up of [false,true]){
   const pair=up?['asBed',id]:[id,'asBed']
   assert.equal(planCarry(map,dc,...pair,'none'),null);blocks++
   assert.equal(planCarry(map,bad,...pair,'main'),null)
   const safe=planCarry(map,bad,...pair,'either')
   assert(safe.legs.some(l=>l.kind==='hangar'&&l.a.x===hoists[1]))
   for(const i of [0,1]){
    const p=planCarry(map,dc,...pair,i?'backup':'main')
    assert(p.legs.some(l=>l.kind==='hangar'&&l.a.x===hoists[i]))
    assert(p.legs.some(l=>l.kind==='ring'))
    assert(!p.legs.some(l=>['LC-01','B1','cargoCar'].includes(l.b.id)))
    const test=convoy(p)
    const valid={dc,pair:true,signal:true,sight:true,brake:true,power:true,latches:true,clear:true,fold:true,people:3,request:()=>true}
    for(let n=0;n<5000&&!test.s.done;n++)test.advance(.2,valid)
    assert(test.s.done&&test.s.air>0)
    count++
    if(!up){
     const path=[src,...p.legs.map(l=>l.b)]
     const points=path.map(pos)
     const keys=path.map(l=>l.id)
     const axis=path.findIndex(l=>l.plane==='axis')
     group.paths.push({points,axis,keys,m:snap(p.metres)})
    }else assert.equal(group.paths[i].m,snap(p.metres))
   }
  }
 }
 return {measures,profiles,routes,count,blocks,gear:footprint,links:checkLinks()}
}
