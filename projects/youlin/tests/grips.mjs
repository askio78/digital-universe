import { launch, capture } from '../tools/browser.mjs'
import { readFile } from 'node:fs/promises'
import assert from 'node:assert/strict'
const browser = await launch()
const errors = []
try {
  for (const phone of [false, true]) {
    const page = await browser.newPage({
      viewport: phone ? { width: 390, height: 844 } : { width: 1190, height: 753 },
      isMobile: phone,
      hasTouch: phone,
    })
    page.on('pageerror', (e) => errors.push(e.message))
    page.on('console', (m) => {
      if (m.type() === 'error') errors.push(m.text().slice(0, 600))
    })
    await page.context().setOffline(true)
    page.setDefaultTimeout(45000)
    const cdp = await page.context().newCDPSession(page)
    const finger = (type, x, y) =>
      cdp.send('Input.dispatchTouchEvent', {
        type: 'touch' + type,
        touchPoints: type === 'End' ? [] : [{ id: 0, x, y, force: 0.64 }],
      })
    const settle = () =>
      page.evaluate(
        () =>
          new Promise((done) => {
            let count = 0
            const step = () => (++count >= 6 ? done() : requestAnimationFrame(step))
            requestAnimationFrame(step)
          })
      )
    await page.setContent(await readFile('dist/index.html', 'utf8'))
    await page.waitForSelector('#splash', { state: 'hidden' })
    await page.locator('[data-mode=shape]').click()
    await page.locator('#guide').click()
    await page.selectOption('#quality', 'lite')
    await page.locator('#closeHelp').click()
    await page.locator('#play').click()
    await settle()
    await page.waitForTimeout(1200)
    const shot = (name) =>
      page.screenshot({
        path: capture(name + (phone ? '-touch' : '-mouse') + '.png'),
        animations: 'disabled',
      })
    await shot('handles')
    assert.equal(await page.locator('.grip:visible').count(), 4)
    const values = async () =>
      page
        .locator('[data-part]')
        .evaluateAll((inputs) => Object.fromEntries(inputs.map((b) => [b.dataset.part, Number(b.value)])))
    for (const [name, u, v] of [
      ['dorsal', 0, 1],
      ['length', -1, 0],
      ['fan', 0, 1],
      ['wings', -1, -0.6],
    ]) {
      const prev = await values()
      const r = await page.locator('[data-tip=' + name + ']').boundingBox()
      const x = r.x + r.width * 0.5,
        y = r.y + r.height * 0.5
      const k = phone ? 32 : 39,
        roll = phone ? 1.098 : 0
      const dx = k * (u * Math.cos(roll) + v * Math.sin(roll)),
        dy = k * (v * Math.cos(roll) - u * Math.sin(roll))
      if (phone) {
        await finger('Start', x, y)
        await finger('Move', x + dx, y + dy)
      } else {
        await page.mouse.move(x, y)
        await page.mouse.down()
        await page.mouse.move(x + dx, y + dy, { steps: 3 })
      }
      await page.waitForSelector('.gripInfo', { state: 'visible' })
      if (name === 'dorsal') await shot('during')
      if (phone) await finger('End')
      else await page.mouse.up()
      const now = await values()
      console.log(phone ? 'touch' : 'mouse', name, now)
      assert(now[name] < prev[name] - 2)
      for (const key in now) if (key !== name) assert.equal(now[key], prev[key])
      await settle()
    }
    await page.locator('#play').click()
    await settle()
    await shot('trimmed')
    await page.close()
  }
  console.log('Direct editing matched expected directions and independent dimensions.', errors)
  assert.deepEqual(errors, [])
} finally {
  console.log('Issues:', errors)
  await browser.close()
}
