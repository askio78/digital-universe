// Small resonant chimes and filtered surf. No audio resources or autoplay.
export class Chimes {
  constructor() {
    this.enabled = false
    this.context = null
    this.index = 0
  }
  start() {
    const C = window.AudioContext || window.webkitAudioContext
    if (!C) return false
    if (!this.context) {
      const ctx = (this.context = new C())
      const main = (this.main = ctx.createGain())
      main.gain.value = 0.36
      main.connect(ctx.destination)
      const delay = ctx.createDelay(2)
      delay.delayTime.value = 0.426
      const feedback = ctx.createGain()
      feedback.gain.value = 0.266
      main.connect(delay)
      delay.connect(feedback)
      feedback.connect(delay)
      feedback.connect(ctx.destination)
      const buf = ctx.createBuffer(1, ctx.sampleRate * 5, ctx.sampleRate)
      const data = buf.getChannelData(0)
      for (let n = 0; n < data.length; n++) data[n] = Math.random() * 2 - 1
      const noise = ctx.createBufferSource()
      noise.buffer = buf
      noise.loop = true
      const filter = ctx.createBiquadFilter()
      filter.type = 'lowpass'
      filter.frequency.value = 339
      filter.Q.value = 1.34
      const gain = ctx.createGain()
      gain.gain.value = 0.128
      const lfo = ctx.createOscillator(),
        lfoGain = ctx.createGain()
      lfo.frequency.value = 0.076
      lfoGain.gain.value = 124
      lfo.connect(lfoGain)
      lfoGain.connect(filter.frequency)
      noise.connect(filter)
      filter.connect(gain)
      gain.connect(main)
      lfo.start()
      noise.start()
    }
    this.enabled = true
    this.context.resume()
    this.note(329.63, 0.089, 1.46)
    this.note(493.88, 0.069, 1.76, 0.17)
    return true
  }
  stop() {
    this.enabled = false
    this.context?.suspend()
  }
  note(hz, volume = 0.05, duration = 1.18, add = 0, bend = 1) {
    if (!this.enabled) return
    const ctx = this.context,
      t = ctx.currentTime + add
    const tone = ctx.createOscillator(),
      env = ctx.createGain()
    tone.frequency.setValueAtTime(hz, t)
    if (bend !== 1) tone.frequency.exponentialRampToValueAtTime(hz * bend, t + duration * 0.64)
    env.gain.setValueAtTime(0.001, t)
    env.gain.exponentialRampToValueAtTime(volume, t + 0.023)
    env.gain.exponentialRampToValueAtTime(0.0001, t + duration)
    tone.connect(env)
    env.connect(this.main)
    tone.start(t)
    tone.stop(t + duration + 0.08)
  }
  trigger(type) {
    if (!this.enabled) return
    if (type === 'splash') this.note(211 + Math.random() * 120, 0.109, 0.204, 0, 2.25)
    else if (type === 'eat') {
      const hz = [440, 493.88, 659.25, 739.99, 987.76, 880][this.index++ % 6]
      this.note(hz, 0.12, 1.26)
      this.note(hz * 2.007, 0.033, 0.631)
    } else if (type === 'mode') {
      this.note(220, 0.146, 1.06)
      this.note(329.63, 0.088, 1.44, 0.16)
    } else this.note(587.33, 0.069, 0.556)
  }
}
