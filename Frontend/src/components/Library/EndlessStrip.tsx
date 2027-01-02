import { memo, useEffect, useRef, useState } from 'react'
import {
  Volume2,
  VolumeX,
  LayoutGrid,
  X,
  ArrowUpRight,
  MessageCircle,
  Sparkles,
  Globe2,
  MapPin,
  Cpu,
  Smartphone,
  Building2,
  Code2,
  CheckCircle2,
  ArrowLeft,
  ArrowRight,
} from 'lucide-react'
import { STUDIO_WORKS, type StudioWork } from '../../data/works'
import { soundEngine } from '../../audio/SoundEngine'
import { CrtOverlay } from './CrtOverlay'
import { useLanguage } from '../../i18n/LanguageContext'

interface EndlessStripProps {
  initialWorkIndex: number
  onBack: () => void
  onStartProject: (capability?: string) => void
  onNavigatePath?: (path: string) => void
  reducedMotion: boolean
}

interface WorkExtraMeta {
  shortLabel: string
  previewImage: string
  kpis: { value: string; label: string }[]
  liveTag: string
  telemetryPoints: { title: string; stat: string }[]
}

const WORK_EXTRAS: Record<string, WorkExtraMeta> = {
  'nutzycraft-os': {
    shortLabel: 'India HQ',
    previewImage: '/images/nutzy-mascot-transparent.png',
    kpis: [
      { value: '100+', label: 'Projects Shipped' },
      { value: '10+', label: 'Countries Served' },
    ],
    liveTag: 'BHOPAL, MP · COLOMBO HQ',
    telemetryPoints: [
      { title: 'Websites', stat: 'From ₹3,500' },
      { title: 'Software', stat: 'From ₹12K' },
      { title: 'AI & ERP', stat: 'From ₹35K' },
    ],
  },
  'pilot-ai': {
    shortLabel: 'PilotAI',
    previewImage: '/images/work-pilotai-real.jpg',
    kpis: [
      { value: '4.2s', label: 'AI Synthesis Speed' },
      { value: '12K+', label: 'Active Learners' },
    ],
    liveTag: 'LIVE LLM RAG ENGINE',
    telemetryPoints: [
      { title: 'Latency', stat: '4.2s avg' },
      { title: 'Accuracy', stat: '98.1% cite' },
      { title: 'Pipeline', stat: 'FastAPI' },
    ],
  },
  'budget-flow': {
    shortLabel: 'BudgetFlow',
    previewImage: '/images/work-budgetflow-real.svg',
    kpis: [
      { value: '₹18Cr+', label: 'Monthly Tracked' },
      { value: '99.98%', label: 'Ledger Uptime' },
    ],
    liveTag: 'UPI + GST REAL-TIME LEDGER',
    telemetryPoints: [
      { title: 'Reconcile', stat: '<120ms' },
      { title: 'Currencies', stat: 'INR + USD' },
      { title: 'Compliance', stat: 'Auto GST' },
    ],
  },
  'autopulse-ml': {
    shortLabel: 'AutoPulse',
    previewImage: '/images/work-autopulse-real.svg',
    kpis: [
      { value: '95.4%', label: 'R² Model Precision' },
      { value: '380ms', label: 'Live Inference' },
    ],
    liveTag: 'XGBOOST VALUATION API',
    telemetryPoints: [
      { title: 'Appraisals', stat: '4,800/day' },
      { title: 'Engine', stat: 'XGBoost' },
      { title: 'Latency', stat: '380ms' },
    ],
  },
  'medilink-rx': {
    shortLabel: 'MediLink',
    previewImage: '/images/work-medilink-real.jpg',
    kpis: [
      { value: '<28m', label: 'Rx Fulfillment' },
      { value: '24/7', label: 'Clinical Triage' },
    ],
    liveTag: 'PHARMACY ORDER NETWORK',
    telemetryPoints: [
      { title: 'OCR Parse', stat: 'Instant Rx' },
      { title: 'Routing', stat: 'Nearest Hub' },
      { title: 'Speedup', stat: '8.5× faster' },
    ],
  },
  'railtrack-live': {
    shortLabel: 'RailTrack',
    previewImage: '/images/work-railtrack-real.svg',
    kpis: [
      { value: 'Live GPS', label: 'Delay Sync' },
      { value: '3G Ready', label: 'Low-BW Booking' },
    ],
    liveTag: 'TRANSIT TELEMETRY GRID',
    telemetryPoints: [
      { title: 'Seat Lock', stat: 'Atomic TX' },
      { title: 'Tickets', stat: 'Instant QR' },
      { title: 'Protocol', stat: 'WebSockets' },
    ],
  },
  'greenwave-eco': {
    shortLabel: 'Greenwave',
    previewImage: '/images/work-greenwave-real.svg',
    kpis: [
      { value: '99/100', label: 'Lighthouse Score' },
      { value: 'Offline', label: 'Trail Maps Ready' },
    ],
    liveTag: 'GEO-CLUSTERED FIELD APP',
    telemetryPoints: [
      { title: 'Maps', stat: 'GeoJSON' },
      { title: 'Sync', stat: 'Offline-1st' },
      { title: 'Speed', stat: '99 Score' },
    ],
  },
}

const INDIA_QUICK_SERVICES = [
  {
    label: 'Websites',
    price: '₹3,500+',
    slug: 'web-development',
    accent: '#5EEAD4',
    icon: Code2,
  },
  {
    label: 'Mobile Apps',
    price: '₹15,000+',
    slug: 'app-development',
    accent: '#7B9EFF',
    icon: Smartphone,
  },
  {
    label: 'AI Agents',
    price: '₹12,000+',
    slug: 'ai-agents',
    accent: '#B890FF',
    icon: Cpu,
  },
  {
    label: 'Business ERP',
    price: '₹20,000+',
    slug: 'business-systems',
    accent: '#FF786F',
    icon: Building2,
  },
]

const WORK_GROUP_WIDTH = 1720
const SINGLE_LOOP_WIDTH = WORK_GROUP_WIDTH * STUDIO_WORKS.length

function formatIstClock() {
  try {
    return new Intl.DateTimeFormat('en-IN', {
      timeZone: 'Asia/Kolkata',
      hour: '2-digit',
      minute: '2-digit',
      hour12: true,
    }).format(new Date())
  } catch {
    return 'IST LIVE'
  }
}

