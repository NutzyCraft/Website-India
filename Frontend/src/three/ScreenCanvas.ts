import * as THREE from 'three'
import { STUDIO_WORKS, type StudioWork } from '../data/works'

const WIPE_COLORS = [
  '#7B9EFF',
  '#B890FF',
  '#FF786F',
  '#5EEAD4',
  '#F3F1EC',
  '#060609',
]

/**
 * HiDPI (1200x840) Live 60fps CRT Screen Renderer for the 3D NutzyCraft Computer
 * Clean editorial minimalism, volumetric aurora lighting, floating 3D mascot stage,
 * rich animated data scenes per work, and subtle organic CRT phosphor texture.
 */
export class ScreenCanvas {
  public readonly canvas: HTMLCanvasElement
  public readonly texture: THREE.CanvasTexture
  private ctx: CanvasRenderingContext2D
  private currentIndex = 0
  private previousIndex = 0
  private wipeProgress = 1
  private wipeSeed = 1
  private mascotCutoutImg: HTMLImageElement | null = null
  private mascot3dImg: HTMLImageElement | null = null
  private noiseCanvas: HTMLCanvasElement
  private frameAccum = 0

  constructor() {
    this.canvas = document.createElement('canvas')
    // Crisp high-res canvas with zero costly mipmap regeneration per frame
    this.canvas.width = 960
    this.canvas.height = 624
    const ctx = this.canvas.getContext('2d')
    if (!ctx) throw new Error('2D context unavailable for CRT screen')
    this.ctx = ctx

    this.texture = new THREE.CanvasTexture(this.canvas)
    this.texture.colorSpace = THREE.SRGBColorSpace
    this.texture.minFilter = THREE.LinearFilter
    this.texture.magFilter = THREE.LinearFilter
    this.texture.generateMipmaps = false
    this.texture.anisotropy = 4

    // Pre-generate subtle film/phosphor noise tile for tactile CRT depth
    this.noiseCanvas = this.createPhosphorNoiseTile()

    const imgCut = new Image()
    imgCut.crossOrigin = 'anonymous'
    imgCut.onload = () => {
      this.mascotCutoutImg = imgCut
    }
    imgCut.src = '/images/nutzy-mascot-transparent.png'

    const img3d = new Image()
    img3d.crossOrigin = 'anonymous'
    img3d.onload = () => {
      this.mascot3dImg = img3d
    }
    img3d.src = '/images/nutzy-3d-mascot.jpg'

    this.render(0, 0)
  }

  private createPhosphorNoiseTile(): HTMLCanvasElement {
    const c = document.createElement('canvas')
    c.width = 160
    c.height = 160
    const nctx = c.getContext('2d')!
    const img = nctx.createImageData(160, 160)
    for (let i = 0; i < img.data.length; i += 4) {
      const v = Math.random() > 0.5 ? 255 : 0
      img.data[i] = v
      img.data[i + 1] = v
      img.data[i + 2] = v
      img.data[i + 3] = Math.floor(Math.random() * 14)
    }
    nctx.putImageData(img, 0, 0)
    return c
  }

  public getCurrentIndex(): number {
    return this.currentIndex
  }

  public setSlide(nextIndex: number, animate = true): void {
    const wrapped =
      ((nextIndex % STUDIO_WORKS.length) + STUDIO_WORKS.length) %
      STUDIO_WORKS.length
    if (wrapped === this.currentIndex && animate) return
    this.previousIndex = this.currentIndex
    this.currentIndex = wrapped
    this.wipeSeed = Math.floor(Math.random() * 9999) + 1
    this.wipeProgress = animate ? 0 : 1
  }

