// Run from the V0.42.0 checkout. Deliverable is a self-contained HTML file.
import {build} from 'esbuild'
import {readFileSync,writeFileSync,existsSync} from 'node:fs'
import {fileURLToPath} from 'node:url'
process.chdir(fileURLToPath(new URL('.',import.meta.url)))
const read=name=>readFileSync(name,'utf8')
const bundle=await build({
 absWorkingDir:process.cwd(),entryPoints:['viewer.js'],bundle:true,write:false,format:'iife',target:'es2022',minify:true,legalComments:'none'
})
const credits=['../../node_modules/three/LICENSE','../../../../LICENSE','../../../../LICENSE-ASSETS.md']
const poster='../../../../docs/olympus/hades-043.jpg'
const preview=existsSync(poster)?'#loading{background:center/contain no-repeat #061220 url(data:image/jpeg;base64,'+readFileSync(poster).toString('base64')+');align-content:end}':''
const out=read('shell.html')
 .replace('/*POSTER*/',()=>preview)
 .replace('/*CSS*/',()=>read('review.css'))
 .replace('/*JS*/',()=>bundle.outputFiles[0].text.replace(/[ \t]+$/gm,'').replace(/<\/script/gi,'<\\/script'))+
 '\n<!--\n'+credits.map(read).join('\n').replaceAll('--','- -')+'\n-->\n'
writeFileSync('../../../../docs/olympus/hades-043.html',out)
console.log('X02 review · '+Buffer.byteLength(out)+' bytes')
