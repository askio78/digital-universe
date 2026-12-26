import assert from 'node:assert/strict'
import {sample,capture,insert,issue,assay} from './oreLedger.js'
import {openOrder,advanceStage,recipe,instrument,assess,ledger,pulses,at,recordHold} from './forgeLedger.js'
import {initial,encode,decode} from './water.js'
import {journal,oreKey,forgeKey} from './inventoryJournal.js'
const s=initial(),box=sample('ORE-HF-1','HR-01')
capture(s,box);insert(s,assay(box));issue(s,'metal')
const old=encode(s),data=new Map([[oreKey,old]]),storage=()=>({getItem:k=>data.get(k)??null,setItem:(k,v)=>data.set(k,v)})
const log=journal(decode,assert.fail,storage,null)
for(const [id,reason] of [['local','隔离后复核'],['upstream','先查上游'],['missing','补采信号']]){
 const f=initial(),j=openOrder(f,id)
 j.clock=j.ms=31000
 advanceStage(f,'survey')
 assert.equal(assess(j.before),reason)
 if(id!=='local')assert.throws(()=>advanceStage(f,'zero',{zero:0,contact:true}))
 else{
  advanceStage(f,'zero',{zero:0,contact:true})
  assert.throws(()=>advanceStage(f,'issue'))
 }
}
assert.equal(pulses(12.7,'local').length,2)
assert.equal(assess(instrument('local',true)),'复检合格')
assert.equal(assess({...instrument(),lift:.17}),'保持隔离')
const j=openOrder(s)
assert.throws(()=>openOrder(s))
function round(){
 const raw=encode(s);assert.equal(JSON.parse(raw).schema,'olympus/water/6')
 assert.deepEqual(decode(raw),s)
 assert(log.write(raw,false,false,false,true,true))
 assert.equal(data.get(oreKey),old);assert.equal(data.get(forgeKey),raw)
 assert.equal(ledger(s).balance,0)
}
for(const [action,,end] of recipe.slice(0,-1)){
 round()
 assert.equal(action,at(j)[0])
 j.clock+=end*1000-j.ms;j.ms=end*1000
 assert.throws(()=>advanceStage(s,'done'))
 if(action==='mill'||action==='form'||action==='torque'||action==='receipt')assert.throws(()=>advanceStage(s,action,{mass:8,nm:8}))
 advanceStage(s,action,{zero:0,contact:true,seal:action==='deliver'?j.issue.seal:true,closed:true,mass:action==='form'?15:12,flat:.13,insulated:true,
  stopped:true,clear:true,seated:true,bolts:4,nm:4,pressure:101,signal:instrument('local',true)})
 assert.throws(()=>advanceStage(s,action))
 if(action==='swap'){recordHold(j,'stop');round();j.hold=''}
}
round()
assert.deepEqual(ledger(s),{source:122,left:106,raw:0,blank:0,slag:1,chips:3,cover:12,old:12,draw:16,balance:0})
for(const f of [q=>q.returned.kg10++,q=>q.part.swarf=0,q=>q.cert.batch='fake',q=>q.issue.mass++,q=>q.ms=0,q=>q.stamps[6]--,q=>q.before.volts[2]=24,q=>q.after.readings.pop(),q=>q.torque.count=3,q=>q.issue.lot='B1',q=>q.hold='stop',q=>q.step--,q=>q.step=0]){
 const d=JSON.parse(encode(s));f(d.forge);assert.throws(()=>decode(JSON.stringify(d)))
}
assert.equal(decode(old).forge,undefined)
console.log('WO-047-02 · original lot, 16 checkpoints, V5 retained, V6 validated, 13 negative cases')
