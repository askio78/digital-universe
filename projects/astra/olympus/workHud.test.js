import assert from 'node:assert/strict'
import {readFileSync} from 'node:fs'
import {timeline} from './workHud.js'
assert.deepEqual(timeline(6.5,13),{ratio:.5,label:'50%'})
assert.equal(timeline(12.999,13).label,'99%')
assert.equal(timeline(14,13).label,'100%')
assert.equal(timeline(0,0).label,'0%')
const html=readFileSync(new URL('index.html',import.meta.url),'utf8')
for(const [,id] of html.matchAll(/(?:data-group|aria-controls)="([^"]+)"/g))
 assert.ok(html.includes('id="'+id+'"'),id)
