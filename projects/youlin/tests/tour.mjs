import { readFile } from 'node:fs/promises'
import { launch, capture } from '../tools/browser.mjs'
import assert from 'node:assert/strict'
const browser = await launch()
const page = await browser.newPage({ viewport: { width: 1010, height: 685 } })
page.on('console', (m) => console.log(m.type(), m.text().slice(0, 1800)))
const errors = []
page.on('pageerror', (e) => errors.push(e.message))
page.on('console', (m) => {
  if (m.type() === 'error') errors.push(m.text().slice(0, 700))
})
try {
  const html = await readFile('dist/index.html', 'utf8')
  const requests = []
  page.on('request', (r) => {
    if (/^https?:/.test(r.url())) requests.push(r.url())
  })
  await page.context().setOffline(true)
  await page.setContent(html)
  await page.waitForSelector('#splash', { state: 'hidden', timeout: 65000 })
  const click = (q) => page.locator(q).dispatchEvent('click')
  await page.screenshot({ animations: 'disabled', path: capture('tour-idle.png') })
  await click('button[data-mode=explode]')
  await page.waitForTimeout(980)
  await click('#shell')
  await page.waitForTimeout(2600)
  await page.screenshot({ animations: 'disabled', path: capture('tour-mech.png') })
  await click('#demo')
  await page.waitForTimeout(1370)
  await page.screenshot({ animations: 'disabled', path: capture('tour-start.png') })
  await click('#tourPlay')
  await page.waitForTimeout(2000)
  assert.equal(await page.locator('#tourPlay').getAttribute('aria-label'), '继续演示')
  await click('#tourPlay')
  await page.waitForFunction(() => document.querySelector('.tourBar').hidden, null, { timeout: 115000 })
  assert.equal(await page.locator('#shell').textContent(), '显示鳞甲')
  assert.equal(await page.locator('body').getAttribute('data-mode'), 'explode')
  assert.deepEqual(requests, [])
  console.log('Entire demo completed offline. Previous mode and hidden shell restored.')
  await page.setViewportSize({ width: 390, height: 844 })
  await click('button[data-mode=observe]')
  await page.waitForTimeout(3100)
  await page.screenshot({ animations: 'disabled', path: capture('tour-small.png') })
  await click('#demo')
  await page.waitForTimeout(1200)
  await page.keyboard.press('Escape')
  await page.waitForTimeout(1400)
  assert(await page.locator('.tourBar').isHidden())
  console.log(
    'esc and mobile',
    await page.locator('body').getAttribute('data-mode'),
    await page.locator('.tourBar').isHidden()
  )
  assert.deepEqual(errors, [])
} finally {
  await browser.close()
}
