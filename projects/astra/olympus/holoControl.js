import {holoRating as rating} from './powerSpec.js'
import {readHull} from './holoSignals.js'
import {table} from './flagFloor.js'
export const centre=Object.freeze([79+table.v,28.3-.85+.856+.60,0])
export const nearTable=p=>p?.plane==='bridge'&&Math.hypot(p.x-centre[0],p.z)<=1.20
export function hologram(d){
 const s={folded:false,xray:false,spinning:false,yaw:Math.PI/2,selection:'',rev:0}
 const powered=()=>!!(d.grid.main()&&d.grid.powered(rating.branch)&&!d.grid.s.protect&&!d.grid.s.low)
 const watts=()=>!powered()?0:s.folded?rating.standby:rating.watts
 let lastTime=null,manual='',lastSet='',signature='',data
 function sample(){
  const now=d.watch.seconds
  if(lastTime!==null&&s.spinning&&powered()&&!s.folded&&now>lastTime)s.yaw=(s.yaw+.35*(now-lastTime))%(Math.PI*2)
  lastTime=now
  data=readHull(d)
  const ids=data.alerts.map(a=>a.id+'/'+a.level).join(',')
  if(ids!==lastSet){manual='';lastSet=ids}
  const active=data.alerts.find(a=>a.id===manual)??data.alerts[0]??null
  s.selection=active?.id||''
  const sig=JSON.stringify([powered(),s.selection,data.alerts,data.shutters])
  if(sig!==signature){s.rev++;signature=sig}
  return {...data,active,powered:powered(),watts:watts()}
 }
 function action(key){
  switch(key){
   case 'fold':s.folded=!s.folded;s.spinning=false;break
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
 return {s,watts,powered,action,sample}
}