function WorkHeroPanel({
  work,
  extra,
}: {
  work: StudioWork
  extra: WorkExtraMeta
}) {
  const [litRow, setLitRow] = useState(1)
  const [mascotMode, setMascotMode] = useState<'heritage' | '3d' | 'emblem'>('heritage')
  const [activeMetricIdx, setActiveMetricIdx] = useState(0)

  // Work 01: NutzyCraft India Interactive Mascot + Live Branch Info Stage
  if (work.heroVisualType === 'mascot') {
    const imgSrc =
      mascotMode === 'heritage'
        ? '/images/nutzy-mascot-transparent.png'
        : mascotMode === '3d'
          ? '/images/nutzy-3d-mascot.jpg'
          : '/images/nutzy-emblem-mark.jpg'

    return (
      <div className="w-[400px] sm:w-[445px] h-full rounded-2xl bg-gradient-to-b from-[#101219] to-[#08090D] border border-white/12 p-5 sm:p-6 flex flex-col justify-between shrink-0 shadow-[0_20px_50px_rgba(0,0,0,0.45)]">
        <div className="flex items-center justify-between font-mono text-[10px] text-zinc-400">
          <span className="inline-flex items-center gap-1.5 text-zinc-300">
            <span className="h-1.5 w-1.5 rounded-full bg-[#5EEAD4] animate-pulse" />
            NUTZYCRAFT INDIA // STUDIO OS
          </span>
          <span className="px-2 py-0.5 rounded-full bg-[#5EEAD4]/12 text-[#5EEAD4] border border-[#5EEAD4]/25">
            TOGGLE EDITION
          </span>
        </div>

        {/* Floating Holographic Mascot Stage */}
        <div className="relative mx-auto my-1 h-52 sm:h-56 w-full rounded-2xl border border-white/10 overflow-hidden flex items-center justify-center p-4 bg-[#050609]">
          <div
            className="pointer-events-none absolute inset-0 opacity-60"
            style={{
              background:
                'radial-gradient(circle at 50% 50%, rgba(94,234,212,0.28), rgba(184,144,255,0.16) 48%, transparent 74%)',
            }}
          />
          <img
            src={imgSrc}
            alt="NutzyCraft Brand Identity"
            className={`relative z-10 h-full w-full object-contain transition-transform duration-300 ${
              mascotMode === 'heritage' ? 'scale-105 drop-shadow-[0_12px_24px_rgba(94,234,212,0.2)]' : 'rounded-xl'
            }`}
          />

          {/* Floating Corner Telemetry Pills */}
          <div className="absolute top-2.5 left-2.5 z-20 inline-flex items-center gap-1 rounded-full bg-black/75 border border-white/15 px-2.5 py-1 font-mono text-[9px] text-zinc-200 backdrop-blur-md">
            <MapPin className="h-2.5 w-2.5 text-[#5EEAD4]" />
            Bhopal, India
          </div>
          <div className="absolute bottom-2.5 right-2.5 z-20 inline-flex items-center gap-1 rounded-full bg-black/75 border border-white/15 px-2.5 py-1 font-mono text-[9px] text-[#B890FF] backdrop-blur-md">
            <Globe2 className="h-2.5 w-2.5" />
            Colombo HQ · 10+ Countries
          </div>
        </div>

        {/* Apple-style Segmented Edition Switcher + Direct WhatsApp Bar */}
        <div className="space-y-2.5">
          <div className="grid grid-cols-3 gap-1 rounded-xl bg-white/[0.04] p-1 border border-white/10 font-mono text-[10px]">
            {(['heritage', '3d', 'emblem'] as const).map((mode) => (
              <button
                key={mode}
                type="button"
                onClick={() => {
                  soundEngine.playKeyClack()
                  setMascotMode(mode)
                }}
                className={`py-2 rounded-lg uppercase transition-all cursor-pointer ${
                  mascotMode === mode
                    ? 'bg-[#5EEAD4] text-black font-semibold shadow-sm'
                    : 'text-zinc-400 hover:text-white hover:bg-white/[0.05]'
                }`}
              >
                {mode === 'heritage' ? 'Official' : mode === '3d' ? '3D Vinyl' : 'Emblem'}
              </button>
            ))}
          </div>

          <a
            href="https://wa.me/94766899735?text=Hi%20NutzyCraft%20India%2C%20I%20explored%20your%203D%20PC%20studio%20and%20want%20to%20discuss%20a%20project!"
            target="_blank"
            rel="noreferrer"
            onClick={() => soundEngine.playHoverTick()}
            className="w-full py-2.5 px-3.5 rounded-xl bg-emerald-500/12 hover:bg-emerald-500/20 border border-emerald-400/30 flex items-center justify-between text-emerald-300 transition-colors"
          >
            <span className="inline-flex items-center gap-2 text-xs font-medium">
              <MessageCircle className="h-3.5 w-3.5" />
              Direct WhatsApp · Fast Quote
            </span>
            <span className="font-mono text-[10px] text-emerald-200">+94 76 689 9735 ↗</span>
          </a>
        </div>
      </div>
    )
  }

  // Work 02: PilotAI Interactive Keyrow Matrix + 3D Render Preview
  if (work.heroVisualType === 'keyrow') {
    return (
      <div className="w-[400px] sm:w-[445px] h-full rounded-2xl bg-gradient-to-b from-[#111015] to-[#08080B] border border-white/12 p-5 sm:p-6 flex flex-col justify-between shrink-0 shadow-[0_20px_50px_rgba(0,0,0,0.45)]">
        <div className="flex items-center justify-between font-mono text-[10px] text-zinc-400">
          <span>INTERACTIVE KEYROW MATRIX</span>
          <span
            className="px-2 py-0.5 rounded-full border"
            style={{
              color: work.accent,
              borderColor: `${work.accent}44`,
              backgroundColor: `${work.accent}14`,
            }}
          >
            CLICK ANY ROW
          </span>
        </div>

        {/* Crisp Preview Banner */}
        <div className="relative h-28 w-full rounded-xl overflow-hidden border border-white/10">
          <img
            src={extra.previewImage}
            alt={work.title}
            className="h-full w-full object-cover"
          />
          <div className="absolute inset-0 bg-gradient-to-t from-black/80 via-black/25 to-transparent flex items-end justify-between p-3">
            <h3 className="text-xl font-medium tracking-tight text-white">
              {work.heroHeadline}
            </h3>
            <span className="font-mono text-[9px] px-2 py-0.5 rounded-full bg-black/75 border border-white/15 text-[#FF9838]">
              {extra.liveTag}
            </span>
          </div>
        </div>

        {/* Clickable 4x10 Keycap Grid */}
        <div className="space-y-2 my-1">
          {[0, 1, 2, 3].map((row) => (
            <div
              key={row}
              onClick={() => {
                soundEngine.playKeyClack()
                setLitRow(row)
              }}
              className="grid grid-cols-10 gap-1.5 cursor-pointer"
            >
              {Array.from({ length: 10 }).map((_, col) => {
                const active = row === litRow
                return (
                  <div
                    key={col}
                    className="h-7 sm:h-8 rounded-md border transition-all duration-200"
                    style={{
                      backgroundColor: active
                        ? work.accent
                        : 'rgba(255,255,255,0.05)',
                      borderColor: active
                        ? '#FFE0B8'
                        : 'rgba(255,255,255,0.1)',
                      boxShadow: active ? `0 0 14px ${work.accent}88` : 'none',
                    }}
                  />
                )
              })}
            </div>
          ))}
        </div>

        <div className="grid grid-cols-3 gap-2 pt-1">
          {extra.telemetryPoints.map((pt) => (
            <div
              key={pt.title}
              className="rounded-lg bg-white/[0.04] border border-white/10 px-2.5 py-2"
            >
              <div className="font-mono text-[9px] text-zinc-500 uppercase">{pt.title}</div>
              <div className="font-mono text-[11px] font-medium text-zinc-100 mt-0.5">
                {pt.stat}
              </div>
            </div>
          ))}
        </div>
      </div>
    )
  }

  // Works 03–07: Real 3D Artwork Stage + Interactive Telemetry Tabs + Live Signal Visualizer
  return (
    <div className="w-[400px] sm:w-[445px] h-full rounded-2xl bg-gradient-to-b from-[#101118] to-[#08090C] border border-white/12 p-5 sm:p-6 flex flex-col justify-between shrink-0 shadow-[0_20px_50px_rgba(0,0,0,0.45)]">
      <div className="flex items-center justify-between font-mono text-[10px] text-zinc-400">
        <span className="inline-flex items-center gap-1.5">
          <span
            className="h-1.5 w-1.5 rounded-full animate-pulse"
            style={{ backgroundColor: work.accent }}
          />
          {extra.liveTag}
        </span>
        <span style={{ color: work.accent }}>{work.sprint}</span>
      </div>

      {/* Rich 3D Visual Card */}
      <div className="relative h-48 sm:h-52 w-full rounded-xl overflow-hidden border border-white/12 bg-black">
        <img
          src={extra.previewImage}
          alt={work.title}
          className="h-full w-full object-cover transition-transform duration-500 hover:scale-105"
        />
        <div className="absolute inset-0 bg-gradient-to-t from-black/85 via-black/20 to-transparent flex flex-col justify-end p-4">
          <span
            className="font-mono text-[9px] uppercase tracking-widest mb-1"
            style={{ color: work.accent }}
          >
            {work.category}
          </span>
          <h3 className="text-xl sm:text-2xl font-medium tracking-tight text-white">
            {work.heroHeadline}
          </h3>
        </div>
      </div>

      {/* Interactive Telemetry Stage Selector */}
      <div className="space-y-2.5">
        <div className="grid grid-cols-3 gap-1.5">
          {extra.telemetryPoints.map((pt, idx) => {
            const selected = idx === activeMetricIdx
            return (
              <button
                key={pt.title}
                type="button"
                onClick={() => {
                  soundEngine.playHoverTick()
                  setActiveMetricIdx(idx)
                }}
                className={`rounded-xl border px-2.5 py-2 text-left transition-all cursor-pointer ${
                  selected
                    ? 'bg-white/[0.1] border-white/30'
                    : 'bg-white/[0.03] border-white/10 hover:bg-white/[0.06]'
                }`}
              >
                <div className="font-mono text-[9px] text-zinc-400 uppercase">
                  {pt.title}
                </div>
                <div
                  className="font-mono text-xs font-semibold mt-0.5"
                  style={{ color: selected ? work.accent : '#F3F1EC' }}
                >
                  {pt.stat}
                </div>
              </button>
            )
          })}
        </div>

        {/* Sleek Mini Live Signal Bars */}
        <div className="h-12 rounded-xl border border-white/10 bg-black/70 px-3 py-2 flex items-end gap-1.5">
          {Array.from({ length: 18 }).map((_, i) => {
            const pct =
              26 + ((i * 23 + work.title.length * 11 + activeMetricIdx * 19) % 72)
            return (
              <div key={i} className="flex-1 h-full flex items-end">
                <div
                  className="anim-bar-sweep w-full rounded-t-sm"
                  style={{
                    height: `${pct}%`,
                    animationDelay: `${i * 0.08}s`,
                    backgroundColor:
                      i % 5 === 0
                        ? work.accent
                        : i % 3 === 0
                          ? work.secondaryAccent
                          : 'rgba(255,255,255,0.22)',
                  }}
                />
              </div>
            )
          })}
        </div>
      </div>
    </div>
  )
}

