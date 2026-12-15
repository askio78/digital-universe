import { factor } from './shape.js'
import { Pond } from './pond.js'
import { v, cos, sin, clamp, smooth, max, min, mix, spline } from './geometry.js'

export const duration = 24
// t, azimuth, elevation, bank, vertical span, look-at (xyz), motion amplitude.
// Hero, ocular close-up, mechanism, teardown and a climbing shot into the pool.
const shots = [
  [0, -0.419, 0.257, -0.036, 6.77, 0.239, -0.182, 0, 0.866],
  [1.67, -0.244, 0.154, 0.016, 6.296, 0.295, -0.137, 0, 0.95],
  [2.78, -0.516, 0.218, -0.076, 5.927, -0.041, -0.182, 0.014, 0.87],
  [3.62, -0.924, 0.352, -0.143, 3.476, -1.775, 0.039, 0.441, 0.637],
  [4.45, -0.913, 0.239, -0.107, 2.032, -2.537, 0.225, 0.778, 0.302],
  [5.09, -0.651, 0.139, -0.048, 1.807, -2.189, 0.212, 0.871, 0.25],
  [6.17, -0.217, 0.035, 0.039, 1.766, -0.883, 0.126, 0.99, 0.174],
  [6.954, -0.126, 0.076, 0.094, 1.948, -0.854, 0.108, 1.124, 0.236],
  [7.832, -0.479, 0.194, 0.047, 3.335, -0.922, 0.172, 1.546, 0.277],
  [8.663, -0.726, 0.311, -0.029, 6.633, -0.521, 0.018, 0.719, 0.355],
  [9.688, -0.591, 0.329, -0.033, 8.7, -0.105, -0.25, 0.1, 0.4],
  [10.611, -0.347, 0.186, -0.052, 8.64, 0.193, -0.11, 0, 0.475],
  [11.576, -0.043, 0.062, -0.022, 7.927, 0.498, 0.024, 0, 0.5],
  [12.624, 0.255, 0.125, 0.033, 8.17, 0.764, -0.01, 0, 0.614],
  [13.861, 0.167, 0.418, 0.091, 7.636, 0.688, -0.262, 0.062, 0.903],
  [14.772, -0.165, 0.639, -0.116, 7.111, 0.375, -0.23, 0.165, 0.876],
  [16, -0.01, 1.259, -0.012, 13.38, -0.311, 0, -0.315, 0.78],
  [16.83, 0, 1.332, 0, 14.57, -1.762, 0, 0.15, 0.718],
  [17.69, 0, 1.331, 0, 14.826, -2.381, 0, 0.32, 0.739],
  [18.5, 0, 1.311, 0.021, 13.237, -2.265, 0, -0.813, 0.759],
  [19.497, 0, 1.31, 0.029, 13.636, -0.12, 0, -1.512, 0.771],
  [20.46, 0, 1.249, 0.063, 14.473, 1.552, 0, -1.933, 0.832],
]
const finalShot = [
  [20.46, -1.079, 0.421, -0.098, 4.334, -1.406, 0.041, 0.25, 0.608],
  [21.6, -0.785, 0.369, -0.136, 6.133, -0.715, 0.35, 0.2, 0.859],
  [22.954, -0.477, 0.253, -0.077, 6.945, 0.043, 0.008, 0.061, 0.893],
  [24, -0.315, 0.174, -0.011, 6.959, 0.24, -0.161, 0, 0.914],
]
const drops = [
  [0, -5.2, -1.4],
  [0.36, -3.5, -3.15],
  [0.84, 1.45, -2.23],
  [1.384, 4.4, 0.13],
]
export class Tour {
  constructor(stage, onEvent) {
    this.stage = stage
    this.pond = new Pond(stage.world, onEvent)
    this.pond.drops.visible = false
    this.reset()
  }
  reset() {
    this.pond.reset()
    this.pond.time = 0
    this.pond.drops.visible = false
    this.lastDrop = -1
  }
  at(t) {
    const art = this.stage,
      c = art.cam,
      p = this.pond,
      rig = art.fish,
      b = rig.model
    const pond = t >= 16 && t < 20.46
    const gold = t >= 20.46
    const data = (i) => spline(gold ? finalShot : shots, t, i)
    const e = smooth(6.948, 9.682, t) * (1 - smooth(12.231, 14.245, t))
    const hidden = smooth(9.816, 10.773, t) * (1 - smooth(11.87, 12.612, t))
    const jade = smooth(11.873, 13.46, t)
    art.pond.drops.visible = false
    art.swim = gold ? 0 : smooth(14.56, 16.057, t)
    art.palette = gold ? 2 : jade > 0.5 ? 1 : 0
    art.paint.apply(gold ? 2 : 0)
    if (jade && !gold) art.paint.apply(1, jade)
    art.clock.value = t
    c.yaw = data(1)
    c.pitch = data(2)
    c.roll = data(3)
    c.u = 0
    c.v = 0.018
    c.zoom = 1
    c.span = data(4)
    c.target.set(data(5), data(6), data(7))
    const wide = smooth(3.6, 6.9, c.span)
    const reach = factor(art.shape)
    c.span *= 1 + reach * wide
    if (!pond) c.target.x += (art.shape.length - 1) * wide * 0.844
    if (art.aspect < 1.48) {
      const profile = clamp(1.75 * (1.01 - art.aspect))
      const near = smooth(5.28, 7.79, c.span)
      const overhead = smooth(11, 13, c.span)
      c.roll -= profile * 0.921 * near
      c.span *= mix(max(1, 0.914 / art.aspect), max(1, (1.495 - 0.44 * profile) / art.aspect), near)
      c.span *= 1 + overhead * 0.292 * profile
    }
    if (pond) {
      if (t - 16 < p.time - 0.001) this.reset()
      while (t - 16 > p.time + 0.00001) {
        if (this.lastDrop + 1 < drops.length && p.time >= drops[this.lastDrop + 1][0]) {
          const [, x, z] = drops[++this.lastDrop]
          p.add(v(x, 0, z))
        }
        p.tick(min(1 / 72, t - 16 - p.time))
      }
      p.update(0, art.glow, 1)
      b.position.copy(p.mouth).add(v(3.481 * cos(p.yaw), 0, -3.481 * sin(p.yaw)))
      b.rotation.set(-p.turn * 0.107, p.yaw, 0)
      art.phase = 2.268 + 16 * 1.66 + p.travel
      rig.pose(art.phase, 0, 0.68 + 0.069 * p.speed, -0.661 * p.turn)
    } else {
      p.drops.visible = false
      art.phase = gold ? 2.35 + (t - 24) * 1.66 : 2.268 + t * 1.66
      const k = 1 - 0.8 * art.swim
      b.position.set(0, k * 0.057 * sin(art.phase * 0.52), 0)
      b.rotation.set(0, 0, 0.012 * k * sin(art.phase))
      rig.pose(art.phase, e, data(8))
    }
    rig.showShell(1 - hidden)
    art.setCamera()
  }
}
