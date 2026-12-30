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

// A restored payload can live in a later storage slot. Show the active slot,
// preserve earlier generations and give a journal warning priority over the label.
for(let n=1;n<=6;n++){
 const elements={accounts:{replaceChildren(){},append(){}},stores:{showModal(){this.open=true}}}
 globalThis.document={getElementById:id=>elements[id]??={},createElement:()=>({})}
 const slots=new Map()
 for(let i=1;i<=n;i++)slots.set('olympus.water.v'+i,encode(initial()))
 globalThis.localStorage={getItem:key=>slots.get(key)??null,setItem:()=>assert.fail('reading inventory must not write')}
 const berth={depot:{stock(){}},bay:{update(){}}}
 stores({add(){}},sortie({x:307.5,y:28.5,z:-60.1}),{slots:['TK-01']},()=>{},()=>{},berth,{duty:()=>null},()=>true)
 elements.inventory.onclick()
 assert(elements.stores.open)
 const label=elements.persist.textContent
 if(n===1)assert.equal(label,'库存自动保存于本浏览器')
 else assert(label.startsWith('当前使用 V'+n+' 库存'),label)
 elements.inventory.classList={add(){}}
 slots.set('olympus.water.v'+n,encode({...initial(),ice:20,total:20}))
 elements.inventory.onclick()
 assert.match(elements.persist.textContent,/另一页面已更新库存/)
}
delete globalThis.document
delete globalThis.localStorage
