import { v, PI, TAU, sin, cos, pow, abs, mix, smooth, bez, spline, trace } from './geometry.js'
import { hull, top, base } from './form.js'

function sail(
  w,
  surface,
  skin,
  rays,
  { scale = 1, key = 'silk', tip = true, pins = true, shade = 1 } = {}
) {
  w.grid(key, skin, 28, rays * 6, surface, {
    color: (u, t) => shade * (0.65 + 0.35 * smooth(0.005, 0.28, u)) * (0.956 + 0.044 * cos(t * TAU * rays)),
    uv: (u, t) => [u, t * rays],
  })
  for (let k = 0; k <= rays; k++) {
    const t = k / rays,
      border = k === 0 || k === rays
    const r = (border ? 0.023 : k % 3 === 0 ? 0.012 : 0.0082) * scale
    const path = (u) => surface(u, t)
    w.wire(
      border ? 'gold' : k % 3 === 0 ? 'gold' : 'ray',
      skin,
      path,
      (u) => r * (0.115 + pow(1 - u, 0.83)),
      22,
      border ? 7 : 4,
      border ? 1 : 0.93
    )
    if (pins && (border || k % 4 === 0))
      w.ball('gold', typeof skin === 'function' ? skin(path(0), 0, t) : skin, path(0), 0.028 * scale, 9, 6)
    if (border && tip) {
      // A tapered extension past the edge of the membrane.
      const a = path(1),
        b = path(0.89),
        dx = a.clone().sub(b).multiplyScalar(0.77)
      w.wire(
        'gold',
        typeof skin === 'function' ? skin(a, 1, t) : skin,
        (u) =>
          a
            .clone()
            .addScaledVector(dx, u)
            .add(v(0.06 * u * u, -0.057 * u * u, 0)),
        (u) => 0.0071 * scale * (1 - 0.91 * u),
        8,
        4
      )
    }
  }
  if (tip)
    w.wire(
      'gold',
      typeof skin === 'function' ? (p, u) => skin(p, 1, u) : skin,
      (t) => surface(1, t),
      0.0027 * scale,
      rays * 6,
      4,
      0.94
    )
}

