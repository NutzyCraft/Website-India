/**
 * Procedural Web Audio Synthesizer for NutzyCraft India
 * Zero external audio assets — all sounds synthesized in real time via Web Audio API.
 */
class SoundEngineImpl {
  private ctx: AudioContext | null = null
  private muted = false
  private noiseBuffer: AudioBuffer | null = null
  private listeners = new Set<(muted: boolean) => void>()

  private ensureContext(): AudioContext | null {
    if (this.muted || typeof window === 'undefined') return null
    if (!this.ctx) {
      const AudioCtx =
        window.AudioContext ||
        (window as unknown as { webkitAudioContext?: typeof AudioContext }).webkitAudioContext
      if (!AudioCtx) return null
      this.ctx = new AudioCtx()
    }
    if (this.ctx.state === 'suspended') {
      void this.ctx.resume()
    }
    if (!this.noiseBuffer && this.ctx) {
      const length = Math.floor(this.ctx.sampleRate * 0.25)
      const buffer = this.ctx.createBuffer(1, length, this.ctx.sampleRate)
      const data = buffer.getChannelData(0)
      for (let i = 0; i < length; i++) {
        data[i] = Math.random() * 2 - 1
      }
      this.noiseBuffer = buffer
    }
    return this.ctx
  }

  public isMuted(): boolean {
    return this.muted
  }

  public setMuted(value: boolean): void {
    this.muted = value
    this.listeners.forEach((fn) => fn(this.muted))
  }

  public toggleMute(): boolean {
    this.setMuted(!this.muted)
    if (!this.muted) {
      this.playHoverTick()
    }
    return this.muted
  }

  public subscribe(listener: (muted: boolean) => void): () => void {
    this.listeners.add(listener)
    return () => this.listeners.delete(listener)
  }

  /**
   * Mechanical Key Clack:
   * Band-pass filtered white noise (1200Hz-2800Hz, 18ms decay)
   * layered with a tactile low-mid triangle thud (180Hz -> 65Hz over 35ms).
   */
  public playKeyClack(): void {
    const ctx = this.ensureContext()
    if (!ctx || !this.noiseBuffer) return
    const now = ctx.currentTime

    // 1. Crisp switch click transient (filtered white noise)
    const noise = ctx.createBufferSource()
    noise.buffer = this.noiseBuffer

    const bandpass = ctx.createBiquadFilter()
    bandpass.type = 'bandpass'
    bandpass.frequency.setValueAtTime(1950 + Math.random() * 450, now)
    bandpass.Q.setValueAtTime(2.2, now)

    const noiseGain = ctx.createGain()
    noiseGain.gain.setValueAtTime(0.0001, now)
    noiseGain.gain.linearRampToValueAtTime(0.32, now + 0.002)
    noiseGain.gain.exponentialRampToValueAtTime(0.0001, now + 0.02)

    noise.connect(bandpass)
    bandpass.connect(noiseGain)
    noiseGain.connect(ctx.destination)
    noise.start(now)
    noise.stop(now + 0.026)

    // 2. Bottom-out housing thud (180Hz -> 65Hz)
    const thud = ctx.createOscillator()
    thud.type = 'triangle'
    thud.frequency.setValueAtTime(182, now)
    thud.frequency.exponentialRampToValueAtTime(64, now + 0.036)

    const thudGain = ctx.createGain()
    thudGain.gain.setValueAtTime(0.0001, now)
    thudGain.gain.linearRampToValueAtTime(0.24, now + 0.003)
    thudGain.gain.exponentialRampToValueAtTime(0.0001, now + 0.04)

    thud.connect(thudGain)
    thudGain.connect(ctx.destination)
    thud.start(now)
    thud.stop(now + 0.045)
  }

