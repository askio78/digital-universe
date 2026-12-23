import assert from 'node:assert/strict'
import {stores} from './stores.js'
import {initial,encode} from './water.js'
import {sortie} from './sortie.js'

// Exercise the J menu independently of the renderer. A foreground monitor
// would swallow walking keys before the player could leave the seat.
for(const action of ['unload','through','voyage','tank']){
 const elements={}
 globalThis.document={getElementById:id=>elements[id]??={},createElement:()=>({})}
 const panel=elements.stores={open:true,close(){this.open=false},showModal(){this.open=true}}
 const stock=action==='tank'?{ice:20}:{cargo:20}
 let saved=encode({...initial(),...stock,total:20})
 globalThis.localStorage={getItem:()=>saved,setItem:(_,v)=>saved=v}
 const boat=sortie({x:307.5,y:28.5,z:-60.1})
 if(action!=='voyage')boat.action()
 let duty,finish,runs=0
 const monitor={
  active:()=>!!duty,duty:()=>duty,
  beginDuty(){assert(!duty);duty={}},
  start(s,commit){assert(duty);assert(!panel.open);finish=commit},
  run(){runs++},
  finishDuty(label,ok){assert(ok);duty=null}
 }
 const berth={depot:{stock(){}},bay:{update(){}}}
 const mission=stores({add(){}},boat,{slots:['TK-01']},()=>{},()=>{},berth,monitor,()=>true)
 elements[action==='tank'?'through':action].onclick()
 assert(!mission.paused())
 if(action!=='tank'){
  assert.equal(mission.inventory().cargo,20)
  finish(1)
 }
 assert(!mission.paused())
 assert.equal(mission.inventory().ice,20)
 assert.equal(runs,action==='unload'?0:1)
 assert.equal(!!duty,action!=='unload')
}
delete globalThis.document
delete globalThis.localStorage
