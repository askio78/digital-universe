// One write path for both the ship and isolated exercises. Commands bind
// to one episode, one wristband and one current custodian.
export const steps={idle:'接收待命',reserved:'床已预留 · 集合',going:'双人转运',bed:'到床待核',
 matched:'腕带已核',readback:'护送组已签',accepted:'单床监护',relief:'交班复核',handed:'接班完成',
 ready:'准予随护',returning:'随护返舱',home:'住舱待回执',clean:'床具待清洁',closed:'已归舱结案'}
export function medicalLedger(){
 const s={serial:0,id:'',phase:'idle',owner:'—',patient:'G06',room:'room7',kits:4,used:0,sealed:0,
  restocked:0,order:0,receipt:0,log:[],bed:false,delivered:0}
 function log(event){
  s.log.push({id:s.id,event,owner:s.owner,phase:s.phase,kits:s.kits})
  if(s.log.length>48)s.log.shift()
 }
 function event(k,v={}){
  const p=s.phase
  if(k==='reserve'){
   if(s.bed||!s.kits||!v.ok||!v.source||!['idle','closed'].includes(p))return false
   s.id='AS–'+String(++s.serial).padStart(2,'0')
   Object.assign(s,{owner:'G04 + G07',bed:true,source:v.source,phase:'reserved',sender:'',receiver:'',next:'',band:''})
  }else{
   if(v.id!==s.id||!v.ok)return false
   switch(k){
    case 'go':if(p!=='reserved'||!v.pair)return false;s.phase='going';break
    case 'arrive':if(p!=='going'||v.at!=='asBed'||!v.lock)return false;s.phase='bed';break
    case 'match':if(p!=='bed'||v.band!==s.patient)return false;s.band=v.band;s.phase='matched';break
    case 'send':if(p!=='matched'||!v.pair||v.by!=='G04'||s.band!==s.patient)return false
     s.sender=v.by;s.phase='readback';break
    case 'accept':
     if(p!=='readback'||!v.qualified||!v.lock||v.band!==s.band||v.by===s.sender||!['G08','G11'].includes(v.by)||s.kits<1)return false
     s.kits--;s.used++;s.sealed++;s.owner=s.receiver=v.by
     if(s.kits<=3&&!s.order)s.order=s.used
     s.phase='accepted';break
    case 'offer':
     if(p!=='accepted'||v.by!==s.owner||v.next===s.owner||!['G04','G08','G11'].includes(v.next)||!v.qualified||!v.readback)return false
     s.next=v.next;s.phase='relief';break
    case 'take':
     if(p!=='relief'||v.by!==s.next||!v.qualified||!v.readback||!v.lock||v.band!==s.patient)return false
     s.owner=v.by;s.phase='handed';break
    case 'release':
     if(p!=='handed'||v.by!==s.owner||!v.fit||!v.cleared||!v.authorized||!v.pair)return false
     s.phase='ready';break
    case 'return':if(p!=='ready'||!v.pair)return false;s.owner='G04 + G07';s.phase='returning';break
    case 'home':if(p!=='returning'||v.at!==s.room)return false;s.phase='home';break
    case 'confirm':if(p!=='home'||v.by!==s.patient||v.at!==s.room)return false;s.phase='clean';s.owner=s.patient;break
    case 'clean':if(p!=='clean'||!v.washed||!v.sealed)return false;s.phase='closed';s.bed=false;break
    case 'resupply':
     if(!s.order||s.order!==v.order||!v.intact||v.at!=='asSupply'||s.kits>=4)return false
     s.restocked+=4-s.kits;s.kits=4;s.receipt=s.order;s.order=0;break
    case 'remove':
     if(p!=='closed'||!s.sealed||!v.intact||v.at!=='asAir')return false
     s.delivered+=s.sealed;s.sealed=0;break
    default:return false
   }
  }
  log(k);return true
 }
 return {s,event}
}
export function validLedger(q){
 if(!q||!['idle','closed'].includes(q.phase)||q.bed!==false||q.patient!=='G06'||q.room!=='room7'||!Array.isArray(q.log)||q.log.length>48)return false
 if(!['used','kits','serial','sealed','restocked','order','receipt','delivered'].every(k=>Number.isSafeInteger(q[k])&&q[k]>=0&&q[k]<1e6))return false
 if(q.phase==='idle'?(q.owner!=='—'||q.serial!==0):(q.owner!=='G06'||q.band!=='G06'||q.serial===0))return false
 return q.used===q.serial&&q.id===(q.serial?'AS–'+String(q.serial).padStart(2,'0'):'')
  &&q.kits<=4&&q.kits+q.used===4+q.restocked&&q.sealed+q.delivered===q.used&&
  q.receipt<=q.used&&q.order<=q.used&&!!q.order===(q.kits<4)
}
