import {
  v,
  PI,
  TAU,
  sin,
  cos,
  pow,
  abs,
  sqrt,
  min,
  max,
  clamp,
  mix,
  smooth,
  round,
  frame,
  polar,
  axes,
  random,
} from './geometry.js'
import { hull, hullNormal, center, width } from './form.js'
import { gillEdge } from './head.js'

const cols = [
  -1.485, -1.142, -0.783, -0.422, -0.058, 0.29, 0.627, 0.944, 1.231, 1.494, 1.73, 1.946, 2.142, 2.31, 2.449,
  2.568,
]
const dialX = -0.793,
  dialY = 0.126
function scaleFinish(x, a, noise) {
  const y = sin(a)
  const patch1 = 0.94 - ((x + 0.56 - 0.47 * y) / 1.24) ** 2 - ((y - 0.91) / 0.65) ** 2
  const patch2 = 1 - ((x - 1.23 + 0.24 * y) / 0.69) ** 2 - ((y - 0.18) / 0.68) ** 2
  const tail = 1 - ((x - 2.31) / 0.32) ** 2 - ((y - 0.86) / 0.75) ** 2
  const cheek = 1 - ((x + 1.26) / 0.38) ** 2 - ((y + 0.48) / 0.24) ** 2
  if (noise < 0.047 && y > -0.55) return 'gold'
  if (max(patch1, patch2, tail, cheek) + 0.22 * sin(6 * a + x * 8) + 0.22 * (noise - 0.55) > 0.012)
    return 'scarlet'
  if (y > 0.05 && ((x > 0.3 && x < 0.7 && y < 0.51) || noise > 0.949)) return 'ink'
  return 'pearl'
}
export function armor(w) {
  const rng = random(94)
  const count = 10,
    da = TAU / count
  for (let k = 0; k < cols.length; k++) {
    w.markColumn()
    const x = cols[k],
      l = cols[k - 1] ?? x - 0.33,
      r = cols[k + 1] ?? x + 0.1,
      span = r - x
    for (let j = 0; j < count; j++) {
      const a = da * (j + (k % 2) * 0.5)
      const nz = rng()
      const mat = scaleFinish(x, a, nz)
      const pivot = hull(x, a),
        cx = x + 0.057
      if ((cx - dialX) ** 2 + (pivot.y - dialY) ** 2 < 0.48 ** 2) continue
      const vec = v(0.28 + x * 0.277, 0.91 * sin(a), 1.235 * cos(a)).multiplyScalar(0.83 + 0.12 * nz)
      const bone = w.joint('Scale', w.nearest(x), pivot, vec, (b, p, e) => {
        b.rotation.z = e * 0.14 * sin(a)
        b.rotation.y = -e * 0.18 * cos(a)
      })
      if (k === 7 && j === 0) w.tile = w.anchor(bone, pivot)
      w.scales++
      const taper = clamp(0.18 + 0.86 * width(x), 0.28, 1)
      function surface(u, t) {
        const f = t * 2 - 1,
          angle = a + 0.528 * da * f
        const ae = Math.asin(sin(angle))
        const rear = x + span * (0.876 * sqrt(max(0, 1 - 0.95 * f * f)) - 0.115 * f * f)
        const leading = l - 0.042 + span * 0.732 * pow(abs(f), 1.65)
        let px = mix(leading, rear, u)
        if (k === 0) px = mix(gillEdge(ae) - 0.025, rear, u)
        const height =
          taper * (0.008 + 0.1 * u - 0.029 * f * f + 0.021 * sin(u * PI) - 0.016 * smooth(0.935, 1, u))
        const P = hull(px, angle, height)
        const dx = px - dialX,
          dy = P.y - dialY,
          d = sqrt(dx * dx + dy * dy)
        if (d < 0.589 && abs(P.z) > 0.27) {
          const move = min(0.31, 0.589 - d)
          P.z -= Math.sign(P.z) * move * 1.95
        }
        return P
      }
      const tone = 0.9 + 0.115 * nz
      w.grid(mat, bone, 7, 10, surface, {
        color: (u, t) => tone * (0.49 + 0.52 * smooth(0.07, 0.77, u)) * (0.89 + 0.11 * sin(PI * t)),
        uv: (u, t) => [u, t],
      })
      // Rolled edge, hairline chasing and a dark return prevent paper-thin silhouettes.
      const cut = (t) => surface(1, t)
      w.wire('gold', bone, cut, (t) => taper * (0.0093 + 0.0053 * sin(PI * t)), 12, 5, 0.97)
      w.grid(
        'bronze',
        bone,
        1,
        10,
        (u, t) => {
          const pos = cut(t),
            d = 1 - 0.043 * u
          pos.y = center(pos.x) + (pos.y - center(pos.x)) * d
          pos.z *= d
          return pos
        },
        { color: (u, t) => 1 - u * 0.73 }
      )
      if (k < 11 && mat !== 'gold') {
        w.grid(mat === 'pearl' ? 'pearlTrim' : 'glazeTrim', bone, 1, 10, (u, t) => {
          const p = surface(0.867 + 0.018 * u, t),
            n = hullNormal(p.x, a + (t - 0.5) * da)
          return p.addScaledVector(n, 0.0026)
        })
      }
      if (k < 9 && (j + k) % 3 === 0) w.ball('gold', bone, surface(0.743, 0.5), 0.014 * taper, 7, 4)
    }
  }
}
export function structure(w) {
  w.inner = true
  const bones = w.joints
  const locations = [-1.692, ...cols.slice(1), 2.743]
  // Longitudinal actuator and flexible piping inside the segmented ribs.
  if (!w.lod)
    w.grid('ebony', w.skin, 60, 30, (u, t) => {
      const x = mix(-1.703, 2.745, u)
      const r = 0.147 + 0.19 * width(x)
      return v(x, center(x) + r * sin(TAU * t), r * cos(TAU * t))
    })
  if (!w.lod)
    for (let i = 0; i < 8; i++) {
      w.wire(
        i % 2 ? 'copper' : 'gold',
        w.skin,
        (t) => {
          const x = mix(-1.726, 2.678, t),
            rad = 0.18 + 0.19 * width(x)
          const a = (i * TAU) / 8 + t * PI * 2.2
          return v(x, center(x) + rad * sin(a), rad * cos(a))
        },
        (t) => 0.013 + 0.02 * (1 - t),
        42,
        6
      )
    }
  for (let k = 0; k < locations.length - 1; k++) {
    const x = locations[k],
      q = locations[k + 1],
      mid = (x + q) * 0.5
    const bone = w.nearest(mid),
      size = width(mid)
    const g = (u, f) =>
      hull(mix(x + 0.014, q - 0.011, u), f * TAU, -0.062 - 0.039 * size + 0.056 * size * sin(PI * u))
    w.grid('ink', bone, 5, 32, g, { color: (u, t) => 0.58 + 0.28 * sin(u * PI) })
    for (const [u, r, m] of [
      [0.04, 0.028, 'bronze'],
      [0.175, 0.009, 'gold'],
      [0.815, 0.012, 'copper'],
      [0.94, 0.022, 'gold'],
    ]) {
      w.wire(m, bone, (t) => g(u, t), r * (0.5 + 0.5 * size), 32, 6, 1, true)
    }
    if (k === 6) w.spinal = w.anchor(bone, g(0.51, 0.01))
    if (k >= 2 && k < 13)
      for (const side of [1, -1])
        for (const up of [-1, 1]) {
          const alpha = 0.25 + ((k + 1) % 2) * 0.665
          const beta = 1.168 - alpha
          const angle = (t) => (side === 1 ? t : PI - t)
          const a = angle(up * alpha),
            b = angle(up * beta)
          const pin = (t) => hull(mix(x + 0.061 * (q - x), q - 0.051 * (q - x), t), mix(a, b, t), -0.018)
          w.wire('bronze', bone, pin, (t) => (0.012 + 0.013 * size) * (1 + 0.28 * cos(t * TAU)), 7, 6)
          w.wire(
            'gold',
            bone,
            (t) => pin(t).addScaledVector(hullNormal(mid, mix(a, b, t)), 0.019 * size),
            0.0085 * size,
            7,
            4
          )
          for (const t of [0.05, 0.947]) {
            const p = pin(t),
              n = hullNormal(p.x, mix(a, b, t))
            const rad = 0.044 * size + 0.008
            w.ball('gold', bone, p, rad, 9, 4)
            if (!w.lod) w.ball('ebony', bone, p.clone().addScaledVector(n, rad * 0.852), rad * 0.493, 8, 4)
          }
        }
    for (const u of [0, 1])
      w.grid('ebony', bone, 1, 32, (t, a) => g(u, a).lerp(v(mix(x, q, u), center(mid), 0), t * 0.74))
    if (k > 2 && k < 13) {
      for (const s of [-1, 1]) {
        const p = g(0.51, s === 1 ? 0 : 0.5)
        const n = hullNormal(mid, s === 1 ? 0 : PI)
        const r = 0.077 * size
        w.disc('bronze', bone, p, n, r, 0.042, 16)
        w.disc('light', bone, p.clone().addScaledVector(n, 0.021), n, r * 0.47, 0.006, 14)
        w.ring('gold', bone, p.clone().addScaledVector(n, 0.024), n, r * 0.65, 0.008, 18, 5)
      }
    }
  }
  w.inner = false
  for (let j = 0; j < 4; j++) {
    for (const s of [1, -1]) {
      w.wire(
        j % 2 === 0 ? 'bronze' : 'gold',
        w.skin,
        (t) => {
          const x = mix(-1.62, 2.57, t),
            a = [-1.11, -0.21, 0.21, 1.11][j] + 0.053 * sin(6 * t + j)
          return hull(x, s === 1 ? a : PI - a, -0.039)
        },
        (t) => 0.027 - 0.014 * t,
        60,
        6
      )
    }
  }
  const collar = bones[0],
    c = v(-1.679, center(-1.679), 0),
    n = axes[0].clone().negate()
  w.disc('ebony', collar, c, n, 0.824, 0.08, 44)
  for (let i = 0; i < 5; i++)
    w.ring(
      i % 2 === 0 ? 'gold' : 'copper',
      collar,
      c.clone().addScaledVector(n, 0.04),
      n,
      0.78 - 0.12 * i,
      0.021,
      42
    )
  w.disc('bronze', collar, c.clone().addScaledVector(n, 0.123), n, 0.281, 0.26, 32)
  w.ring('light', collar, c.clone().addScaledVector(n, 0.253), n, 0.213, 0.014, 32)
}

