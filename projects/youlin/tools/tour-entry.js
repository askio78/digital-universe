import { Exhibit } from '../src/stage.js'
import { Tour } from '../src/tour.js'
const canvas = document.getElementById('capture')
const art = new Exhibit(canvas, () => {}, 'full')
art.setSize(innerWidth, innerHeight)
const tour = new Tour(art, () => {})
let prev = 0
window.goTime = (t) => {
  if (prev > t) tour.reset()
  prev = t
  tour.at(t)
  art.draw(1)
  return canvas.toDataURL('image/png').split(',')[1]
}
