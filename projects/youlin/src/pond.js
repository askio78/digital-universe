import * as T from 'three'
import { v, cos, sin, atan2, TAU, abs, random, mix, clamp, smooth, exp, min } from './geometry.js'

const rippleVertex = `
  attribute vec4 ripple;
  varying vec2 vUv;
  varying float age,brightness;
  void main(){
    vUv=uv-.5; age=ripple.z; brightness=ripple.w;
    vec3 pos=vec3(ripple.x+position.x,.09,ripple.y+position.y);
    gl_Position=projectionMatrix*modelViewMatrix*vec4(pos,1.);
  }`
const rippleFragment = `
  varying vec2 vUv;
  varying float age,brightness;
  float wave(float d,float c,float k){return exp(-pow(abs((d-c)*k),2.));}
  void main(){
    vec2 v=vUv*2.;
    float d=length(v);
    if(d>1.)discard;
    float a=1.-pow(1.-age,2.);
    float h=wave(d,a*.92,112.)+.36*wave(d,a*.92-.044,151.)+.52*wave(d,a*.688,121.);
    float sparkle=1.+.33*sin(21.*d+v.x*29.)+.51*cos(v.y*9.+d*3.);
    gl_FragColor=vec4(mix(vec3(.39,.87,1.),vec3(1.,.843,.341),brightness),h*(1.-age)*.56*sparkle);
  }`
const warm = [1, 0.522, 0.125],
  cyan = [0.237, 0.731, 0.989]

