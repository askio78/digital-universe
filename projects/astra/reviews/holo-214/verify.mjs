import {readFileSync,writeFileSync} from 'node:fs'
import {fileURLToPath} from 'node:url'
import {strict as assert} from 'node:assert'
import {table,clearFloor,radius} from '../../olympus/flagFloor.js'
import {bays} from '../../olympus/flagSpec.js'
process.chdir(fileURLToPath(new URL('.',import.meta.url)))
const dir=process.env.OUT||'../../../../docs/olympus/holo-214'
const {camera,limits,picked}=JSON.parse(readFileSync(dir+'/geometry.json'))
const [cx,cy,cz]=camera.capt
assert.deepEqual(camera.capt,[-1.01,1.18,13.62,-.143,-.106,64])
const base=.76*table.scale
const bound=Math.hypot(340,105)/800
const eye=Math.hypot(cx,cz-table.v)
const lower=Math.min(...bays.map(b=>b.y-b.h/2))
const bottom=(cy-lower)/cz
const trials=[.30,.60].map(height=>{
 const top=-.85+.856+height+105/800
 const overhead=cy-bottom*(eye+bound)-top
 assert(overhead>0)
 return {height,topMetres:top,conservativeWindowClearanceMetres:overhead}
})
assert(bound<base)
let samples=0
for(const u of [-.96,.96])for(let j=0;j<=281;j++){
 assert(clearFloor(u,8.68+j/100));samples++
}
assert(limits[1][0]>679)
const r={baseline:'490656d',modelFaces:picked.reduce((s,p)=>s+p[2],0),nominalLength:680/800,ringDiameter:210/800,rotatingRadiusBound:bound,baseRadius:base,margin:base-bound,eyeDistance:eye,lowerWindowEdge:lower,trials,samples,walkingMargin:.96-base-radius-.015}
console.log(r)
writeFileSync(dir+'/checks.json',JSON.stringify(r,null,2)+'\n')
