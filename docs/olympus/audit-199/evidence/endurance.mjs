// Counterfactual, not an on-board seven-day physical run. Run from project root.
import {pathToFileURL} from 'node:url'
import {resolve} from 'node:path'
import assert from 'node:assert/strict'
const load=n=>import(pathToFileURL(resolve('projects/astra/olympus/'+n+'.js')))
const {prometheus}=await load('prometheus'),{ratings}=await load('powerSpec')
const {stocks,consume}=await load('gaiaHome')
const results=[]
for(const rings of [2,0]){
 const g=prometheus(),q=stocks()
 const input={zeus:42,athena:24,rings}
 // One representative first 60 s for baseline electrical demand only.
 g.advance(60,input)
 const rate=g.s.draw,burn=g.s.fuelUsed/60
 const budget=ratings.fuelMJ*ratings.efficiency
 const row={rings,baseMW:rate,thermalMJps:burn,budgetMJ:budget,days:budget/rate/86400,
    shortMJ:7*86400*rate-budget,startsAt:'fresh'}
 if(!rings){results.push(row);continue}
 let remaining=168*60
 for(let minute=1;minute<=remaining;minute++){
  if(minute>1)g.advance(60,input)
  const a=g.powered('water'),life=g.powered('life')
  if(!a&&row.dropAfterMinutes==null)row.dropAfterMinutes=minute
  if(!life&&!row.noLife)row.noLife=minute
  // Credit the water loop only if the minute ends with water and life power.
  if(!consume(q,13,60,.8,a&&life)&&!row.shortage)row.shortage=minute
 }
 assert(row.dropAfterMinutes)
 Object.assign(row,{h168:{bus:g.bus(),life:g.powered('life'),water:g.powered('water'),
    waterKg:q.water,oxygenKg:q.oxygen,foodKg:q.food,blocked:q.blocked,reserveMJ:g.s.auxFuel,
    fuel:g.s.fuel,minutes:g.s.time/60,balanceMJ:g.balance()}})
 results.push(row)
}
console.log(JSON.stringify(results,null,2))