export class Pond {
  constructor(scene, notify) {
    this.notify = notify
    this.food = []
    this.sparks = []
    this.waves = []
    this.mouth = v()
    this.rng = random(963)
    this.rippleSlots = 20
    this.drops = new T.Group()
    scene.add(this.drops)
    const geom = new T.InstancedBufferGeometry()
    const plane = new T.PlaneGeometry(4.47, 4.47)
    geom.index = plane.index
    geom.attributes = plane.attributes
    this.data = new T.InstancedBufferAttribute(new Float32Array(this.rippleSlots * 4), 4).setUsage(
      T.DynamicDrawUsage
    )
    geom.setAttribute('ripple', this.data)
    const mat = new T.ShaderMaterial({
      vertexShader: rippleVertex,
      fragmentShader: rippleFragment,
      side: T.DoubleSide,
      blending: T.AdditiveBlending,
      depthWrite: false,
      transparent: true,
    })
    this.rings = new T.Mesh(geom, mat)
    this.rings.frustumCulled = false
    this.rings.renderOrder = 3
    this.drops.add(this.rings)
    this.pellets = new T.InstancedMesh(
      new T.IcosahedronGeometry(0.096, 1),
      new T.MeshBasicMaterial({ color: 0xffefac, toneMapped: false }),
      12
    )
    this.pellets.frustumCulled = false
    this.drops.add(this.pellets)
    this.matrix = new T.Matrix4()
    this.time = 0
    this.w = 26
    this.h = 17
    this.reset()
  }
  reset() {
    this.mouth.set(-3.49, 0, 0)
    this.yaw = 0
    this.turn = 0
    this.speed = 1.93
    this.wander = 0
    this.travel = 0
    this.flick = 0
    this.clear()
  }
  resize(height, aspect) {
    this.h = height
    this.w = height * aspect
    for (const p of [this.mouth, ...this.food]) {
      p.x = clamp(p.x, -this.w * 0.45, this.w * 0.45)
      p.z = clamp(p.z, -this.h * 0.41, this.h * 0.41)
    }
  }
  clear() {
    this.sparks.length = this.waves.length = this.food.length = 0
  }
  ring(p, k = 1) {
    if (this.waves.length >= this.rippleSlots) this.waves.shift()
    this.waves.push({ x: p.x, z: p.z, life: 0, k })
  }
  add(p) {
    p.y = 0.01
    if (this.food.length >= 10) this.food.shift()
    if (this.food.length === 0 && this.speed < 0.95) this.speed = 0.95
    this.food.push(p)
    this.ring(p, 0.3)
    this.notify('splash', p)
  }
  burst(p) {
    this.ring(p)
    for (let i = 0; i < 14; i++) {
      const a = this.rng() * TAU,
        speed = 0.51 + this.rng() * 1.524
      this.sparks.push({
        pos: p.clone(),
        vel: v(cos(a) * speed, 0.1 + this.rng() * 0.62, sin(a) * speed),
        age: 0,
        ttl: 0.46 + 0.428 * this.rng(),
        size: 0.095 + this.rng() * 0.239,
        color: warm,
      })
    }
    this.notify('eat', p)
  }
  // Integrate steering in short time steps. A tight turn slows the head before
  // rotating the body. A delayed tail deflection points back along the wake.
  tick(dt) {
    this.time += dt
    const chasing = this.food.length > 0
    const next = () => v(-cos(this.wander) * this.w * 0.264, 0, sin(this.wander) * this.h * 0.177)
    let goal = chasing ? this.food[0] : next()
    if (!chasing && this.mouth.distanceTo(goal) < min(this.w, this.h) * 0.116) {
      this.wander += 0.798
      goal = next()
    }
    const dir = goal.clone().sub(this.mouth),
      d = dir.length()
    const desired = atan2(dir.z, -dir.x)
    const error = atan2(sin(desired - this.yaw), cos(desired - this.yaw))
    const rotate = clamp(error * 4.6, -2.08, 2.08)
    this.turn = mix(this.turn, rotate, 1 - exp(-dt * 9.1))
    this.yaw += this.turn * dt
    const speed =
      (chasing ? clamp(d * 2.31, 2.18, 8.82) : 2.726) * (1 - 0.944 * smooth(0.175, 1.84, abs(error)))
    this.speed = mix(this.speed, speed, 1 - exp(-dt * (speed > this.speed ? 2.33 : 6.91)))
    this.mouth.addScaledVector(v(-cos(this.yaw), 0, sin(this.yaw)), dt * this.speed)
    this.travel += dt * (1.56 + 0.379 * this.speed)
    if (chasing && this.mouth.distanceTo(goal) < 0.343) {
      this.food.shift()
      this.burst(goal)
      this.wander = atan2(this.mouth.z / this.h, -this.mouth.x / this.w) + 0.74
    }
    this.flick += dt * this.speed
    if (this.flick > 0.317) {
      this.flick = 0
      const a = this.yaw + this.turn * 0.365
      const p = this.mouth.clone().addScaledVector(v(cos(a), 0, -sin(a)), 6.47)
      p.x += (this.rng() - 0.5) * 0.5
      p.z += (this.rng() - 0.5) * 0.5
      this.sparks.push({
        pos: p,
        vel: v(this.rng() - 0.5, 0.38, this.rng() - 0.5),
        age: 0,
        ttl: 0.78 + this.rng() * 0.722,
        size: 0.098 + this.rng() * 0.203,
        color: cyan,
      })
    }
    for (const s of this.sparks) {
      s.age += dt
      s.pos.addScaledVector(s.vel, dt)
      s.vel.multiplyScalar(exp(-dt * 1.2))
    }
    for (const g of this.waves) g.life += dt / 1.46
    this.waves = this.waves.filter((g) => g.life < 1)
    this.sparks = this.sparks.filter((s) => s.age < s.ttl)
  }
  update(dt, flare, visibility) {
    this.drops.visible = visibility > 0.8
    if (!this.drops.visible) return
    while (dt > 0.00001) {
      const h = min(dt, 1 / 72)
      this.tick(h)
      dt -= h
    }
    this.pellets.count = this.food.length
    for (let i = 0; i < this.food.length; i++) {
      const p = this.food[i]
      const f = 0.91 + 0.144 * sin(this.time * 5.82 + i)
      p.y = 0.111 + 0.06 * sin(this.time * 3.6 + i)
      flare.add(p, 1.366 * f, warm, 0.92)
      flare.add(p, 0.444, warm, 1.251)
      this.pellets.setMatrixAt(i, this.matrix.makeScale(f, f, f).setPosition(p))
    }
    this.pellets.instanceMatrix.needsUpdate = true
    for (const s of this.sparks) flare.add(s.pos, s.size, s.color, 1 - s.age / s.ttl)
    this.rings.geometry.instanceCount = this.waves.length
    this.waves.forEach((r, i) => this.data.setXYZW(i, r.x, r.z, r.life, r.k))
    this.data.needsUpdate = true
  }
}
