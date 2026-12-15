/**
 * Serialize the same skinned meshes as a single glTF rig. Color variation,
 * hand-painted crown and silk opacity are baked into standard PBR textures.
 * There is no third-party geometry or pre-rendered fish.
 */
import * as T from 'three'
import { zlibSync } from 'fflate'
import { reshape, defaults } from './shape.js'
import { koi } from './fish.js'
import { finishes, palettes } from './finish.js'
import { mask } from './head.js'
import { hull } from './form.js'
import { PI, TAU, sin, cos, min, max, mix, abs, smooth, clamp } from './geometry.js'

const encode = (s) => new TextEncoder().encode(s)
function concat(list) {
  const out = new Uint8Array(list.reduce((n, p) => n + p.length, 0))
  let i = 0
  for (const item of list) {
    out.set(item, i)
    i += item.length
  }
  return out
}
function uint(value, littleEndian = false) {
  const b = new Uint8Array(4)
  new DataView(b.buffer).setUint32(0, value, littleEndian)
  return b
}
const crcTable = Uint32Array.from({ length: 256 }, (_, i) => {
  for (let j = 0; j < 8; j++) i = (i >>> 1) ^ (i & 1 ? 0xedb88320 : 0)
  return i
})
function crc32(bytes, crc = 0) {
  crc ^= 0xffffffff
  for (let i = 0; i < bytes.length; i++) crc = crcTable[(crc ^ bytes[i]) & 255] ^ (crc >>> 8)
  return (crc ^ 0xffffffff) >>> 0
}
// This function runs both in the local exporter and the browser's worker.
// Selected dimensions and the active finish are saved alongside the geometry.
export function serialize(shape = defaults(), finish = 0) {
  const surfaces = finishes(null, { value: 0 })
  const fish = koi(surfaces.materials)
  reshape(fish, shape)
  const meshes = fish.model.children.filter((o) => o.isSkinnedMesh)
  const json = {
    asset: {
      version: '2.0',
      generator: 'Youlin · Kinetic Koi / procedural glTF export',
      extras: { shape, finish: palettes[finish].name },
    },
    scene: 0,
    scenes: [{ name: '游鳞 · Clockwork Koi', nodes: [0] }],
    nodes: [],
    skins: [],
    meshes: [],
    materials: [],
    images: [],
    textures: [],
    samplers: [{ magFilter: 9729, minFilter: 9987, wrapS: 10497, wrapT: 10497 }],
    animations: [],
    accessors: [],
    bufferViews: [],
    buffers: [{ byteLength: 0 }],
    extensionsUsed: ['KHR_materials_variants'],
    extensions: { KHR_materials_variants: { variants: palettes.map((p) => ({ name: p.name })) } },
  }
  const chunks = []
  let bytes = 0
  function view(typed, target) {
    const b = new Uint8Array(typed.buffer, typed.byteOffset, typed.byteLength)
    const padding = (4 - (b.length % 4)) % 4
    const id =
      json.bufferViews.push({
        buffer: 0,
        byteOffset: bytes,
        byteLength: b.length,
        ...(target ? { target } : {}),
      }) - 1
    chunks.push(b, new Uint8Array(padding))
    bytes += b.length + padding
    return id
  }
  function accessor(array, size, target, bounds = false, normal = false) {
    const componentType =
      array instanceof Uint8Array
        ? 5121
        : array instanceof Uint16Array
          ? 5123
          : array instanceof Uint32Array
            ? 5125
            : 5126
    const type = { 1: 'SCALAR', 2: 'VEC2', 3: 'VEC3', 4: 'VEC4', 16: 'MAT4' }[size]
    const def = { bufferView: view(array, target), componentType, count: array.length / size, type }
    if (normal) def.normalized = true
    if (bounds) {
      def.min = Array(size).fill(Infinity)
      def.max = Array(size).fill(-Infinity)
      for (let i = 0; i < array.length; i++) {
        def.min[i % size] = min(def.min[i % size], array[i])
        def.max[i % size] = max(def.max[i % size], array[i])
      }
    }
    return json.accessors.push(def) - 1
  }
  function image(w, h, shader, name) {
    function block(tag, data) {
      const c = encode(tag)
      return concat([uint(data.length), c, data, uint(crc32(data, crc32(c)))])
    }
    const ih = concat([uint(w), uint(h), new Uint8Array([8, 6, 0, 0, 0])])
    const stride = w * 4 + 1
    const output = new Uint8Array(stride * h)
    for (let j = 0; j < h; j++)
      for (let i = 0; i < w; i++) {
        const [c, a] = shader(i / (w - 1), j / (h - 1))
        const q = c.clone().convertLinearToSRGB()
        const p = j * stride + 1 + 4 * i
        output[p] = Math.round(255 * clamp(q.r))
        output[p + 1] = Math.round(255 * clamp(q.g))
        output[p + 2] = Math.round(255 * clamp(q.b))
        output[p + 3] = Math.round(255 * clamp(a))
      }
    const data = concat([
      new Uint8Array([137, 80, 78, 71, 13, 10, 26, 10]),
      block('IHDR', ih),
      block('IDAT', zlibSync(output, { level: 7 })),
      block('IEND', new Uint8Array(0)),
    ])
    const source = json.images.push({ name, mimeType: 'image/png', bufferView: view(data) }) - 1
    return json.textures.push({ source, sampler: 0, name }) - 1
  }
  function crown(p) {
    const base = new T.Color(p.pearl),
      spot = new T.Color(p.scarlet),
      rim = new T.Color(p.gold)
    return image(
      512,
      512,
      (u, t) => {
        const a = (t - 0.5) * PI,
          x = mix(-3.475, mask(a), u)
        const pos = hull(x, a, 0.034 + 0.009 * sin(PI * u))
        const d = ((pos.x + 2.574) / 0.462) ** 2 + (pos.z / 0.612) ** 2 + 0.145 * ((pos.y - 0.922) / 0.59)
        const blot = d - 0.178 + 0.016 * cos(32 * pos.z) + 0.011 * sin(pos.x * 59)
        const crop = smooth(0.39, 0.46, pos.y)
        return [
          base
            .clone()
            .lerp(rim, crop * (1 - smooth(1.075, 1.09, blot)))
            .lerp(spot, crop * (1 - smooth(1.028, 1.047, blot))),
          1,
        ]
      },
      p.name + ' · crown'
    )
  }
  function fabric(p, veil = false) {
    const base = new T.Color(p.fin),
      edge = new T.Color(p.fringe)
    return image(
      512,
      128,
      (u, t) => {
        const detail = sin(6 * t * TAU + 0.722 * sin(8 * u + TAU * t)),
          rib = 1 - smooth(0, 0.202, min(t, 1 - t))
        const fade = smooth(0.49, 1.1, u + 0.06 * sin(TAU * t + 5.58 * u) + 0.055 * detail)
        const color = base
          .clone()
          .lerp(edge, fade)
          .lerp(edge, 0.19 * rib + 0.034 * detail + 0.061)
        if (veil) color.lerp(edge, 0.38)
        const alpha = mix(0.976, 0.206, smooth(0.238, 1.037, u)) + 0.178 * rib + 0.068 * detail
        return [color, (veil ? 0.76 : 1) * alpha]
      },
      p.name + (veil ? ' · veils' : ' · fins')
    )
  }
  const variants = []
  for (let i = 0; i < palettes.length; i++) {
    const p = palettes[i]
    surfaces.apply(i)
    const textures = { mask: crown(p), silk: fabric(p), veil: fabric(p, true) }
    const variant = {}
    for (const o of meshes) {
      const name = o.name,
        u = o.material.uniforms
      const tex = textures[name]
      const color = u.pigment.value.toArray()
      const pbr = { metallicFactor: u.metal.value, roughnessFactor: u.rough.value }
      if (tex !== undefined) pbr.baseColorTexture = { index: tex }
      else pbr.baseColorFactor = [...color, 1]
      const def = { name: p.name + ' · ' + name, pbrMetallicRoughness: pbr, doubleSided: true }
      if (name === 'silk' || name === 'veil') def.alphaMode = 'BLEND'
      if (u.emission.value > 0) def.emissiveFactor = color.map((x) => clamp(x * u.emission.value))
      variant[name] = json.materials.push(def) - 1
    }
    variants.push(variant)
  }
  for (const b of fish.boneList) {
    const node = { name: b.name, translation: b.rest.toArray() }
    if (b.children.length) node.children = b.children.map((c) => c.index)
    json.nodes.push(node)
  }
  const inverse = new Float32Array(fish.boneList.length * 16)
  fish.skeleton.boneInverses.forEach((m, i) => m.toArray(inverse, i * 16))
  json.skins.push({
    name: 'Youlin rig',
    skeleton: 0,
    joints: fish.boneList.map((b) => b.index),
    inverseBindMatrices: accessor(inverse, 16),
  })
  for (const obj of meshes) {
    const g = obj.geometry,
      a = g.attributes,
      n = a.position.count
    const j = new Uint8Array(n * 4),
      k = new Uint8Array(n * 4),
      cl = new Uint8Array(n * 4)
    for (let i = 0; i < n; i++) {
      const w = Math.round(a.skinWeight.getX(i) * 255)
      if (w > 0) j[4 * i] = a.skinIndex.getX(i)
      if (w < 255) j[4 * i + 1] = a.skinIndex.getY(i)
      k[4 * i] = w
      k[4 * i + 1] = 255 - w
      cl[i * 4 + 3] = 255
      for (let p = 0; p < 3; p++) cl[i * 4 + p] = Math.round(255 * clamp(a.color.array[i * 3 + p]))
    }
    const attrs = {
      POSITION: accessor(a.position.array, 3, 34962, true),
      NORMAL: accessor(a.normal.array, 3, 34962),
      COLOR_0: accessor(cl, 4, 34962, false, true),
      JOINTS_0: accessor(j, 4, 34962),
      WEIGHTS_0: accessor(k, 4, 34962, false, true),
    }
    if (['mask', 'silk', 'veil'].includes(obj.name)) attrs.TEXCOORD_0 = accessor(a.uv.array, 2, 34962)
    const mapping = variants.map((palette, i) => ({ material: palette[obj.name], variants: [i] }))
    const mesh =
      json.meshes.push({
        name: obj.name,
        primitives: [
          {
            attributes: attrs,
            indices: accessor(g.index.array, 1, 34963),
            material: variants[finish][obj.name],
            extensions: { KHR_materials_variants: { mappings: mapping } },
          },
        ],
      }) - 1
    json.scenes[0].nodes.push(json.nodes.push({ name: obj.name, mesh, skin: 0 }) - 1)
  }

  function clip(name, duration, dismantle) {
    const steps = duration * 24,
      times = Float32Array.from({ length: steps + 1 }, (_, i) => i / 24)
    const time = accessor(times, 1, undefined, true)
    const tracks = fish.boneList.map((b) => ({ translation: [], rotation: [], last: new T.Quaternion() }))
    for (let i = 0; i <= steps; i++) {
      const t = i / steps
      const amount = dismantle ? smooth(0.065, 0.39, t) * (1 - smooth(0.614, 0.94, t)) : 0
      fish.pose(TAU * 2 * t + 2.2, amount)
      for (const b of fish.boneList) {
        const track = tracks[b.index]
        track.translation.push(...b.position.toArray())
        const q = b.quaternion.clone()
        if (q.dot(track.last) < 0) q.set(-q.x, -q.y, -q.z, -q.w)
        track.rotation.push(...q.toArray())
        track.last.copy(q)
      }
    }
    const def = { name, samplers: [], channels: [] }
    for (const [id, t] of tracks.entries()) {
      for (const path of ['translation', 'rotation']) {
        const sz = path === 'translation' ? 3 : 4
        const rest = path === 'translation' ? json.nodes[id].translation : [0, 0, 0, 1]
        if (t[path].every((n, i) => abs(n - rest[i % sz]) < 1e-6)) continue
        const output = accessor(Float32Array.from(t[path]), sz)
        const sampler = def.samplers.push({ input: time, output, interpolation: 'LINEAR' }) - 1
        def.channels.push({ sampler, target: { node: id, path } })
      }
    }
    json.animations.push(def)
  }
  clip('01 Swim', 8, false)
  clip('02 Exploded View', 8, true)

  json.buffers[0].byteLength = bytes
  const head = encode(JSON.stringify(json))
  const padded = concat([head, new Uint8Array((4 - (head.length % 4)) % 4).fill(32)])
  const header = concat([
    encode('glTF'),
    uint(2, true),
    uint(28 + bytes + padded.length, true),
    uint(padded.length, true),
    encode('JSON'),
  ])
  const bin = concat([uint(bytes, true), encode('BIN\0')])
  return concat([header, padded, bin, ...chunks])
}
