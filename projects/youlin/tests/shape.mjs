import { readFile } from 'node:fs/promises'
import { launch, capture } from '../tools/browser.mjs'
import assert from 'node:assert/strict'
import { validateBytes } from 'gltf-validator'
import { koi } from '../src/fish.js'
import { finishes } from '../src/finish.js'
import { reshape } from '../src/shape.js'
const browser = await launch()
const page = await browser.newPage({ viewport: { width: 1440, height: 900 } })
const errors = [],
  requests = []
page.on('console', (m) => {
  if (m.type() === 'error') errors.push(m.text().slice(0, 900))
})
page.on('pageerror', (e) => errors.push(e.message))
page.on('request', (r) => {
  if (/^https?:/.test(r.url())) requests.push(r.url())
})
page.setDefaultTimeout(80000)
await page.context().setOffline(true)
const wait = (ms) => page.waitForTimeout(ms)
const snap = (name) =>
  page.screenshot({ path: capture(name + '.png'), animations: 'disabled', timeout: 60000 })
const click = (s) => page.locator(s).click()
const nextFrames = (n) =>
  page.evaluate(
    (n) =>
      new Promise((resolve) => {
        function update() {
          if (--n <= 0) resolve()
          else requestAnimationFrame(update)
        }
        requestAnimationFrame(update)
      }),
    n
  )
try {
  await page.setContent(await readFile('dist/index.html', 'utf8'))
  await page.waitForSelector('#splash', { state: 'hidden' })
  await snap('initial')
  await click('[data-mode=shape]')
  await click('[data-palette="1"]')
  await click('[data-profile=butterfly]')
  await nextFrames(6)
  await snap('butterfly')
  console.log('Butterfly selected', await page.locator('.partControl output').allTextContents())
  await click('#topology')
  await nextFrames(2)
  await snap('wireframe')
  const bar = await page.locator('#finDorsal').boundingBox()
  await page.mouse.move(bar.x + bar.width * 0.72, bar.y + bar.height * 0.5)
  await page.mouse.down()
  await page.mouse.move(bar.x + bar.width * 0.24, bar.y + bar.height * 0.5, { steps: 4 })
  await page.mouse.up()
  const actual = await page
    .locator('[data-part]')
    .evaluateAll((inputs) => Object.fromEntries(inputs.map((b) => [b.dataset.part, Number(b.value) / 100])))
  console.log('Custom shape', actual)
  assert(actual.dorsal < 0.8 && actual.dorsal > 0.6)
  await click('#export')
  await page.waitForSelector('#saveModel', { state: 'visible' })
  const [down] = await Promise.all([page.waitForEvent('download'), click('#saveModel')])
  const path = capture('custom.glb')
  await down.saveAs(path)
  const file = await readFile(path)
  const result = await validateBytes(new Uint8Array(file))
  console.log('Export', down.suggestedFilename(), file.length, result.issues)
  assert.equal(result.issues.numErrors, 0)
  assert.equal(result.issues.numWarnings, 0)
  const n = file.readUInt32LE(12)
  const json = JSON.parse(file.subarray(20, 20 + n).toString('utf8'))
  assert.deepEqual(json.asset.extras.shape, actual)
  assert.equal(json.asset.extras.finish, '青瓷')
  assert.equal(json.animations.length, 2)
  assert.equal(json.skins[0].joints.length, 251)
  const model = koi(finishes(null, { value: 0 }).materials)
  reshape(model, actual)
  let vertices = 0
  for (const mesh of json.meshes) {
    const a = mesh.primitives[0]
    assert(json.materials[a.material].name.startsWith('青瓷'))
    const g = model.model.getObjectByName(mesh.name).geometry
    const view = json.bufferViews[json.accessors[a.attributes.POSITION].bufferView]
    const positions = new Float32Array(
      file.buffer,
      file.byteOffset + 28 + n + view.byteOffset,
      view.byteLength / 4
    )
    assert.equal(positions.length, g.attributes.position.array.length)
    for (let k = 0; k < positions.length; k++)
      assert(Math.abs(positions[k] - g.attributes.position.array[k]) < 0.000001)
    vertices += positions.length / 3
  }
  console.log('Compared every position in the GLB to the edited full mesh.', vertices, 'vertices.')
  await click('#closeExport')
  await page.keyboard.press('w')
  assert.equal(await page.locator('#topology').getAttribute('aria-pressed'), 'false')
  await click('[data-profile=compact]')
  await page.setViewportSize({ width: 390, height: 844 })
  await nextFrames(6)
  await snap('compact-phone')
  await click('[data-profile=butterfly]')
  await nextFrames(4)
  await snap('butterfly-phone')
  await page.setViewportSize({ width: 568, height: 320 })
  await nextFrames(5)
  await snap('shape-landscape')
  await click('[data-mode=explode]')
  await nextFrames(6)
  await click('[data-mode=shape]')
  assert.equal(await page.locator('#finLengthValue').textContent(), '151%')
  await click('[data-profile=natural]')
  assert.equal(await page.locator('#finLengthValue').textContent(), '100%')
  assert.deepEqual(errors, [])
  assert.deepEqual(requests, [])
  console.log('No errors or network dependencies. Mode switches and reset OK.')
} finally {
  console.log('Browser issues:', errors)
  await browser.close()
}