  public render(time: number, dt: number): void {
    const { ctx, canvas } = this
    const w = canvas.width
    const h = canvas.height

    if (this.wipeProgress < 1) {
      this.wipeProgress = Math.min(1, this.wipeProgress + dt / 0.3)
    } else {
      // Throttle idle CRT redraws to ~24fps so GPU texture uploads stay feather-light!
      this.frameAccum += dt
      if (this.frameAccum < 0.042) return
      this.frameAccum = 0
    }

    // Scale virtual 1200x780 design coordinates cleanly onto 960x624 canvas
    ctx.save()
    ctx.scale(w / 1200, h / 780)
    const vw = 1200
    const vh = 780

    const activeWork =
      this.wipeProgress < 0.48
        ? STUDIO_WORKS[this.previousIndex]
        : STUDIO_WORKS[this.currentIndex]

    this.drawSlide(ctx, activeWork, vw, vh, time)

    // Colorful pixel-block wipe when switching works
    if (this.wipeProgress < 1) {
      this.drawPixelWipe(ctx, vw, vh, this.wipeProgress, this.wipeSeed)
    }

    // Subtle tactile CRT optical finish: fine scanlines + micro grain + soft refresh sweep + vignette
    this.drawCrtOptics(ctx, vw, vh, time)
    ctx.restore()

    this.texture.needsUpdate = true
  }

  private drawSlide(
    ctx: CanvasRenderingContext2D,
    work: StudioWork,
    w: number,
    h: number,
    time: number,
  ): void {
    // 1. Deep obsidian studio canvas
    ctx.fillStyle = '#050508'
    ctx.fillRect(0, 0, w, h)

    // 2. Breathing volumetric studio mesh aura
    const driftX = Math.sin(time * 0.65) * 42
    const driftY = Math.cos(time * 0.5) * 28

    const primaryGlow = ctx.createRadialGradient(
      w * 0.72 + driftX,
      h * 0.48 + driftY,
      20,
      w * 0.72 + driftX,
      h * 0.48 + driftY,
      w * 0.52,
    )
    primaryGlow.addColorStop(0, `${work.accent}36`)
    primaryGlow.addColorStop(0.45, `${work.secondaryAccent}1C`)
    primaryGlow.addColorStop(1, 'rgba(5, 5, 8, 0)')
    ctx.fillStyle = primaryGlow
    ctx.fillRect(0, 0, w, h)

    const warmGlow = ctx.createRadialGradient(
      w * 0.22 - driftX * 0.6,
      h * 0.85,
      10,
      w * 0.22 - driftX * 0.6,
      h * 0.85,
      w * 0.42,
    )
    warmGlow.addColorStop(0, 'rgba(255, 120, 111, 0.14)')
    warmGlow.addColorStop(0.6, 'rgba(90, 47, 196, 0.08)')
    warmGlow.addColorStop(1, 'rgba(5, 5, 8, 0)')
    ctx.fillStyle = warmGlow
    ctx.fillRect(0, 0, w, h)

    // 3. Delicate micro dot-matrix architectural background grid
    ctx.fillStyle = 'rgba(255, 255, 255, 0.055)'
    for (let y = 56; y < h - 40; y += 34) {
      for (let x = 56; x < w - 40; x += 34) {
        ctx.fillRect(x, y, 2, 2)
      }
    }

    // 4. Minimalist Top HUD Bar (clean, airy, zero clutter)
    const padX = 68
    const topY = 52
    const pulse = 0.6 + 0.4 * Math.sin(time * 3.2)

    // Live teal status indicator
    ctx.fillStyle = `rgba(94, 234, 212, ${pulse})`
    ctx.beginPath()
    ctx.arc(padX + 6, topY + 9, 5, 0, Math.PI * 2)
    ctx.fill()

    ctx.font = '500 20px "Geist Mono", monospace'
    ctx.fillStyle = 'rgba(243, 241, 236, 0.82)'
    ctx.textBaseline = 'top'
    ctx.fillText('NUTZYCRAFT.IN', padX + 24, topY)

    // Right: crisp channel pill
    ctx.textAlign = 'right'
    ctx.font = '500 20px "Geist Mono", monospace'
    ctx.fillStyle = work.accent
    ctx.fillText(`${work.index} / 0${STUDIO_WORKS.length}`, w - padX, topY)
    ctx.textAlign = 'left'

    // 5. Main Stage Content
    if (work.heroVisualType === 'mascot') {
      this.drawNutzyFlagshipSplash(ctx, w, h, time, padX)
    } else {
      this.drawProjectStage(ctx, work, w, h, time, padX)
    }

    // 6. Minimalist Bottom Action Strip
    const botY = h - 78
    ctx.fillStyle = 'rgba(255, 255, 255, 0.08)'
    ctx.fillRect(padX, botY - 22, w - padX * 2, 1)

    ctx.font = '400 18px "Geist Mono", monospace'
    ctx.fillStyle = 'rgba(243, 241, 236, 0.48)'
    ctx.fillText(
      work.heroVisualType === 'mascot'
        ? '← / →  EXPLORE WORKS'
        : work.deliverable,
      padX,
      botY + 4,
    )

    // Sleek glowing ENTER pill badge bottom-right
    const pillW = 216
    const pillH = 40
    const pillX = w - padX - pillW
    const pillY = botY - 6
    const enterAlpha = 0.14 + 0.08 * Math.sin(time * 3.5)

    ctx.fillStyle = `rgba(184, 144, 255, ${enterAlpha})`
    ctx.strokeStyle = 'rgba(184, 144, 255, 0.65)'
    ctx.lineWidth = 1.5
    this.roundRect(ctx, pillX, pillY, pillW, pillH, 20)
    ctx.fill()
    ctx.stroke()

    ctx.textAlign = 'center'
    ctx.font = '600 17px "Geist Mono", monospace'
    ctx.fillStyle = '#F3F1EC'
    ctx.fillText('PRESS ENTER ↵', pillX + pillW / 2, pillY + 11)
    ctx.textAlign = 'left'
  }

