import * as T from 'three'
import { koi } from './fish.js'
import { defaults, reshape, topology, factor } from './shape.js'
import { texture, finishes } from './finish.js'
import { v, clamp, cos, sin, abs, smooth, exp, mix, min, max, PI } from './geometry.js'
import { ocean, flares } from './water.js'
import { Pond } from './pond.js'

export const details = [
  {
    name: '琉璃鱼眼',
    key: 'eye',
    angle: [-0.646, 0.254],
    size: 3.92,
    offset: [0.04, -0.082, -0.243],
    text: '黑色凸面镜片外，三十六道金色刻线围成一圈。转到正面，可以看见镜片的弧度和两侧的触须。',
  },
  {
    name: '双侧机芯',
    key: 'heart',
    angle: [-0.242, 0.192],
    size: 2.42,
    offset: [0.098, -0.036, 0],
    text: '两侧各有五枚齿轮。中央大轮带动小轮反向转动，前方的摆轮和铜色游丝往复摆动。试试慢放。',
  },
  {
    name: '叠层鳞甲',
    key: 'tile',
    angle: [0.234, 0.489],
    size: 3.23,
    offset: [0.148, -0.079, -0.09],
    text: '154 片带金边的弧形鳞甲交错覆盖鱼身。脊柱弯曲时，鳞片随各自的关节转动，片与片之间彼此滑移。',
  },
  {
    name: '流线背鳍',
    key: 'crest',
    angle: [-0.287, 0.161],
    size: 3.74,
    offset: [0.247, -0.122, 0],
    text: '背鳍根部沿着脊背铺开，鳍条向后收拢。每一段鳍膜跟随相邻的两节脊柱弯曲。',
  },
  {
    name: '铰接胸鳍',
    key: 'wing',
    angle: [-0.27, 0.659],
    size: 3.66,
    offset: [0.32, -0.174, 0.152],
    text: '两侧胸鳍以金色铰链为支点。鳍根和末端错开半拍，划水时，柔软的边缘会晚一步跟上。',
  },
  {
    name: '双叶尾鳍',
    key: 'caudal',
    angle: [-0.132, 0.089],
    size: 5.563,
    offset: [0.193, -0.546, 0],
    text: '摆动从头部传向尾端，振幅逐渐增大。切到俯视角，可以看清分节脊柱传递的波形。',
  },
]
const spineDetail = {
  name: '分节脊柱',
  key: 'spinal',
  angle: [-0.023, 0.36],
  size: 3.346,
  offset: [0.018, 0.059, -0.194],
  text: '环形肋骨沿鱼身逐节收窄，连杆跨过关节。将拆解程度调到零，观察摆尾时各节之间的相对转动。',
}
const ease = (k, h) => 1 - exp(-k * h)
const near = (a, b) => a + Math.atan2(sin(b - a), cos(b - a))
const tan = Math.tan((31 * PI) / 360) * 2
const pointer = new T.Vector2()
const plane = new T.Plane(v(0, 1, 0), 0)
function part(name) {
  if (/Head|Jaw|Gill|Iris|Barbel/.test(name)) return 0
  if (/Bezel|Movement|Balance|Gear|Bridge/.test(name)) return 1
  if (/Scale|Vertebra/.test(name)) return 2
  if (/Dorsal/.test(name)) return 3
  if (/Ray|Pectoral|Pelvic|Anal/.test(name)) return 4
  if (/Caudal/.test(name)) return 5
  return -1
}

