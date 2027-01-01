import {build} from 'esbuild'
import {createHash} from 'node:crypto'
import {readFileSync as read,writeFileSync as write,mkdirSync} from 'node:fs'
import {fileURLToPath} from 'node:url'
import {resolve} from 'node:path'
import assert from 'node:assert/strict'
import {readShip} from '../holo-214/extract.mjs'
import {capture} from './probe.mjs'
import {inspect} from './measure.mjs'
process.chdir(fileURLToPath(new URL('.',import.meta.url)))
const base='../../../../',out=resolve(process.env.OUT||base+'docs/olympus/refuge-225')
const text=k=>read(k,'utf8'),model=process.env.SHIP||base+'assets/olympus/Olympus-01.glb'
const {raw,sha}=process.env.MESH?JSON.parse(text(process.env.MESH)):await readShip(model)
assert.equal(sha,'37aad92d6c8b6d111c0506ec2cffcf081134fd1a9edf091bd4a81ee1934daf53')
assert.equal(sha,createHash('sha256').update(read(model)).digest('hex'))
const d=capture()
d.measure=inspect(d);d.guard=d.measure.guard
const bundle=await build({absWorkingDir:process.cwd(),entryPoints:['viewer.js'],bundle:true,write:false,format:'iife',target:'es2022',minify:true,legalComments:'none'})
const license=['../../node_modules/three/LICENSE',base+'LICENSE',base+'LICENSE-ASSETS.md'].map(text).join('\n').replaceAll('--','- -')
const html=text('shell.html').replace('/*STYLE*/',()=>text('theme.css')).replace('/*DATA*/',()=>JSON.stringify(d))
 .replace('/*SHIP*/',()=>JSON.stringify(raw)).replace('/*APP*/',()=>bundle.outputFiles[0].text.replace(/<\/script/gi,'<\\/script'))
mkdirSync(out,{recursive:true})
write(out+'/index.html',html.replace(/[ \t]+$/gm,'')+'\n<!--\n'+license+'\n-->\n')
console.log('08 / X02',out,html.length,sha.slice(0,10))
