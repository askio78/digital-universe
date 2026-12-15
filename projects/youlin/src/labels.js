import { details } from './stage.js'
import { clamp, cos, sin, min, max, abs } from './geometry.js'

const vec = [
  [-0.81, -0.63],
  [-0.45, 0.91],
  [0.83, -0.63],
  [0.05, -1],
  [-0.32, 1],
  [0.98, 0.36],
]
const NS = 'http://www.w3.org/2000/svg'
export function markers(host, svg, onPick) {
  const tags = details.map((item, k) => {
    const button = document.createElement('button')
    button.className = 'tag'
    const number = document.createElement('b')
    number.textContent = '0' + (k + 1)
    button.append(number, item.name)
    button.addEventListener('click', () => onPick(k))
    host.append(button)
    const line = document.createElementNS(NS, 'line')
    const circle = document.createElementNS(NS, 'circle')
    circle.setAttribute('r', 3)
    svg.append(line, circle)
    return { button, line, circle, point: null }
  })
  function apply(tag, p, x, y) {
    const { button, line, circle } = tag
    button.style.left = x.toFixed(2) + 'px'
    button.style.top = y.toFixed(2) + 'px'
    line.setAttribute('x1', p.x)
    line.setAttribute('y1', p.y)
    line.setAttribute('x2', x)
    line.setAttribute('y2', y)
    circle.setAttribute('cx', p.x)
    circle.setAttribute('cy', p.y)
  }
  return (stage) => {
    if (host.hidden) return
    const { width: w, height: h, compact: mobile, expanded } = stage
    const rad = mobile ? min(w, h) * 0.24 : min(w, h) * 0.191
    const margin = mobile ? 60 : 70
    const t = h <= 500 ? 72 : mobile ? (h < 621 ? 108 : 140) : h < 621 ? 68 : 113
    const b = h <= 500 ? 67 : mobile ? (h < 621 ? 145 : 185) : h < 621 ? 103 : 164
    const used = []
    for (const index of [0, 5, 3, 4, 1, 2]) {
      const tag = tags[index]
      const item = stage.detail(index)
      if (tag.button.lastChild.nodeValue !== item.name) tag.button.lastChild.nodeValue = item.name
      const p = stage.screenPoint(stage.fish[item.key]())
      const hide = p.z >= 1 || p.z <= -1 || p.x < -6 || p.y < 0 || p.x > w + 6 || p.y > h + 5
      tag.button.hidden = hide
      tag.circle.style.display = tag.line.style.display = hide ? 'none' : ''
      if (hide) continue
      let best = Infinity,
        res
      const [a, b0] = vec[index]
      let dx = mobile ? (p.x < w * 0.5 ? -1 : 1) : a,
        dy = mobile ? b0 * 0.46 : b0
      let heading = Math.atan2(dy, dx)
      for (let j = 0; j < 29; j++) {
        const angle = heading + (j % 2 ? 1 : -1) * j * 0.177
        for (const mul of [1, 0.64, 1.432]) {
          const x = clamp(p.x + cos(angle) * rad * mul, margin, w - margin)
          const top = t + (expanded && abs(x - w * 0.5) < (mobile ? 175 : 250) ? (mobile ? 49 : 64) : 0)
          const y = clamp(p.y + sin(angle) * rad * mul, top, max(top, h - b))
          const len = Math.hypot(x - p.x, y - p.y)
          let score = abs(len - rad) * 0.73 + j * 2.16 + abs(mul - 1) * 10
          if (len < 66) score += 216
          for (const q of used) {
            if (abs(q.x - x) < (mobile ? 109 : 128) && abs(q.y - y) < (mobile ? 40 : 45)) score += 1875
          }
          if (tag.point) score += min(51, Math.hypot(x - tag.point.x, y - tag.point.y) * 0.072)
          if (score < best) {
            best = score
            res = { x, y }
          }
        }
      }
      tag.point = res
      used.push(res)
      apply(tag, p, res.x, res.y)
    }
  }
}