  /**
   * Slide 01: Clean, high-craft flagship visual for NutzyCraft India
   * Only 3 clean left-side typography elements + luminous 3D holographic mascot stage on the right!
   */
  private drawNutzyFlagshipSplash(
    ctx: CanvasRenderingContext2D,
    w: number,
    h: number,
    time: number,
    padX: number,
  ): void {
    // --- LEFT: Bold Uncluttered Editorial Typography ---
    // Small refined eyebrow chip
    ctx.fillStyle = 'rgba(94, 234, 212, 0.12)'
    ctx.strokeStyle = 'rgba(94, 234, 212, 0.4)'
    ctx.lineWidth = 1.2
    this.roundRect(ctx, padX, 154, 186, 36, 18)
    ctx.fill()
    ctx.stroke()

    ctx.font = '600 15px "Geist Mono", monospace'
    ctx.fillStyle = '#5EEAD4'
    ctx.fillText('INDIA BRANCH', padX + 26, 164)

    // Monumental crisp two-line display wordmark
    ctx.font = '600 94px "Geist", sans-serif'
    ctx.fillStyle = '#FFFFFF'
    ctx.fillText('NutzyCraft', padX - 3, 212)

    const accentGrad = ctx.createLinearGradient(padX, 315, padX + 360, 395)
    accentGrad.addColorStop(0, '#5EEAD4')
    accentGrad.addColorStop(0.55, '#B890FF')
    accentGrad.addColorStop(1, '#FF786F')
    ctx.fillStyle = accentGrad
    ctx.fillText('Studio.', padX - 3, 310)

    // Single refined studio tagline
    ctx.font = '400 28px "Geist", sans-serif'
    ctx.fillStyle = 'rgba(243, 241, 236, 0.72)'
    ctx.fillText('Design craft meets full-stack IT.', padX, 434)

    // Clean sleek proof glass pill (100+ projects · 10+ countries · ₹3.5K+)
    const statY = 508
    ctx.fillStyle = 'rgba(255, 255, 255, 0.045)'
    ctx.strokeStyle = 'rgba(255, 255, 255, 0.12)'
    ctx.lineWidth = 1.2
    this.roundRect(ctx, padX, statY, 476, 62, 16)
    ctx.fill()
    ctx.stroke()

    const stats = [
      { val: '100+', label: 'PROJECTS', color: '#5EEAD4' },
      { val: '10+', label: 'COUNTRIES', color: '#B890FF' },
      { val: '₹3.5K+', label: 'WEBSITES', color: '#FF786F' },
    ]
    stats.forEach((st, i) => {
      const sx = padX + 24 + i * 154
      if (i > 0) {
        ctx.fillStyle = 'rgba(255, 255, 255, 0.1)'
        ctx.fillRect(sx - 18, statY + 14, 1, 34)
      }
      ctx.font = '600 22px "Geist", sans-serif'
      ctx.fillStyle = st.color
      ctx.fillText(st.val, sx, statY + 10)
      ctx.font = '500 12px "Geist Mono", monospace'
      ctx.fillStyle = 'rgba(243, 241, 236, 0.55)'
      ctx.fillText(st.label, sx, statY + 37)
    })

    // --- RIGHT: Luminous 3D Glass Stage + Floating Nutzy Mascot ---
    const cx = w * 0.74
    const cy = h * 0.48
    const stageR = 205

    // Volumetric glow bloom behind Nutzy
    const halo = ctx.createRadialGradient(cx, cy, 24, cx, cy, stageR + 40)
    halo.addColorStop(0, 'rgba(94, 234, 212, 0.34)')
    halo.addColorStop(0.42, 'rgba(184, 144, 255, 0.22)')
    halo.addColorStop(0.75, 'rgba(255, 120, 111, 0.08)')
    halo.addColorStop(1, 'rgba(5, 5, 8, 0)')
    ctx.fillStyle = halo
    ctx.beginPath()
    ctx.arc(cx, cy, stageR + 40, 0, Math.PI * 2)
    ctx.fill()

    // Soft glass portal disc behind mascot
    const discGrad = ctx.createLinearGradient(cx - stageR, cy - stageR, cx + stageR, cy + stageR)
    discGrad.addColorStop(0, 'rgba(255, 255, 255, 0.08)')
    discGrad.addColorStop(0.5, 'rgba(255, 255, 255, 0.02)')
    discGrad.addColorStop(1, 'rgba(184, 144, 255, 0.09)')
    ctx.fillStyle = discGrad
    ctx.strokeStyle = 'rgba(255, 255, 255, 0.14)'
    ctx.lineWidth = 1.6
    ctx.beginPath()
    ctx.arc(cx, cy, stageR - 14, 0, Math.PI * 2)
    ctx.fill()
    ctx.stroke()

    // Precision animated outer arc rings (sleek Apple/HUD style, not rough dashed line)
    ctx.save()
    ctx.translate(cx, cy)
    ctx.rotate(time * 0.28)
    ctx.strokeStyle = 'rgba(94, 234, 212, 0.55)'
    ctx.lineWidth = 2.5
    ctx.beginPath()
    ctx.arc(0, 0, stageR + 4, 0, Math.PI * 0.55)
    ctx.stroke()

    ctx.strokeStyle = 'rgba(184, 144, 255, 0.55)'
    ctx.beginPath()
    ctx.arc(0, 0, stageR + 4, Math.PI, Math.PI * 1.62)
    ctx.stroke()
    ctx.restore()

    // Subtle floating ground contact shadow beneath Nutzy
    const bob = Math.sin(time * 2.2) * 11
    const shadowScale = 1 - bob * 0.008
    const floorShadow = ctx.createRadialGradient(
      cx,
      cy + 148,
      4,
      cx,
      cy + 148,
      92 * shadowScale,
    )
    floorShadow.addColorStop(0, 'rgba(0, 0, 0, 0.72)')
    floorShadow.addColorStop(1, 'rgba(0, 0, 0, 0)')
    ctx.fillStyle = floorShadow
    ctx.beginPath()
    ctx.ellipse(cx, cy + 148, 92 * shadowScale, 20 * shadowScale, 0, 0, Math.PI * 2)
    ctx.fill()

    // Crisp Floating Nutzy Mascot (uses transparent cutout with crisp soft glow)
    if (this.mascotCutoutImg) {
      const sz = 318
      ctx.save()
      ctx.shadowColor = 'rgba(94, 234, 212, 0.26)'
      ctx.shadowBlur = 32
      ctx.drawImage(
        this.mascotCutoutImg,
        cx - sz / 2,
        cy - sz / 2 - 12 + bob,
        sz,
        sz,
      )
      ctx.restore()
    } else if (this.mascot3dImg) {
      const sz = 326
      ctx.save()
      ctx.beginPath()
      ctx.arc(cx, cy + bob, stageR - 20, 0, Math.PI * 2)
      ctx.clip()
      ctx.drawImage(this.mascot3dImg, cx - sz / 2, cy - sz / 2 + bob, sz, sz)
      ctx.restore()
    }

    // Two delicate floating orbiting light bokeh sparks
    const orb1X = cx + Math.cos(time * 0.9) * (stageR + 14)
    const orb1Y = cy + Math.sin(time * 0.9) * (stageR + 14)
    ctx.fillStyle = '#5EEAD4'
    ctx.beginPath()
    ctx.arc(orb1X, orb1Y, 4.5, 0, Math.PI * 2)
    ctx.fill()

    const orb2X = cx + Math.cos(time * 0.9 + Math.PI) * (stageR + 14)
    const orb2Y = cy + Math.sin(time * 0.9 + Math.PI) * (stageR + 14)
    ctx.fillStyle = '#FF786F'
    ctx.beginPath()
    ctx.arc(orb2X, orb2Y, 4.5, 0, Math.PI * 2)
    ctx.fill()
  }

