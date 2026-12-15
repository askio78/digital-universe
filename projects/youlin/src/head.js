import { v, PI, TAU, sin, cos, pow, mix, smooth, frame, polar, trace } from './geometry.js'
import { hull, hullNormal, section } from './form.js'

function optic(w, side, head) {
  const x = -2.717,
    a = side === 1 ? 0.213 : PI - 0.213
  const c = hull(x, a, 0.035)
  const normal = hullNormal(x, a)
    .add(v(-0.05, -0.086, 0))
    .normalize()
  const [i, j] = frame(normal),
    at = (h) => c.clone().addScaledVector(normal, h)
  const group = w.joint('Iris', head, c, v(-0.21, 0.17, side * 0.63))
  w.disc('ebony', head, at(-0.034), normal, 0.267, 0.072, 42)
  w.ring('gold', head, at(0.003), normal, 0.261, 0.012, 56)
  w.lathe(
    'bronze',
    group,
    c,
    normal,
    [
      [0, -0.03],
      [0.21, -0.03],
      [0.243, -0.018],
      [0.249, 0.014],
      [0.24, 0.036],
      [0.212, 0.055],
      [0.19, 0.057],
      [0, 0.03],
    ],
    56
  )
  w.ring('gold', group, at(0.04), normal, 0.226, 0.013, 64)
  w.ring('ebony', group, at(0.054), normal, 0.208, 0.01, 48)
  w.disc('ebony', group, at(0.048), normal, 0.193, 0.034, 52)
  w.ring('gold', group, at(0.067), normal, 0.18, 0.012, 56)
  w.ring('light', group, at(0.075), normal, 0.158, 0.009, 56)
  for (let k = 0; k < 36; k++) {
    const a = (k * TAU) / 36
    w.line(
      'gold',
      group,
      polar(at(0.067), i, j, a, 0.156),
      polar(at(0.067), i, j, a, 0.184),
      k % 3 === 0 ? 0.005 : 0.0025,
      4
    )
  }
  w.ball('glass', group, at(0.063), [0.153, 0.153, 0.104], 36, 22, 1, normal)
  w.ball(
    'gleam',
    group,
    at(0.156)
      .addScaledVector(j, 0.061)
      .addScaledVector(i, -side * 0.04),
    0.021,
    14,
    7
  )
  w.ball('gleam', group, at(0.149).addScaledVector(j, 0.07).addScaledVector(i, 0.006), 0.009, 8, 6)
  for (let k = 0; k < 6; k++) {
    const a = (k * TAU) / 6
    w.ball('ebony', group, polar(at(0.037), i, j, a, 0.239), 0.012, 8, 5)
    w.ball('gold', group, polar(at(0.042), i, j, a, 0.239), 0.007, 8, 4)
  }
  if (side === 1) w.eye = w.anchor(group, at(0.16))
}

function barbels(w, head, s) {
  const c = section(-3.245, -0.106, s, 0.034)
  const axis = v(-0.65, -0.26, s * 0.72).normalize()
  w.ball('bronze', head, c, 0.069, 14, 8)
  w.ring('gold', head, c.clone().addScaledVector(axis, 0.044), axis, 0.052, 0.009, 16)
  for (let k = 0; k < 2; k++) {
    const fn = k
      ? trace([
          c,
          v(-3.502, -0.147, s * 0.637),
          v(-3.726, -0.292, s * 0.71),
          v(-3.872, -0.505, s * 0.648),
          v(-3.998, -0.61, s * 0.582),
        ])
      : trace([
          c,
          v(-3.398, -0.242, s * 0.723),
          v(-3.329, -0.528, s * 0.977),
          v(-2.96, -0.781, s * 1.135),
          v(-2.472, -0.903, s * 1.146),
          v(-2.121, -1.055, s * 1.028),
        ])
    const bones = [head]
    for (let n = 0; n < 4; n++) {
      bones.push(
        w.joint('Barbel', bones[n], fn(n / 4), null, (b, p, e, r) => {
          b.rotation.x = 0.077 * s * sin(p - n * 0.68 - 0.5) * r
          b.rotation.z = 0.087 * sin(p - n * 0.6 + 0.2) * r
        })
      )
    }
    const skin = (_, u) => {
      const i = Math.min(3, Math.floor(u * 4))
      return [bones[i], bones[i + 1], u * 4 - i]
    }
    w.wire(k ? 'gold' : 'pearl', skin, fn, (t) => (k ? 0.022 : 0.033) * pow(1.05 - t, 0.88), 36, 8)
    if (!k)
      w.wire(
        'gold',
        skin,
        (t) => fn(t).add(v(0, 0.008 * (1 - t), s * 0.025 * (1 - t))),
        (t) => 0.011 * (1.05 - t),
        32,
        5
      )
    w.ball('light', bones[4], fn(1), k ? 0.014 : 0.018, 10, 6)
  }
}

