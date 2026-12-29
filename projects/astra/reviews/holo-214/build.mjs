import {build} from 'esbuild'
import {readFileSync as read,writeFileSync as write,mkdirSync} from 'node:fs'
import {fileURLToPath} from 'node:url'
import {resolve} from 'node:path'
import {readShip} from './extract.mjs'
import {strict as assert} from 'node:assert'
process.chdir(fileURLToPath(new URL('.',import.meta.url)))
const base='../../../../',utf=f=>read(f,'utf8')
const dst=resolve(process.env.OUT||base+'docs/olympus/holo-214')
mkdirSync(dst,{recursive:true})
const {raw,sha,limits,picked}=await readShip(process.env.HULL||base+'assets/olympus/Olympus-01.glb')
assert.equal(sha,'37aad92d6c8b6d111c0506ec2cffcf081134fd1a9edf091bd4a81ee1934daf53')
const pose=utf('../../olympus/flagDesk.js').match(/const presets=\{capt:(\[[^\]]+\]),hall:(\[[^\]]+\])/)
const parse=s=>s.slice(1,-1).split(',').map(Number)
const camera={capt:parse(pose[1]),hall:parse(pose[2])}
const out=await build({absWorkingDir:process.cwd(),entryPoints:['viewer.js'],bundle:true,write:false,format:'iife',target:'es2022',minify:true,legalComments:'none',define:{POSE:JSON.stringify(camera)}})
const html=utf('shell.html').replace('/*STYLE*/',()=>utf('review.css')).replace('/*MODEL*/',()=>JSON.stringify(raw)).replace('/*CODE*/',()=>out.outputFiles[0].text.replace(/<\/script/gi,'<\\/script'))+
'\n<!--\n'+['../../node_modules/three/LICENSE',base+'LICENSE',base+'LICENSE-ASSETS.md'].map(utf).join('\n').replaceAll('--','- -')+'\n-->\n'
write(dst+'/index.html',html.replace(/[ \t]+$/gm,''))
write(dst+'/geometry.json',JSON.stringify({sha,limits,camera,picked},null,2)+'\n')
