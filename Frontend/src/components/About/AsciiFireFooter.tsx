import { useEffect, useRef } from 'react'
import { Flame } from 'lucide-react'
import { IndianToranDivider, LotusGlyph, TirangaHairline } from '../IndianMotifs'
import { openEasterEggVault, triggerIndianEasterEgg } from '../IndiaEasterEggs'
import { useLanguage } from '../../i18n/LanguageContext'

interface AsciiFireFooterProps {
  reducedMotion: boolean
  onOpenProject: () => void
  onOpenLibrary: () => void
  onNavigatePath?: (path: string) => void
}

const FIRE_CHARS = ' .:-=+*#%@'
const FIRE_COLORS = [
  '#261054',
  '#431C8E',
  '#5A2FC4',
  '#7D4CE0',
  '#9D6BFF',
  '#B890FF',
  '#D4B8FF',
  '#EAE0FF',
  '#FFFFFF',
  '#FFFFFF',
]

/**
 * Section 7: High-Contrast Illuminated Purple ASCII Fire Footer
 * Features blazing full-height ASCII flames inside `nutzycraft`, crisp glowing white outline,
 * subtle animated specular gleam across the letterforms, and interactive cursor flame stoking.
 */
export function AsciiFireFooter({
  reducedMotion,
  onOpenProject,
  onOpenLibrary,
  onNavigatePath,
}: AsciiFireFooterProps) {
  const footerRef = useRef<HTMLElement>(null)
  const stageRef = useRef<HTMLDivElement>(null)
  const wordmarkWrapRef = useRef<HTMLDivElement>(null)
  const eyebrowRef = useRef<HTMLDivElement>(null)
  const auraRef = useRef<HTMLDivElement>(null)
  const canvasRef = useRef<HTMLCanvasElement>(null)
  const inViewRef = useRef(false)
  const { t } = useLanguage()

  // Track footer viewport visibility so ALL footer animations sleep when off-screen!
  useEffect(() => {
    const el = footerRef.current
    if (!el) return
    const io = new IntersectionObserver(
      (entries) => {
        inViewRef.current = Boolean(entries[0]?.isIntersecting)
      },
      { rootMargin: '220px' },
    )
    io.observe(el)
    return () => io.disconnect()
  }, [])

  // Direct 1:1 scroll-linked small-to-monumental expansion (PhonePe QR-style growth)
  // Anchored near top-center so `nutzycraft` enters visibly tiny right at the bottom edge
  // and expands continuously to 100% full width as you scroll down (and shrinks smoothly back up).
  useEffect(() => {
    const stageEl = stageRef.current
    const footerEl = footerRef.current
    const wrapEl = wordmarkWrapRef.current
    if (!stageEl || !footerEl || !wrapEl) return

    if (reducedMotion) {
      wrapEl.style.transform = 'translate3d(0, 0, 0) scale(1)'
      wrapEl.style.opacity = '1'
      if (eyebrowRef.current) {
        eyebrowRef.current.style.transform = 'translate3d(0, 0, 0) scale(1)'
        eyebrowRef.current.style.opacity = '0.55'
      }
      if (auraRef.current) {
        auraRef.current.style.transform = 'scale(1)'
        auraRef.current.style.opacity = '0.9'
      }
      return
    }

    const computeTarget = () => {
      const stageRect = stageEl.getBoundingClientRect()
      const footerRect = footerEl.getBoundingClientRect()
      const vh = window.innerHeight
      // Travel from the exact moment the wordmark stage peeks in at the bottom of the viewport
      // until the footer reaches the bottom of the page.
      const distToFooterBottom = Math.max(180, footerRect.bottom - stageRect.top)
      const effectiveSpan = Math.min(distToFooterBottom, vh * 0.86)
      const finishMargin = Math.min(34, effectiveSpan * 0.08)
      const travel = Math.max(130, effectiveSpan - finishMargin)
      const entered = vh - stageRect.top
      return Math.max(0, Math.min(1, entered / travel))
    }

    let rafId = 0
    let smoothT = computeTarget()
    let lastApplied = -1

    const applyVisuals = (t: number) => {
      // Gentle linear + smoothstep blend so growth stays super visible across the entire scroll
      const smoothstep = t * t * (3 - 2 * t)
      const p = t * 0.65 + smoothstep * 0.35

      const scale = 0.30 + p * 0.70 // 30% small peeking in -> 100% full monumental scale
      const ty = (1 - p) * 18
      const opacity = 0.32 + p * 0.68

      wrapEl.style.transform = `translate3d(0, ${ty.toFixed(2)}px, 0) scale(${scale.toFixed(4)})`
      wrapEl.style.opacity = opacity.toFixed(3)

      if (eyebrowRef.current) {
        const eScale = 0.76 + p * 0.24
        const eY = (1 - p) * 14
        const eOpacity = 0.14 + p * 0.46
        eyebrowRef.current.style.transform = `translate3d(0, ${eY.toFixed(2)}px, 0) scale(${eScale.toFixed(4)})`
        eyebrowRef.current.style.opacity = eOpacity.toFixed(3)
      }

      if (auraRef.current) {
        const aScale = 0.36 + p * 0.68
        const aOpacity = 0.14 + p * 0.86
        auraRef.current.style.transform = `scale(${aScale.toFixed(4)})`
        auraRef.current.style.opacity = aOpacity.toFixed(3)
      }
    }

    // Apply immediately on mount so there is zero flash of full-scale text before shrinking
    applyVisuals(smoothT)
    lastApplied = smoothT

    const update = () => {
      rafId = requestAnimationFrame(update)
      if (!inViewRef.current) return

      const target = computeTarget()
      const delta = target - smoothT

      if (Math.abs(delta) < 0.0006) {
        if (Math.abs(target - lastApplied) >= 0.0004) {
          smoothT = target
          applyVisuals(smoothT)
          lastApplied = smoothT
        }
        return
      }

      // Snappy 0.22 damping tracks scroll nearly 1:1 while smoothing wheel steps
      smoothT += delta * 0.22
      applyVisuals(smoothT)
      lastApplied = smoothT
    }

    rafId = requestAnimationFrame(update)
    return () => cancelAnimationFrame(rafId)
  }, [reducedMotion])

  useEffect(() => {
    const canvas = canvasRef.current
    const stageEl = stageRef.current
    if (!canvas || !stageEl) return
    const ctx = canvas.getContext('2d')
    if (!ctx) return

    let rafId = 0
    let cols = 104
    let rows = 26
    let fireBuffer = new Uint8Array(cols * rows)
    let pointerCol = -1
    let pointerRow = -1
    let logicalW = 1000
    let logicalH = 300

    const initGrid = () => {
      // Measure UNSCALED stage dimensions so canvas is ALWAYS crisp Retina 100% resolution
      // even when wordmarkWrapRef is scaled down to 0.30x!
      logicalW = Math.max(280, stageEl.clientWidth || 1000)
      logicalH = Math.max(120, stageEl.clientHeight || 260)
      const dpr = Math.min(window.devicePixelRatio || 1, 2)
      canvas.width = Math.round(logicalW * dpr)
      canvas.height = Math.round(logicalH * dpr)
      ctx.setTransform(dpr, 0, 0, dpr, 0, 0)

      cols = Math.max(60, Math.floor(logicalW / 10))
      rows = Math.max(18, Math.floor(logicalH / 13))
      fireBuffer = new Uint8Array(cols * rows)
      const maxHeat = FIRE_CHARS.length - 1

      // Seed strong base heat across bottom 2 rows so flame reaches full letter height
      for (let x = 0; x < cols; x++) {
        fireBuffer[(rows - 1) * cols + x] = maxHeat
        fireBuffer[(rows - 2) * cols + x] = maxHeat - 1
      }
      for (let step = 0; step < 38; step++) {
        stepFire()
      }
    }

    const stepFire = () => {
      const maxHeat = FIRE_CHARS.length - 1
      for (let x = 0; x < cols; x++) {
        fireBuffer[(rows - 1) * cols + x] =
          Math.random() < 0.08 ? maxHeat - 1 : maxHeat
      }

      // Interactive mouse heat boost directly inside letterforms!
      if (pointerCol >= 0 && pointerRow >= 0) {
        for (let dy = -2; dy <= 2; dy++) {
          for (let dx = -3; dx <= 3; dx++) {
            const nx = pointerCol + dx
            const ny = pointerRow + dy
            if (nx >= 0 && nx < cols && ny >= 0 && ny < rows) {
              fireBuffer[ny * cols + nx] = maxHeat
            }
          }
        }
      }

      for (let y = 1; y < rows; y++) {
        for (let x = 0; x < cols; x++) {
          const src = y * cols + x
          const heat = fireBuffer[src]
          // Gentle cooling so bright flames fill the ENTIRE height of every letter
          const decay = Math.random() < 0.34 ? 1 : 0
          const wind = Math.floor(Math.random() * 3) - 1
          const dstX = Math.max(0, Math.min(cols - 1, x + wind))
          const dst = (y - 1) * cols + dstX
          fireBuffer[dst] = Math.max(1, heat - decay)
        }
      }
    }

    const drawFrame = (timeSec: number) => {
      const w = logicalW
      const h = logicalH
      ctx.clearRect(0, 0, w, h)

      // Fit `nutzycraft` cleanly within 93% width & 80% height
      const testSize = 200
      ctx.font = `600 ${testSize}px "Geist", sans-serif`
      const measured = ctx.measureText('nutzycraft').width
      const fontSize = Math.min(((w * 0.93) / measured) * testSize, h * 0.8)
      const cx = w * 0.5
      const cy = h * 0.52

      // 1. Rich glowing purple base fill inside the wordmark (ensures 100% instant visibility!)
      const innerBg = ctx.createLinearGradient(0, cy - fontSize * 0.45, 0, cy + fontSize * 0.45)
      innerBg.addColorStop(0, 'rgba(90, 47, 196, 0.32)')
      innerBg.addColorStop(0.55, 'rgba(138, 92, 246, 0.42)')
      innerBg.addColorStop(1, 'rgba(184, 144, 255, 0.55)')

      ctx.save()
      ctx.fillStyle = innerBg
      ctx.fillRect(0, 0, w, h)

      // 2. Draw blazing high-contrast ASCII fire glyphs
      const cellW = w / cols
      const cellH = h / rows
      ctx.font = `600 ${Math.max(11, Math.floor(cellH * 0.96))}px "Geist Mono", monospace`
      ctx.textBaseline = 'top'

      for (let y = 0; y < rows; y++) {
        for (let x = 0; x < cols; x++) {
          const heat = fireBuffer[y * cols + x]
          if (heat <= 0) continue
          ctx.fillStyle = FIRE_COLORS[heat]
          ctx.fillText(FIRE_CHARS[heat], x * cellW, y * cellH)
        }
      }

      // 3. Stencil-clip the glowing interior + ASCII flames into `nutzycraft`
      ctx.globalCompositeOperation = 'destination-in'
      ctx.font = `600 ${fontSize}px "Geist", sans-serif`
      ctx.textAlign = 'center'
      ctx.textBaseline = 'middle'
      ctx.fillStyle = '#FFFFFF'
      ctx.fillText('nutzycraft', cx, cy)
      ctx.restore()

      // 4. Seamless edge-free ambient outer neon halo behind the wordmark (zero box edges!)
      ctx.save()
      ctx.globalCompositeOperation = 'destination-over'
      const haloR = Math.min(w * 0.44, h * 0.49)
      ctx.save()
      ctx.translate(cx, cy)
      ctx.scale((w * 0.46) / haloR, (h * 0.46) / haloR)
      const halo = ctx.createRadialGradient(0, 0, haloR * 0.08, 0, 0, haloR)
      halo.addColorStop(0, 'rgba(138, 86, 255, 0.26)')
      halo.addColorStop(0.55, 'rgba(90, 47, 196, 0.1)')
      halo.addColorStop(1, 'rgba(0, 0, 0, 0)')
      ctx.fillStyle = halo
      ctx.beginPath()
      ctx.arc(0, 0, haloR, 0, Math.PI * 2)
      ctx.fill()
      ctx.restore()
      ctx.restore()

      // 5. Crisp Luminous White Outline + Animated Sweeping Specular Gleam!
      ctx.save()
      ctx.font = `600 ${fontSize}px "Geist", sans-serif`
      ctx.textAlign = 'center'
      ctx.textBaseline = 'middle'

      // Soft neon bloom stroke
      ctx.shadowColor = 'rgba(184, 144, 255, 0.85)'
      ctx.shadowBlur = 18
      ctx.strokeStyle = 'rgba(255, 255, 255, 0.88)'
      ctx.lineWidth = Math.max(1.8, fontSize * 0.011)
      ctx.strokeText('nutzycraft', cx, cy)

      // Sweeping bright white/cyan glass-sheen highlight traveling across the outline
      if (!reducedMotion) {
        const sweepX = ((timeSec * 0.26) % 1.6 - 0.3) * w
        const sheen = ctx.createLinearGradient(sweepX - 180, 0, sweepX + 180, 0)
        sheen.addColorStop(0, 'rgba(255,255,255,0)')
        sheen.addColorStop(0.45, 'rgba(94,234,212,0.95)')
        sheen.addColorStop(0.55, 'rgba(255,255,255,1)')
        sheen.addColorStop(1, 'rgba(255,255,255,0)')
        ctx.shadowColor = '#5EEAD4'
        ctx.shadowBlur = 22
        ctx.strokeStyle = sheen
        ctx.lineWidth = Math.max(2.4, fontSize * 0.015)
        ctx.strokeText('nutzycraft', cx, cy)
      }
      ctx.restore()
    }

    const onPointerMove = (e: PointerEvent) => {
      const rect = canvas.getBoundingClientRect()
      const nx = (e.clientX - rect.left) / rect.width
      const ny = (e.clientY - rect.top) / rect.height
      pointerCol = Math.floor(nx * cols)
      pointerRow = Math.floor(ny * rows)
    }

    const onPointerLeave = () => {
      pointerCol = -1
      pointerRow = -1
    }

    let disposed = false
    initGrid()
    drawFrame(0)

    const onResize = () => {
      initGrid()
      drawFrame(0)
    }

    if ('fonts' in document) {
      document.fonts.ready.then(() => {
        if (!disposed) drawFrame(0)
      })
    }

    let lastTick = 0
    const startTime = performance.now()
    const loop = (now: number) => {
      rafId = requestAnimationFrame(loop)
      // Pause ASCII canvas completely when footer is off-screen (0% CPU!)
      if (!inViewRef.current) return
      if (now - lastTick < 48) return
      lastTick = now
      stepFire()
      drawFrame((now - startTime) * 0.001)
    }

    if (!reducedMotion) {
      rafId = requestAnimationFrame(loop)
    }

    canvas.addEventListener('pointermove', onPointerMove)
    canvas.addEventListener('pointerleave', onPointerLeave)
    window.addEventListener('resize', onResize)
    return () => {
      disposed = true
      cancelAnimationFrame(rafId)
      canvas.removeEventListener('pointermove', onPointerMove)
      canvas.removeEventListener('pointerleave', onPointerLeave)
      window.removeEventListener('resize', onResize)
    }
  }, [reducedMotion])

  return (
    <footer
      ref={footerRef}
      className="relative w-full bg-[#000000] text-[#F3F1EC] pt-12 sm:pt-16 pb-20 sm:pb-10 px-4 sm:px-10 overflow-x-clip"
    >
      {/* Top Footer Metadata & Links — rock-steady contrast while wordmark below expands */}
      <div className="max-w-6xl mx-auto grid grid-cols-2 sm:grid-cols-4 gap-6 sm:gap-8 pb-10 sm:pb-14 border-b border-white/15">
        <div className="col-span-2 sm:col-span-1 space-y-3">
          <div className="flex items-center gap-3">
            <div className="h-12 w-12 rounded-xl bg-white/5 border border-[#5EEAD4]/35 p-1 flex items-center justify-center shrink-0">
              <img
                src="/images/nutzy-mascot-transparent.png"
                alt="NutzyCraft India Mascot"
                className="h-full w-full object-contain"
              />
            </div>
            <div>
              <div className="font-semibold tracking-tight text-base text-[#F3F1EC]">
                NutzyCraft <span className="font-pixel text-xs text-[#5EEAD4]">IN</span>
              </div>
              <div className="font-mono text-[10px] text-zinc-400">
                PAINTBRUSH + WRENCH
              </div>
            </div>
          </div>
          <p className="font-mono text-[11px] text-zinc-400 leading-relaxed">
            {t(
              'IT SYSTEMS THAT GLOW ON EVERY SCREEN. NEW INDIA ENGINEERING BRANCH OF NUTZYCRAFT.',
              'हर स्क्रीन पर चमकने वाले आधुनिक IT सिस्टम। नट्ज़ीक्राफ्ट की नई भारतीय इंजीनियरिंग शाखा।',
            )}
          </p>
        </div>

        <div className="space-y-2.5">
          <h4 className="font-mono text-[10px] uppercase tracking-[0.2em] text-zinc-500">
            {t('PAGES', 'पेज')}
          </h4>
          <ul className="space-y-1.5 text-sm text-zinc-300">
            <li>
              <button
                type="button"
                onClick={() =>
                  onNavigatePath
                    ? onNavigatePath('/')
                    : window.scrollTo({ top: 0, behavior: 'smooth' })
                }
                className="hover:text-[#B890FF] cursor-pointer"
              >
                {t('Home (3D Studio)', 'होम (3D स्टूडियो)')}
              </button>
            </li>
            <li>
              <button
                type="button"
                onClick={() => onNavigatePath?.('/about')}
                className="hover:text-[#B890FF] cursor-pointer"
              >
                {t('About NutzyCraft India', 'नट्ज़ीक्राफ्ट इंडिया परिचय')}
              </button>
            </li>
            <li>
              <button
                type="button"
                onClick={() => onNavigatePath?.('/services')}
                className="hover:text-[#5EEAD4] cursor-pointer"
              >
                {t('All Services (09)', 'सभी सेवाएं (09)')}
              </button>
            </li>
            <li>
              <button
                type="button"
                onClick={() => onNavigatePath?.('/work')}
                className="hover:text-[#5EEAD4] cursor-pointer"
              >
                {t('Completed Work (07)', 'पूर्ण प्रोजेक्ट्स (07)')}
              </button>
            </li>
            <li>
              <button
                type="button"
                onClick={() => onNavigatePath?.('/careers')}
                className="hover:text-[#FF786F] cursor-pointer"
              >
                {t('Careers in India', 'करियर (भारत)')}
              </button>
            </li>
            <li>
              <button
                type="button"
                onClick={onOpenLibrary}
                className="hover:text-[#B890FF] cursor-pointer"
              >
                {t('Curved CRT Library ↵', 'CRT लाइब्रेरी ↵')}
              </button>
            </li>
          </ul>
        </div>

        <div className="space-y-2.5 min-w-0">
          <h4 className="font-mono text-[10px] uppercase tracking-[0.2em] text-zinc-500">
            {t('BRANCHES', 'शाखाएं')}
          </h4>
          <ul className="space-y-1.5 text-xs sm:text-sm text-zinc-300 break-words">
            <li>{t('India Branch · Bhopal, MP & Remote', 'भारत शाखा · भोपाल (म.प्र.) और रिमोट')}</li>
            <li>
              <a
                href="https://www.nutzycraft.com/"
                target="_blank"
                rel="noreferrer"
                className="hover:text-[#7B9EFF]"
              >
                {t('Sri Lanka HQ (nutzycraft.com) ↗', 'श्रीलंका मुख्यालय (nutzycraft.com) ↗')}
              </a>
            </li>
            <li className="font-mono text-xs text-zinc-500">MON–SAT · IST 9:30–19:00</li>
          </ul>
        </div>

        <div className="space-y-2.5 min-w-0">
          <h4 className="font-mono text-[10px] uppercase tracking-[0.2em] text-zinc-500">
            {t('CONTACT', 'संपर्क')}
          </h4>
          <ul className="space-y-1.5 text-xs sm:text-sm text-zinc-300 break-words">
            <li>
              <button
                type="button"
                onClick={onOpenProject}
                className="text-[#5EEAD4] hover:text-white cursor-pointer"
              >
                {t('Start a Project →', 'प्रोजेक्ट शुरू करें →')}
              </button>
            </li>
            <li>
              <a href="mailto:info@nutzycraft.com" className="hover:text-[#B890FF]">
                info@nutzycraft.com
              </a>
            </li>
            <li>
              <a
                href="https://wa.me/94766899735?text=Hi%20NutzyCraft%20India%2C%20let%27s%20discuss%20an%20IT%20project!"
                target="_blank"
                rel="noreferrer"
                className="hover:text-[#FF786F]"
              >
                {t('WhatsApp Studio ↗', 'व्हाट्सएप स्टूडियो ↗')}
              </a>
            </li>
            <li className="font-mono text-xs text-zinc-500">+94 76 689 9735</li>
          </ul>
        </div>
      </div>

      {/* Scroll-Driven Progressive Growth Showcase (Small -> Monumental, Reversible on Scroll Up) */}
      <div className="relative w-full max-w-7xl mx-auto mt-10 mb-8 sm:mt-14 sm:mb-10 flex flex-col items-center">
        {/* Subtle centered ghost eyebrow (mirrors the PhonePe "MY QR" header reveal) */}
        <div
          ref={eyebrowRef}
          className="font-mono text-[10px] sm:text-[11px] uppercase tracking-[0.38em] text-[#D4B8FF] mb-2 select-none will-change-transform origin-center"
        >
          NUTZYCRAFT · INDIA
        </div>

        {/* Unscaled outer stage for accurate scroll progress + crisp Retina canvas sizing */}
        <div
          ref={stageRef}
          className="relative w-full h-[130px] sm:h-[280px] md:h-[340px] flex items-center justify-center"
        >
          {/* Ambient radial aura that blooms outward behind the wordmark as it grows */}
          <div
            ref={auraRef}
            aria-hidden="true"
            className="pointer-events-none absolute inset-x-[6%] inset-y-[-14%] will-change-transform origin-[50%_22%]"
            style={{
              background:
                'radial-gradient(ellipse 56% 52% at 50% 50%, rgba(157,107,255,0.22) 0%, rgba(94,234,212,0.08) 42%, rgba(0,0,0,0) 74%)',
            }}
          />

          {/* Top-center anchored wrapper so tiny wordmark appears IMMEDIATELY at bottom edge & grows outward */}
          <div
            ref={wordmarkWrapRef}
            className="relative h-full w-full will-change-transform origin-[50%_18%]"
          >
            <canvas
              ref={canvasRef}
              aria-label="nutzycraft glowing white-outlined ASCII fire wordmark"
              className="h-full w-full block cursor-crosshair"
            />
          </div>
        </div>
      </div>

      {/* Architectural Indian Toran Micro-Border + Colophon + Secret Easter Egg Triggers */}
      <div className="max-w-6xl mx-auto pt-2 space-y-4">
        <IndianToranDivider dark />
        <div className="flex flex-wrap items-center justify-between gap-3 font-mono text-[10px] uppercase tracking-[0.18em] text-zinc-500">
          <span className="inline-flex items-center gap-2.5">
            <TirangaHairline className="w-6 h-[2.5px]" />
            <span>
              © {new Date().getFullYear()} NUTZYCRAFT INDIA · BHOPAL, HEART OF INDIA · नमस्ते
            </span>
          </span>

          <div className="flex items-center gap-3">
            <span className="hidden sm:inline">100+ PROJECTS · 10+ COUNTRIES</span>
            <button
              type="button"
              onClick={() => triggerIndianEasterEgg('diwali')}
              title="Trigger Diwali Rangoli Sparklers"
              className="inline-flex items-center gap-1 rounded-full border border-[#FF9933]/35 bg-[#FF9933]/12 hover:bg-[#FF9933]/25 px-2.5 py-1 text-[9px] text-[#FFB703] transition-colors cursor-pointer"
            >
              <Flame className="h-3 w-3" />
              {t('Diwali', 'दिवाली')}
            </button>
            <button
              type="button"
              onClick={() => openEasterEggVault()}
              title="Explore 5 Hidden Indian Easter Eggs"
              className="inline-flex items-center gap-1 rounded-full border border-white/15 bg-white/[0.05] hover:border-[#5EEAD4]/60 hover:text-[#5EEAD4] px-2.5 py-1 text-[9px] text-zinc-300 transition-colors cursor-pointer"
            >
              <LotusGlyph className="h-3 w-3" />
              {t('Secrets', 'सीक्रेट्स')}
            </button>
          </div>
        </div>
      </div>
    </footer>
  )
}
