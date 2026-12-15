import { readFile } from 'node:fs/promises'
import { launch, capture } from '../tools/browser.mjs'
import assert from 'node:assert/strict'
const browser = await launch()
const ctx = await browser.newContext({
  viewport: { width: 390, height: 844 },
  hasTouch: true,
  isMobile: true,
})
const page = await ctx.newPage()
const errors = []
page.on('pageerror', (err) => errors.push(err))
page.on('console', (m) => {
  if (m.type() === 'error') errors.push(m.text().slice(0, 1600))
})
page.setDefaultTimeout(65000)
try {
  await page.context().setOffline(true)
  await page.setContent(await readFile('dist/index.html', 'utf8'))
  await page.waitForSelector('#splash', { state: 'hidden' })
  const cdp = await ctx.newCDPSession(page)
  const touch = (type, xy) =>
    cdp.send('Input.dispatchTouchEvent', {
      type: 'touch' + type,
      touchPoints: xy.map(([x, y], id) => ({ id, x, y, force: 0.6 })),
    })
  const tap = (sel) => page.locator(sel).tap()
  await touch('Start', [
    [145, 420],
    [245, 420],
  ])
  await touch('Move', [
    [88, 401],
    [308, 450],
  ])
  await touch('End', [])
  const zoom = parseInt(await page.locator('#zoomLevel').textContent())
  console.log('Pinch', zoom)
  assert(zoom > 180)
  await tap('#home')
  await touch('Start', [[160, 370]])
  await touch('Move', [[238, 455]])
  await touch('End', [])
  await tap('button[data-mode=explode]')
  await tap('#shell')
  await page.waitForTimeout(1200)
  assert.equal(await page.locator('#shell').textContent(), '显示鳞甲')
  await page
    .getByRole('button', { name: '03 分节脊柱' })
    .tap({ timeout: 7500 })
    .catch(() => page.locator('#markers .tag').nth(2).tap({ force: true }))
  await page.waitForTimeout(1100)
  assert.equal(await page.locator('#storyTitle').textContent(), '分节脊柱')
  await page.setViewportSize({ width: 568, height: 320 })
  await page.waitForTimeout(1200)
  await page.screenshot({ animations: 'disabled', path: capture('phone-landscape.png') })
  assert(await page.locator('#story').isVisible())
  await tap('#closeStory')
  await page.setViewportSize({ width: 390, height: 844 })
  await tap('button[data-mode=pond]')
  await page.waitForTimeout(1300)
  await page.touchscreen.tap(209, 337)
  await page.waitForFunction(() => document.getElementById('fed').textContent === '1')
  console.log('Touch picked the spine and fed the fish.')
  await tap('#demo')
  await tap('#tourSound')
  await page.waitForTimeout(1600)
  assert.equal(await page.locator('#tourSound').getAttribute('aria-pressed'), 'true')
  await tap('#tourPlay')
  const paused = await page.locator('#countdown').innerText()
  await page.waitForTimeout(1200)
  assert.equal(paused, await page.locator('#countdown').innerText())
  await tap('#tourPlay')
  await page.waitForTimeout(2150)
  await page.waitForFunction((txt) => document.querySelector('#countdown').innerText !== txt, paused)
  await tap('#tourClose')
  assert.equal(await page.locator('body').getAttribute('data-mode'), 'pond')
  console.log('Tour resumed correctly', errors)
  assert.equal(errors.length, 0)
} finally {
  await browser.close()
}
