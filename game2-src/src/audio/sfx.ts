import { decorativeRandom } from '../core/settings'
const noise = decorativeRandom(82401)
type Wave = OscillatorType | 'noise'
export class Sfx {
  private ctx?: AudioContext
  private master?: GainNode
  private buffer?: AudioBuffer
  private last: Record<string, number> = {}
  muted = false
  unlock() {
    if (this.muted || !window.AudioContext) return
    if (!this.ctx) {
      const c = (this.ctx = new AudioContext())
      const limiter = c.createDynamicsCompressor()
      limiter.threshold.value = -13
      limiter.ratio.value = 9
      limiter.attack.value = 0.002
      this.master = c.createGain()
      this.master.gain.value = 0.46
      this.master.connect(limiter)
      limiter.connect(c.destination)
      this.buffer = c.createBuffer(1, c.sampleRate, c.sampleRate)
      const samples = this.buffer.getChannelData(0)
      for (let i = 0; i < samples.length; i++) samples[i] = noise() * 2 - 1
    }
    if (this.ctx.state === 'suspended') void this.ctx.resume()
  }
  mute(state: boolean) {
    this.muted = state
    if (this.master) this.master.gain.value = state ? 0 : 0.46
  }
  private note(type: Wave, f: number, to: number, d: number, vol: number, offset = 0) {
    const c = this.ctx!,
      t = c.currentTime + offset,
      gain = c.createGain()
    gain.gain.setValueAtTime(0.0001, t)
    gain.gain.exponentialRampToValueAtTime(vol, t + 0.004)
    gain.gain.exponentialRampToValueAtTime(0.0001, t + d)
    gain.connect(this.master!)
    let node: OscillatorNode | AudioBufferSourceNode, pitch: AudioParam
    if (type === 'noise') {
      const eq = c.createBiquadFilter()
      eq.type = 'bandpass'
      eq.Q.value = 1.4
      pitch = eq.frequency
      node = c.createBufferSource()
      node.buffer = this.buffer!
      node.connect(eq)
      eq.connect(gain)
    } else {
      node = c.createOscillator()
      node.type = type
      pitch = node.frequency
      node.connect(gain)
    }
    pitch.setValueAtTime(f, t)
    pitch.exponentialRampToValueAtTime(to, t + d)
    node.start(t)
    node.stop(t + d + 0.01)
  }
  play(
    kind:
      | 'hit'
      | 'crit'
      | 'break'
      | 'xp'
      | 'level'
      | 'chest'
      | 'tap'
      | 'hurt'
      | 'burst'
      | 'warning'
      | 'win'
      | 'lose',
  ) {
    if (this.muted || !this.ctx) return
    const t = this.ctx.currentTime
    if (t - (this.last[kind] ?? -1) < (kind === 'crit' ? 0.1 : kind === 'xp' ? 0.065 : 0.046)) return
    this.last[kind] = t
    const tone = this.note.bind(this)
    if (kind === 'hit' || kind === 'crit' || kind === 'break' || kind === 'hurt' || kind === 'burst') {
      const big = kind === 'break' || kind === 'burst'
      tone('sine', kind === 'hurt' ? 110 : 210, 43, big ? 0.46 : 0.135, big ? 0.9 : 0.42)
      tone('noise', kind === 'hurt' ? 670 : 4000, 220, big ? 0.58 : 0.11, 0.38)
      if (kind === 'crit' || kind === 'break') {
        for (let i = 0; i < (big ? 18 : 4); i++) {
          const f = 1450 + noise() * 5300
          tone('sine', f, f * 0.89, 0.08 + noise() * 0.22, 0.11 * Math.pow(0.94, i), i * 0.012)
          if (i % 3 === 0) tone('noise', f, 1200, 0.15, 0.17, i * 0.014)
        }
      }
    } else if (kind === 'xp') {
      const f = [830, 988, 1244, 1480][Math.floor(t * 6) % 4]
      tone('sine', f, 1.32 * f, 0.13, 0.16)
    } else if (kind === 'tap') tone('triangle', 640, 970, 0.09, 0.22)
    else if (kind === 'warning') {
      for (let i = 0; i < 3; i++) {
        tone('sawtooth', 94, 44, 0.68, 0.19, i * 0.48)
        tone('sine', 390, 285, 0.5, 0.25, i * 0.48)
      }
    } else {
      if (kind === 'chest') tone('noise', 450, 8300, 0.64, 0.52)
      const notes = {
        level: [440, 554, 659, 880],
        chest: [330, 494, 659, 831, 988, 1318, 1661],
        win: [392, 494, 587, 784, 988, 1175],
        lose: [440, 392, 311, 196],
      }[kind]
      notes.forEach((f, i) => {
        const o = i * (kind === 'lose' ? 0.2 : 0.078)
        tone('triangle', f, f, 0.69, 0.24, o)
        tone('sine', f * 2, f * 2, 0.56, 0.08, o)
      })
    }
  }
}
