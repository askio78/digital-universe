import * as T from 'three'

export const v = (x = 0, y = 0, z = 0) => new T.Vector3(x, y, z)
export const { PI, max, min, sin, cos, abs, sqrt, pow, exp, floor, round, atan2 } = Math
export const TAU = 2 * PI
export const clamp = (x, a = 0, b = 1) => Math.min(b, Math.max(a, x))
export const mix = (a, b, t) => a + (b - a) * t
export const smooth = (a, b, x) => {
  const t = clamp((x - a) / (b - a))
  return t * t * (3 - 2 * t)
}
export function random(seed = 25) {
  let state = seed | 0
  return () => {
    state = (Math.imul(1664525, state) + 1013904223) | 0
    return (state >>> 0) / 4294967296
  }
}
// Cubic interpolation of a sampled profile with non-uniform knot spacing.
export function spline(profile, x, field = 1) {
  const end = profile.length - 1
  if (x <= profile[0][0]) return profile[0][field]
  if (x >= profile[end][0]) return profile[end][field]
  let i = 0
  while (profile[i + 1][0] < x) i++
  const a = profile[max(0, i - 1)],
    b = profile[i],
    c = profile[i + 1],
    d = profile[min(i + 2, end)]
  const span = c[0] - b[0],
    t = (x - b[0]) / span,
    t2 = t * t
  const slope0 = (c[field] - a[field]) / (c[0] - a[0]),
    slope1 = (d[field] - b[field]) / (d[0] - b[0])
  return (
    mix(b[field], c[field], t2 * (3 - 2 * t)) + span * t * ((t - 1) ** 2 * slope0 + t * (t - 1) * slope1)
  )
}
export function bez(a, b, c, d, t) {
  const s = 1 - t
  return a
    .clone()
    .multiplyScalar(s * s * s)
    .addScaledVector(b, 3 * t * s * s)
    .addScaledVector(c, 3 * t * t * s)
    .addScaledVector(d, t * t * t)
}
export const axes = [v(1, 0, 0), v(0, 1, 0), v(0, 0, 1)]
export function frame(n) {
  const x = v()
    .crossVectors(abs(n.y) > 0.98 ? axes[0] : axes[1], n)
    .normalize()
  return [x, v().crossVectors(n, x).normalize(), n.clone().normalize()]
}
export function polar(c, x, y, a, r) {
  return c
    .clone()
    .addScaledVector(x, r * cos(a))
    .addScaledVector(y, r * sin(a))
}
export function around(c, normal, r, a) {
  const [x, y] = frame(normal)
  return polar(c, x, y, a, r)
}
export function trace(points) {
  const path = new T.CatmullRomCurve3(points)
  return (t) => path.getPoint(clamp(t))
}

