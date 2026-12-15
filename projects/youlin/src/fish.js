import { Workshop } from './geometry.js'
import { constructSpine } from './form.js'
import { sculptHead } from './head.js'
import { structure, armor, clockwork } from './body.js'
import { fins } from './fins.js'

export function koi(materials, lod = false) {
  const w = new Workshop(lod)
  constructSpine(w)
  sculptHead(w)
  structure(w)
  clockwork(w)
  fins(w)
  // Collect the armor after the interior, recording offsets in the same index
  // buffers. A changing draw range can peel off whole columns without a rebuild.
  w.shellMarks = []
  w.markColumn = () =>
    w.shellMarks.push(Object.fromEntries([...w.batch].map(([key, b]) => [key, b.indices.length])))
  armor(w)
  w.markColumn()
  w.assemble(materials)
  w.showShell = (fraction) => {
    const offsets = w.shellMarks[Math.round(fraction * (w.shellMarks.length - 1))]
    for (const item of w.model.children)
      if (item.isSkinnedMesh) item.geometry.setDrawRange(0, offsets[item.name] || 0)
  }
  return w
}
