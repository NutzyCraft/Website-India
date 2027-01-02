import { useEffect, useRef, useState } from 'react'
import { RotateCw, ChevronDown } from 'lucide-react'
import { ComputerScene } from '../three/ComputerScene'
import { type KeyAction } from '../three/ComputerModel'
import { soundEngine } from '../audio/SoundEngine'
import { STUDIO_WORKS } from '../data/works'
import { JaaliLatticeOverlay, TirangaHairline } from './IndianMotifs'
import { triggerIndianEasterEgg } from './IndiaEasterEggs'
import { useLanguage } from '../i18n/LanguageContext'

interface HeroProps {
  onEnterLibrary: (workIndex: number) => void
  onStartProject: (scope?: string) => void
  onScrollToArchive: () => void
  reducedMotion: boolean
}

const CAPABILITY_TICKER_EN = [
  'Web & 3D Flagships',
  'iOS & Android Apps',
  'Custom AI Agents',
  'Cloud & Enterprise ERP',
]

const CAPABILITY_TICKER_HI = [
  'वेब और 3D फ्लैगशिप साइट्स',
  'iOS और Android मोबाइल ऐप्स',
  'कस्टम AI एजेंट्स और बॉट्स',
  'क्लाउड और एंटरप्राइज ERP',
]

function detectWebGL(): boolean {
  try {
    const canvas = document.createElement('canvas')
    return Boolean(
      window.WebGLRenderingContext &&
        (canvas.getContext('webgl2') || canvas.getContext('webgl')),
    )
  } catch {
    return false
  }
}

