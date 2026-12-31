import {build} from 'esbuild'
import {readFileSync as read,writeFileSync as write,mkdirSync} from 'node:fs'
import {fileURLToPath} from 'node:url'
import {resolve} from 'node:path'
import {createHash} from 'node:crypto'
import {strict as assert} from 'node:assert'
import {readShip} from '../holo-214/extract.mjs'
import {capture} from './survey.mjs'
process.chdir(fileURLToPath(new URL('.',import.meta.url)))
const base='../../../../',utf=f=>read(f,'utf8'),dst=resolve(process.env.OUT||base+'docs/olympus/bypass-223')
mkdirSync(dst,{recursive:true})
const model=process.env.SHIP||base+'assets/olympus/Olympus-01.glb'
const {raw,sha}=process.env.MESH?JSON.parse(utf(process.env.MESH)):await readShip(model)
assert.equal(sha,'37aad92d6c8b6d111c0506ec2cffcf081134fd1a9edf091bd4a81ee1934daf53')
assert.equal(sha,createHash('sha256').update(read(model)).digest('hex'))
// Clip out unrelated production rooms at build time. Keep the original G01
// batches, movable leaves, shutter banks and their actual synchroniser.
const src=utf('../../olympus/crewWay.js')
function chunk(a,b){
 const i=src.indexOf(a),j=src.indexOf(b,i)
 assert(i>=0&&j>i);return src.slice(i,j)
}
const way="import * as T from 'three'\n"+chunk('export const entry','export const inWay')+
 chunk('export function buildWay','// Fixed service run')+chunk('for(const [c,ms] of batch','return {root,openPilot')+
 'return {root,leaves,shutters,'+src.slice(src.indexOf('sync(open,bulk){'))
assert(way.includes('b(steel,a+s*1.4,-.35,z,.67,2.7,.52)')&&way.includes('.54+1.09*open[i]'))
const out=await build({absWorkingDir:process.cwd(),entryPoints:['viewer.js'],bundle:true,write:false,format:'iife',target:'es2022',minify:true,legalComments:'none',
 plugins:[{name:'isolated-gallery',setup(b){
  b.onLoad({filter:/[/\\]crewWay\.js$/},()=>({contents:way,loader:'js'}))
 }}]})
const html=utf('shell.html').replace('/*STYLE*/',()=>utf('theme.css')+'\n').replace('/*MODEL*/',()=>JSON.stringify(raw)).replace('/*DATA*/',()=>JSON.stringify(capture()))
 .replace('/*CODE*/',()=>out.outputFiles[0].text.replace(/<\/script/gi,'<\\/script'))+
 '\n<!--\n'+['../../node_modules/three/LICENSE',base+'LICENSE',base+'LICENSE-ASSETS.md'].map(utf).join('\n').replaceAll('--','- -')+'\n-->\n'
write(dst+'/index.html',html.replace(/[ \t]+$/gm,''))
console.log('05 / standalone',html.length,sha.slice(0,10))