function caudal(w) {
  const group = w.tailSplit[10],
    skin = w.tailSkin
  const r = 17,
    profile = [
      [0, 3.08, 1.99, 5.17, 1.646, 0.27],
      [0.07, 3.29, 1.862, 4.688, 1.471, 0.31],
      [0.15, 3.53, 1.345, 4.571, 1.053, 0.17],
      [0.265, 3.505, 0.78, 4.226, 0.658, -0.19],
      [0.39, 3.359, 0.482, 3.894, 0.33, -0.312],
      [0.5, 3.263, 0.11, 3.756, 0.066, -0.194],
      [0.57, 3.412, -0.241, 3.815, -0.198, -0.137],
      [0.71, 3.49, -0.649, 4.293, -0.514, 0.163],
      [0.82, 3.486, -1.06, 4.507, -0.85, 0.243],
      [0.934, 3.406, -1.403, 4.717, -1.128, 0.244],
      [1, 3.143, -1.631, 5.052, -1.235, 0.038],
    ]
  function tail(u, t) {
    const xt = spline(profile, t, 3),
      yt = spline(profile, t, 4)
    const y0 = mix(0.274, -0.218, t)
    const a = v(2.553 + 0.145 * sin(t * PI), y0, 0)
    const b = v(2.91 + 0.164 * sin(t * PI), y0 * 2.31 + 0.093, 0.066 * cos(t * 3 * PI))
    const c = v(spline(profile, t, 1), spline(profile, t, 2), spline(profile, t, 5) * 0.66)
    const d = v(xt, yt, spline(profile, t, 5))
    const notch = (0.014 + 0.018 * (1 + sin(t * 36))) * pow(abs(sin(PI * t * r)), 2) * pow(u, 6)
    const p = bez(a, b, c, d, u - notch)
    p.z +=
      0.058 * sin(26 * t + 3 * u) * u +
      0.024 * cos(t * TAU * r) * sin(u * PI) +
      0.166 * sin(5.1 * u + 3 * t) * sin(u * PI)
    return p
  }
  sail(w, tail, skin, r, { scale: 1.32 })
  // Independent, narrow silk streamers trace the two lobes.
  for (const sign of [1, -1]) {
    const fn = (u, t) => {
      const p = tail(u, sign === 1 ? 0.015 : 0.985)
      p.y += sign * (0.06 * pow(u, 0.6) + 0.12 * t * sin(PI * u) - 0.3 * pow(u, 5))
      p.x += 0.53 * pow(u, 2.15)
      p.z += 0.23 * sin(u * PI) * sign
      return p
    }
    sail(w, fn, skin, 2, { key: 'veil', pins: false, tip: false, scale: 0.48 })
  }
  const cuff = w.tailSplit[9]
  w.grid('ebony', skin, 9, 30, (u, t) => hull(2.46 + 0.263 * u, TAU * t, 0.015 + 0.037 * sin(u * PI)))
  for (let k = 0; k < 3; k++) {
    w.wire(
      k === 1 ? 'scarlet' : 'gold',
      skin,
      (t) => hull(2.492 + 0.092 * k, TAU * t, 0.04 + 0.022 * sin(k * 0.5 * PI)),
      k === 1 ? 0.037 : 0.018,
      32,
      7,
      1,
      true
    )
  }
  for (const s of [1, -1]) {
    const c = v(2.592, 0.022, s * 0.205),
      axis = v(0, 0, s)
    w.disc('bronze', cuff, c, axis, 0.149, 0.091, 28)
    w.ring('gold', cuff, c.clone().addScaledVector(axis, 0.052), axis, 0.119, 0.018, 25)
    w.ball('light', cuff, c.clone().addScaledVector(axis, 0.052), 0.053, 12, 8)
  }
  w.caudal = w.anchor(group, tail(0.415, 0.213))
}
function crest(w) {
  const r = 15
  const tops = [
    [0, -0.032, 1.986, 0.01],
    [0.058, 0.122, 1.899, 0.062],
    [0.15, 0.464, 1.701, 0.121],
    [0.36, 0.892, 1.414, 0.065],
    [0.61, 1.311, 1.124, -0.048],
    [0.84, 1.904, 0.828, -0.082],
    [1, 2.565, 0.629, -0.123],
  ]
  const strip = w.joints.map((b, i) => w.joint('Dorsal', b, b.pivot, v(0.152, 0.851, 0)))
  const skin = (p) => w.flex(p, strip)
  function fn(u, t) {
    const x = mix(-1.21, 1.947, t)
    const h = top(x)
    const p0 = v(x, h + 0.012, 0),
      p1 = v(x + 0.38 - 0.12 * t, h + 0.602 * (1 - t) + 0.014, -0.019)
    const p2 = v(
      spline(tops, t, 1) - 0.654 + 0.28 * t,
      spline(tops, t, 2) + 0.08 + 0.074 * t,
      0.131 * sin(t * PI + 0.27)
    )
    const p3 = v(spline(tops, t, 1), spline(tops, t, 2), spline(tops, t, 3))
    const p = bez(p0, p1, p2, p3, u - 0.043 * sin(PI * r * t) ** 2 * pow(u, 5))
    p.z += 0.066 * sin(t * 16.7 + u * 5) * u + 0.012 * cos(TAU * r * t) * sin(PI * u)
    return p
  }
  sail(w, fn, skin, r, { scale: 1 })
  for (const s of [-1, 1]) {
    w.wire(
      'bronze',
      skin,
      (t) => fn(0, t).add(v(0, 0.02, 0.047 * s)),
      (t) => 0.051 - 0.031 * t,
      34,
      7
    )
    w.wire(
      'gold',
      skin,
      (t) => fn(0, t).add(v(0, 0.055, 0.064 * s)),
      (t) => 0.025 - 0.013 * t,
      34,
      6
    )
  }
  w.crest = w.anchor(strip[1], fn(0.739, 0.215))
}
function paddles(w, side, pelvic) {
  const s = side
  const root = pelvic ? v(0.566, -0.521, 0.449 * s) : v(-1.608, -0.332, 0.836 * s)
  const scale = pelvic ? 0.463 : 0.854
  const arm = w.joint(
    pelvic ? 'Pelvic' : 'Pectoral',
    w.nearest(root.x),
    root,
    v(0.064, -0.578, 1.021 * s).multiplyScalar(scale),
    (b, p, e, r) => {
      const m = r * (1 - 0.88 * e)
      b.rotation.x = s * (0.166 * sin(p + 0.35) - 0.035) * m
      b.rotation.y = s * 0.155 * cos(p + 0.1) * m
      b.rotation.z = 0.106 * sin(p + 0.85) * m
    }
  )
  const arm2 = w.joint(
    'Ray',
    arm,
    root.clone().add(v(0.68, -0.55, 0.658 * s).multiplyScalar(scale)),
    null,
    (b, p, e, r) => {
      b.rotation.x = s * 0.204 * r * sin(p - 0.77) * (1 - e)
      b.rotation.y = s * 0.12 * r * cos(p - 0.91) * (1 - e)
      b.rotation.z = 0.17 * r * sin(p - 1.03) * (1 - e)
    }
  )
  const skin = (p, u) => [arm, arm2, smooth(0.23, 0.94, u)]
  const profile = [
    [0, 2.482, -1.344, 1.871],
    [0.095, 2.155, -1.235, 1.807],
    [0.25, 2.036, -1.091, 1.599],
    [0.46, 1.856, -0.813, 1.39],
    [0.67, 1.683, -0.553, 1.091],
    [0.86, 1.484, -0.387, 0.728],
    [1, 1.335, -0.226, 0.471],
  ]
  const r = pelvic ? 7 : 11
  function fn(u, t) {
    const a = v(0.21 * t, 0.02 + 0.037 * t, 0.064 + 0.055 * t)
    const b = v(-0.157 + 0.775 * t, -0.616 + 0.45 * t, 0.829 - 0.611 * t)
    const c = v(0.356 + 1.009 * t, -1.867 + 1.467 * t, 1.923 - 1.276 * t)
    const d = v(spline(profile, t, 1), spline(profile, t, 2), spline(profile, t, 3))
    const p = bez(a, b, c, d, u - (0.021 + 0.007 * sin(t * 31)) * sin(PI * t * r) ** 2 * pow(u, 5))
    p.y += 0.038 * cos(18 * t + 2 * u) * u + 0.014 * cos(t * r * TAU) * sin(PI * u)
    p.z *= s
    if (pelvic) {
      p.y -= 0.32 * u
      p.z *= 0.557
      p.x *= 0.995
    }
    return p.multiplyScalar(scale).add(root)
  }
  sail(w, fn, skin, r, { scale })
  const n = v(-0.2, -0.39, s).normalize()
  const C = root.clone().addScaledVector(n, 0.032)
  w.ball('bronze', arm, C, [0.187 * scale, 0.171 * scale, 0.12 * scale], 20, 12, 1, n)
  w.ring('gold', arm, C.clone().addScaledVector(n, 0.065 * scale), n, 0.151 * scale, 0.025 * scale, 28, 7)
  w.disc('ink', arm, C.clone().addScaledVector(n, 0.108 * scale), n, 0.119 * scale, 0.036 * scale, 24)
  w.ring('gold', arm, C.clone().addScaledVector(n, 0.125 * scale), n, 0.097 * scale, 0.009 * scale, 24, 6)
  w.disc('gold', arm, C.clone().addScaledVector(n, 0.138 * scale), n, 0.055 * scale, 0.017 * scale, 6)
  if (!pelvic && side === 1) w.wing = w.anchor(arm, fn(0.382, 0.41))
}
export function fins(w) {
  caudal(w)
  crest(w)
  for (const side of [1, -1]) {
    paddles(w, side, false)
    paddles(w, side, true)
  }
  const bone = w.joint('Anal', w.nearest(1.64), v(1.64, -0.35, 0), v(0.47, -0.77, 0), (b, p, e, r) => {
    b.rotation.y = 0.167 * sin(p - 1.68) * r * (1 - e)
  })
  sail(
    w,
    (u, t) => {
      const a = v(1.29 + 0.676 * t, base(1.29 + 0.676 * t), 0)
      return bez(
        a,
        a.clone().add(v(0.16, -0.51 + 0.42 * t, 0.04)),
        v(1.761 + 0.478 * t, -1.219 + 0.812 * t, 0.14),
        v(2.681 - 0.369 * t - 0.115 * sin(t * PI), -0.892 + 0.539 * t, 0.104),
        u - 0.027 * sin(t * 6 * PI) ** 2 * pow(u, 5)
      )
    },
    bone,
    6,
    { scale: 0.72 }
  )
}