const WorkMultiPanelGroup = memo(function WorkMultiPanelGroup({
  work,
  onStartProject,
  onNavigatePath,
}: {
  work: StudioWork
  onStartProject: (capability?: string) => void
  onNavigatePath?: (path: string) => void
}) {
  const extra = WORK_EXTRAS[work.id] ?? WORK_EXTRAS['nutzycraft-os']
  const isFlagship = work.id === 'nutzycraft-os'

  return (
    <div
      className="flex items-stretch gap-4 shrink-0 h-[min(560px,calc(100vh-190px))]"
      style={{ width: `${WORK_GROUP_WIDTH - 24}px` }}
    >
      {/* Panel 1: Flagship Overview + Live Proof KPIs + Dual CTAs */}
      <div className="relative w-[355px] sm:w-[385px] h-full rounded-2xl bg-gradient-to-b from-[#111218] to-[#09090D] border border-white/12 p-5 sm:p-6 flex flex-col justify-between shrink-0 overflow-hidden shadow-[0_20px_50px_rgba(0,0,0,0.45)]">
        {/* Top Accent Specular Line */}
        <div
          aria-hidden="true"
          className="pointer-events-none absolute inset-x-0 top-0 h-[2px] opacity-85"
          style={{
            background: `linear-gradient(90deg, transparent, ${work.accent}, transparent)`,
          }}
        />

        <div className="flex items-center justify-between font-mono text-[10px] uppercase tracking-wider text-zinc-400">
          <span
            className="inline-flex items-center gap-1.5 px-2.5 py-1 rounded-full border"
            style={{
              color: work.accent,
              borderColor: `${work.accent}35`,
              backgroundColor: `${work.accent}12`,
            }}
          >
            {work.index} · {work.category}
          </span>
          <span className="text-zinc-500">{work.date}</span>
        </div>

        <div className="my-auto py-3">
          <h2 className="text-3xl sm:text-4xl font-semibold tracking-[-0.03em] text-[#F8F7F4]">
            {work.title}
          </h2>
          <p className="mt-2.5 text-xs sm:text-[13px] leading-relaxed text-zinc-300">
            {work.brief.charAt(0) + work.brief.slice(1).toLowerCase()}
          </p>

          {/* Two High-Impact Live KPI Tiles */}
          <div className="mt-4 grid grid-cols-2 gap-2.5">
            {extra.kpis.map((kpi) => (
              <div
                key={kpi.label}
                className="rounded-xl bg-white/[0.04] border border-white/10 p-3"
              >
                <div
                  className="text-xl sm:text-2xl font-semibold tracking-tight"
                  style={{ color: work.accent }}
                >
                  {kpi.value}
                </div>
                <div className="font-mono text-[9px] uppercase tracking-wider text-zinc-400 mt-0.5">
                  {kpi.label}
                </div>
              </div>
            ))}
          </div>
        </div>

        <div className="space-y-3 border-t border-white/10 pt-3.5">
          <div className="grid grid-cols-2 gap-2 font-mono text-[9px] uppercase text-zinc-400">
            <div>
              <div className="text-zinc-500">DELIVERABLE</div>
              <div className="text-zinc-200 mt-0.5 truncate">{work.deliverable}</div>
            </div>
            <div>
              <div className="text-zinc-500">TIMELINE</div>
              <div className="text-zinc-200 mt-0.5 truncate">{work.sprint}</div>
            </div>
          </div>

          <div className="grid grid-cols-2 gap-2">
            <button
              type="button"
              onClick={() => {
                soundEngine.playKeyClack()
                onStartProject(`${work.title} (${work.category})`)
              }}
              className="py-2.5 px-3 rounded-xl font-mono text-[10px] font-semibold uppercase tracking-wider text-black transition-transform hover:scale-[1.02] cursor-pointer"
              style={{ backgroundColor: work.accent }}
            >
              {isFlagship ? 'Start ₹3.5K+ →' : 'Build Similar →'}
            </button>
            <button
              type="button"
              onClick={() => {
                soundEngine.playKeyClack()
                onNavigatePath?.(isFlagship ? '/services' : `/work/${work.id}`)
              }}
              className="py-2.5 px-3 rounded-xl border border-white/18 bg-white/[0.04] hover:bg-white/[0.1] font-mono text-[10px] uppercase tracking-wider text-zinc-200 inline-flex items-center justify-center gap-1 transition-colors cursor-pointer"
            >
              {isFlagship ? '09 Services' : 'Case Study'}
              <ArrowUpRight className="h-3 w-3" />
            </button>
          </div>
        </div>
      </div>

      {/* Panel 2: Rich Interactive Visual Showcase */}
      <WorkHeroPanel work={work} extra={extra} />

      {/* Panel 3: Architecture Breakdown (+ Quick India Services & Pricing on Work 01) */}
      <div className="w-[375px] sm:w-[410px] h-full rounded-2xl bg-gradient-to-b from-[#111218] to-[#09090D] border border-white/12 p-5 sm:p-6 flex flex-col justify-between shrink-0 shadow-[0_20px_50px_rgba(0,0,0,0.45)]">
        <div className="flex items-start justify-between gap-2">
          <div>
            <span className="font-mono text-[10px] uppercase tracking-widest text-zinc-500">
              {isFlagship ? 'INDIA STUDIO CAPABILITIES' : 'ARCHITECTURE BREAKDOWN'}
            </span>
            <h3 className="mt-0.5 text-xl sm:text-2xl font-medium text-[#F3F1EC] tracking-tight">
              {work.specsTitle}
            </h3>
          </div>
          <Sparkles className="h-4 w-4 shrink-0 mt-1" style={{ color: work.accent }} />
        </div>

        <div className="space-y-2.5 my-auto">
          {work.specs.map((spec, idx) => (
            <div
              key={spec.label}
              className="rounded-xl bg-white/[0.03] border border-white/8 p-3 hover:border-white/20 transition-colors"
            >
              <div className="flex items-center gap-2 font-mono text-[10px] uppercase tracking-wider text-[#F3F1EC]">
                <span
                  className="inline-flex h-4 w-4 items-center justify-center rounded text-[9px] font-semibold text-black"
                  style={{ backgroundColor: work.accent }}
                >
                  {idx + 1}
                </span>
                {spec.label}
              </div>
              <p className="mt-1.5 text-[11.5px] leading-relaxed text-zinc-400">
                {spec.body}
              </p>
            </div>
          ))}
        </div>

        {/* Work 01 gets Interactive India Pricing & Service Launcher; others get crisp stack chips */}
        {isFlagship ? (
          <div className="pt-2.5 border-t border-white/10">
            <div className="flex items-center justify-between font-mono text-[9px] uppercase tracking-wider text-zinc-400 mb-2">
              <span>TRANSPARENT INR PRICING</span>
              <span className="text-[#5EEAD4]">CLICK TO OPEN PAGE ↗</span>
            </div>
            <div className="grid grid-cols-2 gap-1.5">
              {INDIA_QUICK_SERVICES.map((svc) => {
                const Icon = svc.icon
                return (
                  <button
                    key={svc.slug}
                    type="button"
                    onClick={() => {
                      soundEngine.playKeyClack()
                      onNavigatePath?.(`/services/${svc.slug}`)
                    }}
                    className="flex items-center justify-between rounded-xl bg-white/[0.04] hover:bg-white/[0.1] border border-white/10 px-2.5 py-2 text-left transition-colors cursor-pointer"
                  >
                    <span className="inline-flex items-center gap-1.5 text-[11px] font-medium text-zinc-200">
                      <Icon className="h-3.5 w-3.5 shrink-0" style={{ color: svc.accent }} />
                      {svc.label}
                    </span>
                    <span
                      className="font-mono text-[10px] font-semibold"
                      style={{ color: svc.accent }}
                    >
                      {svc.price}
                    </span>
                  </button>
                )
              })}
            </div>
          </div>
        ) : (
          <div className="flex flex-wrap gap-1.5 pt-3 border-t border-white/10">
            {work.stack.map((tech) => (
              <span
                key={tech}
                className="px-2.5 py-1 rounded-lg bg-white/[0.05] border border-white/10 font-mono text-[10px] text-zinc-300"
              >
                {tech}
              </span>
            ))}
          </div>
        )}
      </div>

      {/* Panel 4: Warm High-Contrast Editorial Process & Instant Action Card (#F3F1EC) */}
      <div className="w-[375px] sm:w-[410px] h-full rounded-2xl bg-[#F3F1EC] text-[#09090B] p-5 sm:p-6 flex flex-col justify-between shrink-0 shadow-[0_20px_50px_rgba(0,0,0,0.45)]">
        <div className="flex items-start justify-between gap-2">
          <div>
            <span className="font-mono text-[10px] uppercase tracking-widest text-zinc-500">
              DELIVERY PIPELINE
            </span>
            <h3 className="mt-0.5 text-xl sm:text-2xl font-semibold tracking-tight text-black">
              {work.editorialTitle}
            </h3>
          </div>
          <CheckCircle2 className="h-5 w-5 text-emerald-600 shrink-0 mt-1" />
        </div>

        {/* Clean Modern Rounded Stacked System Layers */}
        <div className="my-auto py-2 space-y-1.5">
          {work.editorialLayers.map((layer, idx) => {
            const palette = [
              '#09090B',
              '#7B9EFF',
              '#B890FF',
              work.accent,
              '#FF786F',
              '#5A2FC4',
              '#18181B',
            ]
            const bg = palette[idx % palette.length]
            const darkBg = bg === '#09090B' || bg === '#5A2FC4' || bg === '#18181B'
            return (
              <div
                key={layer}
                className="h-8 sm:h-9 px-3.5 rounded-lg flex items-center justify-between font-mono text-[10px] font-semibold border border-black/10 shadow-xs transition-transform duration-200 hover:translate-x-2"
                style={{
                  backgroundColor: bg,
                  color: darkBg ? '#F3F1EC' : '#09090B',
                  marginLeft: `${idx * 7}px`,
                  marginRight: `${(work.editorialLayers.length - 1 - idx) * 7}px`,
                }}
              >
                <span className="opacity-70">0{idx + 1}</span>
                <span className="tracking-wider">{layer}</span>
              </div>
            )
          })}
        </div>

        <div className="border-t border-black/12 pt-3 flex items-center justify-between gap-2">
          <p className="font-mono text-[9px] uppercase tracking-wider text-zinc-600 leading-tight">
            {work.editorialSub}
          </p>
          <button
            type="button"
            onClick={() => {
              soundEngine.playKeyClack()
              onStartProject(`${work.title} Inquiry`)
            }}
            className="shrink-0 rounded-full bg-black text-white hover:bg-[#5A2FC4] px-3 py-1.5 font-mono text-[9px] uppercase tracking-wider transition-colors cursor-pointer"
          >
            Quote →
          </button>
        </div>
      </div>
    </div>
  )
})

