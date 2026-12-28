// Run from the 2.01 archive. Deliverable is a self-contained HTML file.
import {build} from 'esbuild'
import {readFileSync,writeFileSync,existsSync} from 'node:fs'
import {fileURLToPath} from 'node:url'
process.chdir(fileURLToPath(new URL('.',import.meta.url)))
const read=name=>readFileSync(name,'utf8')
const bundle=await build({
 absWorkingDir:process.cwd(),entryPoints:['viewer.js'],bundle:true,write:false,format:'iife',target:'es2022',minify:true,legalComments:'none'
})
const credits=['../../node_modules/three/LICENSE','../../../../LICENSE','../../../../LICENSE-ASSETS.md']
const poster='../../../../docs/olympus/rescue-201/poster.jpg'
const preview=existsSync(poster)?'#loading{background:center 18%/auto min(87vh, 79vw) no-repeat #061220 url(data:image/jpeg;base64,'+readFileSync(poster).toString('base64')+');align-content:end}':''
const out=read('shell.html')
 .replace('/*CSS*/',()=>read('../demeter-046/review.css').replaceAll('现役 V0.44.0','现役 V0.50.1').replace('/*POSTER*/',()=>preview))
 .replace('/*JS*/',()=>bundle.outputFiles[0].text.replace(/[ \t]+$/gm,'').replace(/<\/script/gi,'<\\/script'))+
 '\n<!--\n'+credits.map(read).join('\n').replaceAll('--','- -')+'\n-->\n'
writeFileSync('../../../../docs/olympus/rescue-201/index.html',out)
console.log('RESCUE 2.01 review · '+Buffer.byteLength(out)+' bytes')
