import { useCallback, useEffect, useRef, useState } from 'react'
import {
  Sparkles,
  Coffee,
  X,
  MapPin,
  Tv,
  Award,
  ArrowUpRight,
  Flame,
} from 'lucide-react'
import { soundEngine } from '../audio/SoundEngine'
import { LotusGlyph, TirangaHairline } from './IndianMotifs'

export type IndianEggId = 'diwali' | 'chai' | 'namaste' | 'bhopal' | 'signal'

const EGG_META: Record<
  IndianEggId,
  { title: string; subtitle: string; hint: string; accent: string }
> = {
  diwali: {
    title: 'Diwali Rangoli Sparklers',
    subtitle: 'Type "diwali" or "rangoli" anywhere',
    hint: 'Shubh Craft! Golden phuljhadi & Rangoli bloom unlocked.',
    accent: '#FF9933',
  },
  chai: {
    title: 'Bhopal Cutting Chai Fuel',
    subtitle: 'Type "chai" anywhere or tap Chai badge',
    hint: 'Nothing ships in India without hot cutting chai!',
    accent: '#F59E0B',
  },
  namaste: {
    title: 'Namaste Royal Aura',
    subtitle: 'Click Nutzy 5× or type "namaste"',
    hint: 'नमस्ते! Festive Tiranga & Marigold studio shimmer active.',
    accent: '#5EEAD4',
  },
  bhopal: {
    title: 'Heart of India VIP Pass',
    subtitle: 'Type "bhopal" or "india" anywhere',
    hint: 'Secret ₹3,500+ studio perk code NAMASTE10 unlocked!',
    accent: '#B890FF',
  },
  signal: {
    title: 'Retro Doordarshan Signal',
    subtitle: 'Konami Code (↑↑↓↓←→←→BA) or type "tv"',
    hint: 'Classic Indian broadcast swirl & synth homage unlocked.',
    accent: '#FF786F',
  },
}

const TOTAL_EGGS = 5
const KONAMI_SEQ = [
  'ArrowUp',
  'ArrowUp',
  'ArrowDown',
  'ArrowDown',
  'ArrowLeft',
  'ArrowRight',
  'ArrowLeft',
  'ArrowRight',
  'b',
  'a',
]

/** Global helper so any component (Hero mascot, Footer lotus, Command Palette) can trigger an egg */
export function triggerIndianEasterEgg(egg: IndianEggId) {
  if (typeof window === 'undefined') return
  window.dispatchEvent(new CustomEvent('nutzy:egg', { detail: egg }))
}

export function openEasterEggVault() {
  if (typeof window === 'undefined') return
  window.dispatchEvent(new CustomEvent('nutzy:egg-vault'))
}

interface IndiaEasterEggsProps {
  reducedMotion: boolean
  onApplySecretCode: (scope: string) => void
}

interface SparkParticle {
  x: number
  y: number
  vx: number
  vy: number
  life: number
  maxLife: number
  color: string
  size: number
}

