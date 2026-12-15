import { readFile } from 'node:fs/promises'
import { launch } from '../tools/browser.mjs'
const browser = await launch()
const page = await browser.newPage()
const html = await readFile('dist/index.html', 'utf8')
await page.setContent(html.split('<script>')[0] + '</body></html>')
await page.evaluate(() => {
  document
    .querySelectorAll('[data-icon]')
    .forEach((el) => (el.innerHTML = '<svg viewBox="0 0 24 24"></svg>'))
  document.getElementById('splash').hidden = true
  document.getElementById('tip').textContent = '拖动旋转　 ·　 滚轮缩放　 ·　 轻点鱼身查看细节'
  document.getElementById('storyTitle').textContent = '双侧机芯'
  document.getElementById('storyText').textContent =
    '两侧各有五枚齿轮。中央大轮带动小轮反向转动，前方的摆轮和铜色游丝往复摆动。试试慢放。'
})
const results = []
const sizes = [
  [320, 568],
  [344, 676],
  [360, 800],
  [375, 667],
  [390, 844],
  [414, 896],
  [428, 926],
  [600, 905],
  [720, 1100],
  [721, 1000],
  [768, 1024],
  [820, 1180],
  [853, 1280],
  [540, 340],
  [568, 320],
  [667, 375],
  [720, 410],
  [760, 350],
  [812, 375],
  [844, 390],
  [890, 413],
  [1024, 768],
  [1031, 729],
  [1080, 680],
  [1200, 600],
  [1440, 900],
  [1920, 1080],
  [2560, 1440],
  [320, 635],
  [720, 540],
  [600, 701],
  [620, 501],
  [828, 560],
  [892, 613],
  [903, 624],
  [929, 515],
  [970, 632],
  [921, 906],
  [1100, 720],
  [1270, 830],
  [1020, 510],
  [1092, 450],
  [1280, 578],
  [512, 304],
  [530, 340],
  [900, 390],
]
for (const [width, height] of sizes) {
  await page.setViewportSize({ width, height })
  const check = await page.evaluate(() => {
    const el = (s) => document.querySelector(s)
    const rect = (s) => el(s).getBoundingClientRect()
    const overlap = (a, b) =>
      Math.min(a.right, b.right) - Math.max(a.left, b.left) > 0 &&
      Math.min(a.bottom, b.bottom) - Math.max(a.top, b.top) > 0
    const result = []
    for (const mode of ['observe', 'explode', 'shape', 'pond', 'tour']) {
      const isShape = mode === 'shape',
        detail = mode === 'explode',
        pond = mode === 'pond',
        tour = mode === 'tour'
      document.body.dataset.mode = mode
      document.body.classList.toggle('detail', detail)
      document.body.classList.toggle('touring', tour)
      el('#story').hidden = el('#splitPanel').hidden = !detail
      el('#shapePanel').hidden = !isShape
      el('#labels').hidden = isShape || pond
      el('#orbit').hidden = pond
      el('#drop').hidden = el('#pondPanel').hidden = !pond
      el('.tourBar').hidden = !tour
      const testGroup = (selectors) => {
        const visible = selectors.filter(
          (s) => rect(s).width > 0 && getComputedStyle(el(s)).visibility !== 'hidden'
        )
        visible.forEach((s, i) => {
          const r = rect(s)
          if (r.left < -1 || r.right > innerWidth + 1 || r.top < -1 || r.bottom > innerHeight + 1)
            result.push([mode, s + ' offscreen'])
          for (const next of visible.slice(i + 1))
            if (overlap(r, rect(next))) result.push([mode, s + ' vs ' + next])
        })
      }
      testGroup([
        '.wordmark',
        '.modes',
        '.utilities',
        '#splitPanel',
        '#shapePanel',
        '#pondPanel',
        '.dock',
        '.zoom',
        '.samples',
        '#story',
        '.tourBar',
      ])
      if (isShape) testGroup(['.shapeHead h2', '#topology', '.presets', '.shapeParts', '#export'])
      if (
        detail &&
        innerWidth <= 720 &&
        innerHeight > 500 &&
        rect('#story').top < rect('#splitPanel').bottom + 0.16 * innerHeight
      )
        result.push([mode, 'too little room'])
      if (el('.tourBar').scrollWidth > el('.tourBar').clientWidth + 1) result.push([mode, 'tour overflows'])
    }
    return result
  })
  if (check.length) results.push([width, height, check])
}
console.log(sizes.length, 'sizes × 5 modes evaluated', JSON.stringify(results))
await browser.close()
if (results.length) process.exitCode = 1
