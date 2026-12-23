// The old V1 JSON is also consumed by frozen Pages builds. Keep the exact schema.
// Recheck the last accepted bytes UNDER the origin lock, not when opening a panel.
export const stockKey='olympus.water.v1'
export function journal(read,notice,storage=()=>globalThis.localStorage,locks=globalThis.navigator?.locks){
 let expected=null,pending=null,writing=false,reason=''
 function fail(message){
  pending=null
  if(!reason){reason=message;notice(message)}
  return false
 }
 const conflict='另一页面已更新库存。本页停止写入，请先导出本页进度，再刷新。'
 const offline='本地存储不可用。本页进度仍可导出。'
 try{
  expected=storage().getItem(stockKey)
  if(expected!==null)read(expected)
 }catch{reason='存储不可用或原存档异常。已保护原档，本页进度请单独导出。'}
 function check(){
  if(reason)return false
  try{return storage().getItem(stockKey)===expected||fail(conflict)}
  catch{return fail(offline)}
 }
 function commit(){
  if(pending===null||!check())return
  const next=pending;pending=null
  try{
   storage().setItem(stockKey,next)
   expected=next
   check()
  }catch{fail(offline)}
 }
 function flush(){
  if(writing||pending===null||reason)return
  if(!locks?.request){commit();return}
  writing=true
  // Jobs can advance several times while waiting. Persist the newest complete snapshot.
  try{
   locks.request(stockKey,{mode:'exclusive'},commit)
    .catch(()=>fail(offline)).finally(()=>{writing=false;flush()})
  }catch{writing=false;fail(offline)}
 }
 function write(next){
  if(!check())return false
  pending=next;flush()
  return !reason
 }
 return {check,write,conflict:()=>reason===conflict,available:()=>!reason,message:()=>reason,busy:()=>pending!==null}
}
