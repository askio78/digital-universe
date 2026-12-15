import { v, clamp } from './geometry.js'

// Locate exactly the same points on both tessellations by their sail UVs.
// Moving a handle edits the bind-space geometry, including the gilt rib ends.
function findTips(fish) {
  const mesh = fish.model.getObjectByName('silk')
  const { uv, skinIndex, position } = mesh.geometry.attributes
  const tips = { length: [], fan: [], dorsal: [], wings: [] }
  for (let j = 0; j < position.count; j++) {
    if (uv.getX(j) !== 1) continue
    const name = fish.boneList[skinIndex.getX(j)].name
    if (uv.getY(j) === 17 && name.startsWith('Caudal_')) tips.length.push(j)
    if (uv.getY(j) !== 0) continue
    if (name.startsWith('Caudal_')) tips.fan.push(j)
    if (name.startsWith('Dorsal_')) tips.dorsal.push(j)
    if (name.startsWith('Pectoral_')) tips.wings.push(j)
  }
  return { mesh, tips }
}
export function projectedTip(stage, spec, index) {
  const { mesh, tips } = (stage.fish.tips ??= findTips(stage.fish))
  let result
  for (const i of index == null ? tips[spec] : [index]) {
    const world = mesh.getVertexPosition(i, v()).applyMatrix4(mesh.matrixWorld)
    const depth = -world.clone().applyMatrix4(stage.camera.matrixWorldInverse).z
    if (result && depth >= result.depth) continue
    result = { ...stage.screenPoint(world), depth, index: i }
  }
  return result
}
// For a frozen pose each controlled point moves on a line in 3D. A perspective
// projection keeps the line straight, but not the spacing. Use its two depths
// to undo that foreshortening. Work in relative screen coordinates so clicks
// at the edge of the touch target never cause an initial jump.
export function dragScale(origin, low, high, lo, hi, start) {
  const dx = high.x - low.x,
    dy = high.y - low.y
  const dist2 = dx * dx + dy * dy
  const fraction = (start - lo) / (hi - lo)
  const u0 = (fraction * high.depth) / ((1 - fraction) * low.depth + fraction * high.depth)
  if (dist2 < 36 * 36 || Math.min(low.depth, high.depth) < 0.1) {
    return (x, y) => clamp(start + (x - origin.x - y + origin.y) * 0.59, lo, hi)
  }
  return (x, y) => {
    const u = clamp(u0 + ((x - origin.x) * dx + (y - origin.y) * dy) / dist2)
    const t = (u * low.depth) / ((1 - u) * high.depth + u * low.depth)
    return lo + (hi - lo) * t
  }
}
export function sculptHandles(stage, sliders, adjust, busy) {
  const layer = document.getElementById('grips')
  const info = document.createElement('div')
  info.className = 'gripInfo glass'
  info.hidden = true
  layer.append(info)
  let drag = null
  function release() {
    if (!drag) return
    drag.b.classList.remove('dragging')
    drag.input.parentElement.classList.remove('activePart')
    info.hidden = true
    stage.holding = false
    drag = null
    busy(false)
  }
  function write(input, value) {
    const k = input.dataset.part
    const pct = clamp(Math.round(value), +input.min, +input.max)
    if (pct !== Number(input.value)) adjust({ ...stage.shape, [k]: pct / 100 })
  }
  const controls = sliders.map((input) => {
    const k = input.dataset.part,
      label = input.labels[0].textContent
    const b = document.createElement('button')
    b.type = 'button'
    b.className = 'grip'
    b.dataset.tip = k
    b.setAttribute('role', 'slider')
    b.setAttribute('aria-label', '拖动调整' + label)
    b.setAttribute('aria-valuemin', input.min)
    b.setAttribute('aria-valuemax', input.max)
    b.addEventListener('keydown', (e) => {
      if (!['ArrowUp', 'ArrowRight', 'ArrowDown', 'ArrowLeft', 'Home', 'End'].includes(e.key)) return
      e.stopPropagation()
      e.preventDefault()
      const step = e.shiftKey ? 5 : 1
      write(
        input,
        e.key === 'Home'
          ? +input.min
          : e.key === 'End'
            ? +input.max
            : +input.value + (['ArrowUp', 'ArrowRight'].includes(e.key) ? step : -step)
      )
    })
    b.addEventListener('pointerdown', (e) => {
      if (drag || e.button !== 0) return
      e.preventDefault()
      e.stopPropagation()
      b.setPointerCapture(e.pointerId)
      stage.holding = true
      busy(true)
      const start = { ...stage.shape }
      const point = projectedTip(stage, k)
      // Sample the two endpoints without advancing the simulation or camera.
      const sample = (value) => {
        stage.adjust({ ...start, [k]: value / 100 })
        stage.step(0)
        return projectedTip(stage, k, point.index)
      }
      const low = sample(+input.min),
        high = sample(+input.max)
      stage.adjust(start)
      stage.step(0)
      const scale = dragScale(
        { x: e.clientX, y: e.clientY },
        low,
        high,
        +input.min,
        +input.max,
        +input.value
      )
      drag = { index: point.index, id: e.pointerId, b, input, scale }
      b.classList.add('dragging')
      input.parentElement.classList.add('activePart')
    })
    b.addEventListener('pointermove', (e) => {
      if (drag && drag.id === e.pointerId) write(input, drag.scale(e.clientX, e.clientY))
    })
    for (const name of ['pointerup', 'pointercancel', 'lostpointercapture']) {
      b.addEventListener(name, (e) => {
        if (drag && drag.id === e.pointerId) release()
      })
    }
    b.addEventListener('pointerenter', () => input.parentElement.classList.add('hoverPart'))
    b.addEventListener('pointerleave', () => input.parentElement.classList.remove('hoverPart'))
    layer.append(b)
    return { b, k, label, input }
  })
  addEventListener('blur', release)
  addEventListener('resize', release)
  return () => {
    if (!stage.editing) {
      release()
      layer.hidden = true
      return
    }
    layer.hidden = false
    const placed = []
    for (const { b, k, input, label } of controls) {
      const here = drag?.b === b
      const p = projectedTip(stage, k, here ? drag.index : null)
      if (!p) {
        b.hidden = true
        continue
      }
      b.hidden =
        !here &&
        (p.z >= 1 ||
          p.z <= -1 ||
          p.x < 8 ||
          p.x > stage.width - 8 ||
          p.y < 9 ||
          p.y > stage.height - 9 ||
          placed.some((q) => Math.hypot(q.x - p.x, q.y - p.y) < 27))
      if (b.hidden) continue
      placed.push(p)
      b.style.left = p.x + 'px'
      b.style.top = p.y + 'px'
      b.setAttribute('aria-valuenow', input.value)
      b.setAttribute('aria-valuetext', input.value + '%')
      b.title = label + ' · ' + input.value + '%'
      if (here) {
        info.hidden = false
        info.textContent = label + '　' + input.value + '%'
        info.style.left = clamp(p.x, 78, stage.width - 78) + 'px'
        info.style.top = (p.y > 130 ? p.y - 45 : p.y + 41) + 'px'
      }
    }
  }
}