  /**
   * Slides 02–07: HiDPI Studio Project Previews
   */
  private drawProjectStage(
    ctx: CanvasRenderingContext2D,
    work: StudioWork,
    w: number,
    h: number,
    time: number,
    padX: number,
  ): void {
    // Crisp Header Area
    ctx.font = '500 16px "Geist Mono", monospace'
    ctx.fillStyle = work.accent
    ctx.fillText(work.category, padX, 114)

    ctx.font = '600 66px "Geist", sans-serif'
    ctx.fillStyle = '#FFFFFF'
    ctx.fillText(work.title, padX - 2, 144)

    ctx.font = '400 28px "Geist", sans-serif'
    ctx.fillStyle = 'rgba(243, 241, 236, 0.72)'
    ctx.fillText(work.tagline, padX, 224)

    // Frosted Dark-Glass Interactive Stage Frame
    const gx = padX
    const gy = 286
    const gw = w - padX * 2
    const gh = h - 404

    const cardGrad = ctx.createLinearGradient(gx, gy, gx, gy + gh)
    cardGrad.addColorStop(0, 'rgba(255, 255, 255, 0.055)')
    cardGrad.addColorStop(1, 'rgba(255, 255, 255, 0.015)')
    ctx.fillStyle = cardGrad
    ctx.strokeStyle = 'rgba(255, 255, 255, 0.12)'
    ctx.lineWidth = 1.5
    this.roundRect(ctx, gx, gy, gw, gh, 22)
    ctx.fill()
    ctx.stroke()

    if (work.heroVisualType === 'keyrow') {
      // Glowing 4x10 tactile keycap matrix with traveling warm light wave
      const rows = 4
      const cols = 10
      const pX = 44
      const pY = 38
      const gap = 12
      const cw = (gw - pX * 2 - gap * (cols - 1)) / cols
      const ch = (gh - pY * 2 - gap * (rows - 1)) / rows
      const activeRow = Math.floor(time * 0.9) % rows

      for (let r = 0; r < rows; r++) {
        for (let c = 0; c < cols; c++) {
          const x = gx + pX + c * (cw + gap)
          const y = gy + pY + r * (ch + gap)
          const isLit = r === activeRow
          const wave = isLit ? 0.65 + 0.35 * Math.sin(time * 5.2 - c * 0.45) : 1

          ctx.save()
          if (isLit) {
            ctx.shadowColor = 'rgba(255, 152, 56, 0.65)'
            ctx.shadowBlur = 18
          }
          ctx.fillStyle = isLit
            ? `rgba(255, 156, 62, ${wave})`
            : 'rgba(255, 255, 255, 0.055)'
          ctx.strokeStyle = isLit
            ? 'rgba(255, 225, 185, 0.95)'
            : 'rgba(255, 255, 255, 0.11)'
          ctx.lineWidth = 1.4
          this.roundRect(ctx, x, y, cw, ch, 9)
          ctx.fill()
          ctx.stroke()
          ctx.restore()
        }
      }
      return
    }

    if (work.heroVisualType === 'ledger') {
      // Smooth luminous multi-series financial bars + glowing trend line
      const bars = 20
      const pX = 48
      const gap = 12
      const bw = (gw - pX * 2 - gap * (bars - 1)) / bars
      for (let i = 0; i < bars; i++) {
        const val = 0.25 + 0.62 * (0.5 + 0.5 * Math.sin(time * 1.9 + i * 0.42))
        const bh = (gh - 82) * val
        const x = gx + pX + i * (bw + gap)
        const y = gy + gh - 38 - bh
        const barGrad = ctx.createLinearGradient(x, y, x, gy + gh - 38)
        const col = i % 3 === 0 ? '#FF786F' : i % 3 === 1 ? '#7B9EFF' : '#5EEAD4'
        barGrad.addColorStop(0, col)
        barGrad.addColorStop(1, 'rgba(255,255,255,0.06)')
        ctx.fillStyle = barGrad
        this.roundRect(ctx, x, y, bw, bh, 6)
        ctx.fill()
      }
      return
    }

    if (work.heroVisualType === 'telemetry') {
      // Smooth glowing spline + live valuation scanner beam
      const pX = 44
      ctx.strokeStyle = 'rgba(255, 255, 255, 0.06)'
      ctx.lineWidth = 1
      for (let i = 1; i <= 4; i++) {
        const y = gy + (gh / 5) * i
        ctx.beginPath()
        ctx.moveTo(gx + pX, y)
        ctx.lineTo(gx + gw - pX, y)
        ctx.stroke()
      }

      ctx.save()
      ctx.shadowColor = work.accent
      ctx.shadowBlur = 16
      ctx.strokeStyle = work.accent
      ctx.lineWidth = 4
      ctx.beginPath()
      for (let i = 0; i <= 72; i++) {
        const t = i / 72
        const px = gx + pX + t * (gw - pX * 2)
        const py =
          gy +
          gh * 0.54 -
          Math.sin(t * 5.2 + time * 1.6) * (gh * 0.23) -
          Math.cos(t * 9.5 - time) * 18
        if (i === 0) ctx.moveTo(px, py)
        else ctx.lineTo(px, py)
      }
      ctx.stroke()
      ctx.restore()

      const scanX = gx + pX + ((time * 180) % (gw - pX * 2))
      ctx.strokeStyle = '#FF786F'
      ctx.lineWidth = 2.5
      ctx.beginPath()
      ctx.moveTo(scanX, gy + 24)
      ctx.lineTo(scanX, gy + gh - 24)
      ctx.stroke()
      return
    }

    // Elegant glowing node network for Pharmacy / Transit / Greenwave
    const nodes = 7
    const pX = 76
    const step = (gw - pX * 2) / (nodes - 1)
    ctx.strokeStyle = `${work.accent}55`
    ctx.lineWidth = 3
    ctx.beginPath()
    for (let i = 0; i < nodes; i++) {
      const nx = gx + pX + i * step
      const ny = gy + gh * 0.5 + Math.sin(time * 1.8 + i * 0.85) * (gh * 0.22)
      if (i === 0) ctx.moveTo(nx, ny)
      else ctx.lineTo(nx, ny)
    }
    ctx.stroke()

    for (let i = 0; i < nodes; i++) {
      const nx = gx + pX + i * step
      const ny = gy + gh * 0.5 + Math.sin(time * 1.8 + i * 0.85) * (gh * 0.22)
      const active = Math.floor(time * 2.1) % nodes === i
      ctx.save()
      if (active) {
        ctx.shadowColor = work.accent
        ctx.shadowBlur = 24
      }
      ctx.fillStyle = active ? '#FFFFFF' : work.accent
      ctx.beginPath()
      ctx.arc(nx, ny, active ? 14 : 9, 0, Math.PI * 2)
      ctx.fill()
      if (active) {
        ctx.strokeStyle = `${work.accent}99`
        ctx.lineWidth = 3
        ctx.beginPath()
        ctx.arc(nx, ny, 28, 0, Math.PI * 2)
        ctx.stroke()
      }
      ctx.restore()
    }
  }