export function EndlessStrip({
  initialWorkIndex,
  onBack,
  onStartProject,
  onNavigatePath,
  reducedMotion,
}: EndlessStripProps) {
  const trackRef = useRef<HTMLDivElement>(null)
  const progressBarRef = useRef<HTMLDivElement>(null)
  const targetXRef = useRef(SINGLE_LOOP_WIDTH + initialWorkIndex * WORK_GROUP_WIDTH)
  const currentXRef = useRef(SINGLE_LOOP_WIDTH + initialWorkIndex * WORK_GROUP_WIDTH)
  const velocityRef = useRef(0)
  const interferenceRef = useRef(0)
  const isDraggingRef = useRef(false)
  const lastDragXRef = useRef(0)

  const [activeWorkIdx, setActiveWorkIdx] = useState(initialWorkIndex)
  const [muted, setMuted] = useState(soundEngine.isMuted())
  const [indexOpen, setIndexOpen] = useState(false)
  const [istTime, setIstTime] = useState(formatIstClock)
  const { lang, setLang, t } = useLanguage()
  const [isPortraitMobile, setIsPortraitMobile] = useState(
    typeof window !== 'undefined' ? window.innerWidth < 768 : false,
  )

  useEffect(() => {
    return soundEngine.subscribe(setMuted)
  }, [])

  // Live Bhopal IST clock (updates cleanly every 30s)
  useEffect(() => {
    const id = window.setInterval(() => setIstTime(formatIstClock()), 30000)
    return () => window.clearInterval(id)
  }, [])

  useEffect(() => {
    const onResize = () => setIsPortraitMobile(window.innerWidth < 768)
    window.addEventListener('resize', onResize)
    return () => window.removeEventListener('resize', onResize)
  }, [])

  useEffect(() => {
    const nextPos = SINGLE_LOOP_WIDTH + initialWorkIndex * WORK_GROUP_WIDTH
    targetXRef.current = nextPos
    currentXRef.current = nextPos
    setActiveWorkIdx(initialWorkIndex)
  }, [initialWorkIndex])

  // Zero-lag endless horizontal loop physics + wheel + drag (ZERO React setState per scroll frame!)
  useEffect(() => {
    if (isPortraitMobile) return

    const onWheel = (e: WheelEvent) => {
      if (indexOpen) return
      e.preventDefault()
      const delta = Math.abs(e.deltaX) > Math.abs(e.deltaY) ? e.deltaX : e.deltaY
      targetXRef.current += delta * 1.35
      velocityRef.current = Math.min(1, velocityRef.current + Math.abs(delta) * 0.008)
    }

    const onPointerDown = (e: PointerEvent) => {
      if ((e.target as HTMLElement).closest('button, a')) return
      isDraggingRef.current = true
      lastDragXRef.current = e.clientX
    }

    const onPointerMove = (e: PointerEvent) => {
      if (!isDraggingRef.current) return
      const dx = lastDragXRef.current - e.clientX
      lastDragXRef.current = e.clientX
      targetXRef.current += dx * 1.55
      velocityRef.current = Math.min(1, velocityRef.current + Math.abs(dx) * 0.015)
    }

    const onPointerUp = () => {
      isDraggingRef.current = false
    }

    const onKeyDown = (e: KeyboardEvent) => {
      if (e.key === 'Escape') {
        if (indexOpen) setIndexOpen(false)
        else onBack()
      }
      if (e.key === 'ArrowRight') {
        soundEngine.playCrtBlip('next')
        targetXRef.current += WORK_GROUP_WIDTH
        velocityRef.current = 0.7
      }
      if (e.key === 'ArrowLeft') {
        soundEngine.playCrtBlip('prev')
        targetXRef.current -= WORK_GROUP_WIDTH
        velocityRef.current = 0.7
      }
    }

    window.addEventListener('wheel', onWheel, { passive: false })
    window.addEventListener('pointerdown', onPointerDown)
    window.addEventListener('pointermove', onPointerMove)
    window.addEventListener('pointerup', onPointerUp)
    window.addEventListener('keydown', onKeyDown)

    let rafId = 0
    const tick = () => {
      rafId = requestAnimationFrame(tick)

      const lerpFactor = reducedMotion ? 0.35 : 0.12
      const prev = currentXRef.current
      currentXRef.current += (targetXRef.current - currentXRef.current) * lerpFactor

      // Seamless infinite wrap across middle band [SINGLE_LOOP_WIDTH, 2 * SINGLE_LOOP_WIDTH]
      if (currentXRef.current >= SINGLE_LOOP_WIDTH * 2) {
        currentXRef.current -= SINGLE_LOOP_WIDTH
        targetXRef.current -= SINGLE_LOOP_WIDTH
      } else if (currentXRef.current < SINGLE_LOOP_WIDTH) {
        currentXRef.current += SINGLE_LOOP_WIDTH
        targetXRef.current += SINGLE_LOOP_WIDTH
      }

      if (trackRef.current) {
        trackRef.current.style.transform = `translate3d(-${currentXRef.current.toFixed(1)}px, 0, 0)`
      }

      const relative =
        (((currentXRef.current + window.innerWidth * 0.32) % SINGLE_LOOP_WIDTH) +
          SINGLE_LOOP_WIDTH) %
        SINGLE_LOOP_WIDTH

      if (progressBarRef.current) {
        const pct = relative / SINGLE_LOOP_WIDTH
        progressBarRef.current.style.transform = `scaleX(${Math.max(0.05, pct).toFixed(4)})`
      }

      const idx = Math.floor(relative / WORK_GROUP_WIDTH) % STUDIO_WORKS.length
      setActiveWorkIdx((prevIdx) => (prevIdx === idx ? prevIdx : idx))

      const instantSpeed = Math.abs(currentXRef.current - prev)
      const nextInterference = Math.max(
        velocityRef.current * 0.88,
        Math.min(1, instantSpeed / 58),
      )
      velocityRef.current *= 0.87
      interferenceRef.current = nextInterference < 0.015 ? 0 : nextInterference
    }

    rafId = requestAnimationFrame(tick)
    return () => {
      cancelAnimationFrame(rafId)
      window.removeEventListener('wheel', onWheel)
      window.removeEventListener('pointerdown', onPointerDown)
      window.removeEventListener('pointermove', onPointerMove)
      window.removeEventListener('pointerup', onPointerUp)
      window.removeEventListener('keydown', onKeyDown)
    }
  }, [indexOpen, isPortraitMobile, onBack, reducedMotion])

  const jumpToWork = (index: number) => {
    soundEngine.playCrtBlip('next')
    targetXRef.current = SINGLE_LOOP_WIDTH + index * WORK_GROUP_WIDTH
    velocityRef.current = 0.72
    setActiveWorkIdx(index)
    setIndexOpen(false)
    if (isPortraitMobile) {
      document
        .getElementById(`crt-mobile-work-${index}`)
        ?.scrollIntoView({ behavior: 'smooth', block: 'start' })
    }
  }

  return (
    <CrtOverlay interferenceRef={interferenceRef} reducedMotion={reducedMotion}>
      <div className="relative flex h-full w-full flex-col justify-between bg-[#050609] text-[#F3F1EC]">
        {/* Subtle Ambient Mesh Glow inside CRT OS */}
        <div
          aria-hidden="true"
          className="pointer-events-none absolute inset-0 opacity-60"
          style={{
            background:
              'radial-gradient(ellipse 65% 40% at 50% 0%, rgba(123,158,255,0.12), transparent 70%), radial-gradient(ellipse 50% 35% at 85% 100%, rgba(94,234,212,0.08), transparent 70%)',
          }}
        />

        {/* Top Studio OS Command Bar */}
        <header className="relative z-30 flex items-center justify-between gap-2 sm:gap-3 px-3 sm:px-7 py-2.5 sm:py-3 border-b border-white/10 bg-[#07080D]/90 backdrop-blur-md">
          {/* Left: Exit PC Pill + Live Branch Status */}
          <div className="flex items-center gap-2 min-w-0 shrink-0">
            <button
              type="button"
              onClick={() => {
                soundEngine.playKeyClack()
                onBack()
              }}
              className="inline-flex items-center gap-1 sm:gap-1.5 rounded-full border border-white/15 bg-white/[0.05] hover:bg-white/[0.12] hover:border-[#7B9EFF]/60 px-2.5 sm:px-3.5 py-1.5 font-mono text-[10px] uppercase tracking-wider text-zinc-200 transition-colors cursor-pointer shrink-0 whitespace-nowrap"
            >
              <ArrowLeft className="h-3 w-3" />
              <span className="sm:hidden">{t('Exit', 'बाहर')}</span>
              <span className="hidden sm:inline">{t('Exit PC', 'PC से बाहर')}</span>
            </button>

            <div className="hidden lg:inline-flex items-center gap-2 rounded-full border border-emerald-400/20 bg-emerald-500/10 px-3 py-1.5 font-mono text-[10px] text-emerald-300">
              <span className="h-1.5 w-1.5 rounded-full bg-emerald-400 animate-pulse" />
              BHOPAL, IN · {istTime} IST
            </div>
          </div>

          {/* Center: Brand Mark + OS Identity */}
          <div className="flex items-center gap-2 min-w-0 shrink-0">
            <div className="h-7 w-7 sm:h-8 sm:w-8 rounded-lg sm:rounded-xl bg-white/[0.06] border border-white/15 p-1 flex items-center justify-center shrink-0">
              <img
                src="/images/nutzy-mascot-transparent.png"
                alt="NutzyCraft"
                className="h-full w-full object-contain"
              />
            </div>
            <div className="hidden min-[400px]:flex items-center gap-2">
              <span className="font-semibold tracking-tight text-xs sm:text-base text-white whitespace-nowrap">
                NutzyCraft
              </span>
              <span className="hidden sm:inline-block rounded-md font-pixel text-[10px] px-1.5 py-0.5 bg-[#5EEAD4] text-black leading-none">
                INDIA OS
              </span>
            </div>
          </div>

          {/* Right: EN/हिं Toggle + Quick Studio Shortcuts + Audio + Index + CTA */}
          <div className="flex items-center gap-1.5 sm:gap-2 shrink-0">
            <div
              role="group"
              aria-label="CRT Language Switcher"
              className="inline-flex items-center rounded-full p-0.5 border border-white/15 bg-white/[0.05] font-mono text-[9px]"
            >
              <button
                type="button"
                onClick={() => setLang('en')}
                className={`px-1.5 sm:px-2 py-0.5 sm:py-1 rounded-full font-semibold transition-colors cursor-pointer ${
                  lang === 'en' ? 'bg-[#F3F1EC] text-black' : 'text-zinc-400 hover:text-white'
                }`}
              >
                EN
              </button>
              <button
                type="button"
                onClick={() => setLang('hi')}
                className={`px-1.5 sm:px-2 py-0.5 sm:py-1 rounded-full font-semibold transition-colors cursor-pointer ${
                  lang === 'hi' ? 'bg-[#FF9933] text-black' : 'text-zinc-400 hover:text-white'
                }`}
              >
                हिं
              </button>
            </div>

            <button
              type="button"
              onClick={() => {
                soundEngine.playKeyClack()
                onNavigatePath?.('/services')
              }}
              className="hidden md:inline-flex items-center gap-1 rounded-full border border-white/12 bg-white/[0.04] hover:bg-white/[0.1] px-3 py-1.5 font-mono text-[10px] uppercase tracking-wider text-zinc-200 transition-colors cursor-pointer"
            >
              {t('Services (09)', 'सेवाएं (09)')}
            </button>

            <a
              href="https://wa.me/94766899735?text=Hi%20NutzyCraft%20India%2C%20I%20would%20like%20to%20start%20a%20project!"
              target="_blank"
              rel="noreferrer"
              className="hidden xl:inline-flex items-center gap-1.5 rounded-full border border-emerald-400/25 bg-emerald-500/10 hover:bg-emerald-500/20 px-3 py-1.5 font-mono text-[10px] uppercase tracking-wider text-emerald-300 transition-colors"
            >
              <MessageCircle className="h-3 w-3" />
              WhatsApp
            </a>

            <button
              type="button"
              onClick={() => soundEngine.toggleMute()}
              aria-label={muted ? 'Unmute audio' : 'Mute audio'}
              className="hidden sm:flex h-8 w-8 items-center justify-center rounded-full border border-white/15 bg-white/[0.05] hover:border-[#B890FF] text-zinc-200 transition-colors cursor-pointer"
            >
              {muted ? <VolumeX className="h-3.5 w-3.5" /> : <Volume2 className="h-3.5 w-3.5" />}
            </button>

            <button
              type="button"
              onClick={() => {
                soundEngine.playHoverTick()
                setIndexOpen((v) => !v)
              }}
              aria-label="Toggle Archive Index"
              className={`inline-flex items-center gap-1.5 h-8 px-2.5 sm:px-3 rounded-full border font-mono text-[10px] uppercase tracking-wider transition-colors cursor-pointer ${
                indexOpen
                  ? 'bg-[#B890FF] text-black border-[#B890FF] font-semibold'
                  : 'border-white/15 bg-white/[0.05] hover:border-[#B890FF] text-zinc-200'
              }`}
            >
              {indexOpen ? <X className="h-3.5 w-3.5" /> : <LayoutGrid className="h-3.5 w-3.5" />}
              <span className="hidden sm:inline">Index</span>
            </button>

            <button
              type="button"
              onClick={() => {
                soundEngine.playKeyClack()
                onStartProject('Simple Website (From ₹3,500+)')
              }}
              className="inline-flex items-center gap-1 rounded-full bg-[#F3F1EC] hover:bg-[#5EEAD4] text-black px-2.5 sm:px-3.5 py-1.5 font-mono text-[9.5px] sm:text-[10px] font-semibold uppercase tracking-wider transition-colors cursor-pointer whitespace-nowrap"
            >
              <span className="sm:hidden">{t('Quote', 'कोटेशन')}</span>
              <span className="hidden sm:inline">{t('Start ₹3.5K+', '₹3.5K+ शुरू करें')}</span>
              <ArrowUpRight className="h-3 w-3" />
            </button>
          </div>
        </header>

        {/* Compact Studio Proof & Pricing Ribbon */}
        <div className="relative z-20 hidden sm:flex items-center justify-center gap-4 md:gap-7 px-6 py-2 border-b border-white/[0.07] bg-white/[0.02] font-mono text-[10px] uppercase tracking-wider text-zinc-400">
          <span className="text-zinc-200">
            <strong className="text-[#5EEAD4]">100+</strong> {t('PROJECTS SHIPPED', 'प्रोजेक्ट्स पूरे')}
          </span>
          <span className="text-white/15">•</span>
          <span className="text-zinc-200">
            <strong className="text-[#B890FF]">10+</strong> {t('COUNTRIES SERVED', 'देशों में सेवा')}
          </span>
          <span className="text-white/15">•</span>
          <span>{t('BHOPAL, INDIA × COLOMBO, SRI LANKA', 'भोपाल, भारत × कोलंबो, श्रीलंका')}</span>
          <span className="hidden lg:inline text-white/15">•</span>
          <span className="hidden lg:inline text-zinc-200">
            {t('WEBSITES', 'वेबसाइट')} <strong className="text-[#7B9EFF]">₹3,500+</strong> ·{' '}
            {t('SOFTWARE', 'सॉफ्टवेयर')} <strong className="text-[#FF786F]">₹12,000+</strong>
          </span>
        </div>

        {/* Modern Floating Quick-Index & Site Launcher Drawer */}
        {indexOpen && (
          <div className="absolute top-[56px] sm:top-[60px] right-3 sm:right-7 z-50 w-[min(calc(100vw-2rem),340px)] max-h-[calc(100dvh-120px)] overflow-y-auto rounded-2xl bg-[#0D0F16]/95 border border-white/18 p-3.5 shadow-[0_24px_60px_rgba(0,0,0,0.75)] backdrop-blur-xl">
            <div className="flex items-center justify-between px-2 pb-2 border-b border-white/10">
              <span className="font-mono text-[10px] uppercase tracking-widest text-zinc-400">
                STUDIO ARCHIVE (07)
              </span>
              <span className="font-mono text-[9px] text-[#5EEAD4]">CLICK TO JUMP</span>
            </div>

            <div className="space-y-1 mt-2">
              {STUDIO_WORKS.map((w, i) => (
                <button
                  key={w.id}
                  type="button"
                  onClick={() => jumpToWork(i)}
                  className={`w-full flex items-center justify-between rounded-xl px-2.5 py-2 text-left text-xs transition-all cursor-pointer ${
                    i === activeWorkIdx
                      ? 'bg-[#F3F1EC] text-black font-semibold'
                      : 'text-zinc-300 hover:bg-white/[0.08]'
                  }`}
                >
                  <span className="inline-flex items-center gap-2">
                    <span
                      className="h-2 w-2 rounded-full shrink-0"
                      style={{ backgroundColor: w.accent }}
                    />
                    <span className="font-mono text-[10px] opacity-70">{w.index}</span>
                    <span>{w.title}</span>
                  </span>
                  <span className="font-mono text-[9px] opacity-70">{w.category}</span>
                </button>
              ))}
            </div>

            <div className="mt-3 pt-2.5 border-t border-white/10 grid grid-cols-2 gap-1.5 font-mono text-[10px]">
              <button
                type="button"
                onClick={() => {
                  setIndexOpen(false)
                  onNavigatePath?.('/services')
                }}
                className="rounded-xl bg-white/[0.06] hover:bg-white/[0.12] px-2.5 py-2 text-zinc-200 text-left cursor-pointer"
              >
                All Services (09) ↗
              </button>
              <button
                type="button"
                onClick={() => {
                  setIndexOpen(false)
                  onNavigatePath?.('/about')
                }}
                className="rounded-xl bg-white/[0.06] hover:bg-white/[0.12] px-2.5 py-2 text-zinc-200 text-left cursor-pointer"
              >
                About India HQ ↗
              </button>
              <button
                type="button"
                onClick={() => {
                  setIndexOpen(false)
                  onNavigatePath?.('/work')
                }}
                className="rounded-xl bg-white/[0.06] hover:bg-white/[0.12] px-2.5 py-2 text-zinc-200 text-left cursor-pointer"
              >
                Case Studies ↗
              </button>
              <button
                type="button"
                onClick={() => {
                  setIndexOpen(false)
                  onNavigatePath?.('/careers')
                }}
                className="rounded-xl bg-white/[0.06] hover:bg-white/[0.12] px-2.5 py-2 text-zinc-400 text-left cursor-pointer"
              >
                Careers (0 Open) ↗
              </button>
            </div>
          </div>
        )}

        {/* Main CRT Exhibition Body */}
        {isPortraitMobile ? (
          /* Dedicated Modern Portrait Card Stack (< 768px) */
          <div className="relative z-10 flex-1 overflow-y-auto px-4 py-5 space-y-6">
            {/* Mobile Quick Proof Card */}
            <div className="rounded-2xl border border-[#5EEAD4]/25 bg-gradient-to-br from-[#101622] to-[#090B10] p-4 grid grid-cols-3 gap-2 text-center">
              <div>
                <div className="text-lg font-semibold text-[#5EEAD4]">100+</div>
                <div className="font-mono text-[9px] text-zinc-400">PROJECTS</div>
              </div>
              <div>
                <div className="text-lg font-semibold text-[#B890FF]">10+</div>
                <div className="font-mono text-[9px] text-zinc-400">COUNTRIES</div>
              </div>
              <div>
                <div className="text-lg font-semibold text-[#7B9EFF]">₹3.5K+</div>
                <div className="font-mono text-[9px] text-zinc-400">WEBSITES</div>
              </div>
            </div>

            {STUDIO_WORKS.map((work, idx) => {
              const extra = WORK_EXTRAS[work.id] ?? WORK_EXTRAS['nutzycraft-os']
              return (
                <div
                  key={work.id}
                  id={`crt-mobile-work-${idx}`}
                  className="scroll-mt-4 rounded-2xl border border-white/12 bg-[#0D0E14] p-4 space-y-4"
                >
                  <div className="flex justify-between font-mono text-[10px] text-zinc-400">
                    <span style={{ color: work.accent }}>
                      {work.index} · {work.category}
                    </span>
                    <span>{work.date}</span>
                  </div>

                  <div className="relative h-40 w-full rounded-xl overflow-hidden border border-white/10 bg-black flex items-center justify-center">
                    <img
                      src={extra.previewImage}
                      alt={work.title}
                      className={`h-full w-full ${
                        work.id === 'nutzycraft-os' ? 'object-contain p-3' : 'object-cover'
                      }`}
                    />
                  </div>

                  <div>
                    <h2 className="text-2xl font-semibold text-[#F3F1EC]">{work.title}</h2>
                    <p className="mt-1.5 text-xs text-zinc-400 leading-relaxed">
                      {work.brief.charAt(0) + work.brief.slice(1).toLowerCase()}
                    </p>
                  </div>

                  <div className="grid grid-cols-2 gap-2">
                    {extra.kpis.map((kpi) => (
                      <div
                        key={kpi.label}
                        className="rounded-xl bg-white/[0.04] border border-white/10 p-2.5"
                      >
                        <div className="text-lg font-semibold" style={{ color: work.accent }}>
                          {kpi.value}
                        </div>
                        <div className="font-mono text-[9px] text-zinc-400 uppercase">
                          {kpi.label}
                        </div>
                      </div>
                    ))}
                  </div>

                  <div className="grid grid-cols-2 gap-2">
                    <button
                      type="button"
                      onClick={() => onStartProject(work.title)}
                      className="py-2.5 rounded-xl font-mono text-[10px] font-semibold uppercase text-black cursor-pointer"
                      style={{ backgroundColor: work.accent }}
                    >
                      Build Similar →
                    </button>
                    <button
                      type="button"
                      onClick={() =>
                        onNavigatePath?.(
                          work.id === 'nutzycraft-os' ? '/services' : `/work/${work.id}`,
                        )
                      }
                      className="py-2.5 rounded-xl border border-white/15 bg-white/[0.04] font-mono text-[10px] uppercase text-zinc-200 cursor-pointer"
                    >
                      {work.id === 'nutzycraft-os' ? 'Services ↗' : 'Details ↗'}
                    </button>
                  </div>
                </div>
              )
            })}
          </div>
        ) : (
          /* Desktop Endless Horizontal Strip (3 Seamless Virtual Loops) */
          <div className="relative z-10 flex-1 flex items-center overflow-hidden cursor-grab active:cursor-grabbing">
            <div
              ref={trackRef}
              className="flex items-center gap-6 will-change-transform pl-8"
            >
              {[0, 1, 2].map((copyIdx) =>
                STUDIO_WORKS.map((work) => (
                  <WorkMultiPanelGroup
                    key={`${copyIdx}-${work.id}`}
                    work={work}
                    onStartProject={onStartProject}
                    onNavigatePath={onNavigatePath}
                  />
                )),
              )}
            </div>
          </div>
        )}

        {/* Upgraded Interactive Bottom Studio Dock */}
        <footer className="relative z-30 flex items-center justify-between gap-3 px-4 sm:px-7 py-3 border-t border-white/10 bg-[#07080D]/92 backdrop-blur-md">
          {/* Left: Mini Scroll Progress Track */}
          <div className="hidden lg:flex items-center gap-2.5 w-48 shrink-0">
            <span className="font-mono text-[10px] text-zinc-400">
              0{activeWorkIdx + 1}/0{STUDIO_WORKS.length}
            </span>
            <div className="h-1 flex-1 rounded-full bg-white/10 overflow-hidden">
              <div
                ref={progressBarRef}
                className="h-full w-full origin-left rounded-full bg-gradient-to-r from-[#5EEAD4] via-[#B890FF] to-[#FF786F]"
                style={{ transform: 'scaleX(0.14)' }}
              />
            </div>
          </div>

          {/* Center: Clickable 7-Work Pill Switcher Dock */}
          <div className="flex-1 min-w-0 flex items-center justify-start lg:justify-center gap-1 sm:gap-1.5 overflow-x-auto no-scrollbar">
            {STUDIO_WORKS.map((w, idx) => {
              const active = idx === activeWorkIdx
              const meta = WORK_EXTRAS[w.id]
              return (
                <button
                  key={w.id}
                  type="button"
                  onClick={() => jumpToWork(idx)}
                  className={`inline-flex items-center gap-1.5 rounded-full px-2.5 sm:px-3 py-1.5 font-mono text-[10px] uppercase tracking-wider transition-all whitespace-nowrap cursor-pointer ${
                    active
                      ? 'bg-[#F3F1EC] text-black font-semibold shadow-sm'
                      : 'bg-white/[0.04] text-zinc-400 hover:bg-white/[0.1] hover:text-white'
                  }`}
                >
                  <span
                    className="h-1.5 w-1.5 rounded-full shrink-0"
                    style={{ backgroundColor: active ? '#09090B' : w.accent }}
                  />
                  <span className="hidden md:inline">{w.index}</span>
                  <span>{meta?.shortLabel ?? w.title}</span>
                </button>
              )
            })}
          </div>

          {/* Right: Tactile Prev / Next + Explore Cue */}
          <div className="flex items-center gap-1.5 shrink-0">
            <span className="hidden xl:inline font-mono text-[10px] uppercase tracking-wider text-zinc-500 mr-2">
              SCROLL OR DRAG
            </span>
            <button
              type="button"
              onClick={() =>
                jumpToWork(
                  (activeWorkIdx - 1 + STUDIO_WORKS.length) % STUDIO_WORKS.length,
                )
              }
              aria-label="Previous work"
              className="flex h-8 w-8 items-center justify-center rounded-full border border-white/15 bg-white/[0.05] hover:border-[#7B9EFF] hover:text-[#7B9EFF] text-zinc-300 transition-colors cursor-pointer"
            >
              <ArrowLeft className="h-3.5 w-3.5" />
            </button>
            <button
              type="button"
              onClick={() => jumpToWork((activeWorkIdx + 1) % STUDIO_WORKS.length)}
              aria-label="Next work"
              className="flex h-8 w-8 items-center justify-center rounded-full border border-white/15 bg-white/[0.05] hover:border-[#FF786F] hover:text-[#FF786F] text-zinc-300 transition-colors cursor-pointer"
            >
              <ArrowRight className="h-3.5 w-3.5" />
            </button>
          </div>
        </footer>
      </div>
    </CrtOverlay>
  )
}