  /**
   * CRT Blip / Screen Switch:
   * Crisp triangle/square chirp (520Hz -> 880Hz for Next, 680Hz -> 420Hz for Prev, 45ms envelope)
   * passed through a subtle low-pass filter.
   */
  public playCrtBlip(direction: 'next' | 'prev' = 'next'): void {
    const ctx = this.ensureContext()
    if (!ctx) return
    const now = ctx.currentTime + 0.012

    const osc = ctx.createOscillator()
    osc.type = 'triangle'
    const startFreq = direction === 'next' ? 520 : 680
    const endFreq = direction === 'next' ? 880 : 420
    osc.frequency.setValueAtTime(startFreq, now)
    osc.frequency.exponentialRampToValueAtTime(endFreq, now + 0.045)

    const harm = ctx.createOscillator()
    harm.type = 'square'
    harm.frequency.setValueAtTime(startFreq * 1.5, now)
    harm.frequency.exponentialRampToValueAtTime(endFreq * 1.5, now + 0.045)

    const lowpass = ctx.createBiquadFilter()
    lowpass.type = 'lowpass'
    lowpass.frequency.setValueAtTime(2400, now)

    const gain = ctx.createGain()
    gain.gain.setValueAtTime(0.0001, now)
    gain.gain.linearRampToValueAtTime(0.11, now + 0.005)
    gain.gain.exponentialRampToValueAtTime(0.0001, now + 0.05)

    const harmGain = ctx.createGain()
    harmGain.gain.setValueAtTime(0.025, now)

    osc.connect(lowpass)
    harm.connect(harmGain)
    harmGain.connect(lowpass)
    lowpass.connect(gain)
    gain.connect(ctx.destination)

    osc.start(now)
    harm.start(now)
    osc.stop(now + 0.056)
    harm.stop(now + 0.056)
  }

  /**
   * Enter / Dive Sweep:
   * Retro resonant filter sweep + soft sub-bass pulse when diving into CRT Library or About.
   */
  public playDiveSweep(): void {
    const ctx = this.ensureContext()
    if (!ctx) return
    const now = ctx.currentTime

    // Resonant sweep
    const sweep = ctx.createOscillator()
    sweep.type = 'sawtooth'
    sweep.frequency.setValueAtTime(140, now)
    sweep.frequency.exponentialRampToValueAtTime(620, now + 0.24)
    sweep.frequency.exponentialRampToValueAtTime(220, now + 0.42)

    const filter = ctx.createBiquadFilter()
    filter.type = 'bandpass'
    filter.Q.setValueAtTime(4.5, now)
    filter.frequency.setValueAtTime(320, now)
    filter.frequency.exponentialRampToValueAtTime(2800, now + 0.26)
    filter.frequency.exponentialRampToValueAtTime(520, now + 0.44)

    const sweepGain = ctx.createGain()
    sweepGain.gain.setValueAtTime(0.0001, now)
    sweepGain.gain.linearRampToValueAtTime(0.12, now + 0.03)
    sweepGain.gain.exponentialRampToValueAtTime(0.0001, now + 0.46)

    sweep.connect(filter)
    filter.connect(sweepGain)
    sweepGain.connect(ctx.destination)
    sweep.start(now)
    sweep.stop(now + 0.48)

    // Sub-bass pulse
    const sub = ctx.createOscillator()
    sub.type = 'sine'
    sub.frequency.setValueAtTime(110, now)
    sub.frequency.exponentialRampToValueAtTime(42, now + 0.34)

    const subGain = ctx.createGain()
    subGain.gain.setValueAtTime(0.0001, now)
    subGain.gain.linearRampToValueAtTime(0.22, now + 0.02)
    subGain.gain.exponentialRampToValueAtTime(0.0001, now + 0.38)

    sub.connect(subGain)
    subGain.connect(ctx.destination)
    sub.start(now)
    sub.stop(now + 0.4)
  }

  /** Subtle tactile micro-tick for hover micro-scenes */
  public playHoverTick(): void {
    const ctx = this.ensureContext()
    if (!ctx) return
    const now = ctx.currentTime

    const osc = ctx.createOscillator()
    osc.type = 'sine'
    osc.frequency.setValueAtTime(980, now)
    osc.frequency.exponentialRampToValueAtTime(1320, now + 0.018)

    const gain = ctx.createGain()
    gain.gain.setValueAtTime(0.0001, now)
    gain.gain.linearRampToValueAtTime(0.035, now + 0.003)
    gain.gain.exponentialRampToValueAtTime(0.0001, now + 0.022)

    osc.connect(gain)
    gain.connect(ctx.destination)
    osc.start(now)
    osc.stop(now + 0.026)
  }

