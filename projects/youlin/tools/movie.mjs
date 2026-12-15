import { build } from 'esbuild'
import { mkdir, writeFile, stat } from 'node:fs/promises'
import { launch } from './browser.mjs'
const browser = await launch()
const w = Number(process.env.W || 480),
  h = Number(process.env.H || 270)
const fps = Number(process.env.FPS || 24)
const from = Number(process.env.FROM || 0),
  until = Number(process.env.UNTIL || 24)
const dir = process.env.OUT || 'dist/storyboard'
const frames = Number(process.env.FRAMES || 0)
const step = frames ? 1 : Math.max(1, Math.round(fps / 2))
const t = Date.now()
const page = await browser.newPage({ viewport: { width: w, height: h } })
page.on('console', (m) => console.log(m.type(), m.text().slice(0, 1500)))
page.on('pageerror', console.error)
await mkdir(dir, { recursive: true })
try {
  const output = await build({
    entryPoints: ['tools/tour-entry.js'],
    write: false,
    minify: true,
    bundle: true,
    format: 'iife',
    target: 'es2020',
  })
  await page.setContent('<!doctype html><body style="margin:0"><canvas id="capture"></canvas></body>')
  await page.addScriptTag({ content: output.outputFiles[0].text })
  let n = 0
  for (let frame = Math.round(from * fps); frame < Math.round(until * fps); frame += step) {
    const file = dir + '/' + String(frame).padStart(4, '0') + '.png'
    if (!process.env.REPLACE) {
      try {
        if ((await stat(file)).size > 2000) continue
      } catch {}
    }
    const output = await page.evaluate((t) => window.goTime(t), frame / fps)
    await writeFile(file, Buffer.from(output, 'base64'))
    n++
    if (n === 1 || n % 12 === 0)
      console.log(
        'frame',
        frame,
        't',
        frame / fps,
        'mean sec/frame',
        (((Date.now() - t) * 0.001) / n).toFixed(2)
      )
  }
} finally {
  await browser.close()
}
