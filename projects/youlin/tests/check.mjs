import assert from 'node:assert/strict'
import * as T from 'three'
import { koi } from '../src/fish.js'
import { random, v, TAU } from '../src/geometry.js'
import { finishes, palettes } from '../src/finish.js'
import { Pond } from '../src/pond.js'
import { readFile } from 'node:fs/promises'

import { profiles, reshape } from '../src/shape.js'
import { dragScale } from '../src/grips.js'
function checkEdits(fish) {
  const meshes = fish.model.children.filter((o) => o.isSkinnedMesh)
  const originals = meshes.map((o) => o.geometry.attributes.position.array.slice())
  const extreme = [
    { length: 0.55, fan: 0.6, dorsal: 0.45, wings: 0.58 },
    { length: 1.55, fan: 1.45, dorsal: 1.65, wings: 1.45 },
  ]
  for (const params of [...extreme, ...Object.values(profiles), profiles.natural]) {
    reshape(fish, params)
    fish.pose(2.16, 0.6)
    for (const mesh of meshes) {
      const { normal, position } = mesh.geometry.attributes
      assert(position.array.every(Number.isFinite))
      const n = v()
      for (let i = 0; i < normal.count; i++)
        assert(Math.abs(n.fromBufferAttribute(normal, i).lengthSq() - 1) < 1e-5)
    }
    for (const bone of fish.boneList) {
      const inv = fish.skeleton.boneInverses[bone.index]
      assert(bone.pivot.clone().applyMatrix4(inv).length() < 1e-5)
      if (bone.parent.isBone) assert(bone.rest.clone().add(bone.parent.pivot).distanceTo(bone.pivot) < 1e-5)
    }
    assert(fish.wing().toArray().every(Number.isFinite))
  }
  for (const [i, mesh] of meshes.entries()) {
    assert.deepEqual(mesh.geometry.attributes.position.array, originals[i])
  }
}
// Check perspective drag inversion at three different depth ratios.
for (const d of [0.45, 1, 2.65]) {
  const u = (t) => (t * d) / (1 - t + t * d)
  const x = (t) => 17 + u(t) * 145,
    y = (t) => 23 - u(t) * 94
  const a = { x: x(0), y: y(0), depth: 10 },
    b = { x: x(1), y: y(1), depth: 10 * d }
  for (const start of [0.02, 0.25, 0.5, 0.77, 0.95]) {
    const scale = dragScale({ x: x(start), y: y(start) }, a, b, 50, 150, 50 + 100 * start)
    for (const f of [0, 0.1, 0.56, 0.75, 0.91, 1])
      assert(Math.abs(scale(x(f), y(f)) - (50 + 100 * f)) < 1e-5)
  }
}

function triangles(fish) {
  return fish.model.children.reduce(
    (s, mesh) => s + (mesh.isSkinnedMesh ? mesh.geometry.drawRange.count / 3 : 0),
    0
  )
}
for (const lite of [false, true]) {
  const paint = finishes(null, { value: 0 }, lite)
  const fish = koi(paint.materials, lite)
  checkEdits(fish)
  assert.equal(fish.scales, 154)
  assert.equal(fish.wheels, 10)
  assert.equal(fish.boneList.length, 251)
  for (const mesh of fish.model.children) {
    if (!mesh.isSkinnedMesh) continue
    const g = mesh.geometry
    const { position: p, normal: n, skinIndex: idx, skinWeight: w } = g.attributes
    assert.equal(n.count, p.count)
    assert.equal(w.count, p.count)
    assert.ok(g.index.array.every((i) => i >= 0 && i < p.count))
    for (let i = 0; i < p.count; i++) {
      const sum = w.getX(i) + w.getY(i) + w.getZ(i) + w.getW(i)
      assert(Math.abs(sum - 1) < 0.00001)
      assert(idx.getX(i) < 251 && idx.getY(i) < 251)
      assert(Math.abs(v().fromBufferAttribute(n, i).length() - 1) < 0.0001)
    }
    for (const a of Object.values(g.attributes)) assert(a.array.every(Number.isFinite))
  }
  for (let i = 0; i < palettes.length; i++) {
    paint.apply(i)
    assert.equal(paint.materials.pearl.uniforms.pigment.value.getHex(), palettes[i].pearl)
  }
  for (const amount of [0, 0.25, 0.69, 1]) {
    fish.pose(0, amount)
    const a = fish.eye()
    for (let k = 1; k <= 48; k++) {
      fish.pose((k * TAU) / 48, amount)
      for (const b of fish.boneList) {
        assert(b.matrixWorld.elements.every(Number.isFinite))
        assert(Math.abs(b.quaternion.length() - 1) < 1e-6)
      }
    }
    assert(a.distanceTo(fish.eye()) < 1e-6)
  }
  const gears = fish.boneList.filter((b) => b.name.startsWith('Gear'))
  const velocity = [0.5, 1, 16 / 13, 16 / 13, 1.6]
  fish.pose(0, 0)
  const before = gears.map((b) => b.quaternion.clone())
  fish.pose(0.287, 0)
  for (let i = 0; i < gears.length; i++) {
    const angle = before[i].angleTo(gears[i].quaternion)
    assert(Math.abs(angle / 0.287 - velocity[i % 5]) < 1e-5)
  }
  fish.showShell(0)
  let n = triangles(fish)
  assert(n > 0)
  for (let i = 1; i <= 16; i++) {
    fish.showShell(i / 16)
    assert(triangles(fish) > n)
    n = triangles(fish)
  }
  assert(Math.abs(n - fish.triangles) < 0.00001)
  console.log(lite ? 'Lightweight' : 'Full', Math.round(n), 'triangles, rig and geometry passed')
}

const rng = random(123)
let count = 0
const p = new Pond(new T.Scene(), (event) => {
  if (event === 'eat') count++
})
for (let n = 0; n < 200; n++) {
  const w = n % 2 ? 28 : 15,
    h = n % 2 ? 17.6 : 33
  p.resize(h, w / h)
  p.reset()
  for (let i = 0; i < 8; i++) {
    const near = n % 8 === 0
    p.add(v((rng() - 0.5) * (near ? 1 : w * 0.91), 0, (rng() - 0.5) * (near ? 2 : h * 0.575)))
  }
  for (let i = 0; i < 60 * 50 && p.food.length; i++) p.tick(1 / 60)
  assert.equal(p.food.length, 0)
}
assert.equal(count, 1600)
console.log('200 feeding scenarios completed with 1600 targets reached')
const html = await readFile('dist/index.html', 'utf8')
assert(html.includes('data:image/jpeg;base64,'))
assert(html.includes('data:audio/mpeg;base64,'))
assert(!html.includes('__WORKER_BASE64__') && !html.includes('__POSTER__') && !html.includes('__SCORE__'))
assert(!/<script[^>]+src=/.test(html))
console.log('HTML bundle includes fallback picture and tour audio, no external scripts')
