import {socket} from '../../olympus/receiving.js'
import {freightPath} from '../../olympus/flowJobs.js'
import {routePoints} from '../poseidon-044/plan.js'
import {shelves,receive} from '../../olympus/warehouse.js'
import {refining} from '../../olympus/refining.js'
import {classify,samples} from '../../olympus/quarantine.js'
import {returnPort} from '../../olympus/flowSpec.js'
export {socket,returnPort}
// Hull metres. The dock ends at Z 3.925. A sealed connector meets the rigid frame at Z 4.80.
export const site={
 frame:[323.55,-8.9,5.8,3.35,2.36,2],
 neck:[322.6,-8.9,4.3625,.66,.66,.875],
 access:[323.55,-8.9,7.225,3.35,2.36,.85],
 spare:[326.55,-8.9,5.8,2,2.36,2]
}
export const rejected=[325.55,-8.9,3.1,3.35,2.36,2]
export const links=[['EX-01','window'],['window','freight'],['freight','C01'],['C01','Q01'],['Q01','B1'],
 ['B1','LC-01'],['LC-01','E02'],['E02','depot'],['depot','rack4'],['rack4','room1']]
export const walks=links.map(([a,b])=>({a,b,...routePoints(a,b),back:routePoints(b,a)?.cost}))
export const mid=[...walks.slice(1,6)]
export const mine={id:'D-01',sector:4,lane:1,product:refining(24,classify(samples[1]).lane,samples[1]).product}
export const demo=Array.from({length:48},(_,i)=>({...mine,id:'TEST-'+i,sector:1+Math.floor(i/6)}))
export const paths=[2,1].map(kind=>{
 const path=freightPath([mine],{id:mine.id,kind:'residue'})
 if(kind===2)return path
 const [x,y,z]=socket(4,1,0).toArray()
 return [[x,y,z],[x,y+.045,z],[x,y+.045,path[2][2]],[path[3][0],y+.045,path[3][2]],...path.slice(4)]
})
// A disposable review worksheet. No local storage, recovery hooks or production dispatch.
export function propose(rows,row,{gross=200,tare=40,tail=38,loss=0,locked=false,verified=false,power=true,training=false}={}){
 const hold=state=>({rows,state})
 if(training)return hold('demo')
 if(![gross,tare,tail,loss,row.product].every(x=>Number.isSafeInteger(x)&&x>=0)||
   gross!==200||tare!==40||gross-tare!==row.product+tail+loss||row.lane!==1)return hold('weigh')
 const existing=rows.find(r=>r.id===row.id)
 if(existing)return hold(['sector','product','lane'].every(k=>existing[k]===row[k])&&existing.tail===tail&&existing.loss===loss?'duplicate':'conflict')
 if(shelves(rows,row.sector,row.lane).full)return hold('full')
 if(!locked||!verified||!power)return hold('wait')
 return {rows:receive(rows,{...row,tail,loss}),state:'signed'}
}
export function replay(mode){
 const opts={locked:true,verified:true}
 if(mode===0)return propose(demo,mine,opts)
 if(mode===1)return propose([],mine,{...opts,power:false})
 if(mode===3)return propose([],mine,{...opts,tail:36})
 let r=propose([],mine,opts)
 for(let i=0;i<3;i++)r=propose(r.rows,mine,opts)
 return r
}
