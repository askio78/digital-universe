import { sculptHandles } from './grips.js'
import { profiles } from './shape.js'
import { palettes } from './finish.js'

// Keep the modeller available even offline. The worker owns a new full-density
// rig, so exporting neither freezes the preview nor changes its current pose.
function workerURL() {
  const code = atob('__WORKER_BASE64__')
  const bytes = Uint8Array.from(code, (c) => c.charCodeAt(0))
  return URL.createObjectURL(new Blob([bytes], { type: 'text/javascript' }))
}
export function atelier(art, update, changeBusy) {
  const el = (id) => document.getElementById(id)
  const presets = [...document.querySelectorAll('[data-profile]')]
  const sliders = [...document.querySelectorAll('[data-part]')]
  const pressed = (b, value) => b.setAttribute('aria-pressed', String(value))
  function adjust(params) {
    art.adjust(params)
    for (const input of sliders) {
      const n = Math.round(100 * params[input.dataset.part])
      input.value = n
      el(input.id + 'Value').textContent = n + '%'
      input.setAttribute('aria-valuetext', n + '%')
      input.style.setProperty(
        '--value',
        (100 * (n - Number(input.min))) / (Number(input.max) - Number(input.min)) + '%'
      )
    }
    for (const b of presets)
      pressed(
        b,
        sliders.every(({ dataset: { part } }) => profiles[b.dataset.profile][part] === params[part])
      )
    update()
  }
  for (const input of sliders) {
    input.onpointerdown = () => changeBusy(true)
    input.onpointerup = input.onpointercancel = input.onlostpointercapture = () => changeBusy(false)
    input.oninput = () => adjust({ ...art.shape, [input.dataset.part]: input.value / 100 })
  }
  for (const b of presets) b.onclick = () => adjust(profiles[b.dataset.profile])
  el('topology').onclick = () => {
    art.setGrid(!art.grid)
    pressed(el('topology'), art.grid)
    update()
  }
  adjust(art.shape)
  let worker = null,
    source = '',
    url = ''
  function dispose() {
    worker?.terminate()
    worker = null
    if (source) URL.revokeObjectURL(source)
    if (url) URL.revokeObjectURL(url)
    source = url = ''
  }
  const dialog = el('exportBox'),
    save = el('saveModel'),
    msg = el('exportInfo')
  dialog.addEventListener('close', dispose)
  el('closeExport').onclick = () => dialog.close()
  el('export').onclick = () => {
    dispose()
    const name = presets.find((b) => b.getAttribute('aria-pressed') === 'true')?.textContent || '自定义'
    const finish = palettes[art.palette].name
    el('modelName').textContent = name + ' · ' + finish
    msg.textContent = '正在打包三维网格、材质和动画…'
    save.hidden = true
    save.removeAttribute('href')
    dialog.showModal()
    const fail = () => {
      dispose()
      msg.textContent = '导出未完成。请用新版浏览器打开离线版，再试一次。'
    }
    try {
      source = workerURL()
      worker = new Worker(source)
      worker.onerror = fail
      worker.onmessage = ({ data }) => {
        if (!data.file) {
          fail()
          return
        }
        worker.terminate()
        worker = null
        const file = new Blob([data.file], { type: 'model/gltf-binary' })
        url = URL.createObjectURL(file)
        save.download = '游鳞-' + name + '-' + finish + '.glb'
        save.href = url
        save.textContent = '保存 GLB · ' + (file.size / 1048576).toFixed(1) + ' MB'
        msg.textContent =
          '已嵌入三套釉色和 251 个骨骼节点。游动与拆解动画各 8 秒，可在 Blender 中继续编辑。'
        save.hidden = false
        save.focus({ preventScroll: true })
      }
      worker.postMessage({ shape: art.shape, finish: art.palette })
    } catch {
      fail()
    }
  }
  return sculptHandles(art, sliders, adjust, changeBusy)
}