export const gillEdge = (a) => -1.548 + 0.119 * cos(2 * a + 0.9) + 0.066 * sin(a * 3 - 0.75)
export const mask = (a) => -2.145 - 0.174 * sin(a) + 0.119 * cos(3 * a + 0.68)
export function sculptHead(w) {
  const head = w.head
  w.grid('ebony', head, 38, 68, (u, f) => hull(mix(-3.45, -1.605, u), f * TAU, -0.015))
  w.grid(
    'pearl',
    head,
    8,
    64,
    (u, t) => {
      const a = t * TAU
      return hull(-3.475, a, 0.034).lerp(v(-3.475 - 0.053 * sin((u * PI) / 2), -0.023, 0), u)
    },
    {
      flip: true,
      normal: (u, t) => v(-1, 0.28 * (1 - u) * sin(t * TAU), 0.23 * (1 - u) * cos(t * TAU)).normalize(),
    }
  )
  const jaw = w.joint(
    'Jaw',
    head,
    v(-2.8, -0.22, 0),
    v(-0.056, -0.069, 0),
    (b, p, e, r) => (b.rotation.z = 0.024 * (1 + sin(p * 2)) * (1 - e) * r)
  )
  for (const s of [1, -1]) {
    const b = (a) => (s === 1 ? a : PI - a)
    const plate = w.joint(
      'Gill plate',
      head,
      v(-1.79, 0.045, s * 0.827),
      v(0.23, 0.037, s * 0.48),
      (o, p, e, r) => {
        o.rotation.y = -s * 0.034 * (1 + sin(p * 2 + 0.35)) * (1 - e) * r
      }
    )
    const aa = (t) => (t - 0.5) * PI
    // The porcelain mask, sweeping red crown and articulated gill covers.
    w.grid(
      'mask',
      head,
      42,
      46,
      (u, f) => {
        const a = aa(f)
        return hull(mix(-3.475, mask(a), u), b(a), 0.034 + 0.009 * sin(PI * u))
      },
      {
        normal: (u, t, pos) => hullNormal(pos.x, b(aa(t))),
        flip: s < 0,
        color: (u, t) => 0.78 + 0.22 * smooth(0, 0.1, u) * smooth(1, 0.94, u),
      }
    )
    w.grid(
      'pearl',
      plate,
      15,
      46,
      (u, f) => {
        const a = aa(f)
        return hull(mix(mask(a) + 0.018, gillEdge(a), u), b(a), 0.03 + 0.054 * sin(PI * u) * cos(a))
      },
      { flip: s < 0, color: (u, t) => 0.63 + 0.37 * smooth(0, 0.17, u) * smooth(1, 0.89, u) }
    )
    for (const [bone, edge, d, r] of [
      [head, mask, 0.035, 0.018],
      [plate, gillEdge, 0.037, 0.025],
    ]) {
      w.wire('gold', bone, (t) => hull(edge(aa(t)), b(aa(t)), d), r, 55, 7)
    }
    // Lacquer crescent and gold leaf inlay on each operculum.
    const curl = (t) => mix(-1.12, 1.02, t)
    const x1 = (t) => mix(mask(curl(t)), gillEdge(curl(t)), 0.87 - 0.31 * pow(sin(t * PI), 0.6))
    const x2 = (t) => mix(mask(curl(t)), gillEdge(curl(t)), 0.87 + 0.012 * sin(t * PI))
    function inlay(u, t) {
      const a = curl(t),
        x = mix(x1(t), x2(t), u)
      const f = (x - mask(a)) / (gillEdge(a) - mask(a))
      return hull(x, b(a), 0.042 + 0.052 * sin(PI * f) * cos(a))
    }
    w.grid('scarlet', plate, 7, 40, inlay, { flip: s < 0 })
    w.wire(
      'gold',
      plate,
      (t) => inlay(0, t),
      (t) => 0.009 * sin(t * PI) + 0.003,
      36,
      5
    )
    w.wire('gold', plate, (t) => inlay(1, t), 0.007, 36, 5)
    for (let k = 0; k < 3; k++) {
      const a = -0.196 + k * 0.132
      const p = hull(mask(a) + 0.14, b(a), 0.064)
      w.ball('gold', plate, p, 0.026, 10, 6)
      w.ball('bronze', plate, p.clone().addScaledVector(hullNormal(p.x, b(a)), 0.013), 0.017, 8, 5)
    }
    // Recesses on either side of the snout.
    const nc = hull(-3.157, b(0.484), 0.04),
      normal = hullNormal(-3.157, b(0.484))
    w.ball('ebony', head, nc, [0.058, 0.036, 0.016], 20, 10, 1, normal)
    const [i, j] = frame(normal)
    w.wire(
      'gold',
      head,
      (t) =>
        nc
          .clone()
          .addScaledVector(i, 0.057 * cos(t * TAU))
          .addScaledVector(j, 0.036 * sin(t * TAU)),
      0.009,
      22,
      5,
      1,
      true
    )
    const lip = trace([
      v(-3.527, -0.091, -0.004 * s),
      v(-3.5, -0.098, 0.2 * s),
      section(-3.404, -0.136, s, 0.053),
      section(-3.26, -0.163, s, 0.063),
      section(-3.105, -0.126, s, 0.03),
    ])
    w.wire('ebony', head, lip, (t) => 0.034 * (1 - 0.941 * t), 28, 8)
    w.wire(
      'pearl',
      head,
      (t) => lip(t).add(v(0.01, 0.032, 0)),
      (t) => 0.039 * (1.024 - t),
      28,
      10
    )
    w.wire(
      'gold',
      jaw,
      (t) => lip(t).add(v(0.012, -0.032, 0.004 * s)),
      (t) => 0.018 * (1.06 - t),
      28,
      7
    )
    w.wire(
      'pearl',
      jaw,
      (t) => lip(t).add(v(0.048, -0.066, -0.016 * s)),
      (t) => 0.073 * (1.03 - t),
      28,
      9,
      0.88
    )
    const lineA = (t) => mix(-3.105, mask(-0.56) - 0.012, t)
    w.wire(
      'gold',
      head,
      (t) => hull(lineA(t), b(-0.39 - 0.195 * t - 0.133 * sin(PI * t)), 0.044),
      (t) => 0.004 + 0.009 * pow(t, 0.62),
      30,
      6
    )
    for (let i = 0; i < 6; i++) {
      const t = i / 5,
        x = -2.783 + 0.41 * t,
        a = b(-0.328 - 0.053 * sin(PI * t))
      w.ball('gold', head, hull(x, a, 0.044), 0.012 + 0.008 * sin(t * PI), 8, 5)
    }
    optic(w, s, head)
    barbels(w, head, s)
  }
}
