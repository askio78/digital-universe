import test from 'node:test'
import assert from 'node:assert/strict'
import {medicalLedger,validLedger} from './medicalLedger.js'
test('AS-01 · 错带、重复双签、旧单、错舱与违序均不记账',()=>{
 const {s,event}=medicalLedger()
 const run=(k,opts={})=>event(k,{id:s.id,ok:true,by:'G04',lock:true,qualified:true,band:'G06',pair:true,...opts})
 assert(validLedger(s)&&!run('take'))
 for(let i=0;i<4;i++){
  const old=s.id
  assert(run('reserve',{source:'HL28.5shop'})&&!run('reserve',{source:'O2'}))
  assert(run('go')&&!run('arrive',{at:'asRx'})&&run('arrive',{at:'asBed'}))
  assert(!run('match',{band:'G05'})&&!run('match',{id:old}))
  assert(run('match')&&run('send')&&!run('accept'))
  assert(!run('accept',{by:'G11',qualified:false})&&s.owner==='G04 + G07'&&s.used===i)
  assert(run('accept',{by:'G08'})&&!run('accept',{by:'G08'})&&s.used===i+1)
  assert(run('offer',{by:'G08',next:'G04',readback:true})&&!run('take')&&s.owner==='G08')
  assert(run('take',{readback:true})&&!run('release',{fit:true,cleared:true}))
  assert(run('release',{fit:true,cleared:true,authorized:true})&&run('return')&&!run('home',{at:'room6'}))
  assert(run('home',{at:'room7'})&&s.bed&&run('confirm',{by:'G06',at:'room7'}))
  assert(run('clean',{washed:true,sealed:true})&&validLedger(s))
 }
 assert(!run('reserve',{source:'O2'})&&s.kits===0&&s.order===1)
 const v={intact:true,order:1,at:'asSupply'}
 assert(run('resupply',v)&&!run('resupply',v)&&run('remove',{intact:true,at:'asAir'}))
 assert(validLedger(s)&&s.kits===4&&s.delivered===4)
 assert(!validLedger({...s,kits:3}))
})
