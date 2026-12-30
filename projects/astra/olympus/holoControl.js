import {holoRating as rating} from './powerSpec.js'
import {readHull} from './holoSignals.js'
import {table} from './flagFloor.js'
import {p3Names} from './propulsion.js'
export const drills=Object.freeze({
 p3:{engine:p3Names[0]},'p3-02':{engine:p3Names[1]},'p3-03':{engine:p3Names[2]},plate:{plate:'F04-P'}
})
export const centre=Object.freeze([79+table.v,28.3-.85+.856+.60,0])
export const nearTable=p=>p?.plane==='bridge'&&Math.hypot(p.x-centre[0],p.z)<=1.20
export function hologram(d){
 const s={folded:false,xray:false,spinning:false,yaw:Math.PI/2,selection:'',drill:'',rev:0}
 const powered=()=>!!(d.grid.main()&&d.grid.powered(rating.branch)&&!d.grid.s.protect&&!d.grid.s.low)
 const watts=()=>!powered()?0:s.folded?rating.standby:rating.watts
 let lastTime=null,manual='',lastSet='',signature='',data
 let saved
 function endDrill(){
  if(!s.drill)return
  Object.assign(s,saved);s.drill='';s.rev++;lastTime=d.watch.seconds
 }
 function drill(id){
  // A display exercise never replaces a live alarm or writes a service record.
  if(!Object.hasOwn(drills,id)||!powered()||readHull(d).alerts.length)return false
  if(!s.drill)saved={spinning:s.spinning,xray:s.xray,yaw:s.yaw,folded:s.folded}
  s.spinning=s.xray=s.folded=false
  s.drill=id;s.yaw=drills[id].engine?.15:Math.PI/2;s.rev++
  return true
 }
 function sample(){
  const now=d.watch.seconds
  if(lastTime!==null&&s.spinning&&powered()&&!s.folded&&now>lastTime)s.yaw=(s.yaw+.35*(now-lastTime))%(Math.PI*2)
  lastTime=now
  data=readHull(d)
  if(s.drill&&(!powered()||data.alerts.length))endDrill()
  const ids=data.alerts.map(a=>a.id+'/'+a.level).join(',')
  if(ids!==lastSet){manual='';lastSet=ids}
  const active=data.alerts.find(a=>a.id===manual)??data.alerts[0]??null
  s.selection=active?.id||''
  const sig=JSON.stringify([powered(),s.selection,data.alerts,data.shutters])
  if(sig!==signature){s.rev++;signature=sig}
  return {...data,active,drill:drills[s.drill],powered:powered(),watts:watts()}
 }
 function action(key){
  switch(key){
   case 'fold':{
    const folded=!s.folded
    endDrill();s.folded=folded;s.spinning=false;break
   }
   case 'stern':s.yaw=.15;s.spinning=s.folded=false;break
   case 'xray':s.xray=!s.xray;s.folded=false;break
   case 'spin':s.spinning=!s.spinning;s.folded=false;break
   case 'home':s.yaw=Math.PI/2;s.spinning=false;break
   case 'next':{
    const alerts=sample().alerts
    if(alerts.length)manual=alerts[(alerts.findIndex(a=>a.id===s.selection)+1)%alerts.length].id
    break
   }
   default:if(!Number.isFinite(key))return
    s.yaw=(s.yaw+key)%(2*Math.PI);s.spinning=false
  }
  lastTime=d.watch.seconds;s.rev++
 }
 return {s,watts,powered,action,sample,drill,endDrill}
}