export function Hero({
  onEnterLibrary,
  onScrollToArchive,
  reducedMotion,
}: HeroProps) {
  const scrollWrapRef = useRef<HTMLDivElement>(null)
  const mountRef = useRef<HTMLDivElement>(null)
  const sceneRef = useRef<ComputerScene | null>(null)

  // Direct DOM refs updated during scroll -> ZERO React re-renders per scroll frame!
  const bottomBarRef = useRef<HTMLDivElement>(null)
  const stageBadgeRef = useRef<HTMLDivElement>(null)
  const blackVeilRef = useRef<HTMLDivElement>(null)

  const [webglReady, setWebglReady] = useState(true)
  const [slideIndex, setSlideIndex] = useState(0)
  const [pressedKey, setPressedKey] = useState<KeyAction | null>(null)
  const [spinning, setSpinning] = useState(false)
  const [tickerIdx, setTickerIdx] = useState(0)
  const [mascotPop, setMascotPop] = useState(false)
  const { isHi, t } = useLanguage()
  const mascotClicksRef = useRef(0)
  const mascotClickResetRef = useRef<number | null>(null)
  const capabilityTicker = isHi ? CAPABILITY_TICKER_HI : CAPABILITY_TICKER_EN

  useEffect(() => {
    if (reducedMotion) return
    const timer = window.setInterval(() => {
      setTickerIdx((prev) => (prev + 1) % CAPABILITY_TICKER_EN.length)
    }, 2600)
    return () => window.clearInterval(timer)
  }, [reducedMotion])

  const flashHudKey = (action: KeyAction) => {
    setPressedKey(action)
    window.setTimeout(() => {
      setPressedKey((curr) => (curr === action ? null : curr))
    }, 150)
  }

  const triggerAction = (action: KeyAction) => {
    flashHudKey(action)
    if (sceneRef.current) {
      sceneRef.current.triggerKeyAction(action)
      return
    }
    soundEngine.playKeyClack()
    if (action === 'prev') {
      soundEngine.playCrtBlip('prev')
      setSlideIndex((prev) => (prev - 1 + STUDIO_WORKS.length) % STUDIO_WORKS.length)
    } else if (action === 'next') {
      soundEngine.playCrtBlip('next')
      setSlideIndex((prev) => (prev + 1) % STUDIO_WORKS.length)
    } else {
      soundEngine.playDiveSweep()
      onEnterLibrary(slideIndex)
    }
  }

  const handleJumpSlide = (targetIdx: number) => {
    if (targetIdx === slideIndex) return
    soundEngine.playKeyClack()
    soundEngine.playCrtBlip(targetIdx > slideIndex ? 'next' : 'prev')
    if (sceneRef.current) {
      sceneRef.current.jumpToSlide(targetIdx)
    } else {
      setSlideIndex(targetIdx)
    }
  }

  const handleDemoSpin = () => {
    if (spinning) return
    soundEngine.playDiveSweep()
    setSpinning(true)
    sceneRef.current?.triggerShowcaseSpin()
    window.setTimeout(() => setSpinning(false), 2400)
  }

  useEffect(() => {
    if (!detectWebGL() || !mountRef.current) {
      setWebglReady(false)
      return
    }

    try {
      const scene = new ComputerScene(
        mountRef.current,
        {
          onKeyTrigger: (action) => {
            flashHudKey(action)
            soundEngine.playKeyClack()
            if (action === 'next') {
              soundEngine.playCrtBlip('next')
            } else if (action === 'prev') {
              soundEngine.playCrtBlip('prev')
            } else if (action === 'enter') {
              soundEngine.playDiveSweep()
              const idx = scene.screenCanvas.getCurrentIndex()
              onEnterLibrary(idx)
            }
          },
          onSlideChanged: (idx) => {
            setSlideIndex(idx)
          },
        },
        reducedMotion,
      )
      sceneRef.current = scene

      return () => {
        scene.dispose()
        sceneRef.current = null
      }
    } catch {
      setWebglReady(false)
    }
  }, [onEnterLibrary, reducedMotion])

  useEffect(() => {
    const onKeyDown = (e: KeyboardEvent) => {
      const tag = (e.target as HTMLElement | null)?.tagName
      if (tag === 'INPUT' || tag === 'TEXTAREA' || tag === 'SELECT') return
      if (window.scrollY > window.innerHeight * 2.2) return

      if (e.key === 'ArrowLeft') {
        e.preventDefault()
        triggerAction('prev')
      } else if (e.key === 'ArrowRight') {
        e.preventDefault()
        triggerAction('next')
      } else if (e.key === 'Enter') {
        e.preventDefault()
        triggerAction('enter')
      }
    }

    window.addEventListener('keydown', onKeyDown)
    return () => window.removeEventListener('keydown', onKeyDown)
  })

  // Zero-re-render GPU scroll driver (updates Three.js + DOM refs directly without React setState!)
  useEffect(() => {
    let raf = 0

    const updateScroll = () => {
      const el = scrollWrapRef.current
      if (!el) return
      const rect = el.getBoundingClientRect()
      const total = Math.max(1, el.offsetHeight - window.innerHeight)
      const p = Math.max(0, Math.min(1, -rect.top / total))

      sceneRef.current?.setScrollProgress(p)

      if (bottomBarRef.current) {
        const chromeOp = Math.max(0, 1 - p * 4.2)
        bottomBarRef.current.style.opacity = chromeOp.toFixed(3)
        bottomBarRef.current.style.transform = `translate3d(0, ${((1 - chromeOp) * 14).toFixed(1)}px, 0)`
        bottomBarRef.current.style.pointerEvents = chromeOp > 0.1 ? 'auto' : 'none'
      }

      if (stageBadgeRef.current && !reducedMotion) {
        const visible = p > 0.05 && p < 0.76
        const op = visible ? Math.min(1, (0.76 - p) * 8) : 0
        stageBadgeRef.current.style.opacity = op.toFixed(3)
        if (visible) {
          stageBadgeRef.current.textContent =
            p < 0.48
              ? '360° STUDIO VIEW'
              : p < 0.64
                ? 'LOCKING OPTICS'
                : 'ENTERING ARCHIVE'
        }
      }

      if (blackVeilRef.current && !reducedMotion) {
        const blackOp = Math.max(0, Math.min(1, (p - 0.72) / 0.22))
        blackVeilRef.current.style.opacity = blackOp.toFixed(3)
      }
    }

    const onScroll = () => {
      cancelAnimationFrame(raf)
      raf = requestAnimationFrame(updateScroll)
    }

    updateScroll()
    window.addEventListener('scroll', onScroll, { passive: true })
    window.addEventListener('resize', onScroll)
    return () => {
      cancelAnimationFrame(raf)
      window.removeEventListener('scroll', onScroll)
      window.removeEventListener('resize', onScroll)
    }
  }, [reducedMotion])

  const activeWork = STUDIO_WORKS[slideIndex]

  return (
    <section
      ref={scrollWrapRef}
      id="hero"
      className={`relative w-full bg-[#F0EFEE] ${reducedMotion ? 'h-dvh' : 'h-[210svh] sm:h-[260vh]'}`}
    >
      <div className="sticky top-0 h-dvh w-full overflow-hidden bg-[#F0EFEE]">
        {/* Refined Indian Jaali Architectural Corner Lattice (Zero Runtime CPU) */}
        <JaaliLatticeOverlay className="absolute -top-20 -left-20 z-0 h-[240px] w-[240px] sm:h-[340px] sm:w-[340px] opacity-75" />
        <JaaliLatticeOverlay className="absolute -top-20 -right-20 z-0 h-[240px] w-[240px] sm:h-[340px] sm:w-[340px] opacity-75 rotate-45" />

        {/* Three.js Canvas Mount OR Static Fallback */}
        {webglReady ? (
          <div ref={mountRef} className="relative z-10 h-full w-full" />
        ) : (
          <div className="absolute inset-0 flex flex-col items-center justify-center p-6">
            <div className="w-full max-w-md rounded-2xl bg-[#F3F1EC] border border-black/15 p-5 shadow-2xl">
              <div className="aspect-[4/3] rounded-lg bg-black p-5 flex flex-col justify-between text-[#F3F1EC] border-4 border-[#DDD9D0]">
                <div className="flex justify-between font-mono text-[10px] text-zinc-400">
                  <span>NUTZYCRAFT.IN // {activeWork.category}</span>
                  <span style={{ color: activeWork.accent }}>
                    {activeWork.index} / 0{STUDIO_WORKS.length}
                  </span>
                </div>
                <div>
                  <div className="text-2xl font-semibold">{activeWork.title}</div>
                  <div className="text-sm mt-1" style={{ color: activeWork.accent }}>
                    {activeWork.tagline}
                  </div>
                </div>
                <div className="font-mono text-[10px] text-zinc-400">
                  {activeWork.deliverable}
                </div>
              </div>
            </div>
          </div>
        )}

        {/* MINIMAL ANIMATED BOTTOM HERO BAR (Updated via ref -> 0 React re-renders!) */}
        <div
          ref={bottomBarRef}
          className="absolute bottom-3 sm:bottom-7 inset-x-3.5 sm:inset-x-8 z-20 pb-[env(safe-area-inset-bottom)] will-change-transform"
        >
          <div className="mx-auto max-w-6xl flex flex-col sm:flex-row sm:items-end justify-between gap-2.5 sm:gap-4">
            {/* LEFT: Floating Mascot (5× click = Namaste Easter Egg!) + Tagline + 360° Spin */}
            <div className="flex items-center gap-2.5 sm:gap-3.5 pr-16 sm:pr-0">
              <button
                type="button"
                onClick={() => {
                  soundEngine.playTablaTap()
                  setMascotPop(true)
                  window.setTimeout(() => setMascotPop(false), 320)
                  mascotClicksRef.current += 1
                  if (mascotClickResetRef.current) {
                    window.clearTimeout(mascotClickResetRef.current)
                  }
                  if (mascotClicksRef.current >= 5) {
                    mascotClicksRef.current = 0
                    triggerIndianEasterEgg('namaste')
                  } else {
                    mascotClickResetRef.current = window.setTimeout(() => {
                      mascotClicksRef.current = 0
                    }, 2200)
                  }
                }}
                title="Tap Nutzy 5× for a Bhopal surprise!"
                aria-label="NutzyCraft Mascot"
                className={`h-11 w-11 sm:h-16 sm:w-16 shrink-0 cursor-pointer transition-transform duration-300 ${
                  mascotPop ? 'scale-115 -rotate-6' : 'hover:scale-108'
                }`}
              >
                <img
                  src="/images/nutzy-mascot-transparent.png"
                  alt="NutzyCraft Mascot"
                  className="h-full w-full object-contain anim-mascot-float drop-shadow-[0_6px_12px_rgba(0,0,0,0.14)]"
                />
              </button>

              <div className="min-w-0">
                <div className="mb-0.5 sm:mb-1 inline-flex items-center gap-1.5 sm:gap-2 font-mono text-[9px] sm:text-[10px] uppercase tracking-[0.14em] sm:tracking-[0.16em] text-zinc-600">
                  <TirangaHairline className="w-5 sm:w-6 h-[2px] sm:h-[2.5px] shrink-0" />
                  <span className="truncate">
                    {t('नमस्ते · BHOPAL, INDIA', 'नमस्ते · भोपाल, भारत')}
                  </span>
                </div>

                <p className="text-[16px] sm:text-[21px] font-semibold leading-[1.15] sm:leading-[1.18] tracking-[-0.02em] text-[#09090B]">
                  {isHi ? (
                    <>
                      ऐसे IT सिस्टम जो
                      <br />
                      हर स्क्रीन पर चमकें।
                    </>
                  ) : (
                    <>
                      IT systems that glow
                      <br />
                      on every screen.
                    </>
                  )}
                </p>

                <div className="mt-1 sm:mt-1.5 flex flex-wrap items-center gap-2">
                  <span className="inline-flex items-center gap-1.5 font-mono text-[10px] sm:text-[11px] text-[#5A2FC4] font-medium">
                    <span>{capabilityTicker[tickerIdx]}</span>
                    <span className="inline-block h-2.5 w-1 bg-[#5A2FC4] anim-blink-cursor" />
                  </span>

                  <button
                    type="button"
                    onClick={handleDemoSpin}
                    className="inline-flex items-center gap-1 rounded-full border border-black/15 bg-[#F3F1EC]/90 hover:border-black px-2 sm:px-2.5 py-0.5 font-mono text-[9px] sm:text-[10px] text-zinc-700 hover:text-black transition-colors cursor-pointer"
                  >
                    <RotateCw
                      className={`h-2.5 w-2.5 ${spinning ? 'animate-spin text-[#5A2FC4]' : ''}`}
                    />
                    <span>360°</span>
                  </button>
                </div>
              </div>
            </div>

            {/* CENTER: Minimal Scroll Cue */}
            <button
              type="button"
              onClick={onScrollToArchive}
              className="hidden lg:inline-flex items-center gap-1.5 rounded-full bg-[#F3F1EC]/85 backdrop-blur border border-black/10 px-3.5 py-1.5 hover:border-black/35 transition-colors cursor-pointer self-end"
            >
              <span className="font-mono text-[10px] uppercase tracking-[0.18em] text-zinc-600">
                {t('Scroll', 'नीचे स्क्रॉल करें')}
              </span>
              <ChevronDown className="h-3.5 w-3.5 text-[#5A2FC4] anim-scroll-cue" />
            </button>

            {/* RIGHT: Channel Indicator + 7-Bar Selector + Tactile Keycaps */}
            <div className="flex flex-col items-start sm:items-end gap-1.5 sm:gap-2 w-full sm:w-auto">
              <div className="flex items-center gap-2 font-mono text-[10px] sm:text-[11px] text-zinc-700">
                <span
                  className="h-2 w-2 rounded-full shrink-0"
                  style={{ backgroundColor: activeWork.accent }}
                />
                <span className="font-medium text-black">
                  {activeWork.index}/0{STUDIO_WORKS.length}
                </span>
                <span className="text-zinc-400">·</span>
                <span className="truncate">{activeWork.title}</span>
              </div>

              <div className="flex items-center gap-1 w-full sm:w-[210px]">
                {STUDIO_WORKS.map((w, idx) => {
                  const isCurrent = idx === slideIndex
                  return (
                    <button
                      key={w.id}
                      type="button"
                      onClick={() => handleJumpSlide(idx)}
                      title={w.title}
                      aria-label={`Switch CRT to ${w.title}`}
                      className="h-1.5 sm:h-1 rounded-full transition-all duration-300 cursor-pointer"
                      style={{
                        flex: isCurrent ? 2.4 : 1,
                        backgroundColor: isCurrent ? w.accent : 'rgba(9,9,11,0.16)',
                      }}
                    />
                  )
                })}
              </div>

              <div className="grid grid-cols-[44px_1fr_44px] sm:grid-cols-[44px_106px_44px] gap-1.5 w-full sm:w-auto">
                <button
                  type="button"
                  onClick={() => triggerAction('prev')}
                  aria-label="Previous slide"
                  className={`h-9 rounded-lg bg-[#7B9EFF] text-black text-sm font-bold border border-black/20 transition-all cursor-pointer ${
                    pressedKey === 'prev'
                      ? 'translate-y-[3px] shadow-[0_1px_0_#111]'
                      : 'shadow-[0_3px_0_#111] hover:brightness-105'
                  }`}
                >
                  ←
                </button>

                <button
                  type="button"
                  onClick={() => triggerAction('enter')}
                  aria-label="Open CRT Library"
                  className={`h-9 rounded-lg bg-[#B890FF] text-black font-mono text-[11px] font-bold tracking-wider border border-black/20 transition-all cursor-pointer ${
                    pressedKey === 'enter'
                      ? 'translate-y-[3px] shadow-[0_1px_0_#111]'
                      : 'shadow-[0_3px_0_#111] hover:brightness-105'
                  }`}
                >
                  ENTER ↵
                </button>

                <button
                  type="button"
                  onClick={() => triggerAction('next')}
                  aria-label="Next slide"
                  className={`h-9 rounded-lg bg-[#FF786F] text-black text-sm font-bold border border-black/20 transition-all cursor-pointer ${
                    pressedKey === 'next'
                      ? 'translate-y-[3px] shadow-[0_1px_0_#111]'
                      : 'shadow-[0_3px_0_#111] hover:brightness-105'
                  }`}
                >
                  →
                </button>
              </div>
            </div>
          </div>
        </div>

        {/* Clean Scroll Stage Indicator (ref-driven, 0 React re-renders) */}
        <div
          ref={stageBadgeRef}
          style={{ opacity: 0 }}
          className="pointer-events-none absolute top-[68px] sm:top-24 left-1/2 -translate-x-1/2 z-20 rounded-full font-mono text-[10px] uppercase tracking-[0.2em] text-zinc-700 bg-[#F3F1EC]/90 backdrop-blur px-3.5 py-1 border border-black/10 whitespace-nowrap"
        >
          360° STUDIO VIEW
        </div>

        {/* Silky GPU Fade-to-Black Veil -> Seamless Handoff to #000000 3D Card Globe */}
        <div
          ref={blackVeilRef}
          aria-hidden="true"
          style={{ opacity: 0 }}
          className="pointer-events-none absolute inset-0 z-30 bg-[#000000]"
        />
      </div>
    </section>
  )
}