// All positions use model coordinates. Pooling the geometry by finish keeps the
// number of draw calls independent of the number of mechanical parts.
export class Workshop {
  constructor(lod = false) {
    this.lod = lod
    this.model = new T.Group()
    this.model.name = 'Youlin'
    this.boneList = []
    this.batch = new Map()
    this.actions = []
    this.scales = 0
    this.wheels = 0
  }
  joint(name, parent, center, split, act) {
    const b = new T.Bone()
    b.name = name + '_' + this.boneList.length
    b.pivot = center
    b.index = this.boneList.length
    b.rest = center.clone().sub(parent?.pivot || v())
    b.position.copy(b.rest)
    b.offset = split || v()
    this.boneList.push(b)
    ;(parent || this.model).add(b)
    if (split || act)
      this.actions.push((phase, amount, strength, turn) => {
        b.position.copy(b.rest).addScaledVector(b.offset, amount)
        if (act) act(b, phase, amount, strength, turn)
      })
    return b
  }
  anchor(bone, point) {
    return () => {
      const anchor = this.reshapeAnchor ? this.reshapeAnchor(bone, point) : point.clone()
      return bone.localToWorld(anchor.sub(bone.pivot))
    }
  }
  get(key) {
    let s = this.batch.get(key)
    if (!s) {
      s = { positions: [], normals: [], colors: [], uv: [], ids: [], weights: [], indices: [] }
      this.batch.set(key, s)
    }
    return s
  }
  vertex(s, p, n, skin, shade, u = 0, w = 0) {
    s.positions.push(p.x, p.y, p.z)
    s.normals.push(n.x, n.y, n.z)
    s.uv.push(u, w)
    if (typeof shade === 'number') s.colors.push(shade, shade, shade)
    else s.colors.push(shade[0], shade[1], shade[2])
    const bones = typeof skin === 'function' ? skin(p, u, w) : skin
    if (Array.isArray(bones)) {
      s.ids.push(bones[0].index, bones[1].index, 0, 0)
      s.weights.push(1 - bones[2], bones[2], 0, 0)
    } else {
      s.ids.push(bones.index, 0, 0, 0)
      s.weights.push(1, 0, 0, 0)
    }
  }
  grid(mat, bone, nu, nv, fn, { color = 1, normal, flip = false, uv, exact = false } = {}) {
    if (this.lod && !exact) {
      if (mat === 'pearlTrim' || mat === 'glazeTrim') return
      const silk = mat === 'silk' || mat === 'veil'
      nu = nu === 1 ? 1 : Math.max(nu > 20 ? 9 : 3, Math.round(nu * 0.43))
      nv = nv === 1 ? 1 : Math.max(4, Math.round(nv * (silk ? 0.34 : 0.51)))
    }
    const s = this.get(mat),
      base = s.positions.length / 3,
      stride = nu + 1
    const points = []
    const e0 = v(),
      e1 = v()
    // A pole on a latitude or a tapered tip has one real triangle per cell.
    // Omit the coincident second triangle when carrying the patch into glTF.
    const face = (a, b, c) => {
      const A = points[a - base],
        B = points[b - base],
        C = points[c - base]
      if (e0.subVectors(B, A).cross(e1.subVectors(C, A)).lengthSq() > 1e-22) s.indices.push(a, b, c)
    }
    for (let j = 0; j <= nv; j++) for (let i = 0; i <= nu; i++) points.push(fn(i / nu, j / nv))
    for (let j = 0; j <= nv; j++)
      for (let i = 0; i <= nu; i++) {
        const k = j * stride + i,
          pos = points[k],
          u = i / nu,
          w = j / nv
        let n
        if (normal) n = normal(u, w, pos)
        else {
          const dx = v().subVectors(points[k + (i < nu ? 1 : 0)], points[k - (i > 0 ? 1 : 0)])
          const dy = v().subVectors(points[k + (j < nv ? stride : 0)], points[k - (j > 0 ? stride : 0)])
          n = dx.cross(dy).normalize()
          if (flip) n.negate()
          if (!n.lengthSq()) n.set(0, 1, 0)
        }
        const c = typeof color === 'function' ? color(u, w, pos) : color
        const tex = uv ? uv(u, w, pos) : [u, w]
        this.vertex(s, pos, n, bone, c, tex[0], tex[1])
        if (i < nu && j < nv) {
          const a = base + k,
            b = a + 1,
            c = b + stride,
            d = a + stride
          if (flip) {
            face(a, d, b)
            face(b, d, c)
          } else {
            face(a, b, d)
            face(b, c, d)
          }
        }
      }
  }
  // Transport a perpendicular frame along a curve for smooth tapered filaments.
  wire(mat, bone, fn, r, n = 16, m = 6, color = 1, closed = false) {
    if (this.lod) {
      const r0 = typeof r === 'function' ? r(0) : r
      if (r0 < 0.006 || (this.inner && r0 < 0.019)) return
      if (this.inner && r0 < 0.026 && n > 35) return
      if (n > 2) n = max(closed ? 10 : 4, round(n * (closed ? 0.49 : 0.47)))
      m = r0 > 0.072 ? 5 : 3
    }
    const path = Array.from({ length: n + 1 }, (_, i) => fn(i / n))
    const bases = []
    let ref
    for (let i = 0; i <= n; i++) {
      const d = v()
        .subVectors(path[i === n ? (closed ? 1 : n) : i + 1], path[i === 0 ? (closed ? n - 1 : 0) : i - 1])
        .normalize()
      if (!ref) ref = frame(d)[0]
      const b = v().crossVectors(d, ref).normalize()
      ref = v().crossVectors(b, d).normalize()
      bases.push([ref, b])
    }
    const normal = (u, w) => {
      const [x, y] = bases[round(n * u)]
      return x
        .clone()
        .multiplyScalar(cos(TAU * w))
        .addScaledVector(y, sin(TAU * w))
    }
    this.grid(
      mat,
      bone,
      n,
      m,
      (u, w) =>
        path[round(n * u)].clone().addScaledVector(normal(u, w), typeof r === 'function' ? r(u) : r),
      { flip: true, normal, color, exact: true }
    )
  }
  ring(mat, bone, c, axis, r, t, n = 40, m = 6, color = 1) {
    const [x, y] = frame(axis)
    this.wire(mat, bone, (u) => polar(c, x, y, u * TAU, r), t, n, m, color, true)
  }
  line(mat, bone, p, q, r, m = 8, color = 1) {
    this.wire(mat, bone, (t) => p.clone().lerp(q, t), r, 1, m, color)
  }
  // Lathed part with a bevelled rim. Rows are [radius, axial displacement, shade].
  lathe(mat, bone, c, axis, rows, n = 36, shade = 1) {
    if (this.lod) n = min(n, max(6, round(n * 0.53)))
    const [x, y, z] = frame(axis)
    this.grid(
      mat,
      bone,
      n,
      rows.length - 1,
      (u, w) => {
        const [r, h] = rows[round(w * (rows.length - 1))]
        return polar(c, x, y, TAU * u, max(0.00001, r)).addScaledVector(z, h)
      },
      { exact: true, color: (u, w) => (rows[round(w * (rows.length - 1))][2] ?? 1) * shade }
    )
  }
  disc(mat, bone, c, axis, r, h, n = 40, bevel = 0.08, shade = 1) {
    if (this.lod) {
      if (r < 0.017) return
      this.lathe(
        mat,
        bone,
        c,
        axis,
        [
          [0, -h * 0.5],
          [r, -h * 0.5],
          [r, h * 0.5],
          [0.001, h * 0.5],
        ],
        n,
        shade
      )
      return
    }
    const b = min(r * bevel, h * 0.44)
    this.lathe(
      mat,
      bone,
      c,
      axis,
      [
        [0, -h * 0.5],
        [r - b, -h * 0.5],
        [r, -h * 0.5 + b],
        [r, h * 0.5 - b],
        [r - b, h * 0.5],
        [0, h * 0.5],
      ],
      n,
      shade
    )
  }
  ball(mat, bone, c, r, seg = 18, rings = 10, color = 1, axis = axes[2]) {
    if (this.lod) {
      if (typeof r === 'number' && r < 0.021) return
      seg = max(5, round(seg * 0.49))
      rings = max(3, round(rings * 0.51))
    }
    const [x, y, z] = frame(axis),
      [a, b, d] = Array.isArray(r) ? r : [r, r, r]
    this.grid(
      mat,
      bone,
      seg,
      rings,
      (u, w) => {
        const theta = PI * (w - 0.5)
        return c
          .clone()
          .addScaledVector(x, a * cos(theta) * cos(TAU * u))
          .addScaledVector(y, b * cos(theta) * sin(TAU * u))
          .addScaledVector(z, d * sin(theta))
      },
      {
        exact: true,
        color,
        normal: (u, w) =>
          x
            .clone()
            .multiplyScalar((cos(PI * (w - 0.5)) * cos(TAU * u)) / a)
            .addScaledVector(y, (cos(PI * (w - 0.5)) * sin(TAU * u)) / b)
            .addScaledVector(z, sin(PI * (w - 0.5)) / d)
            .normalize(),
      }
    )
  }
  assemble(materials) {
    this.model.updateMatrixWorld(true)
    this.skeleton = new T.Skeleton(this.boneList)
    this.triangles = 0
    for (const [key, s] of this.batch) {
      const g = new T.BufferGeometry()
      for (const [name, data, size] of [
        ['position', s.positions, 3],
        ['normal', s.normals, 3],
        ['color', s.colors, 3],
        ['uv', s.uv, 2],
        ['skinWeight', s.weights, 4],
      ]) {
        g.setAttribute(name, new T.Float32BufferAttribute(data, size))
      }
      g.setAttribute('skinIndex', new T.Uint16BufferAttribute(s.ids, 4))
      g.setIndex(s.indices)
      this.triangles += s.indices.length / 3
      const obj = new T.SkinnedMesh(g, materials[key])
      obj.name = key
      obj.frustumCulled = false
      obj.bind(this.skeleton, new T.Matrix4())
      this.model.add(obj)
      this.batch.delete(key)
    }
  }
  pose(phase, amount = 0, strength = 1, turn = 0) {
    for (const act of this.actions) act(phase, amount, strength, turn)
    this.model.updateMatrixWorld(true)
  }
}
