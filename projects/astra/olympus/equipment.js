import {crewKits} from './kits.js'
import * as T from 'three'
import {RoundedBoxGeometry} from 'three/addons/geometries/RoundedBoxGeometry.js'

// Local +Z faces the central aisle. The sample receiver below S01 stays clear.
export function equipment(craft,box,sign){
 const bone=0xe0dfcf,ink=0x132535,metal=0x506578,amber=0xf57822,blue=0x89ebff
 let kits
 for(const k of [-1,1]){
  const rack=new T.Group()
  rack.name=k<0?'E01 / 舱外服分层柜':'S01 / 任务设备'
  rack.position.set(k*1.88,0,-4.96);rack.rotation.y=-k*Math.PI/2;craft.add(rack)
  function pad(c,x,y,z,w,h,d,a=0){
   const g=new T.Mesh(new RoundedBoxGeometry(w,h,d,2,.055),new T.MeshStandardMaterial({color:c,roughness:.59}))
   g.rotation.z=a;g.position.set(x,y,z);rack.add(g)
  }
  const locker=new T.Group()
  locker.name=k<0?'E02 / 生命保障背包':'E03 / 野外设备架'
  locker.position.set(1.71*k,0,-3.25);locker.rotation.y=-k*Math.PI/2;craft.add(locker)
  box(locker,ink,0,-.34,-.347,1.32,2.67,.094)
  for(const j of [-1,1]){
   box(locker,metal,j*.634,-.34,.02,.063,2.66,.71)
   box(locker,blue,j*.634,.12,.38,.035,.79,.016)
  }
  box(rack,blue,0,1.013,.19,1.17,.025,.038)
  if(k<0){
   kits=crewKits(rack,locker,box,sign)
  }else{
   for(const y of [-1.61,-.81,.59])box(locker,metal,0,y,0,1.25,.079,.68)
   for(const j of [-1,1]){
    const x=j*.304
    box(locker,amber,x,-1.208,.02,.536,.629,.544)
    box(locker,ink,x,-1.16,.301,.535,.148,.038)
    sign(locker,j<0?'地质采样':'地表信标',x,-1.16,.325,.444,0)
    box(locker,metal,x,-.654,0,.54,.201,.473)
    for(const d of [-1,1])box(locker,bone,x+d*.117,-.12,0,.089,.923,.119,d*.148)
    box(locker,amber,x,.2,.034,.422,.174,.235)
    box(locker,ink,x,.387,.016,.35,.182,.261)
    box(locker,blue,x,.39,.151,.22,.089,.024)
   }
   for(const j of [-1,1]){
    const x=j*.316
    pad(j<0?amber:bone,x,-.286,0,.57,.493,.411)
    box(rack,ink,x,-.245,.21,.552,.168,.026)
    sign(rack,j<0?'急救   +':'维修    02',x,-.245,.225,.459,0)
    box(rack,metal,x,-.467,.213,.17,.035,.022)
    box(rack,metal,x,.264,0,.56,.067,.419)
    for(const d of [-1,1]){
     pad(ink,x+d*.13,.539,0,.21,.473,.293)
     box(rack,j<0?blue:amber,x+d*.13,.612,.151,.133,.122,.02)
     for(let i=0;i<3;i++)box(rack,metal,x+d*.13,.4+.047*i,.15,.13,.02,.024)
     box(rack,metal,x+d*.13,.829,0,.034,.145,.045)
    }
   }
  }
 }
 return kits
}