export function IndiaEasterEggs({
  reducedMotion,
  onApplySecretCode,
}: IndiaEasterEggsProps) {
  const [unlocked, setUnlocked] = useState<IndianEggId[]>([])
  const [activeToast, setActiveToast] = useState<{
    id: IndianEggId
    title: string
    body: string
    accent: string
  } | null>(null)
  const [diwaliRunning, setDiwaliRunning] = useState(false)
  const [signalRunning, setSignalRunning] = useState(false)
  const [chaiOpen, setChaiOpen] = useState(false)
  const [chaiCups, setChaiCups] = useState(1)
  const [bhopalOpen, setBhopalOpen] = useState(false)
  const [royalAura, setRoyalAura] = useState(false)
  const [vaultOpen, setVaultOpen] = useState(false)

  const canvasRef = useRef<HTMLCanvasElement>(null)
  const toastTimerRef = useRef<number | null>(null)
  const keyBufferRef = useRef<string>('')
  const konamiBufferRef = useRef<string[]>([])

  const markUnlocked = useCallback((egg: IndianEggId) => {
    setUnlocked((prev) => (prev.includes(egg) ? prev : [...prev, egg]))
  }, [])

  const showToast = useCallback((id: IndianEggId, title: string, body: string, accent: string) => {
    setActiveToast({ id, title, body, accent })
    if (toastTimerRef.current) window.clearTimeout(toastTimerRef.current)
    toastTimerRef.current = window.setTimeout(() => {
      setActiveToast(null)
    }, 4600)
  }, [])

  const activateEgg = useCallback(
    (egg: IndianEggId) => {
      markUnlocked(egg)

      if (egg === 'diwali') {
        soundEngine.playSitarFlourish()
        setDiwaliRunning(true)
        showToast(
          'diwali',
          '✨ शुभ दीपावली / Shubh Craft!',
          'Diwali phuljhadi & lotus rangoli bloom triggered from Bhopal.',
          '#FF9933',
        )
      } else if (egg === 'chai') {
        soundEngine.playTablaTap()
        setChaiOpen(true)
        setChaiCups((c) => Math.max(1, c))
        showToast(
          'chai',
          '☕ Bhopal Cutting Chai Mode',
          '100% authentic Indian engineering fuel unlocked.',
          '#F59E0B',
        )
      } else if (egg === 'namaste') {
        soundEngine.playSitarFlourish()
        setRoyalAura((v) => !v)
        showToast(
          'namaste',
          '🙏 नमस्ते! Namaste Royal Mode',
          'Nutzy sends warm greetings from Bhopal, Heart of India.',
          '#5EEAD4',
        )
      } else if (egg === 'bhopal') {
        soundEngine.playSitarFlourish()
        setBhopalOpen(true)
        showToast(
          'bhopal',
          '🏛️ Bhopal Insider Pass Unlocked',
          'City of Lakes secret studio perk code NAMASTE10 revealed!',
          '#B890FF',
        )
      } else if (egg === 'signal') {
        soundEngine.playSignalTestChime()
        setSignalRunning(true)
        window.setTimeout(() => setSignalRunning(false), 2900)
        showToast(
          'signal',
          '📺 Retro Doordarshan Signal Test',
          'Classic Indian broadcast frequency locked · NutzyCraft IN.',
          '#FF786F',
        )
      }
    },
    [markUnlocked, showToast],
  )

  // Listen for custom trigger events + keyboard secret keywords + Konami code
  useEffect(() => {
    const onCustomEgg = (e: Event) => {
      const detail = (e as CustomEvent<IndianEggId>).detail
      if (detail && detail in EGG_META) {
        activateEgg(detail)
      }
    }

    const onOpenVault = () => {
      soundEngine.playHoverTick()
      setVaultOpen((v) => !v)
    }

    const onKeyDown = (e: KeyboardEvent) => {
      const tag = (e.target as HTMLElement | null)?.tagName
      if (tag === 'INPUT' || tag === 'TEXTAREA' || tag === 'SELECT') return
      if (e.metaKey || e.ctrlKey || e.altKey) return

      // Track Konami code sequence
      const k = e.key.length === 1 ? e.key.toLowerCase() : e.key
      const nextKonami = [...konamiBufferRef.current, k].slice(-KONAMI_SEQ.length)
      konamiBufferRef.current = nextKonami
      if (
        nextKonami.length === KONAMI_SEQ.length &&
        nextKonami.every((val, idx) => val === KONAMI_SEQ[idx])
      ) {
        konamiBufferRef.current = []
        activateEgg('signal')
        return
      }

      // Track simple typed secret words (a-z only)
      if (/^[a-z]$/i.test(e.key)) {
        const buf = (keyBufferRef.current + e.key.toLowerCase()).slice(-16)
        keyBufferRef.current = buf

        if (buf.endsWith('diwali') || buf.endsWith('rangoli')) {
          keyBufferRef.current = ''
          activateEgg('diwali')
        } else if (buf.endsWith('chai')) {
          keyBufferRef.current = ''
          activateEgg('chai')
        } else if (buf.endsWith('namaste')) {
          keyBufferRef.current = ''
          activateEgg('namaste')
        } else if (buf.endsWith('bhopal') || buf.endsWith('india')) {
          keyBufferRef.current = ''
          activateEgg('bhopal')
        } else if (buf.endsWith('doordarshan') || buf.endsWith('ddtv')) {
          keyBufferRef.current = ''
          activateEgg('signal')
        }
      }
    }

    window.addEventListener('nutzy:egg', onCustomEgg)
    window.addEventListener('nutzy:egg-vault', onOpenVault)
    window.addEventListener('keydown', onKeyDown)
    return () => {
      window.removeEventListener('nutzy:egg', onCustomEgg)
      window.removeEventListener('nutzy:egg-vault', onOpenVault)
      window.removeEventListener('keydown', onKeyDown)
    }
  }, [activateEgg])

  // 60fps Canvas Diwali Phuljhadi & Geometric Rangoli Mandala Burst (runs ONLY for ~3.6s, then 0% CPU!)
  useEffect(() => {
    if (!diwaliRunning) return
    const canvas = canvasRef.current
    if (!canvas) return
    const ctx = canvas.getContext('2d')
    if (!ctx) return

    const dpr = Math.min(window.devicePixelRatio || 1, 2)
    const w = window.innerWidth
    const h = window.innerHeight
    canvas.width = w * dpr
    canvas.height = h * dpr
    ctx.setTransform(dpr, 0, 0, dpr, 0, 0)

    const palette = ['#FF9933', '#FFB703', '#FF786F', '#B890FF', '#5EEAD4', '#FFFFFF', '#138808']
    const particles: SparkParticle[] = []

    const spawnBurst = (bx: number, by: number, count: number) => {
      for (let i = 0; i < count; i++) {
        const angle = (Math.PI * 2 * i) / count + (Math.random() - 0.5) * 0.25
        const speed = 2.2 + Math.random() * 6.4
        particles.push({
          x: bx,
          y: by,
          vx: Math.cos(angle) * speed,
          vy: Math.sin(angle) * speed - 1.2,
          life: 0,
          maxLife: 48 + Math.random() * 38,
          color: palette[i % palette.length],
          size: 1.8 + Math.random() * 2.8,
        })
      }
    }

    // Immediate celebratory trio of phuljhadi bursts
    spawnBurst(w * 0.5, h * 0.44, 64)
    const t1 = window.setTimeout(() => spawnBurst(w * 0.24, h * 0.34, 48), 320)
    const t2 = window.setTimeout(() => spawnBurst(w * 0.76, h * 0.32, 48), 640)
    const t3 = window.setTimeout(() => spawnBurst(w * 0.5, h * 0.56, 56), 1080)

    const start = performance.now()
    const duration = reducedMotion ? 1400 : 3500
    let rafId = 0

    const drawRangoliMandala = (progress: number) => {
      const cx = w * 0.5
      const cy = h * 0.5
      const alpha = progress < 0.2 ? progress / 0.2 : Math.max(0, 1 - (progress - 0.55) / 0.45)
      if (alpha <= 0.01) return

      const maxR = Math.min(w, h) * 0.28
      const r = maxR * (0.35 + Math.min(1, progress * 1.4) * 0.65)
      const rot = progress * Math.PI * 0.65

      ctx.save()
      ctx.translate(cx, cy)
      ctx.rotate(rot)
      ctx.globalAlpha = alpha * 0.52

      // Outer lotus petals
      for (let i = 0; i < 12; i++) {
        ctx.save()
        ctx.rotate((i * Math.PI * 2) / 12)
        ctx.beginPath()
        ctx.moveTo(0, -r * 0.32)
        ctx.quadraticCurveTo(r * 0.22, -r * 0.72, 0, -r)
        ctx.quadraticCurveTo(-r * 0.22, -r * 0.72, 0, -r * 0.32)
        ctx.strokeStyle = i % 2 === 0 ? '#FF9933' : '#B890FF'
        ctx.lineWidth = 1.6
        ctx.stroke()
        ctx.restore()
      }

      // Inner marigold ring
      ctx.beginPath()
      ctx.arc(0, 0, r * 0.36, 0, Math.PI * 2)
      ctx.strokeStyle = '#5EEAD4'
      ctx.lineWidth = 1.5
      ctx.stroke()
      ctx.restore()
    }

    const tick = (now: number) => {
      const elapsed = now - start
      const progress = Math.min(1, elapsed / duration)
      ctx.clearRect(0, 0, w, h)

      drawRangoliMandala(progress)

      for (let i = particles.length - 1; i >= 0; i--) {
        const p = particles[i]
        p.life += 1
        if (p.life >= p.maxLife) {
          particles.splice(i, 1)
          continue
        }
        p.vx *= 0.975
        p.vy = p.vy * 0.975 + 0.09 // soft gravity
        p.x += p.vx
        p.y += p.vy

        const alpha = 1 - p.life / p.maxLife
        ctx.globalAlpha = alpha
        ctx.fillStyle = p.color
        ctx.beginPath()
        ctx.arc(p.x, p.y, p.size * (0.4 + alpha * 0.6), 0, Math.PI * 2)
        ctx.fill()
      }
      ctx.globalAlpha = 1

      if (progress < 1 || particles.length > 0) {
        rafId = requestAnimationFrame(tick)
      } else {
        setDiwaliRunning(false)
      }
    }

    rafId = requestAnimationFrame(tick)
    return () => {
      cancelAnimationFrame(rafId)
      window.clearTimeout(t1)
      window.clearTimeout(t2)
      window.clearTimeout(t3)
    }
  }, [diwaliRunning, reducedMotion])

  return (
    <>
      {/* 1. Namaste Royal Festive Top Hairline Shimmer (when toggled active) */}
      {royalAura && (
        <div
          aria-hidden="true"
          className="pointer-events-none fixed inset-x-0 top-0 z-[110] h-[3px] flex shadow-[0_2px_18px_rgba(255,153,51,0.65)]"
        >
          <span className="flex-1 bg-[#FF9933]" />
          <span className="flex-1 bg-white" />
          <span className="flex-1 bg-[#138808]" />
        </div>
      )}

      {/* 2. Diwali Phuljhadi & Lotus Rangoli Fullscreen Canvas (Zero DOM impact when idle) */}
      {diwaliRunning && (
        <canvas
          ref={canvasRef}
          aria-hidden="true"
          className="pointer-events-none fixed inset-0 z-[140] h-dvh w-screen"
        />
      )}

      {/* 3. Retro Doordarshan-Inspired Indian Broadcast Signal Test Overlay */}
      {signalRunning && (
        <div className="pointer-events-none fixed inset-0 z-[145] flex flex-col items-center justify-center bg-[#06070B]/92 backdrop-blur-md animate-in fade-in duration-200">
          {/* Vintage SMPTE + Tiranga Color Bars at Top & Bottom */}
          <div className="absolute inset-x-0 top-0 h-3 flex">
            <span className="flex-1 bg-[#FF9933]" />
            <span className="flex-1 bg-[#F3F1EC]" />
            <span className="flex-1 bg-[#138808]" />
            <span className="flex-1 bg-[#5EEAD4]" />
            <span className="flex-1 bg-[#B890FF]" />
            <span className="flex-1 bg-[#FF786F]" />
          </div>

          {/* Rotating Vintage Dual-Spiral Indian Broadcast Emblem Homage */}
          <div className="relative flex flex-col items-center gap-5">
            <div className="relative h-36 w-36 flex items-center justify-center">
              <svg
                viewBox="0 0 120 120"
                className="h-36 w-36 text-[#FF9933] animate-spin"
                style={{ animationDuration: '5s' }}
                fill="none"
              >
                <ellipse
                  cx="60"
                  cy="60"
                  rx="50"
                  ry="24"
                  stroke="currentColor"
                  strokeWidth="2.5"
                />
                <ellipse
                  cx="60"
                  cy="60"
                  rx="50"
                  ry="24"
                  transform="rotate(60 60 60)"
                  stroke="#5EEAD4"
                  strokeWidth="2.5"
                />
                <ellipse
                  cx="60"
                  cy="60"
                  rx="50"
                  ry="24"
                  transform="rotate(120 60 60)"
                  stroke="#B890FF"
                  strokeWidth="2.5"
                />
                <circle cx="60" cy="60" r="12" fill="#F3F1EC" />
              </svg>
              <img
                src="/images/nutzy-mascot-transparent.png"
                alt="NutzyCraft Broadcast"
                className="absolute h-16 w-16 object-contain"
              />
            </div>

            <div className="text-center space-y-1.5">
              <div className="font-mono text-xs uppercase tracking-[0.34em] text-[#FF9933]">
                सत्यं · शिवं · कोडम् // SIGNAL LOCK
              </div>
              <div className="text-2xl sm:text-3xl font-semibold tracking-tight text-white">
                NutzyCraft India Broadcast · Bhopal
              </div>
              <div className="font-mono text-[11px] text-zinc-400">
                CHANNEL IN-01 · 100+ PROJECTS · 10+ COUNTRIES · WEBSITES FROM ₹3,500+
              </div>
            </div>
          </div>

          <div className="absolute inset-x-0 bottom-0 h-3 flex">
            <span className="flex-1 bg-[#FF786F]" />
            <span className="flex-1 bg-[#B890FF]" />
            <span className="flex-1 bg-[#5EEAD4]" />
            <span className="flex-1 bg-[#138808]" />
            <span className="flex-1 bg-[#F3F1EC]" />
            <span className="flex-1 bg-[#FF9933]" />
          </div>
        </div>
      )}

      {/* 4. Interactive Bhopal Cutting Chai Fuel Mini-Widget (bottom-left) */}
      {chaiOpen && (
        <div className="fixed bottom-4 sm:bottom-6 left-3.5 sm:left-5 z-[115] w-[min(calc(100vw-5.5rem),285px)] rounded-2xl bg-[#0C0D12]/95 text-[#F3F1EC] border border-[#FF9933]/35 p-3.5 sm:p-4 shadow-[0_20px_60px_rgba(0,0,0,0.65)] backdrop-blur-xl">
          <div className="flex items-start justify-between gap-2">
            <div className="flex items-center gap-2">
              <span className="flex h-8 w-8 items-center justify-center rounded-xl bg-[#FF9933]/18 text-[#FF9933] border border-[#FF9933]/30">
                <Coffee className="h-4 w-4" />
              </span>
              <div>
                <div className="text-xs font-semibold text-white">
                  Bhopal Cutting Chai
                </div>
                <div className="font-mono text-[9px] uppercase tracking-wider text-[#FF9933]">
                  ENGINEERING FUEL · {chaiCups} {chaiCups === 1 ? 'CUP' : 'CUPS'}
                </div>
              </div>
            </div>
            <button
              type="button"
              onClick={() => setChaiOpen(false)}
              aria-label="Close Chai widget"
              className="text-zinc-500 hover:text-white cursor-pointer"
            >
              <X className="h-4 w-4" />
            </button>
          </div>

          {/* Cute ASCII Steaming Cutting Chai Glass */}
          <div className="mt-3 rounded-xl bg-black/70 border border-white/10 px-3 py-2.5 flex items-center justify-between gap-3">
            <pre className="font-mono text-[10px] leading-tight text-[#FFB703] select-none">
{`   (  )  ~
  .------.
  |######|]
  \\______/`}
            </pre>
            <div className="flex-1 space-y-1.5">
              <div className="text-[11px] text-zinc-200 font-medium">
                {chaiCups >= 5
                  ? 'Overclocked! Ready to ship a full ERP!'
                  : chaiCups >= 3
                    ? 'Peak Bhopal 60fps coding mode!'
                    : 'Fresh masala adrak chai poured.'}
              </div>
              <div className="h-1.5 w-full rounded-full bg-white/10 overflow-hidden">
                <div
                  className="h-full rounded-full bg-gradient-to-r from-[#FF9933] to-[#5EEAD4] transition-all duration-300"
                  style={{ width: `${Math.min(100, chaiCups * 20)}%` }}
                />
              </div>
            </div>
          </div>

          <button
            type="button"
            onClick={() => {
              soundEngine.playTablaTap()
              setChaiCups((c) => c + 1)
            }}
            className="mt-3 w-full py-2 rounded-xl bg-[#FF9933] hover:bg-[#FFB703] text-black font-mono text-[10px] font-semibold uppercase tracking-wider transition-colors cursor-pointer"
          >
            Pour Another Cutting Chai ☕
          </button>
        </div>
      )}

      {/* 5. Bhopal Heart of India VIP Boarding Pass Modal */}
      {bhopalOpen && (
        <div
          onClick={() => setBhopalOpen(false)}
          className="fixed inset-0 z-[135] flex items-center justify-center p-4 bg-black/65 backdrop-blur-md"
        >
          <div
            onClick={(e) => e.stopPropagation()}
            className="relative w-full max-w-md rounded-2xl bg-[#0B0C11] text-[#F3F1EC] border border-white/18 p-6 shadow-[0_30px_90px_rgba(0,0,0,0.8)] overflow-hidden"
          >
            <TirangaHairline className="absolute inset-x-0 top-0 h-[3px] w-full rounded-none" />

            <div className="flex items-start justify-between gap-3">
              <div>
                <span className="inline-flex items-center gap-1.5 rounded-full bg-[#FF9933]/15 border border-[#FF9933]/30 px-2.5 py-0.5 font-mono text-[9px] uppercase tracking-widest text-[#FF9933]">
                  <MapPin className="h-3 w-3" />
                  SECRET BHOPAL INSIDER PASS
                </span>
                <h3 className="mt-2.5 text-2xl font-semibold tracking-tight text-white">
                  Heart of India · Bhopal HQ
                </h3>
              </div>
              <button
                type="button"
                onClick={() => setBhopalOpen(false)}
                className="flex h-8 w-8 items-center justify-center rounded-full border border-white/15 text-zinc-400 hover:text-white cursor-pointer"
              >
                <X className="h-4 w-4" />
              </button>
            </div>

            <p className="mt-2 text-xs leading-relaxed text-zinc-300">
              You discovered our hidden Bhopal City of Lakes card! Our engineering pods
              bridge <strong className="text-white">Colombo, Sri Lanka</strong> and{' '}
              <strong className="text-white">Bhopal, Madhya Pradesh</strong> (1,810 km fiber
              bridge) serving 10+ countries with websites starting at ₹3,500+.
            </p>

            <div className="mt-4 grid grid-cols-2 gap-2.5 font-mono text-[10px]">
              <div className="rounded-xl bg-white/[0.04] border border-white/10 p-3">
                <div className="text-zinc-500">COORDINATES</div>
                <div className="text-[#5EEAD4] font-semibold mt-0.5">23.2599° N, 77.4126° E</div>
              </div>
              <div className="rounded-xl bg-white/[0.04] border border-white/10 p-3">
                <div className="text-zinc-500">SECRET PERK CODE</div>
                <div className="text-[#FFB703] font-semibold mt-0.5 tracking-widest">
                  NAMASTE10
                </div>
              </div>
            </div>

            <button
              type="button"
              onClick={() => {
                soundEngine.playKeyClack()
                setBhopalOpen(false)
                onApplySecretCode('India Website / Software [Secret Code: NAMASTE10 — Priority Free Consultation]')
              }}
              className="mt-4 w-full py-3 rounded-xl bg-gradient-to-r from-[#FF9933] via-[#FFB703] to-[#5EEAD4] text-black font-mono text-xs font-semibold uppercase tracking-wider inline-flex items-center justify-center gap-1.5 hover:brightness-105 transition cursor-pointer"
            >
              Claim NAMASTE10 Perk on Project Brief
              <ArrowUpRight className="h-4 w-4" />
            </button>
          </div>
        </div>
      )}

      {/* Secret Indian Easter Egg Vault Drawer (opened via Footer Lotus ✦ or unlocked pill) */}
      {vaultOpen && (
        <div
          onClick={() => setVaultOpen(false)}
          className="fixed inset-0 z-[135] flex items-center justify-center p-4 bg-black/65 backdrop-blur-md"
        >
          <div
            onClick={(e) => e.stopPropagation()}
            className="relative w-full max-w-md rounded-2xl bg-[#0B0C11] text-[#F3F1EC] border border-white/18 p-5 shadow-[0_30px_90px_rgba(0,0,0,0.8)] overflow-hidden"
          >
            <TirangaHairline className="absolute inset-x-0 top-0 h-[3px] w-full rounded-none" />

            <div className="flex items-center justify-between pb-3 border-b border-white/10">
              <div className="flex items-center gap-2.5">
                <span className="flex h-9 w-9 items-center justify-center rounded-xl bg-[#FF9933]/15 border border-[#FF9933]/30 text-[#FF9933]">
                  <LotusGlyph className="h-5 w-5" />
                </span>
                <div>
                  <h3 className="text-sm font-semibold text-white">
                    NutzyCraft India · Secret Easter Eggs
                  </h3>
                  <p className="font-mono text-[10px] text-zinc-400">
                    {unlocked.length} / {TOTAL_EGGS} UNLOCKED · CLICK ANY TO TRIGGER
                  </p>
                </div>
              </div>
              <button
                type="button"
                onClick={() => setVaultOpen(false)}
                className="flex h-7 w-7 items-center justify-center rounded-full border border-white/15 text-zinc-400 hover:text-white cursor-pointer"
              >
                <X className="h-3.5 w-3.5" />
              </button>
            </div>

            <div className="mt-3 space-y-2">
              {(Object.keys(EGG_META) as IndianEggId[]).map((eggId) => {
                const meta = EGG_META[eggId]
                const found = unlocked.includes(eggId)
                return (
                  <button
                    key={eggId}
                    type="button"
                    onClick={() => {
                      setVaultOpen(false)
                      activateEgg(eggId)
                    }}
                    className="w-full rounded-xl border border-white/10 bg-white/[0.03] hover:bg-white/[0.08] p-3 text-left flex items-center justify-between gap-3 transition-colors cursor-pointer"
                  >
                    <div className="flex items-center gap-3 min-w-0">
                      <span
                        className="flex h-8 w-8 shrink-0 items-center justify-center rounded-lg border border-white/10"
                        style={{
                          backgroundColor: `${meta.accent}18`,
                          color: meta.accent,
                        }}
                      >
                        {eggId === 'diwali' && <Flame className="h-4 w-4" />}
                        {eggId === 'chai' && <Coffee className="h-4 w-4" />}
                        {eggId === 'namaste' && <Sparkles className="h-4 w-4" />}
                        {eggId === 'bhopal' && <MapPin className="h-4 w-4" />}
                        {eggId === 'signal' && <Tv className="h-4 w-4" />}
                      </span>
                      <div className="min-w-0">
                        <div className="text-xs font-medium text-white truncate">
                          {meta.title}
                        </div>
                        <div className="font-mono text-[10px] text-zinc-400 truncate">
                          {meta.subtitle}
                        </div>
                      </div>
                    </div>
                    <span
                      className={`shrink-0 rounded-full px-2 py-0.5 font-mono text-[9px] uppercase ${
                        found
                          ? 'bg-emerald-500/20 text-emerald-300 border border-emerald-400/30'
                          : 'bg-white/[0.06] text-zinc-400'
                      }`}
                    >
                      {found ? 'Found' : 'Try ↗'}
                    </span>
                  </button>
                )
              })}
            </div>
          </div>
        </div>
      )}

      {/* Sleek Non-Blocking Discovery Toast (Bottom Center) */}
      {activeToast && (
        <div className="fixed bottom-20 sm:bottom-6 left-1/2 -translate-x-1/2 z-[140] w-[min(92vw,410px)] rounded-2xl bg-[#0B0C11]/95 text-[#F3F1EC] border border-white/18 px-3.5 sm:px-4 py-3 shadow-[0_20px_50px_rgba(0,0,0,0.65)] backdrop-blur-xl flex items-center justify-between gap-3">
          <div className="min-w-0">
            <div className="flex items-center gap-2">
              <span
                className="h-2 w-2 rounded-full shrink-0"
                style={{ backgroundColor: activeToast.accent }}
              />
              <span className="text-xs font-semibold text-white truncate">
                {activeToast.title}
              </span>
              <span className="rounded-full bg-white/10 px-1.5 py-0.5 font-mono text-[9px] text-zinc-300">
                {unlocked.length}/{TOTAL_EGGS}
              </span>
            </div>
            <p className="mt-0.5 text-[11px] text-zinc-400 truncate">{activeToast.body}</p>
          </div>
          <button
            type="button"
            onClick={() => {
              setActiveToast(null)
              setVaultOpen(true)
            }}
            className="shrink-0 inline-flex items-center gap-1 rounded-lg bg-white/10 hover:bg-white/20 px-2.5 py-1.5 font-mono text-[9px] uppercase text-white cursor-pointer"
          >
            <Award className="h-3 w-3 text-[#FFB703]" />
            All {TOTAL_EGGS}
          </button>
        </div>
      )}
    </>
  )
}