// A cut-out wheel, with six faces on each tooth profile and open spokes.
function wheel(w, parent, c, n, r, teeth, rate, initial, mat = 'gold', spokes = 5, arms = true) {
  const z = n,
    [x, y] = frame(n)
  const bone = w.joint('Gear', parent, c, null, (b, p) => {
    b.quaternion.setFromAxisAngle(n, initial + p * rate)
  })
  w.wheels++
  const point = (a, t, h) => polar(c, x, y, TAU * a, r * t).addScaledVector(z, h * r)
  const root = (teeth - 2.31) / (teeth + 2)
  const inner = Math.min(0.728, root - 0.04)
  const outline = [root, root, 1 - 0.24 / teeth, 1, 1, 1 - 0.24 / teeth, root]
  const segs = teeth * 6
  const outlineP = (t) => outline[round(t * segs) % 6]
  const h = 0.084
  w.grid(
    mat,
    bone,
    segs,
    4,
    (t, s) => {
      const i = round(s * 4)
      const rad = outlineP(t)
      return point(t, [inner, rad - 0.023, rad, rad, rad - 0.019][i], [h, h, h - 0.028, -h + 0.018, -h][i])
    },
    { exact: true, flip: true, color: (u, f) => 0.78 + 0.22 * (1 - f) }
  )
  if (!w.lod) w.grid('bronze', bone, segs, 1, (t, s) => point(t, mix(inner, outlineP(t) - 0.019, s), -h))
  w.wire(mat, bone, (t) => point(t, inner, 0.01), r * 0.075, 32, 5, 1, true)
  if (arms)
    for (let i = 0; i < spokes; i++) {
      w.wire(
        mat,
        bone,
        (t) => point(i / spokes + t * 0.046, 0.086 + (inner - 0.05) * t, 0),
        (t) => r * (0.088 - 0.043 * sin(t * PI)) * (spokes === 13 ? 0.69 : 1),
        6,
        6
      )
    }
  w.disc('bronze', bone, c, n, 0.288 * r, 0.264 * r, 22)
  w.ring('gold', bone, c.clone().addScaledVector(n, 0.134 * r), n, 0.232 * r, 0.039 * r, 24, 5)
  w.disc('ebony', bone, c.clone().addScaledVector(n, 0.148 * r), n, r * 0.158, r * 0.043, 14)
  return bone
}
export function clockwork(w) {
  for (const side of [1, -1]) {
    const n = v(0.045, 0.025, side).normalize(),
      [i, j] = frame(n)
    const c = v(dialX, dialY, side * 0.911)
    const at = (t, x = 0, y = 0) =>
      c
        .clone()
        .addScaledVector(n, t)
        .addScaledVector(i, x * side)
        .addScaledVector(j, y)
    const housing = w.joint('Movement', w.joints[0], c, v(-0.155, 0.05, 0.495 * side))
    const rim = w.joint('Bezel', housing, c, v(0, 0.132, 0.772 * side))
    const works = w.joint('Bridge', housing, c, v(0.012, 0.048, 0.29 * side))
    w.lathe(
      'bronze',
      housing,
      c,
      n,
      [
        [0, -0.343],
        [0.53, -0.342],
        [0.572, -0.265],
        [0.608, -0.045],
        [0.61, 0],
        [0.59, 0.027],
        [0.532, 0.058],
        [0.487, 0.039],
        [0.464, 0.016],
        [0.46, -0.019],
        [0, -0.019],
      ],
      72
    )
    w.ring('gold', housing, at(-0.052), n, 0.615, 0.019, 64)
    w.disc('ebony', housing, at(0.02), n, 0.513, 0.037, 64)
    for (let k = 0; k < 7; k++) {
      w.ring(k % 2 ? 'copper' : 'bronze', housing, at(0.04), n, 0.49 - 0.047 * k, 0.005, 48, 4, 0.74)
    }
    w.ring('light', housing, at(0.058), n, 0.472, 0.009, 60)
    w.ring('bronze', rim, at(0.077), n, 0.555, 0.049, 68, 8)
    w.ring('gold', rim, at(0.098), n, 0.581, 0.018, 72, 7)
    w.ring('gold', rim, at(0.126), n, 0.538, 0.013, 72, 7)
    w.ring('ebony', rim, at(0.091), n, 0.504, 0.023, 72, 6)
    w.ring('gold', rim, at(0.114), n, 0.487, 0.009, 72, 6)
    for (let k = 0; k < 60; k++) {
      const a = (k / 60) * TAU,
        P = (r) => polar(at(0.117), i, j, a, r)
      w.line(
        k % 5 === 0 ? 'light' : 'gold',
        rim,
        P(k % 5 === 0 ? 0.491 : 0.506),
        P(0.526),
        k % 5 === 0 ? 0.006 : 0.0035,
        4
      )
      if (k % 10 === 0) {
        const b = polar(at(0.124), i, j, a, 0.556)
        w.disc('ebony', rim, b, n, 0.023, 0.009, 10)
        w.disc('gold', rim, b.clone().addScaledVector(n, 0.007), n, 0.014, 0.009, 6)
      }
    }
    // Match gear pitch circles and offset tooth phases about the line of centres.
    // Opposing pinions use the same module as the 32-tooth centre wheel.
    const pitch = 0.276 / 34
    wheel(w, works, at(0.094, -0.101, 0.045), n, 0.276, 32, 0.5 * side, 0, 'gold', 6)
    for (const [dx, dy, z, m, spokes] of [
      [0.339, -0.183, 16, 'copper', 5],
      [0.307, 0.191, 13, 'gold', 13],
      [-0.027, -0.362, 13, 'gold', 13],
      [-0.261, -0.222, 10, 'copper', 5],
    ]) {
      const line = Math.atan2(dy, dx * side),
        d = (32 + z) * pitch
      const start = (line * (32 + z) + PI * z - TAU * (0.5 + 7 / 6)) / z
      const axle = at(0.094, -0.101 + side * d * cos(line), 0.045 + d * sin(line))
      wheel(w, works, axle, n, pitch * (z + 2), z, (-16 * side) / z, start, m, spokes)
    }
    const balance = w.joint('Balance', works, at(0.157, -0.1, 0.045), null, (b, p) =>
      b.quaternion.setFromAxisAngle(n, 1.137 * sin(p * 4))
    )
    const center = at(0.169, -0.1, 0.045)
    w.ring('gold', balance, center, n, 0.16, 0.013, 40)
    w.wire('copper', balance, (t) => polar(center, i, j, TAU * t * 4, 0.033 + 0.098 * t), 0.0045, 100, 4)
    for (let k = 0; k < 3; k++) {
      const A = (TAU * k) / 3
      w.line('gold', balance, center, polar(center, i, j, A, 0.162), 0.011, 6)
      w.ball('gold', balance, polar(center, i, j, A, 0.157), 0.019, 9, 5)
    }
    w.disc('bronze', balance, center, n, 0.061, 0.055, 22)
    w.ball('light', balance, center.clone().addScaledVector(n, 0.024), 0.037, 16, 8)
    // Curved bearing bridge.
    const bridge = (t) => at(0.154, 0.238 + 0.159 * (t * 2 - 1) ** 2, -0.336 + 0.508 * t)
    w.wire('gold', works, bridge, (t) => 0.028 + 0.023 * (1 - sin(t * PI)), 22, 7)
    for (let t of [0.1, 0.39, 0.88]) {
      w.ball('ebony', works, bridge(t).addScaledVector(n, 0.024), 0.023, 9, 5)
      w.ball('gold', works, bridge(t).addScaledVector(n, 0.046), 0.011, 8, 5)
    }
    if (side === 1) w.heart = w.anchor(works, center)
  }
}
