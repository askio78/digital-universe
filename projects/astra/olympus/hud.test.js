import assert from 'node:assert/strict'
import {angle,scanReport} from './hud.js'
import {duration,surveyPose} from './maintenance.js'
import {readFileSync} from 'node:fs'
assert.equal(angle(-Math.PI/2),'270°')
assert.equal(angle(2*Math.PI),'0°')
assert.match(scanReport(surveyPose(0)),/待命.*预计 31 秒/)
assert.match(scanReport(surveyPose(18.4)),/2 \/ 3.*13 秒/)
assert.match(scanReport(surveyPose(duration)),/巡检完成.*3 \/ 3.*已归位/)
const html=readFileSync(new URL('index.html',import.meta.url),'utf8')
const ids=[...html.matchAll(/\bid="([^"]+)"/g)].map(m=>m[1])
assert.equal(new Set(ids).size,ids.length)
for(const [,target] of html.matchAll(/data-(?:pane|link)="([^"]+)"/g))assert.ok(ids.includes(target),target)