  private drawCrtOptics(
    ctx: CanvasRenderingContext2D,
    w: number,
    h: number,
    time: number,
  ): void {
    // 1. Subtle animated CRT micro-grain phosphor texture
    const pattern = ctx.createPattern(this.noiseCanvas, 'repeat')
    if (pattern) {
      ctx.save()
      const jitterX = Math.floor(Math.sin(time * 41) * 40)
      const jitterY = Math.floor(Math.cos(time * 53) * 40)
      ctx.translate(jitterX, jitterY)
      ctx.fillStyle = pattern
      ctx.fillRect(-jitterX, -jitterY, w, h)
      ctx.restore()
    }

    // 2. Ultra-fine horizontal scanlines
    ctx.fillStyle = 'rgba(0, 0, 0, 0.14)'
    for (let y = 0; y < h; y += 5) {
      ctx.fillRect(0, y, w, 1.5)
    }

    // 3. Soft vertical luminance refresh sweep
    const sweepY = ((time * 95) % (h + 160)) - 80
    const sweepGrad = ctx.createLinearGradient(0, sweepY - 46, 0, sweepY + 46)
    sweepGrad.addColorStop(0, 'rgba(255,255,255,0)')
    sweepGrad.addColorStop(0.5, 'rgba(255,255,255,0.038)')
    sweepGrad.addColorStop(1, 'rgba(255,255,255,0)')
    ctx.fillStyle = sweepGrad
    ctx.fillRect(0, sweepY - 46, w, 92)

    // 4. Deep cinema CRT corner vignette
    const vig = ctx.createRadialGradient(
      w * 0.5,
      h * 0.5,
      w * 0.34,
      w * 0.5,
      h * 0.5,
      w * 0.68,
    )
    vig.addColorStop(0, 'rgba(0,0,0,0)')
    vig.addColorStop(1, 'rgba(0,0,0,0.46)')
    ctx.fillStyle = vig
    ctx.fillRect(0, 0, w, h)
  }

