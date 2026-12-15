import { atelier } from './atelier.js'
import { Tour, duration } from './tour.js'
import { Exhibit, details } from './stage.js'
import { palettes } from './finish.js'
import { initIcons, icon } from './icons.js'
import { markers } from './labels.js'
import { Chimes } from './audio.js'
import { clamp, max, min, sin } from './geometry.js'

const $ = (id) => document.getElementById(id)
const all = (sel) => [...document.querySelectorAll(sel)]
const press = (el, yes) => el.setAttribute('aria-pressed', String(!!yes))
const caption = (el, txt) => {
  el.title = txt
  el.setAttribute('aria-label', txt)
}
const canvas = $('scene'),
  sound = new Chimes()
const reduceMotion = matchMedia('(prefers-reduced-motion: reduce)').matches
let art,
  fed = 0
let messageTimer
function notify(txt) {
  $('notice').textContent = txt
  $('notice').classList.add('on')
  clearTimeout(messageTimer)
  messageTimer = setTimeout(() => $('notice').classList.remove('on'), 2250)
}
function pondEvent(kind) {
  if (kind === 'eat') $('fed').textContent = String(++fed)
  sound.trigger(kind)
}
function failed() {
  $('splash').hidden = true
  $('poster').src = '__POSTER__'
  $('noWebGL').hidden = false
  $('retry').onclick = () => location.reload()
}
function init() {
  initIcons()
  try {
    art = new Exhibit(canvas, pondEvent)
  } catch (error) {
    console.error(error)
    failed()
    return
  }
  let paintGrips
  let labelMode = false,
    popup = false,
    saving = false,
    dirtyUntil = 0
  let qualitySamples = 0,
    qualitySum = 0,
    lastNow,
    frame = 0
  let frozen = false
  let queuedFood = []
  let lastFrame = 0
  let touring = false,
    tourTime = 0,
    paused = false,
    saved
  const tour = new Tour(art, () => {})
  let score = null
  const timeTrack = () => {
    if (!touring || !sound.enabled || paused || document.hidden) {
      score?.pause()
      return
    }
    if (!score) {
      score = new Audio('__SCORE__')
      score.volume = 0.841
      score.preload = 'auto'
    }
    score.currentTime = tourTime
    score.play().catch(() => {})
  }
  const tourBar = document.querySelector('.tourBar')
  const interactions = new Map()
  const updateTags = markers($('markers'), $('leaders'), inspect)
  function invalidate(ms = 1320) {
    dirtyUntil = max(dirtyUntil, performance.now() + ms)
    frozen = false
  }
  function hint() {
    const compact = art.compact || matchMedia('(pointer:coarse)').matches
    let t = compact
      ? '单指旋转　·　双指缩放　·　轻点查看细节'
      : '拖动旋转　 ·　 滚轮缩放　 ·　 轻点鱼身查看细节'
    if (art.expanded) t = compact ? '滑动拆解　·　轻点部件查看细节' : '拖动滑杆拆解　 ·　 轻点部件查看细节'
    if (art.showing) t = '拖动旋转　 ·　 轻点空白处返回全景'
    if (art.isPond)
      t = compact ? '轻点投喂　·　划动撒下一串鱼食' : '轻点水面投喂　 ·　 按住划动撒下一串鱼食'
    if (art.editing)
      t = compact
        ? '拖动金色圆点塑形　·　双指缩放'
        : '拖动金色圆点塑形　 ·　 拖动空白处旋转　 ·　 W 切换网格'
    $('tip').textContent = t
    canvas.setAttribute('aria-label', '机械锦鲤。' + t)
  }
  function size() {
    art.setSize(max(1, canvas.clientWidth), max(1, canvas.clientHeight))
    hint()
    invalidate()
  }
  function updateZoom() {
    $('zoomLevel').textContent = Math.round(100 * art.zoom) + '%'
    $('minus').disabled = art.zoom <= (art.isPond ? 0.77 : 0.62)
    $('plus').disabled = art.zoom >= (art.showing ? 2.52 : art.isPond ? 1.6 : 4.92)
  }
  function labels() {
    press($('labels'), labelMode && !art.showing)
    $('markers').hidden = !labelMode || art.showing || art.isPond || art.editing
  }
  function orbit(active) {
    art.orbit = active && !art.isPond
    press($('orbit'), art.orbit)
    invalidate()
  }
  function play(active) {
    art.running = active
    icon($('play'), active ? 'pause' : 'play')
    caption($('play'), active ? '暂停动画' : '播放动画')
    invalidate(750)
  }
  function UI() {
    all('.modes button').forEach((b) => press(b, b.dataset.mode === art.mode))
    document.body.dataset.mode = art.mode
    document.body.classList.toggle('detail', art.showing)
    $('shell').textContent = art.bare ? '显示鳞甲' : '隐藏鳞甲'
    press($('shell'), art.bare)
    $('story').hidden = !art.showing
    $('pondPanel').hidden = !art.isPond
    $('splitPanel').hidden = !art.expanded
    $('orbit').hidden = art.isPond
    $('labels').hidden = art.isPond || art.editing
    $('shapePanel').hidden = !art.editing
    $('drop').hidden = !art.isPond
    if (art.showing) {
      $('storyTitle').textContent = art.detail(art.focus).name
      $('storyText').textContent = art.detail(art.focus).text
      $('pageNo').textContent = '0' + (art.focus + 1) + '　/　06'
    }
    hint()
    labels()
    orbit(art.orbit)
    updateZoom()
    invalidate()
  }
  function inspect(i) {
    if (art.isPond || art.editing) return
    art.inspect(i)
    sound.trigger('click')
    UI()
  }
  function mode(name) {
    if (name === art.mode && !art.showing) return
    queuedFood = []
    art.switch(name)
    if (name === 'explode' && art.amount < 0.025) {
      art.amount = 0.88
      $('spread').value = 88
      spread()
    }
    labelMode = name === 'explode'
    if (art.isPond) play(true)
    sound.trigger('mode')
    UI()
  }
  function spread() {
    const a = Number($('spread').value)
    art.amount = a / 100
    $('spreadValue').textContent = a + '%'
    $('spread').style.setProperty('--value', a + '%')
    invalidate(860)
  }
  function setPalette(i) {
    art.palette = i
    $('tone').textContent = palettes[i].name
    all('[data-palette]').forEach((b, k) => press(b, k === i))
    sound.trigger('click')
    invalidate(1160)
  }
  function home() {
    queuedFood = []
    art.home()
    sound.trigger('click')
    UI()
  }
  function startTour() {
    setPopup(false)
    queuedFood = []
    touring = true
    art.showGrid(false)
    tourTime = 0
    paused = false
    saved = { swim: art.swim, palette: art.palette, phase: art.phase }
    document.body.classList.add('touring')
    tourBar.hidden = false
    tour.reset()
    timeTrack()
    icon($('tourPlay'), 'pause')
    caption($('tourPlay'), '暂停演示')
    $('tourPlay').focus({ preventScroll: true })
    sound.trigger('mode')
    lastNow = performance.now()
    invalidate()
  }
  function pauseTour() {
    paused = !paused
    timeTrack()
    lastNow = performance.now()
    icon($('tourPlay'), paused ? 'play' : 'pause')
    caption($('tourPlay'), paused ? '继续演示' : '暂停演示')
    invalidate()
  }
  function stopTour() {
    if (!touring) return
    touring = false
    timeTrack()
    document.body.classList.remove('touring')
    tourBar.hidden = true
    tour.reset()
    Object.assign(art, saved)
    art.showGrid(art.grid && art.editing)
    art.step(0, true)
    $('demo').focus({ preventScroll: true })
    lastNow = performance.now()
    UI()
  }
  function present(delta) {
    if (!paused) {
      if (sound.enabled && score && !score.paused && score.readyState >= 2) tourTime = score.currentTime
      else tourTime += clamp(delta, 0, 1.25)
    }
    if (tourTime >= duration) {
      stopTour()
      return
    }
    const text =
      tourTime < 3.68
        ? '朱砂锦鲤'
        : tourTime < 5.52
          ? '琉璃鱼眼'
          : tourTime < 8.32
            ? '双侧机芯'
            : tourTime < 10.14
              ? '分层拆解'
              : tourTime < 12.22
                ? '分节脊柱'
                : tourTime < 15.76
                  ? '青瓷釉色'
                  : tourTime < 20.46
                    ? '逐光觅食'
                    : '曜金釉色'
    $('chapter').textContent = text
    $('countdown').textContent = Math.ceil(duration - tourTime) + ' s'
    $('elapsed').style.width = (100 * tourTime) / duration + '%'
    const freeze = paused && performance.now() > dirtyUntil
    art.setVariant(art.useLite && (!freeze || art.quality === 'lite'))
    tour.at(tourTime)
    art.draw()
    if (freeze) frozen = true
  }
  function controls() {
    paintGrips = atelier(
      art,
      () => invalidate(1170),
      (busy) => {
        art.busy = busy
        invalidate()
      }
    )
    $('demo').onclick = startTour
    $('tourPlay').onclick = pauseTour
    $('tourSound').onclick = () => $('sound').click()
    $('tourClose').onclick = stopTour
    all('.modes button').forEach((b) => (b.onclick = () => mode(b.dataset.mode)))
    all('[data-palette]').forEach((b, i) => (b.onclick = () => setPalette(i)))
    $('spread').oninput = spread
    $('shell').onclick = () => {
      art.bare = !art.bare
      if (art.focus === 2) art.inspect(2)
      sound.trigger('mode')
      UI()
    }
    $('spread').onpointerdown = () => {
      art.busy = true
    }
    $('spread').onpointerup = $('spread').onpointercancel = () => {
      art.busy = false
      invalidate()
    }
    $('play').onclick = () => play(!art.running)
    $('orbit').onclick = () => orbit(!art.orbit)
    $('labels').onclick = () => {
      if (art.showing) {
        art.home()
        labelMode = true
      } else labelMode = !labelMode
      sound.trigger('click')
      UI()
    }
    $('closeStory').onclick = () => inspect(-1)
    $('prev').onclick = () => inspect((art.focus + details.length - 1) % details.length)
    $('next').onclick = () => inspect((art.focus + 1) % details.length)
    $('home').onclick = home
    $('minus').onclick = () => zoom(1 / 1.168)
    $('plus').onclick = () => zoom(1.168)
    $('zoomLevel').onclick = () => {
      art.zoom = 1
      art.panX = art.panY = 0
      updateZoom()
      invalidate()
    }
    $('guide').onclick = () => $('help').showModal()
    $('closeHelp').onclick = () => $('help').close()
    $('quality').onchange = () => {
      art.quality = $('quality').value
      art.adapt = false
      qualitySamples = qualitySum = 0
      invalidate(2340)
    }
    $('closePhoto').onclick = () => $('photobox').close()
    $('capture').onclick = snapshot
    $('fullscreen').onclick = fullscreen
    $('sound').onclick = () => {
      if (sound.enabled) sound.stop()
      else {
        try {
          if (!sound.start()) notify('当前浏览器不支持声音')
        } catch {
          notify('当前浏览器无法启动音频')
        }
      }
      for (const b of [$('sound'), $('tourSound')]) {
        icon(b, sound.enabled ? 'sound' : 'muted')
        press(b, sound.enabled)
        caption(b, sound.enabled ? '关闭声音' : '开启声音')
      }
      timeTrack()
    }
    $('drop').onclick = () => {
      const d = art.width * 0.121
      for (let i = 0; i < 4; i++)
        addFood({
          x: 0.5 * art.width + (i - 1.5) * d,
          y: art.height * (0.482 + 0.137 * sin(i * 1.221 + art.time)),
        })
    }
    $('clear').onclick = () => {
      art.pond.clear()
      queuedFood = []
      sound.trigger('click')
      invalidate()
    }
    $('speed').onclick = () => setPopup(!popup)
    all('[data-speed]').forEach(
      (b) =>
        (b.onclick = () => {
          art.speed = Number(b.dataset.speed)
          $('speed').textContent = b.textContent
          all('[data-speed]').forEach((c) => press(c, c === b))
          setPopup(false)
          play(true)
        })
    )
    for (const dialog of all('dialog')) {
      dialog.addEventListener('click', (e) => {
        if (e.target !== dialog) return
        const r = dialog.getBoundingClientRect()
        if (e.clientX < r.left || e.clientX > r.right || e.clientY < r.top || e.clientY > r.bottom)
          dialog.close()
      })
      dialog.addEventListener('close', () => {
        lastNow = performance.now()
        invalidate()
      })
    }
  }
  function setPopup(on) {
    popup = on
    document.querySelector('.speedOptions').hidden = !on
    $('speed').setAttribute('aria-expanded', String(on))
  }
  async function fullscreen() {
    try {
      if (document.fullscreenElement) await document.exitFullscreen()
      else if (document.webkitFullscreenElement) document.webkitExitFullscreen()
      else if (document.documentElement.requestFullscreen)
        await document.documentElement.requestFullscreen()
      else if (document.documentElement.webkitRequestFullscreen)
        document.documentElement.webkitRequestFullscreen()
      else throw new Error('Fullscreen unavailable')
    } catch {
      notify('浏览器未允许全屏，试试在独立窗口中打开')
    }
  }
  function fsChange() {
    const isFull = !!(document.fullscreenElement || document.webkitFullscreenElement)
    icon($('fullscreen'), isFull ? 'shrink' : 'expand')
    caption($('fullscreen'), isFull ? '退出全屏' : '全屏')
    size()
  }
  async function snapshot() {
    if (saving) return
    saving = true
    $('capture').disabled = true
    const lite = art.lite
    const image = $('photo')
    try {
      $('flash').classList.add('on')
      await new Promise((resolve) => requestAnimationFrame(resolve))
      art.setVariant(false)
      art.step(0)
      const ratio = min(
        2.88,
        2560 / max(art.width, art.height),
        Math.sqrt(4070000 / (art.width * art.height))
      )
      art.draw(ratio)
      const file = await new Promise((res) => canvas.toBlob(res, 'image/png'))
      if (!file) throw new Error('Empty screenshot')
      if (image.src.startsWith('blob:')) URL.revokeObjectURL(image.src)
      const url = URL.createObjectURL(file)
      image.src = url
      $('save').href = url
      $('save').download = '游鳞-' + palettes[art.palette].name + '.png'
      $('photobox').showModal()
      sound.trigger('click')
    } catch {
      notify('图片保存失败，请稍后重试')
    } finally {
      $('flash').classList.remove('on')
      $('capture').disabled = false
      art.setVariant(lite)
      saving = false
      lastNow = performance.now()
      invalidate()
    }
  }
  function addFood(point) {
    if (!art.running) play(true)
    if (art.swim < 0.985) queuedFood.push(point)
    else art.feed(point.x, point.y)
    invalidate()
  }
  function zoom(k) {
    art.dolly(k)
    updateZoom()
    invalidate()
  }
  const distance = (a, b) => Math.hypot(a.x - b.x, a.y - b.y)
  function pair() {
    const [a, b] = interactions.values()
    return { x: (a.x + b.x) * 0.5, y: (a.y + b.y) * 0.5, distance: max(5, distance(a, b)) }
  }
  function pointerdown(e) {
    if (touring) {
      pauseTour()
      return
    }
    if (e.button > 2) return
    canvas.setPointerCapture(e.pointerId)
    const point = { x: e.clientX, y: e.clientY }
    interactions.set(e.pointerId, {
      ...point,
      origin: point,
      lastDrop: point,
      moved: interactions.size > 0,
      pan: e.button > 0 || e.shiftKey,
    })
    if (interactions.size > 1) for (const p of interactions.values()) p.moved = true
    art.busy = true
    invalidate()
  }
  function pointermove(e) {
    const t = interactions.get(e.pointerId)
    if (!t) return
    const prev = interactions.size > 1 ? pair() : null
    const point = { x: e.clientX, y: e.clientY }
    if (distance(point, t.origin) > 5) t.moved = true
    if (prev) {
      t.x = point.x
      t.y = point.y
      const now = pair()
      zoom(now.distance / prev.distance)
      if (!art.isPond) art.move(now.x - prev.x, now.y - prev.y, true)
    } else if (t.moved) {
      if (art.isPond) {
        if (distance(point, t.lastDrop) > max(26, min(art.height, art.width) * 0.079)) {
          addFood(point)
          t.lastDrop = point
        }
      } else {
        art.move(point.x - t.x, point.y - t.y, t.pan)
        press($('orbit'), art.orbit)
      }
      t.x = point.x
      t.y = point.y
    }
    invalidate()
  }
  function pointerup(e) {
    const p = interactions.get(e.pointerId)
    interactions.delete(e.pointerId)
    if (!interactions.size) art.busy = false
    if (!p || p.moved || p.pan || e.type !== 'pointerup') {
      invalidate()
      return
    }
    if (art.isPond) addFood(p)
    else if (!art.editing) {
      const hit = art.pick(e.clientX, e.clientY)
      if (hit >= 0 || art.showing) inspect(hit)
    }
    invalidate()
  }
  function keyboard(e) {
    if (e.metaKey || e.ctrlKey || e.altKey || document.querySelector('dialog[open]')) return
    if (touring) {
      if (e.key === 'Escape') stopTour()
      if (e.code === 'Space' && e.target !== $('tourClose') && e.target !== $('tourSound')) {
        pauseTour()
        e.preventDefault()
      }
      if (e.code === 'KeyF') fullscreen()
      if (e.code === 'KeyM') $('sound').click()
      return
    }
    if (e.target.matches('input,select') && e.key !== 'Escape' && e.code !== 'KeyW') return
    if (e.code === 'Space' && e.target.matches('button:focus-visible') && e.target !== $('play')) return
    if (e.key === 'Escape') {
      if (popup) setPopup(false)
      else if (art.showing) inspect(-1)
      else if (labelMode) {
        labelMode = false
        labels()
      } else if (art.mode !== 'observe') mode('observe')
      else home()
    } else if (e.code === 'Space') {
      play(!art.running)
    } else if (e.code === 'KeyR') home()
    else if (e.key === '+' || e.key === '=') zoom(1.128)
    else if (e.key === '-') zoom(1 / 1.128)
    else if (e.code === 'KeyF') fullscreen()
    else if (e.code === 'KeyW' && art.editing) $('topology').click()
    else if (e.code === 'KeyL' && !art.isPond && !art.editing) $('labels').click()
    else if (e.code === 'KeyM') $('sound').click()
    else if (e.code === 'KeyP') snapshot()
    else if (['1', '2', '3', '4'].includes(e.key)) mode(['observe', 'explode', 'pond', 'shape'][+e.key - 1])
    else if (e.key === '?') $('help').showModal()
    else if (e.key.startsWith('Arrow')) {
      if (art.showing && (e.key === 'ArrowLeft' || e.key === 'ArrowRight'))
        $(e.key === 'ArrowLeft' ? 'prev' : 'next').click()
      else if (!art.isPond) {
        const d = 24
        art.move(
          (e.key === 'ArrowRight' ? 1 : e.key === 'ArrowLeft' ? -1 : 0) * d,
          (e.key === 'ArrowUp' ? 1 : e.key === 'ArrowDown' ? -1 : 0) * d
        )
        press($('orbit'), art.orbit)
      }
    } else return
    e.preventDefault()
    invalidate()
  }
  function addInputs() {
    addEventListener('resize', size)
    document.addEventListener('fullscreenchange', fsChange)
    document.addEventListener('webkitfullscreenchange', fsChange)
    document.addEventListener('visibilitychange', () => {
      lastNow = performance.now()
      if (touring) timeTrack()
      if (sound.enabled) {
        if (document.hidden) sound.context.suspend()
        else sound.context.resume()
      }
      invalidate()
    })
    document.addEventListener('pointerdown', (e) => {
      if (popup && !e.target.closest('.speedOptions,#speed')) setPopup(false)
    })
    document.addEventListener('keydown', keyboard)
    canvas.addEventListener('pointerdown', pointerdown)
    canvas.addEventListener('pointermove', pointermove)
    canvas.addEventListener('pointerup', pointerup)
    canvas.addEventListener('pointercancel', pointerup)
    canvas.addEventListener('lostpointercapture', pointerup)
    canvas.addEventListener('contextmenu', (e) => e.preventDefault())
    canvas.addEventListener(
      'wheel',
      (e) => {
        e.preventDefault()
        const delta = clamp(e.deltaY * (e.deltaMode === 1 ? 18 : 1), -217, 217)
        if (!touring) zoom(Math.exp(-delta * (e.ctrlKey ? 0.0052 : 0.00146)))
      },
      { passive: false }
    )
    canvas.addEventListener('webglcontextlost', (e) => {
      e.preventDefault()
      notify('正在恢复三维画面')
    })
    canvas.addEventListener('webglcontextrestored', () => {
      size()
      invalidate()
    })
  }
  function render(now) {
    requestAnimationFrame(render)
    if (document.hidden || saving || $('photobox').open || $('help').open || $('exportBox').open || frozen)
      return
    if (now - lastFrame < 12) return
    const delta = lastNow ? (now - lastNow) * 0.001 : 0
    lastNow = lastFrame = now
    const dt = clamp(delta, 0.001, 0.21)
    if (frame > 20 && art.quality === 'auto' && !art.emulated && art.running && !art.busy && delta < 0.36) {
      qualitySamples++
      qualitySum += delta
      if (qualitySamples >= 38) {
        const fps = qualitySamples / qualitySum
        if (fps < 29 && art.maxPixels > 1050000) art.maxPixels = Math.round(art.maxPixels * 0.71)
        else if (fps < 22 && art.maxPixels <= 1050000) art.adapt = true
        else if (fps > 54 && art.maxPixels < 2260000 && !art.adapt)
          art.maxPixels = Math.round(art.maxPixels * 1.116)
        qualitySamples = qualitySum = 0
      }
    }
    if (touring) {
      present(delta)
      return
    }
    const freeze = art.still && !art.busy && now > dirtyUntil
    const lite = art.holding ? art.lite : art.useLite && (!freeze || art.quality === 'lite')
    if (lite !== art.lite) {
      art.setVariant(lite)
    }
    art.step(art.holding ? 0 : dt, frame === 0)
    paintGrips()
    if (art.swim >= 0.985 && art.isPond && queuedFood.length) {
      for (const p of queuedFood) art.feed(p.x, p.y)
      queuedFood = []
    }
    updateTags(art)
    art.draw()
    if (frame === 0) {
      $('splash').style.opacity = '0'
      setTimeout(() => ($('splash').hidden = true), 605)
    }
    if (freeze) frozen = true
    frame++
  }
  controls()
  addInputs()
  size()
  play(!reduceMotion)
  UI()
  requestAnimationFrame(render)
}
init()