  /**
   * Shimmering Raga Yaman / Sitar-inspired pentatonic flourish (for Diwali & Namaste Easter eggs)
   */
  public playSitarFlourish(): void {
    const ctx = this.ensureContext()
    if (!ctx) return
    const now = ctx.currentTime
    // Sa, Ga, Pa, Dha, Ni, Sa' in D major / Yaman-inspired brightness
    const notes = [293.66, 369.99, 440.0, 493.88, 554.37, 587.33]

    notes.forEach((freq, idx) => {
      const start = now + idx * 0.072
      const osc1 = ctx.createOscillator()
      const osc2 = ctx.createOscillator()
      osc1.type = 'sawtooth'
      osc2.type = 'triangle'
      osc1.frequency.setValueAtTime(freq, start)
      // Gentle sitar sympathetic detune shimmer
      osc2.frequency.setValueAtTime(freq * 1.004, start)

      const filter = ctx.createBiquadFilter()
      filter.type = 'bandpass'
      filter.Q.setValueAtTime(3.2, start)
      filter.frequency.setValueAtTime(freq * 3.4, start)
      filter.frequency.exponentialRampToValueAtTime(freq * 1.3, start + 0.48)

      const gain = ctx.createGain()
      gain.gain.setValueAtTime(0.0001, start)
      gain.gain.linearRampToValueAtTime(0.085, start + 0.012)
      gain.gain.exponentialRampToValueAtTime(0.0001, start + 0.55)

      osc1.connect(filter)
      osc2.connect(filter)
      filter.connect(gain)
      gain.connect(ctx.destination)

      osc1.start(start)
      osc2.start(start)
      osc1.stop(start + 0.58)
      osc2.stop(start + 0.58)
    })
  }

  /**
   * Warm Tabla double-tap (Bayan low bend + Dayan crisp rim strike)
   */
  public playTablaTap(): void {
    const ctx = this.ensureContext()
    if (!ctx) return
    const now = ctx.currentTime

    // Bayan resonant pitch bend ("Ge")
    const bayan = ctx.createOscillator()
    bayan.type = 'sine'
    bayan.frequency.setValueAtTime(170, now)
    bayan.frequency.exponentialRampToValueAtTime(102, now + 0.14)

    const bayanGain = ctx.createGain()
    bayanGain.gain.setValueAtTime(0.0001, now)
    bayanGain.gain.linearRampToValueAtTime(0.24, now + 0.008)
    bayanGain.gain.exponentialRampToValueAtTime(0.0001, now + 0.19)

    bayan.connect(bayanGain)
    bayanGain.connect(ctx.destination)
    bayan.start(now)
    bayan.stop(now + 0.21)

    // Dayan crisp harmonic ring ("Na")
    const dayan = ctx.createOscillator()
    dayan.type = 'triangle'
    dayan.frequency.setValueAtTime(420, now + 0.09)
    dayan.frequency.exponentialRampToValueAtTime(365, now + 0.18)

    const dayanGain = ctx.createGain()
    dayanGain.gain.setValueAtTime(0.0001, now + 0.09)
    dayanGain.gain.linearRampToValueAtTime(0.14, now + 0.096)
    dayanGain.gain.exponentialRampToValueAtTime(0.0001, now + 0.22)

    dayan.connect(dayanGain)
    dayanGain.connect(ctx.destination)
    dayan.start(now + 0.09)
    dayan.stop(now + 0.24)
  }

  /**
   * Nostalgic vintage Indian TV broadcast synth chime (original homage arpeggio)
   */
  public playSignalTestChime(): void {
    const ctx = this.ensureContext()
    if (!ctx) return
    const now = ctx.currentTime
    const notes = [330, 392, 493.88, 587.33, 659.25, 587.33, 493.88, 392]

    notes.forEach((freq, i) => {
      const start = now + i * 0.115
      const osc = ctx.createOscillator()
      osc.type = 'sine'
      osc.frequency.setValueAtTime(freq, start)

      const harm = ctx.createOscillator()
      harm.type = 'triangle'
      harm.frequency.setValueAtTime(freq * 2, start)

      const gain = ctx.createGain()
      gain.gain.setValueAtTime(0.0001, start)
      gain.gain.linearRampToValueAtTime(0.09, start + 0.015)
      gain.gain.exponentialRampToValueAtTime(0.0001, start + 0.28)

      const hGain = ctx.createGain()
      hGain.gain.setValueAtTime(0.025, start)

      osc.connect(gain)
      harm.connect(hGain)
      hGain.connect(gain)
      gain.connect(ctx.destination)

      osc.start(start)
      harm.start(start)
      osc.stop(start + 0.3)
      harm.stop(start + 0.3)
    })
  }
}

export const soundEngine = new SoundEngineImpl()