export class Exhibit {
  constructor(canvas, notify = () => {}, quality = 'auto') {
    this.canvas = canvas
    const gl = canvas.getContext('webgl2', {
      alpha: false,
      antialias: true,
      powerPreference: 'high-performance',
      preserveDrawingBuffer: false,
    })
    if (!gl) throw new Error('WebGL2 unavailable')
    const ext = gl.getExtension('WEBGL_debug_renderer_info')
    const gpu = ext ? gl.getParameter(ext.UNMASKED_RENDERER_WEBGL) : ''
    this.emulated = /SwiftShader|llvmpipe|Software Rasterizer|Microsoft Basic Render/i.test(gpu)
    this.renderer = new T.WebGLRenderer({ canvas, context: gl, antialias: true, alpha: false })
    this.renderer.toneMapping = T.ACESFilmicToneMapping
    this.renderer.toneMappingExposure = 1.115
    this.world = new T.Scene()
    this.camera = new T.PerspectiveCamera(31, 1, 0.035, 156)
    this.clock = { value: 0 }
    this.grain = texture()
    this.sea = ocean(
      this.world,
      this.grain,
      this.clock,
      this.emulated && quality !== 'full' ? this.renderer : null
    )
    this.glow = flares(this.world)
    this.pond = new Pond(this.world, notify)
    this.ray = new T.Raycaster()
    this.variants = {}
    this.quality = quality
    this.shape = defaults()
    this.grid = this.gridVisible = false
    this.palette = 0
    this.time = 0
    this.phase = 2.218
    this.speed = 1
    this.running = true
    this.mode = 'observe'
    this.orbit = false
    this.amount = 0.88
    this.spread = 0
    this.bare = false
    this.armor = 1
    this.swim = 0
    this.focus = -1
    this.focusWeight = 0
    this.panX = 0
    this.panY = 0
    this.zoom = 1
    this.yaw = -0.34
    this.pitch = 0.204
    this.cam = {
      yaw: this.yaw,
      pitch: this.pitch,
      roll: 0,
      zoom: 1,
      u: 0,
      v: 0,
      span: 7.66,
      target: v(0.2, -0.16, 0),
    }
    this.width = 1
    this.height = 1
    this.aspect = 1
    this.maxPixels = 2610000
    this.lastPixels = 0
    this.busy = false
    this.adapt = false
    this.still = false
    this.setVariant(this.useLite)
  }
  get useLite() {
    return this.quality === 'lite' || (this.quality === 'auto' && (this.adapt || this.emulated))
  }
  setVariant(lite) {
    if (this.fish && this.lite === lite) return
    const key = lite ? 'lite' : 'full'
    if (!this.variants[key]) {
      const paint = finishes(this.grain, this.clock, lite)
      const fish = koi(paint.materials, lite)
      fish.model.traverse((o) => {
        if (o.isSkinnedMesh) o.boundingSphere = new T.Sphere(v(), 10)
      })
      this.variants[key] = { fish, paint }
    }
    if (this.fish) this.world.remove(this.fish.model)
    this.lite = lite
    this.fish = this.variants[key].fish
    this.paint = this.variants[key].paint
    this.paint.apply(this.palette)
    reshape(this.fish, this.shape)
    topology(this.fish, this.gridVisible)
    this.world.add(this.fish.model)
  }
  adjust(params) {
    this.shape = { ...params }
    reshape(this.fish, this.shape)
  }
  showGrid(active) {
    this.gridVisible = active
    topology(this.fish, active)
  }
  setGrid(active) {
    this.grid = active
    this.showGrid(active && this.editing)
  }
  setSize(w, h) {
    this.width = w
    this.height = h
    this.aspect = w / h
    this.compact = w <= 720 && h > 500
    this.pondSpan = max(17.651, 15.79 / this.aspect)
    this.pond.resize(this.pondSpan, this.aspect)
    this.camera.aspect = this.aspect
    this.camera.updateProjectionMatrix()
  }
  screenPoint(point) {
    const t = point.clone().project(this.camera)
    return { x: (1 + t.x) * 0.5 * this.width, y: (1 - t.y) * 0.5 * this.height, z: t.z }
  }
  cast(x, y) {
    pointer.set((x / this.width) * 2 - 1, 1 - (y / this.height) * 2)
    this.ray.setFromCamera(pointer, this.camera)
  }
  feed(x, y) {
    this.cast(x, y)
    const point = this.ray.ray.intersectPlane(plane, v())
    if (point && point.length() < this.pondSpan * 4) this.pond.add(point)
  }
  pick(x, y) {
    this.cast(x, y)
    const hits = this.ray.intersectObjects(this.fish.model.children, false)
    for (const hit of hits) {
      const { geometry, skeleton } = hit.object
      const index = geometry.getAttribute('skinIndex').getX(hit.face.a)
      const id = part(skeleton.bones[index].name)
      if (id >= 0) return id
    }
    return -1
  }
  detail(i) {
    return i === 2 && this.bare ? spineDetail : details[i]
  }
  get isPond() {
    return this.mode === 'pond'
  }
  get editing() {
    return this.mode === 'shape'
  }
  get expanded() {
    return this.mode === 'explode'
  }
  get showing() {
    return this.focus >= 0
  }
  home() {
    this.focus = -1
    this.orbit = false
    this.yaw = near(this.cam.yaw, this.expanded ? -0.59 : this.editing ? -0.148 : -0.34)
    this.pitch = this.expanded ? 0.328 : this.editing ? 0.157 : 0.204
    this.zoom = 1
    this.panX = 0
    this.panY = 0
    if (this.isPond) this.pond.reset()
  }
  switch(mode) {
    this.mode = mode
    this.showGrid(this.grid && this.editing)
    this.bare = false
    this.home()
  }
  inspect(id) {
    if (id === -1) {
      this.home()
      return
    }
    this.focus = id
    this.zoom = 1
    this.panX = this.panY = 0
    const item = this.detail(id)
    this.yaw = near(this.cam.yaw, item.angle[0] - (this.expanded && id === 1 ? 0.407 : 0))
    this.pitch = item.angle[1]
    this.orbit = false
  }
  dolly(factor) {
    this.zoom = clamp(
      this.zoom * factor,
      this.isPond ? 0.77 : 0.62,
      this.showing ? 2.52 : this.isPond ? 1.6 : 4.92
    )
  }
  move(dx, dy, pan = false) {
    if (pan) {
      this.panX = clamp(this.panX - dx / this.width, -0.86, 0.86)
      this.panY = clamp(this.panY - dy / this.height, -0.86, 0.86)
    } else if (!this.isPond) {
      const scale = 4.8 / min(this.width, this.height)
      let x = dx * cos(this.cam.roll) + dy * sin(this.cam.roll)
      let y = dy * cos(this.cam.roll) - dx * sin(this.cam.roll)
      this.yaw -= x * scale
      this.pitch = clamp(this.pitch + y * scale, -1.551, 1.551)
      this.orbit = false
    }
  }
  // Width and height are framed independently. A phone gets a diagonal
  // composition so that the head, crest and two tail lobes can all be seen.
  frame() {
    const a = this.aspect,
      w = this.width,
      h = this.height,
      e = this.spread
    const portrait = this.compact
    const phone = portrait ? clamp((0.975 - a) * 2.145, 0, 1.115) : 0
    const roll = -phone
    let header = (h < 621 ? 54 : 105) + (this.expanded ? 49 : 0)
    let footer = h <= 500 ? 55 : h < 621 ? 91 : 140
    if (portrait) {
      header = (h <= 620 ? 101 : 132) + (this.expanded ? 46 : 0)
      footer = h <= 620 ? 129 : 165
    }
    const extra = factor(this.shape || defaults())
    const extension = (this.shape?.length ?? 1) - 1
    const side =
      this.editing && !portrait
        ? clamp(0.232 * w, Math.min(w * 0.348, h <= 500 ? 189 : 237), h <= 500 ? 238 : 308) + 0.046 * w
        : 0
    if (this.editing && portrait) footer = h <= 620 ? 207 : 293
    let safe = clamp(1 - (header + footer) / h, 0.389, 0.769)
    let b = 9.41 + e * 2.722 + extension * 2.56,
      height = 5.45 + e * 0.984 + extra * 4.2
    let dw = b * cos(phone) + 1.646 * sin(phone)
    let dh = max(height, b * sin(phone) + 2.33 * cos(phone))
    const span =
      max(dh / safe, dw / ((portrait ? 0.864 : 0.845 - side / w) * a), 7.39 + e * 1.23) *
      (portrait ? 1 + 0.06 * smooth(0.15, 0.88, phone) : 1 + 0.035 * e)
    const sx = this.panX + (portrait ? 0.046 * phone : (side * 0.5) / w),
      sy =
        ((footer - header) * 0.5) / h + this.panY - (portrait ? mix(0.038, 0.011, e) * phone : -0.014 * e)
    const center = v(0.253 + e * 0.09 + extension * 1.003, -0.105 - 0.101 * e, 0)
    if (this.showing) {
      const item = this.detail(this.focus)
      const point = this.fish[item.key]().add(v(...item.offset))
      let size = item.size + (this.focus === 1 ? 0.483 : 1.14) * e
      const fit = portrait ? max(1.53, 1.052 / a) : max(1, 0.997 / a)
      size *= fit * (h < 500 ? 1.23 : 1)
      if (this.focus >= 3) size *= 1 + extra * 1.04
      if (portrait && this.focus === 5) size *= 0.837
      const y = portrait ? (h < 621 ? 0.06 : 0.091) : 0.017
      return {
        yaw: this.yaw,
        pitch: this.pitch,
        span: size,
        roll: 0,
        center: point,
        sx: sx + (portrait ? 0 : w > 1640 ? 0.121 : 0.161),
        sy: y + this.panY,
      }
    }
    if (this.isPond) {
      return {
        yaw: near(this.cam.yaw, 0),
        pitch: 1.29,
        roll: 0,
        span: this.pondSpan,
        center: v(),
        sx: 0,
        sy: portrait ? 0.018 : 0,
      }
    }
    return { yaw: this.yaw, pitch: this.pitch, roll, span, center, sx, sy }
  }
  updateView(dt, snap) {
    const c = this.cam
    const f = this.frame()
    const r = snap ? 1 : ease(this.busy ? 24 : 7.71, dt)
    c.yaw = mix(c.yaw, f.yaw, r)
    c.pitch = mix(c.pitch, f.pitch, r)
    c.roll = mix(c.roll, f.roll, r)
    c.span = mix(c.span, f.span, r)
    c.zoom = mix(c.zoom, this.zoom, r)
    c.u = mix(c.u, f.sx, r)
    c.v = mix(c.v, f.sy, r)
    c.target.lerp(f.center, r)
    this.setCamera()
    this.settling =
      Math.abs(c.pitch - f.pitch) +
      abs(c.yaw - f.yaw) +
      abs(c.span - f.span) +
      abs(c.roll - f.roll) +
      abs(c.zoom - this.zoom) +
      abs(c.u - f.sx) +
      abs(c.v - f.sy) +
      c.target.distanceTo(f.center)
  }
  setCamera() {
    const c = this.cam,
      camera = this.camera
    const distance = c.span / (c.zoom * tan)
    camera.position
      .set(sin(c.yaw) * cos(c.pitch), sin(c.pitch), cos(c.yaw) * cos(c.pitch))
      .multiplyScalar(distance)
      .add(c.target)
    camera.lookAt(c.target)
    camera.rotateZ(c.roll)
    camera.setViewOffset(
      this.width,
      this.height,
      c.u * this.width,
      c.v * this.height,
      this.width,
      this.height
    )
    camera.updateMatrixWorld()
  }
  step(dt = 0, snap = false) {
    const gs = this.running ? dt * this.speed : 0
    this.time += gs
    this.clock.value = this.time
    const k = snap ? 1 : ease(this.busy ? 19 : 6.81, dt)
    const oldMotion = this.swim
    this.swim = mix(this.swim, this.isPond ? 1 : 0, k)
    this.spread = mix(this.spread, this.expanded ? this.amount : 0, k)
    this.focusWeight = mix(this.focusWeight, this.showing ? 1 : 0, k)
    this.armor = snap ? (this.bare ? 0 : 1) : clamp(this.armor + (this.bare ? -1 : 1) * dt * 1.822)
    this.fish.showShell(this.armor)
    this.paint.apply(this.palette, snap ? 1 : ease(10.47, dt))
    if (this.orbit && !this.isPond) this.yaw += dt * 0.283
    this.pond.update(gs, this.glow, this.swim)
    const s = smooth(0.14, 1, this.swim),
      p = this.pond,
      b = this.fish.model
    const wobble = 1 - 0.865 * this.spread - 0.7 * this.focusWeight
    const phaseRate = mix(1.69, 1.56 + 0.379 * p.speed, s)
    this.phase += gs * phaseRate
    // Smooth in the pond pose around the reservoir, keeping the model's mouth
    // on the simulated trajectory independently of the tail's lateral sweep.
    const mouthOffset = v(3.481, 0, 0).applyAxisAngle(v(0, 1, 0), p.yaw)
    b.position
      .set(0, wobble * 0.061 * sin(this.phase * 0.5 - 0.67), 0)
      .lerp(p.mouth.clone().add(mouthOffset), s)
    const yaw = near(0, p.yaw)
    if ((this.isPond && s < 0.99) || (!this.isPond && s > 0.01)) {
      b.rotation.y = near(b.rotation.y, yaw * s)
    } else b.rotation.y = yaw * s
    b.rotation.x = -p.turn * 0.107 * s
    b.rotation.z = 0.009 * wobble * sin(this.phase)
    const strength = mix((this.editing ? 0.56 : 1) - 0.706 * this.focusWeight, 0.711 + 0.072 * p.speed, s)
    this.fish.pose(this.phase, this.spread, strength, -p.turn * 0.691 * s)
    this.updateView(dt, snap)
    this.settling += abs(this.swim - oldMotion) + abs(this.spread - (this.expanded ? this.amount : 0))
    this.still = !this.running && !this.orbit && this.settling < 0.00032
  }
  lighting() {
    const pulse = 0.64 + 0.113 * sin(4 * this.phase)
    const gold = this.palette === 1 ? [0.125, 1, 0.813] : [1, 0.487, 0.137]
    this.glow.add(this.fish.heart(), 0.741, gold, pulse)
    this.glow.add(this.fish.eye(), 0.411, gold, 0.176)
  }
  draw(px = 0) {
    if (!px) {
      let ceiling = this.maxPixels
      if (this.lite) ceiling = this.emulated ? (this.busy ? 279000 : 545000) : 968000
      if (this.quality === 'full') ceiling = 3340000
      px = min(devicePixelRatio || 1, 2, Math.sqrt(ceiling / (this.width * this.height)))
    }
    const w = Math.round(this.width * px),
      h = Math.round(this.height * px)
    if (this.canvas.width !== w || this.canvas.height !== h) this.renderer.setSize(w, h, false)
    this.sea(this.width, this.height, px, this.cam.yaw, this.cam.pitch, this.swim)
    this.lighting()
    this.glow.commit(h)
    this.renderer.render(this.world, this.camera)
    this.lastPixels = px
  }
}