  private drawPixelWipe(
    ctx: CanvasRenderingContext2D,
    w: number,
    h: number,
    progress: number,
    seed: number,
  ): void {
    const cols = 16
    const rows = 10
    const cw = Math.ceil(w / cols)
    const ch = Math.ceil(h / rows)

    for (let r = 0; r < rows; r++) {
      for (let c = 0; c < cols; c++) {
        const hash = Math.abs(Math.sin((c * 12.9898 + r * 78.233 + seed) * 43758.5453)) % 1
        const cellStart = (c / cols) * 0.45 + hash * 0.22
        const cellEnd = cellStart + 0.35
        if (progress >= cellStart && progress <= cellEnd) {
          const colorIdx = Math.floor(hash * WIPE_COLORS.length) % WIPE_COLORS.length
          ctx.fillStyle = WIPE_COLORS[colorIdx]
          ctx.fillRect(c * cw, r * ch, cw + 1, ch + 1)
        }
      }
    }
  }

  private roundRect(
    ctx: CanvasRenderingContext2D,
    x: number,
    y: number,
    w: number,
    h: number,
    r: number,
  ): void {
    ctx.beginPath()
    ctx.moveTo(x + r, y)
    ctx.arcTo(x + w, y, x + w, y + h, r)
    ctx.arcTo(x + w, y + h, x, y + h, r)
    ctx.arcTo(x, y + h, x, y, r)
    ctx.arcTo(x, y, x + w, y, r)
    ctx.closePath()
  }

  public dispose(): void {
    this.texture.dispose()
  }
}
