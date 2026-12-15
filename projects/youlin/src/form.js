import { v, sin, cos, PI, max, clamp, smooth, spline, pow } from './geometry.js'

// Longitudinal section of a butterfly koi. Columns measure x, crown, keel, half-beam.
export const stations = [
  [-3.475, 0.055, -0.112, 0.159],
  [-3.43, 0.178, -0.217, 0.309],
  [-3.29, 0.322, -0.312, 0.438],
  [-3.08, 0.491, -0.434, 0.581],
  [-2.78, 0.654, -0.553, 0.723],
  [-2.45, 0.774, -0.649, 0.816],
  [-2.03, 0.909, -0.727, 0.882],
  [-1.55, 1.004, -0.785, 0.931],
  [-1, 1.047, -0.815, 0.93],
  [-0.48, 1.03, -0.819, 0.902],
  [0.05, 0.961, -0.779, 0.821],
  [0.55, 0.866, -0.701, 0.714],
  [1.17, 0.681, -0.554, 0.544],
  [1.72, 0.497, -0.404, 0.389],
  [2.16, 0.355, -0.289, 0.264],
  [2.54, 0.273, -0.214, 0.172],
  [2.84, 0.29, -0.22, 0.129],
]
export const top = (x) => spline(stations, x, 1)
export const base = (x) => spline(stations, x, 2)
export const center = (x) => (top(x) + base(x)) * 0.5
export const radius = (x) => (top(x) - base(x)) * 0.5
export const width = (x) => spline(stations, x, 3)
// a=0 is the lateral line facing the observer. Angles increase toward the crest.
export function hull(x, a, d = 0) {
  const h = radius(x),
    sa = sin(a)
  const fullness = 1 + 0.066 * sa - 0.015 * cos(2 * a)
  return v(x, center(x) + (h + d) * sa, (width(x) * fullness + d) * cos(a))
}
export function hullNormal(x, a) {
  const dx = hull(x + 0.001, a).sub(hull(x - 0.001, a))
  const dy = hull(x, a + 0.001).sub(hull(x, a - 0.001))
  return dx.cross(dy).normalize()
}
export function section(x, y, side = 1, d = 0) {
  const a = Math.asin(clamp((y - center(x)) / (radius(x) + d), -0.99999, 0.99999))
  return hull(x, side === 1 ? a : PI - a, d)
}
export function constructSpine(w) {
  const centers = [
    -1.7, -0.26, 0.12, 0.5, 0.88, 1.24, 1.58, 1.89, 2.19, 2.48, 2.78, 3.12, 3.52, 3.97, 4.52, 5.12,
  ]
  const joints = []
  function yaw(x, p, s, turn) {
    return (
      (0.028 + 0.735 * pow(clamp((x + 0.58) / 4.88), 1.15)) * s * sin(p - 1.21 * x) +
      turn * smooth(-0.85, 3.3, x)
    )
  }
  for (let i = 0; i < centers.length; i++) {
    const x = centers[i]
    joints.push(
      w.joint('Vertebra', joints[i - 1], v(x, center(x), 0), null, (b, p, e, s, turn) => {
        s *= 1 - 0.96 * e
        const y = yaw(x, p, s, turn)
        b.rotation.y = y - (i ? yaw(centers[i - 1], p, s, turn) : 0)
        b.rotation.z = i === 0 ? 0.022 * s * sin(p + 0.75) : 0.011 * s * sin(p - x)
        b.rotation.x = i === 0 ? 0.043 * s * cos(p - 0.35) : 0.018 * s * cos(p - 1.12 * x)
        if (i === 0) b.position.z = s * 0.058 * sin(p - 0.7)
      })
    )
  }
  w.joints = joints
  // Soften the bends by blending consecutive tangent frames about their pivots.
  w.flex = (p, jointArray = joints) => {
    const x = p.x
    if (x < -0.48) return jointArray[0]
    for (let i = 1; i < centers.length; i++) {
      const a = i === 1 ? -0.48 : (centers[i - 1] + centers[i]) * 0.5
      const b = i === centers.length - 1 ? centers[i] + 0.33 : (centers[i + 1] + centers[i]) * 0.5
      if (x <= b) return [jointArray[i - 1], jointArray[i], clamp((x - a) / (b - a))]
    }
    return jointArray[jointArray.length - 1]
  }
  w.skin = (p) => w.flex(p)
  w.nearest = (x) =>
    joints[
      max(
        0,
        centers.findIndex((t, i) => i === centers.length - 1 || x < (t + centers[i + 1]) * 0.5)
      )
    ]
  w.tailSplit = joints.map((j, i) => w.joint('Caudal', j, j.pivot, v(1.32, 0.07, 0)))
  w.tailSkin = (p) => w.flex(p, w.tailSplit)
  w.head = w.joint('Head', joints[0], v(-1.84, 0.03, 0), v(-1.24, 0, 0))
}
