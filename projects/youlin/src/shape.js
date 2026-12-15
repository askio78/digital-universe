// Four independent controls operate in the undeformed space of the armature.
// The same edit is applied to a lightweight preview and the final dense mesh.
import * as T from 'three'
import { top } from './form.js'
import { v, clamp, smooth } from './geometry.js'

export const profiles = {
  compact: { length: 0.59, fan: 0.67, dorsal: 0.6, wings: 0.61 },
  natural: { length: 1, fan: 1, dorsal: 1, wings: 1 },
  butterfly: { length: 1.51, fan: 1.36, dorsal: 1.31, wings: 1.28 },
}
export const defaults = () => ({ ...profiles.natural })
const keys = Object.keys(profiles.natural)
export const factor = (a) =>
  Math.max(0, (a.length - 1) * 0.3, (a.fan - 1) * 0.48, (a.dorsal - 1) * 0.312, (a.wings - 1) * 0.354)
const dSmooth = (a, b, x) => {
  const u = clamp((x - a) / (b - a))
  return (6 * u * (1 - u)) / (b - a)
}
const bodyPart = (b) => {
  if (b.name.startsWith('Caudal_')) return 'tail'
  if (b.name.startsWith('Dorsal_')) return 'crest'
  if (b.name.startsWith('Pectoral_')) return 'wing'
  if (b.name.startsWith('Ray_') && b.parent.name.startsWith('Pectoral_')) return 'wing'
  return null
}
// Separate coefficients from the control values so a slider can update the
// vertex buffer directly. The derivative terms transport the original normals
// by inverse transpose, including across each smooth transition at a hinge.
function terms(kind, x, y, z) {
  if (kind === 'tail') {
    if (x <= 2.717) return
    return [Math.max(0, x - 2.78), smooth(2.717, 3.526, x), dSmooth(2.717, 3.526, x) * (y - 0.028)]
  }
  if (kind === 'crest') {
    return [y - top(x), (top(x + 0.001) - top(x - 0.001)) * 500, 0]
  }
  if (kind === 'wing') {
    const r = Math.hypot(x + 1.608, y + 0.332, Math.abs(z) - 0.836)
    if (r <= 0.166) return
    return [smooth(0.166, 0.653, r), dSmooth(0.166, 0.653, r) / r, r * r]
  }
}
function transform(kind, params, e, x, y, z, nx, ny, nz, p, n) {
  const [a, b, c] = e
  if (kind === 'tail') {
    const l = params.length,
      h = params.fan - 1
    p.set(x + (l - 1) * a, y + (y - 0.028) * h * b, z)
    ny /= 1 + h * b
    nx = (nx - ny * h * c) / (a > 0 ? l : 1)
  } else if (kind === 'crest') {
    const h = params.dorsal
    p.set(x, y + a * (h - 1), z)
    ny /= h
    nx += b * (h - 1) * ny
  } else {
    const u = params.wings - 1
    const dx = x + 1.608,
      dy = y + 0.332,
      dz = z - Math.sign(z) * 0.836
    p.set(x + dx * a * u, y + dy * a * u, z + dz * a * u)
    const k = (b * u * (nx * dx + ny * dy + nz * dz)) / (1 + u * (a + b * c))
    nx -= k * dx
    ny -= k * dy
    nz -= k * dz
  }
  if (n) n.set(nx, ny, nz).normalize()
}
function controlSet(fish) {
  const buffers = []
  const kinds = fish.boneList.map(bodyPart)
  for (const mesh of fish.model.children) {
    if (!mesh.isSkinnedMesh) continue
    const { position, normal, skinIndex } = mesh.geometry.attributes
    const ids = [],
      coefs = [],
      xyz = [],
      norm = [],
      parts = []
    for (let i = 0; i < position.count; i++) {
      const kind = kinds[skinIndex.getX(i)]
      if (!kind) continue
      const x = position.getX(i),
        y = position.getY(i),
        z = position.getZ(i)
      const basis = terms(kind, x, y, z)
      if (!basis) continue
      ids.push(i)
      coefs.push(basis)
      parts.push(kind)
      xyz.push(x, y, z)
      norm.push(normal.getX(i), normal.getY(i), normal.getZ(i))
    }
    if (ids.length)
      buffers.push({
        g: mesh.geometry,
        ids,
        coefs,
        parts,
        xyz: new Float32Array(xyz),
        norm: new Float32Array(norm),
      })
  }
  // Move joint pivots as well as vertices. Bind matrices are translations in
  // this rig, since every part is modelled in one common coordinate system.
  const pivots = []
  for (const b of fish.boneList) {
    const tail = b.pivot.x > 2.78 && /^(Vertebra|Caudal|Dorsal)_/.test(b.name)
    const ray = b.name.startsWith('Ray_') && bodyPart(b) === 'wing'
    if (tail || ray) pivots.push({ b, at: b.pivot.clone(), rest: b.rest.clone(), tail })
  }
  fish.reshapeAnchor = (bone, p) => {
    const kind = bodyPart(bone),
      q = p.clone()
    const e = terms(kind, p.x, p.y, p.z)
    if (e) transform(kind, fish.shape, e, p.x, p.y, p.z, 0, 0, 0, q, null)
    return q
  }
  return { pivots, buffers }
}
export function reshape(fish, params) {
  const s = fish.shape || profiles.natural
  if (keys.every((k) => params[k] === s[k])) return
  fish.controls ??= controlSet(fish)
  const { pivots, buffers } = fish.controls
  const p = v(),
    n = v()
  const untouched = keys.every((k) => params[k] === 1)
  for (const { g, ids, coefs, parts, xyz, norm } of buffers) {
    const { position, normal } = g.attributes
    for (let j = 0; j < ids.length; j++) {
      const i = j * 3
      if (untouched) {
        p.fromArray(xyz, i)
        n.fromArray(norm, i)
      } else {
        transform(
          parts[j],
          params,
          coefs[j],
          xyz[i],
          xyz[i + 1],
          xyz[i + 2],
          norm[i],
          norm[i + 1],
          norm[i + 2],
          p,
          n
        )
      }
      position.setXYZ(ids[j], p.x, p.y, p.z)
      normal.setXYZ(ids[j], n.x, n.y, n.z)
    }
    position.needsUpdate = normal.needsUpdate = true
    g.boundingBox = g.boundingSphere = null
  }
  for (const { b, at, rest, tail } of pivots) {
    if (tail) {
      b.pivot.x = 2.78 + (at.x - 2.78) * params.length
      b.rest.x = rest.x * params.length
    } else {
      b.rest.copy(rest).multiplyScalar(params.wings)
      b.pivot.copy(b.parent.pivot).add(b.rest)
    }
    const { x, y, z } = b.pivot
    fish.skeleton.boneInverses[b.index].makeTranslation(-x, -y, -z)
  }
  fish.shape = { ...params }
}
// Each overlay uses exactly the base triangle indices, weights and skeleton.
// Depth testing occludes the back of the fish. The lines never enter an export.
export function topology(fish, active) {
  if (!active && !fish.lines) return
  if (!fish.lines) {
    const overlay = new T.MeshBasicMaterial({
      color: 0x95fbef,
      wireframe: true,
      transparent: true,
      opacity: 0.376,
      depthWrite: false,
      toneMapped: false,
    })
    fish.lines = []
    for (const mesh of fish.model.children) {
      if (!mesh.isSkinnedMesh) continue
      const line = new T.SkinnedMesh(mesh.geometry, overlay)
      line.bind(mesh.skeleton, mesh.bindMatrix)
      line.frustumCulled = false
      line.renderOrder = 5
      mesh.add(line)
      fish.lines.push(line)
    }
  }
  for (const line of fish.lines) {
    line.visible = active
    const m = line.parent.material
    m.polygonOffset = active
    m.polygonOffsetFactor = 1
    m.polygonOffsetUnits = 1
    m.uniforms.shade.value = active ? 0.17 : 1
  }
}
