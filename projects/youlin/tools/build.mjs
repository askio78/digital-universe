import { build } from 'esbuild'
import { readFile, writeFile, mkdir } from 'node:fs/promises'
const read = (path) => readFile('src/' + path, 'utf8')
const worker = await build({
  entryPoints: ['src/export-worker.js'],
  write: false,
  minify: true,
  legalComments: 'none',
  bundle: true,
  format: 'iife',
  target: 'es2020',
})
const result = await build({
  entryPoints: ['src/main.js'],
  write: false,
  minify: true,
  legalComments: 'none',
  bundle: true,
  format: 'iife',
  target: 'es2020',
  loader: { '.svg': 'text' },
})
const css = await read('style.css')
let shell = (await read('shell.html'))
  .replace('/*STYLES*/', () => css)
  .replace('/*APP*/', () => result.outputFiles[0].text.replace(/<\/script/gi, '<\\/script'))
shell = shell.replace('__WORKER_BASE64__', () =>
  Buffer.from(worker.outputFiles[0].contents).toString('base64')
)
const poster = await readFile('public/poster.jpg')
shell = shell.replace('__POSTER__', 'data:image/jpeg;base64,' + poster.toString('base64'))
const score = await readFile('public/tour.mp3')
shell = shell.replace('__SCORE__', 'data:audio/mpeg;base64,' + score.toString('base64'))
const license = await readFile('node_modules/three/LICENSE', 'utf8')
const fflate = await readFile('node_modules/fflate/LICENSE', 'utf8')
shell = shell.replace('</html>', '<!-- Three.js\n' + license + '\nfflate\n' + fflate + '-->\n</html>')
await mkdir('dist', { recursive: true })
await writeFile('dist/index.html', shell)
console.log('Youlin · ' + (Buffer.byteLength(shell) / 1024).toFixed(1) + ' KiB')
