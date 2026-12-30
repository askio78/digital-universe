import {p3Names} from './propulsion.js'

// Maintenance records are entered here, never by clicking the projection.
export function p3Panel({motor,ship,ready,wake}){
 const desk=document.getElementById('p3Service'),status=desk.querySelector('output')
 const buttons=p3Names.map((id,i)=>{
  const b=document.createElement('button')
  b.type='button';b.onclick=()=>act(id,i)
  desk.querySelector('div').append(b)
  return b
 })
 let pending='',expiry=0,key=''
 function reset(){pending='';key=''}
 desk.ontoggle=()=>{reset();refresh(true)}
 function act(id,i){
  if(!desk.open)return
  const failed=motor.faults().includes(id),intent=id+(failed?'pass':'fail')
  if(pending!==intent||performance.now()>=expiry){
   pending=intent;expiry=performance.now()+5000
  }else{
   reset()
   if(failed){
    const unit=ship.getObjectByName('推进器 '+(i+1))
    motor.retest(id,ready()&&unit?.children.some(o=>o.name===id))
   }else motor.report(id)
  }
  refresh(true);wake()
 }
 function refresh(visible){
  if(!visible||!desk.open||performance.now()>=expiry)pending=''
  const faults=motor.faults(),canPass=ready()&&motor.s.phase==='待机'
  const next=[faults,canPass,pending].join('/')
  if(key===next)return
  key=next
  desk.querySelector('summary').textContent=faults.length?'故障　'+faults.map(id=>id.slice(-2)).join('、'):'单机报障与复测'
  desk.dataset.fault=String(!!faults.length)
  for(const [i,b] of buttons.entries()){
   const id=p3Names[i],fault=faults.includes(id),again=pending===id+(fault?'pass':'fail')
   b.textContent=id.slice(-2)+' '+(again?'确认':fault?'复测':'报障')
   b.disabled=fault&&!canPass
   b.dataset.warn=String(fault||again)
  }
  const op=pending.slice(0,7)
  status.textContent=pending?op+(pending.endsWith('pass')?' 检修复测已通过？再点确认。':' 确认故障？再点将锁定本航次试车。'):
   faults.length&&!canPass?'待机、供电和动力间安全后方可复测。':'本航次记录。检修合格后逐台确认复测。'
 }
 return refresh
}
