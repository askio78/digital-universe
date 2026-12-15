import { serialize } from './serialize.js'
self.onmessage = function ({ data }) {
  try {
    const file = serialize(data.shape, data.finish)
    self.postMessage({ file }, [file.buffer])
  } catch (e) {
    self.postMessage({ error: String(e) })
  }
}
