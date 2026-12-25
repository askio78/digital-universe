// Run from the 1.86 archive. Deliverable is a self-contained HTML file.
import {build} from 'esbuild'
import {readFileSync,writeFileSync,existsSync} from 'node:fs'
import {fileURLToPath} from 'node:url'
process.chdir(fileURLToPath(new URL('.',import.meta.url)))
const read=name=>readFileSync(name,'utf8')
const bundle=await build({
 absWorkingDir:process.cwd(),entryPoints:['viewer.js'],bundle:true,write:false,format:'iife',target:'es2022',minify:true,legalComments:'none'
})
const credits=['../../node_modules/three/LICENSE','../../../../LICENSE','../../../../LICENSE-ASSETS.md']
const poster='../../../../docs/olympus/demeter-046.jpg'
const preview=existsSync(poster)?'#loading{background:center 18%/auto min(87vh, 79vw) no-repeat #061220 url(data:image/jpeg;base64,'+readFileSync(poster).toString('base64')+');align-content:end}':''
const out=read('shell.html')
 .replace('/*CSS*/',()=>read('review.css').replace('/*POSTER*/',()=>preview))
 .replace('/*JS*/',()=>bundle.outputFiles[0].text.replace(/[ \t]+$/gm,'').replace(/<\/script/gi,'<\\/script'))+
 '\n<!--\n'+credits.map(read).join('\n').replaceAll('--','- -')+'\n-->\n'
writeFileSync('../../../../docs/olympus/demeter-046.html',out)
console.log('DEMETER 046 review · '+Buffer.byteLength(out)+' bytes')
