import assert from 'node:assert/strict'
import * as T from 'three'
import { Exhibit } from '../src/stage.js'
import { koi } from '../src/fish.js'
import { finishes } from '../src/finish.js'
import { v, PI } from '../src/geometry.js'

const fish = koi(finishes(null, { value: 0 }).materials)
const art = Object.create(Exhibit.prototype)
Object.assign(art, {
  width: 1,
  height: 1,
  focus: -1,
  panX: 0,
  panY: 0,
  zoom: 1,
  fish,
  camera: new T.PerspectiveCamera(31, 1, 0.035, 156),
  pond: { resize: () => {} },
  cam: { target: v(), span: 11, yaw: 0, pitch: 0, zoom: 1, roll: 0, u: 0, v: 0 },
})
const viewports = [
  [1440, 900],
  [1440, 810],
  [1280, 720],
  [1024, 768],
  [768, 1024],
  [390, 844],
  [375, 667],
  [414, 896],
  [320, 568],
  [844, 390],
  [640, 360],
  [1536, 600],
  [1920, 1080],
  [2560, 1440],
]

for (const e of [0, 0.88, 1]) {
  art.mode = e ? 'explode' : 'observe'
  art.spread = e
  const runs = new Map()
  for (let phase = 0; phase < PI * 4; phase += 0.36) {
    fish.model.position.set(0, 0.061 * Math.sin(phase * 0.5 - 0.67) * (1 - 0.865 * e), 0)
    fish.model.rotation.z = 0.009 * (1 - 0.865 * e) * Math.sin(phase)
    fish.pose(phase, e)
    const points = []
    for (const o of fish.model.children)
      if (o.isSkinnedMesh) {
        const count = o.geometry.attributes.position.count
        for (let i = 0; i < count; i += o.name === 'silk' ? 7 : 39)
          points.push(o.getVertexPosition(i, v()).applyMatrix4(o.matrixWorld))
      }
    for (const [w, h] of viewports) {
      art.setSize(w, h)
      art.home()
      art.updateView(0, true)
      const p = new T.Matrix4().multiplyMatrices(art.camera.projectionMatrix, art.camera.matrixWorldInverse)
      const pos = v()
      const r = runs.get(w + 'x' + h) || [Infinity, Infinity, Infinity, Infinity, Infinity, Infinity]
      const top = h <= 620 ? 54 : 101
      const bottom = h <= 500 ? 62 : h < 621 ? 90 : 147
      for (const P of points) {
        pos.copy(P).applyMatrix4(p)
        const x = (1 + pos.x) * w * 0.5,
          y = (1 - pos.y) * h * 0.5
        const t = art.compact ? (h < 621 ? 91 : 126) : top
        const b = art.compact ? (h < 621 ? 132 : 162) : bottom
        r[0] = Math.min(r[0], x)
        r[1] = Math.min(r[1], w - x)
        r[2] = Math.min(r[2], y - t)
        r[3] = Math.min(r[3], h - y - b)
        if (Math.abs(w * 0.5 - x) < (art.compact ? 161 : 209)) {
          r[4] = Math.min(r[4], y - t - (e ? (art.compact ? 50 : 47) : 0))
          r[5] = Math.min(r[5], h - y - b)
        }
      }
      runs.set(w + 'x' + h, r)
    }
  }
  let minMargin = Infinity
  for (const [k, r] of runs) {
    assert(
      r.every((m) => m > 0),
      'Offscreen at ' + k + ', separation ' + e + ' ' + JSON.stringify(r)
    )
    minMargin = Math.min(minMargin, ...r)
  }
  console.log(
    'Framing at ' + e + ' across ' + runs.size + ' layouts. Min. clearance ' + minMargin.toFixed(1) + 'px.'
  )
}
