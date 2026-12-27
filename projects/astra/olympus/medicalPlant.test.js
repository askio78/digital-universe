import test from 'node:test'
import assert from 'node:assert/strict'
import {exercise} from './medicalPlant.js'
import {passages} from './passages.js'
const map=passages(undefined,undefined,true,true)
function go(m){
 const {q,w,command,tick}=m
 assert(command('reserve',true));tick(1100)
 assert.equal(q.phase,'bed');assert(!command('match','G08')&&q.kits===4)
 assert(command('match','G06')&&command('send')&&command('accept')&&!command('accept'))
 tick(60);assert(w.monitor>0&&q.used===1&&!m.run)
}
for(const source of ['HL28.5shop','O2','M02','HR41.5shop'])test(source+' · 到床双签、交班、双人随护与归舱',()=>{
 const m=exercise(map,source,source[1]==='R'?'backup':'main'),{q,s,command,tick,until,board}=m
 go(m)
 if(source!=='M02'){
  until(14.5);assert(command('train'));tick(100)
  for(const j of [0,1,0])assert(command('answer',j),s.note)
  assert(command('certify'));until(16.1);assert.equal(m.proposed,10)
 }else{
  until(15.9);assert(command('extend'));until(18.05);assert.equal(m.proposed,3)
 }
 assert(command('offer')&&q.owner==='G08'&&command('take'),s.note)
 if(source!=='M02')assert(q.owner==='G11'&&!m.crew.onPost(10))
 until(18.5)
 assert(!command('release',false)&&command('release',true),s.note)
 tick(250)
 assert.equal(q.phase,'home');assert(command('confirm')&&command('clean'))
 assert.equal(m.crew.list[5].id,'room7')
 assert(s.totals[0].cycles===(source[1]==='L'||source[1]==='R'?0:3))
 assert(q.kits===3&&q.order===1&&command('resupply')&&!command('resupply')&&command('remove'))
 until(21.5)
 assert(!board.s.debt[3]&&!board.s.debt[7])
 const f=m.checkpoint()
 assert(m.validate(f,2)&&!m.validate(f,1));f.wh=999;assert(!m.validate(f,2))
})
test('未满编、断桥、通信失效与母线故障不得绕开接收',()=>{
 for(const n of [5,8]){
  const m=exercise(map,'M02','main',n)
  assert(!m.command('reserve',true));m.tick(1800);assert(m.s.alarm&&!m.q.bed)
 }
 const m=exercise(map,'O2')
 m.dc.escape.configure(true,false);assert(!m.command('reserve',true))
 m.dc.escape.configure(true,true);assert(m.command('reserve',true))
 for(let i=0;i<600&&!m.run;i++)m.tick(1)
 assert(m.run)
 m.s.signal=false;m.tick(1);assert(m.run.s.stopped)
 const k=m.run.s.i
 m.s.signal=true;m.tick(6);assert.equal(m.run.s.i,k);assert(m.command('resume'))
 m.w.trip=true;m.tick(2);assert(!m.command('resume'));m.w.trip=false;m.tick(5)
 assert(m.command('ack')&&m.command('resume'));m.tick(720);assert.equal(m.q.phase,'bed')
})
test('已核准备岗随静稳记录恢复，护送期间禁止覆盖，清洁余量不足停接',()=>{
 const m=exercise(map)
 m.until(14.5);assert(m.command('train'));m.tick(450)
 assert(m.command('answer',0)&&m.command('pauseTraining'))
 m.tick(640);assert(m.command('train'));m.tick(450)
 assert(m.command('answer',1)&&m.command('answer',0)&&m.command('certify'))
 m.tick(640)
 const f=m.checkpoint(),fresh=exercise(map)
 assert(!m.hold()&&fresh.validate(f,2));fresh.restore(f);assert(fresh.board.s.cert)
 assert(!fresh.validate({...f,watch:{...f.watch,mentor:'G11'}},2))
 assert(!fresh.validate({...f,ledger:{...f.ledger,owner:'unknown'}},2))
 fresh.w.water=0;fresh.w.waste=16
 assert(!fresh.command('reserve',true))
 const onboard=exercise(map)
 assert(onboard.command('reserve',true)&&onboard.hold())
})
