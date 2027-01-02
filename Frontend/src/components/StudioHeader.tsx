import { useEffect, useRef, useState } from 'react'
import {
  ChevronDown,
  ChevronRight,
  ArrowRight,
  ArrowUpRight,
  Send,
  Smartphone,
  Globe,
  Building2,
  Workflow,
  Database,
  Bot,
  Brain,
  ScanLine,
  Sparkles,
  Monitor,
  Clock,
  Check,
  Menu,
  X,
} from 'lucide-react'
import { SERVICES_CATALOG, type ServiceDetail } from '../data/servicesData'
import { STUDIO_WORKS, type StudioWork } from '../data/works'
import { soundEngine } from '../audio/SoundEngine'
import { TirangaHairline } from './IndianMotifs'
import { useLanguage } from '../i18n/LanguageContext'

interface StudioHeaderProps {
  currentPath: string
  muted: boolean
  onToggleMute: () => void
  onNavigatePath: (path: string) => void
  onOpenLibrary: (workIndex?: number) => void
  onStartProject: (scope?: string) => void
}

const WORK_THUMBS: Record<string, string> = {
  'nutzycraft-os': '/images/work-nutzycraft-real.jpg',
  'pilot-ai': '/images/work-pilotai-real.jpg',
  'budget-flow': '/images/work-budgetflow-real.svg',
  'autopulse-ml': '/images/work-autopulse-real.svg',
  'medilink-rx': '/images/work-medilink-real.jpg',
  'railtrack-live': '/images/work-railtrack-real.svg',
  'greenwave-eco': '/images/work-greenwave-real.svg',
}

function ServiceIcon({ name }: { name: ServiceDetail['icon'] }) {
  const cls = 'h-[18px] w-[18px] shrink-0'
  switch (name) {
    case 'smartphone':
      return <Smartphone className={cls} />
    case 'globe':
      return <Globe className={cls} />
    case 'building':
      return <Building2 className={cls} />
    case 'workflow':
      return <Workflow className={cls} />
    case 'database':
      return <Database className={cls} />
    case 'bot':
      return <Bot className={cls} />
    case 'brain':
      return <Brain className={cls} />
    case 'scan':
      return <ScanLine className={cls} />
    case 'sparkles':
      return <Sparkles className={cls} />
  }
}

export function StudioHeader({
  currentPath,
  muted,
  onToggleMute,
  onNavigatePath,
  onOpenLibrary,
  onStartProject,
}: StudioHeaderProps) {
  const [openMenu, setOpenMenu] = useState<'services' | 'work' | null>(null)
  const [hoveredService, setHoveredService] = useState<ServiceDetail | null>(null)
  const [hoveredWork, setHoveredWork] = useState<StudioWork>(STUDIO_WORKS[2]) // BudgetFlow default
  const [mobileOpen, setMobileOpen] = useState(false)
  const [overDark, setOverDark] = useState(false)
  const { lang, setLang, t } = useLanguage()
  const headerRef = useRef<HTMLElement>(null)
  const progressBarRef = useRef<HTMLDivElement>(null)
  const closeTimerRef = useRef<number | null>(null)

  const engineeringServices = SERVICES_CATALOG.filter((s) => s.group === 'Engineering')
  const aiServices = SERVICES_CATALOG.filter((s) => s.group === 'AI')

  useEffect(() => {
    const onKey = (e: KeyboardEvent) => {
      if (e.key === 'Escape') {
        setOpenMenu(null)
        setMobileOpen(false)
      }
    }
    const onClickOutside = (e: MouseEvent) => {
      if (headerRef.current && !headerRef.current.contains(e.target as Node)) {
        setOpenMenu(null)
      }
    }
    window.addEventListener('keydown', onKey)
    window.addEventListener('mousedown', onClickOutside)
    return () => {
      window.removeEventListener('keydown', onKey)
      window.removeEventListener('mousedown', onClickOutside)
    }
  }, [])

  // Zero-re-render GPU scroll progress bar + throttled dark-section detection
  useEffect(() => {
    let raf = 0

    const update = () => {
      const doc = document.documentElement
      const maxScroll = Math.max(1, doc.scrollHeight - window.innerHeight)
      const pct = Math.max(0, Math.min(1, window.scrollY / maxScroll))
      if (progressBarRef.current) {
        progressBarRef.current.style.transform = `scaleX(${pct.toFixed(4)})`
      }

      if (currentPath !== '/') {
        setOverDark((prev) => (prev ? false : prev))
        return
      }
      const aboutEl = document.getElementById('about')
      if (aboutEl) {
        const r = aboutEl.getBoundingClientRect()
        const inGlobe = r.top < 72 && r.bottom > 48
        const nearFooter =
          window.scrollY + window.innerHeight > doc.scrollHeight - 480
        const nextDark = inGlobe || nearFooter
        setOverDark((prev) => (prev === nextDark ? prev : nextDark))
      }
    }

    const onScroll = () => {
      cancelAnimationFrame(raf)
      raf = requestAnimationFrame(update)
    }

    update()
    window.addEventListener('scroll', onScroll, { passive: true })
    window.addEventListener('resize', onScroll)
    return () => {
      cancelAnimationFrame(raf)
      window.removeEventListener('scroll', onScroll)
      window.removeEventListener('resize', onScroll)
    }
  }, [currentPath])

  const openMega = (menu: 'services' | 'work') => {
    if (closeTimerRef.current) window.clearTimeout(closeTimerRef.current)
    if (openMenu !== menu) {
      setHoveredService(null)
    }
    setOpenMenu(menu)
  }

  const scheduleClose = () => {
    if (closeTimerRef.current) window.clearTimeout(closeTimerRef.current)
    closeTimerRef.current = window.setTimeout(() => {
      setOpenMenu(null)
      setHoveredService(null)
    }, 190)
  }

  const go = (path: string) => {
    soundEngine.playHoverTick()
    setOpenMenu(null)
    setHoveredService(null)
    setMobileOpen(false)
    onNavigatePath(path)
  }

  const useDarkChrome = overDark && openMenu === null
  const isHome = currentPath === '/'
  const isAbout = currentPath === '/about'
  const isServices = currentPath.startsWith('/services')
  const isWork = currentPath.startsWith('/work')
  const isCareers = currentPath === '/careers'

  // Lock background page scroll when mobile navigation sheet is open
  useEffect(() => {
    if (!mobileOpen) return
    const prev = document.body.style.overflow
    document.body.style.overflow = 'hidden'
    return () => {
      document.body.style.overflow = prev
    }
  }, [mobileOpen])

  return (
    <>
      {/* Subtle frosted app backdrop dim when a mega-menu sheet is open */}
      {openMenu !== null && (
        <div
          aria-hidden="true"
          onClick={() => setOpenMenu(null)}
          className="hidden lg:block fixed inset-0 z-40 bg-black/22 backdrop-blur-[2px] transition-opacity duration-200"
        />
      )}

      {/* Mobile navigation sheet backdrop */}
      {mobileOpen && (
        <div
          aria-hidden="true"
          onClick={() => setMobileOpen(false)}
          className="lg:hidden fixed inset-0 z-40 bg-black/35 backdrop-blur-[2px]"
        />
      )}

      <header
        ref={headerRef}
        onMouseLeave={scheduleClose}
        className="fixed top-0 inset-x-0 z-50 transition-colors duration-300"
      >
        {/* Top Sleek App Header Bar */}
        <div
          className={`relative border-b backdrop-blur-xl transition-colors duration-300 ${
            openMenu !== null
              ? 'bg-white/95 border-black/10 text-[#09090B]'
              : useDarkChrome
                ? 'bg-[#0A0A0D]/85 border-white/12 text-[#F3F1EC]'
                : 'bg-[#F3F1EC]/90 border-black/10 text-[#09090B]'
          }`}
        >
          <div className="mx-auto max-w-7xl h-14 sm:h-16 px-3 sm:px-6 lg:px-8 flex items-center justify-between gap-2 sm:gap-4">
            {/* LEFT: NutzyCraft India Brand Mark */}
            <button
              type="button"
              onClick={() => go('/')}
              className="flex items-center gap-2 sm:gap-2.5 min-w-0 shrink-0 cursor-pointer group focus:outline-none"
            >
              <img
                src="/images/nutzy-mascot-transparent.png"
                alt="NutzyCraft"
                className="h-8 w-8 sm:h-9 sm:w-9 shrink-0 object-contain anim-mascot-float group-hover:scale-110 transition-transform duration-300"
              />
              <span className="text-[15px] sm:text-[17px] font-semibold tracking-tight whitespace-nowrap">
                NutzyCraft
              </span>
              <span
                className={`hidden sm:inline-flex items-center gap-1.5 font-mono text-[10px] uppercase tracking-widest px-2 py-0.5 rounded-md shrink-0 ${
                  useDarkChrome
                    ? 'bg-white/10 text-[#5EEAD4]'
                    : 'bg-[#5A2FC4]/10 text-[#5A2FC4]'
                }`}
              >
                <TirangaHairline className="w-3.5 h-[2px]" />
                <span>India</span>
              </span>
            </button>

            {/* CENTER: App-Style Segmented Nav Pill */}
            <nav
              className={`hidden lg:flex items-center gap-1 rounded-full p-1 border transition-colors ${
                useDarkChrome
                  ? 'bg-white/[0.05] border-white/10'
                  : 'bg-black/[0.04] border-black/[0.07]'
              }`}
            >
              {[
                { label: t('Home', 'होम'), path: '/', active: isHome },
                { label: t('About', 'परिचय'), path: '/about', active: isAbout },
              ].map((item) => (
                <button
                  key={item.path}
                  type="button"
                  onClick={() => go(item.path)}
                  className={`px-4 py-1.5 rounded-full text-[13px] font-medium transition-all cursor-pointer ${
                    item.active
                      ? useDarkChrome
                        ? 'bg-[#F3F1EC] text-black shadow-sm'
                        : 'bg-white text-black shadow-sm'
                      : 'opacity-75 hover:opacity-100'
                  }`}
                >
                  {item.label}
                </button>
              ))}

              {/* Services App Popover Trigger */}
              <button
                type="button"
                onMouseEnter={() => openMega('services')}
                onClick={() =>
                  setOpenMenu((prev) => (prev === 'services' ? null : 'services'))
                }
                className={`px-4 py-1.5 rounded-full text-[13px] font-medium inline-flex items-center gap-1 transition-all cursor-pointer ${
                  isServices || openMenu === 'services'
                    ? useDarkChrome
                      ? 'bg-[#F3F1EC] text-black shadow-sm'
                      : 'bg-white text-black shadow-sm'
                    : 'opacity-75 hover:opacity-100'
                }`}
              >
                <span>{t('Services', 'सेवाएं')}</span>
                <ChevronDown
                  className={`h-3.5 w-3.5 transition-transform duration-200 ${
                    openMenu === 'services' ? 'rotate-180 text-[#5A2FC4]' : ''
                  }`}
                />
              </button>

              {/* Work App Popover Trigger */}
              <button
                type="button"
                onMouseEnter={() => openMega('work')}
                onClick={() =>
                  setOpenMenu((prev) => (prev === 'work' ? null : 'work'))
                }
                className={`px-4 py-1.5 rounded-full text-[13px] font-medium inline-flex items-center gap-1 transition-all cursor-pointer ${
                  isWork || openMenu === 'work'
                    ? useDarkChrome
                      ? 'bg-[#F3F1EC] text-black shadow-sm'
                      : 'bg-white text-black shadow-sm'
                    : 'opacity-75 hover:opacity-100'
                }`}
              >
                <span>{t('Work', 'प्रोजेक्ट्स')}</span>
                <ChevronDown
                  className={`h-3.5 w-3.5 transition-transform duration-200 ${
                    openMenu === 'work' ? 'rotate-180 text-[#5A2FC4]' : ''
                  }`}
                />
              </button>

              <button
                type="button"
                onClick={() => go('/careers')}
                className={`px-4 py-1.5 rounded-full text-[13px] font-medium transition-all cursor-pointer ${
                  isCareers
                    ? useDarkChrome
                      ? 'bg-[#F3F1EC] text-black shadow-sm'
                      : 'bg-white text-black shadow-sm'
                    : 'opacity-75 hover:opacity-100'
                }`}
              >
                {t('Careers', 'करियर')}
              </button>
            </nav>

            {/* RIGHT: EN | हिन्दी Switcher + Animated Equalizer + Let's Talk Pill */}
            <div className="flex items-center gap-1.5 sm:gap-2 shrink-0">
              {/* Sleek Bilingual Language Toggle Pill */}
              <div
                role="group"
                aria-label="Language switcher"
                className={`inline-flex items-center rounded-full p-0.5 border font-mono text-[10px] transition-colors shrink-0 ${
                  useDarkChrome
                    ? 'bg-white/[0.06] border-white/15'
                    : 'bg-black/[0.05] border-black/10'
                }`}
              >
                <button
                  type="button"
                  onClick={() => setLang('en')}
                  className={`px-1.5 sm:px-2 py-0.5 sm:py-1 rounded-full font-semibold transition-all cursor-pointer ${
                    lang === 'en'
                      ? useDarkChrome
                        ? 'bg-[#F3F1EC] text-black shadow-xs'
                        : 'bg-white text-black shadow-xs'
                      : 'opacity-65 hover:opacity-100'
                  }`}
                >
                  EN
                </button>
                <button
                  type="button"
                  onClick={() => setLang('hi')}
                  className={`px-1.5 sm:px-2 py-0.5 sm:py-1 rounded-full font-semibold transition-all cursor-pointer ${
                    lang === 'hi'
                      ? 'bg-[#FF9933] text-black shadow-xs'
                      : 'opacity-70 hover:opacity-100'
                  }`}
                >
                  हिं
                </button>
              </div>
              <button
                type="button"
                onClick={onToggleMute}
                aria-label={muted ? 'Unmute audio' : 'Mute audio'}
                title={muted ? 'Sound Muted' : 'Audio Synth Active'}
                className={`hidden sm:flex h-9 w-9 shrink-0 items-center justify-center gap-[2.5px] rounded-full border transition-all cursor-pointer ${
                  useDarkChrome
                    ? 'border-white/15 bg-white/5 hover:border-white/40'
                    : 'border-black/12 bg-white/80 hover:border-black/30'
                }`}
              >
                {[0, 1, 2, 3].map((bar) => (
                  <span
                    key={bar}
                    className={`w-[2px] rounded-full transition-all duration-300 ${
                      muted ? 'h-1 opacity-35 bg-current' : 'anim-eq-bar'
                    }`}
                    style={{
                      backgroundColor: !muted
                        ? useDarkChrome
                          ? '#5EEAD4'
                          : '#5A2FC4'
                        : undefined,
                      animationDelay: `${bar * 0.14}s`,
                    }}
                  />
                ))}
              </button>

              <button
                type="button"
                onClick={() => {
                  soundEngine.playKeyClack()
                  setOpenMenu(null)
                  setMobileOpen(false)
                  onStartProject()
                }}
                className={`group relative overflow-hidden h-8 sm:h-10 px-3 sm:px-5 rounded-full text-white text-[11px] sm:text-sm font-medium whitespace-nowrap shrink-0 inline-flex items-center gap-1.5 sm:gap-2 transition-all active:scale-95 cursor-pointer shadow-sm ${
                  currentPath === '/contact'
                    ? 'bg-[#5A2FC4] ring-4 ring-[#5A2FC4]/20'
                    : 'bg-[#09090B] hover:bg-[#5A2FC4]'
                }`}
              >
                <span
                  aria-hidden="true"
                  className="pointer-events-none absolute inset-0 -translate-x-full group-hover:translate-x-full transition-transform duration-700 bg-gradient-to-r from-transparent via-white/25 to-transparent"
                />
                <span>{t("Let's Talk", 'बात करें')}</span>
                <Send className="hidden min-[380px]:inline-block h-3 w-3 sm:h-3.5 sm:w-3.5 group-hover:translate-x-0.5 group-hover:-translate-y-0.5 transition-transform" />
              </button>

              <button
                type="button"
                onClick={() => {
                  soundEngine.playHoverTick()
                  setMobileOpen((v) => !v)
                }}
                aria-label="Toggle mobile menu"
                aria-expanded={mobileOpen}
                className={`lg:hidden flex h-8 w-8 sm:h-9 sm:w-9 shrink-0 items-center justify-center rounded-full border cursor-pointer transition-colors ${
                  useDarkChrome
                    ? 'border-white/20 bg-white/10 text-white'
                    : 'border-black/15 bg-black/5 text-black'
                }`}
              >
                {mobileOpen ? <X className="h-4 w-4" /> : <Menu className="h-4 w-4" />}
              </button>
            </div>
          </div>

          {/* Thin GPU Scroll Progress Hairline */}
          <div className="h-[2px] w-full bg-transparent overflow-hidden">
            <div
              ref={progressBarRef}
              className="h-full w-full origin-left will-change-transform"
              style={{
                transform: 'scaleX(0)',
                background:
                  'linear-gradient(90deg, #5EEAD4 0%, #B890FF 60%, #FF786F 100%)',
              }}
            />
          </div>
        </div>

        {/* ================= FLOATING APP-STYLE SERVICES SHEET ================= */}
        {openMenu === 'services' && (
          <div
            onMouseEnter={() => openMega('services')}
            className="hidden lg:block px-6 pt-3 pointer-events-none"
          >
            <div className="pointer-events-auto anim-mega-in mx-auto max-w-6xl rounded-[26px] bg-white/97 backdrop-blur-2xl text-[#09090B] border border-black/10 shadow-[0_32px_90px_rgba(0,0,0,0.22)] overflow-hidden">
              <div className="p-6 grid grid-cols-12 gap-6">
                {/* Column 1: Engineering App Tiles */}
                <div className="col-span-4 space-y-2.5">
                  <div className="px-2.5 flex items-center justify-between">
                    <span className="font-mono text-[10px] font-semibold uppercase tracking-[0.18em] text-zinc-400">
                      Engineering
                    </span>
                    <span className="font-mono text-[10px] text-zinc-400">05</span>
                  </div>

                  <div className="space-y-1">
                    {engineeringServices.map((service) => {
                      const isSelected = hoveredService?.slug === service.slug
                      return (
                        <button
                          key={service.slug}
                          type="button"
                          onMouseEnter={() => {
                            setHoveredService(service)
                            soundEngine.playHoverTick()
                          }}
                          onClick={() => go(`/services/${service.slug}`)}
                          className={`w-full flex items-center gap-3 p-2.5 rounded-2xl text-left transition-all duration-200 cursor-pointer group ${
                            isSelected
                              ? 'bg-[#F3F1EC] shadow-[inset_0_0_0_1px_rgba(9,9,11,0.08)]'
                              : 'hover:bg-[#F7F6F3]'
                          }`}
                        >
                          {/* Vibrant App Squircle Icon */}
                          <span
                            className="flex h-10 w-10 shrink-0 items-center justify-center rounded-xl text-black transition-transform duration-200 group-hover:scale-105 shadow-sm"
                            style={{
                              backgroundColor: isSelected
                                ? service.accent
                                : `${service.accent}2E`,
                            }}
                          >
                            <ServiceIcon name={service.icon} />
                          </span>

                          <div className="min-w-0 flex-1">
                            <div className="flex items-center justify-between gap-2">
                              <span className="text-[14px] font-semibold text-[#09090B] truncate">
                                {service.title}
                              </span>
                              <span className="shrink-0 rounded-full bg-black/[0.05] px-2 py-0.5 font-mono text-[10px] font-medium text-zinc-700">
                                {service.startingInr}
                              </span>
                            </div>
                            <p className="text-[11.5px] text-zinc-500 mt-0.5 truncate">
                              {service.shortDesc}
                            </p>
                          </div>
                        </button>
                      )
                    })}
                  </div>
                </div>

                {/* Column 2: AI App Tiles */}
                <div className="col-span-4 space-y-2.5">
                  <div className="px-2.5 flex items-center justify-between">
                    <span className="font-mono text-[10px] font-semibold uppercase tracking-[0.18em] text-[#5A2FC4]">
                      AI &amp; Intelligence
                    </span>
                    <span className="font-mono text-[10px] text-zinc-400">04</span>
                  </div>

                  <div className="space-y-1">
                    {aiServices.map((service) => {
                      const isSelected = hoveredService?.slug === service.slug
                      return (
                        <button
                          key={service.slug}
                          type="button"
                          onMouseEnter={() => {
                            setHoveredService(service)
                            soundEngine.playHoverTick()
                          }}
                          onClick={() => go(`/services/${service.slug}`)}
                          className={`w-full flex items-center gap-3 p-2.5 rounded-2xl text-left transition-all duration-200 cursor-pointer group ${
                            isSelected
                              ? 'bg-[#F3F1EC] shadow-[inset_0_0_0_1px_rgba(9,9,11,0.08)]'
                              : 'hover:bg-[#F7F6F3]'
                          }`}
                        >
                          <span
                            className="flex h-10 w-10 shrink-0 items-center justify-center rounded-xl text-black transition-transform duration-200 group-hover:scale-105 shadow-sm"
                            style={{
                              backgroundColor: isSelected
                                ? service.accent
                                : `${service.accent}2E`,
                            }}
                          >
                            <ServiceIcon name={service.icon} />
                          </span>

                          <div className="min-w-0 flex-1">
                            <div className="flex items-center justify-between gap-2">
                              <span className="text-[14px] font-semibold text-[#09090B] truncate">
                                {service.title}
                              </span>
                              <span className="shrink-0 rounded-full bg-black/[0.05] px-2 py-0.5 font-mono text-[10px] font-medium text-zinc-700">
                                {service.startingInr}
                              </span>
                            </div>
                            <p className="text-[11.5px] text-zinc-500 mt-0.5 truncate">
                              {service.shortDesc}
                            </p>
                          </div>
                        </button>
                      )
                    })}
                  </div>
                </div>

                {/* Column 3: LIVE INTERACTIVE APP INSPECTOR CARD */}
                <div className="col-span-4">
                  {hoveredService ? (
                    /* Dynamic Live Service Preview Card on Hover! */
                    <div className="h-full rounded-2xl bg-[#09090B] text-[#F3F1EC] p-5 flex flex-col justify-between gap-4 border border-black shadow-inner">
                      <div className="space-y-3.5">
                        <div className="flex items-center justify-between gap-2">
                          <span
                            className="rounded-full px-2.5 py-0.5 font-mono text-[10px] font-semibold uppercase text-black"
                            style={{ backgroundColor: hoveredService.accent }}
                          >
                            {hoveredService.group}
                          </span>
                          <span className="inline-flex items-center gap-1 font-mono text-[10px] text-zinc-400">
                            <Clock className="h-3 w-3 text-[#5EEAD4]" />
                            {hoveredService.timeline}
                          </span>
                        </div>

                        <div>
                          <div className="text-lg font-semibold leading-snug text-white">
                            {hoveredService.title}
                          </div>
                          <p className="mt-1.5 text-xs text-zinc-400 leading-relaxed line-clamp-3">
                            {hoveredService.longDesc}
                          </p>
                        </div>

                        {/* Top Deliverables Checklist */}
                        <ul className="space-y-2 pt-1">
                          {hoveredService.deliverables.slice(0, 3).map((d) => (
                            <li
                              key={d.title}
                              className="flex items-center gap-2 text-xs text-zinc-200"
                            >
                              <span
                                className="flex h-4 w-4 shrink-0 items-center justify-center rounded-full text-black"
                                style={{ backgroundColor: hoveredService.accent }}
                              >
                                <Check className="h-2.5 w-2.5 stroke-[3]" />
                              </span>
                              <span className="truncate">{d.title}</span>
                            </li>
                          ))}
                        </ul>

                        {/* Stack Pills */}
                        <div className="flex flex-wrap gap-1.5 pt-1">
                          {hoveredService.stack.slice(0, 4).map((tech) => (
                            <span
                              key={tech}
                              className="rounded-md bg-white/10 px-2 py-0.5 font-mono text-[10px] text-zinc-300"
                            >
                              {tech}
                            </span>
                          ))}
                        </div>
                      </div>

                      <div className="pt-3 border-t border-white/10 flex items-center justify-between gap-2">
                        <div>
                          <div className="font-mono text-[9px] uppercase text-zinc-500">
                            Starts From
                          </div>
                          <div className="text-sm font-semibold text-[#5EEAD4]">
                            {hoveredService.startingInr}{' '}
                            <span className="text-zinc-500 font-normal text-xs">
                              / {hoveredService.startingUsd}
                            </span>
                          </div>
                        </div>

                        <button
                          type="button"
                          onClick={() => go(`/services/${hoveredService.slug}`)}
                          className="inline-flex items-center gap-1 rounded-full bg-white hover:bg-[#5EEAD4] text-black px-3.5 py-2 text-xs font-semibold transition-colors cursor-pointer"
                        >
                          <span>View Page</span>
                          <ArrowUpRight className="h-3.5 w-3.5" />
                        </button>
                      </div>
                    </div>
                  ) : (
                    /* Default Featured Case Study App Card */
                    <div className="h-full rounded-2xl bg-[#F6F5F2] border border-black/8 p-4 flex flex-col justify-between gap-4">
                      <div>
                        <div className="flex items-center justify-between mb-3">
                          <span className="font-mono text-[10px] font-semibold uppercase tracking-widest text-zinc-400">
                            Featured Case Study
                          </span>
                          <span className="rounded-full bg-[#5EEAD4]/40 px-2 py-0.5 font-mono text-[9px] font-semibold text-black">
                            LIVE
                          </span>
                        </div>

                        <button
                          type="button"
                          onClick={() => go('/work/budget-flow')}
                          className="group w-full text-left cursor-pointer"
                        >
                          <div className="rounded-xl overflow-hidden bg-[#09090B] aspect-[16/9] relative border border-black/10">
                            <img
                              src="/images/proj-fintech.jpg"
                              alt="BudgetFlow FinTech & ERP"
                              className="h-full w-full object-cover group-hover:scale-105 transition-transform duration-500"
                            />
                            <div className="absolute inset-0 bg-gradient-to-t from-black/75 via-transparent to-transparent" />
                            <div className="absolute bottom-2.5 left-2.5 right-2.5 flex items-center justify-between font-mono text-[10px] text-white">
                              <span className="rounded-md bg-[#5EEAD4] px-2 py-0.5 text-black font-semibold">
                                ₹18CR+ TRACKED
                              </span>
                              <span>99.98% SLA</span>
                            </div>
                          </div>

                          <div className="mt-3 text-[15px] font-semibold text-[#09090B] group-hover:text-[#5A2FC4] transition-colors">
                            BudgetFlow — Smart FinTech &amp; ERP
                          </div>
                          <p className="mt-1 text-xs text-zinc-500 leading-relaxed">
                            Multi-currency treasury, UPI sync &amp; GST rules in one live app.
                          </p>
                        </button>
                      </div>

                      <div className="space-y-1.5 pt-3 border-t border-black/8">
                        <button
                          type="button"
                          onClick={() => go('/work/pilot-ai')}
                          className="w-full flex items-center justify-between px-3 py-2 rounded-xl bg-white hover:bg-[#09090B] hover:text-white text-xs font-medium transition-colors cursor-pointer group"
                        >
                          <span>PilotAI Knowledge Engine</span>
                          <ArrowRight className="h-3.5 w-3.5 opacity-60 group-hover:translate-x-0.5 transition-transform" />
                        </button>
                        <button
                          type="button"
                          onClick={() => go('/work/autopulse-ml')}
                          className="w-full flex items-center justify-between px-3 py-2 rounded-xl bg-white hover:bg-[#09090B] hover:text-white text-xs font-medium transition-colors cursor-pointer group"
                        >
                          <span>AutoPulse ML Valuation</span>
                          <ArrowRight className="h-3.5 w-3.5 opacity-60 group-hover:translate-x-0.5 transition-transform" />
                        </button>
                      </div>
                    </div>
                  )}
                </div>
              </div>

              {/* App Sheet Bottom Utility Dock */}
              <div className="border-t border-black/8 bg-[#F8F7F4] px-6 py-3.5 flex items-center justify-between gap-4">
                <div className="flex items-center gap-2">
                  <button
                    type="button"
                    onClick={() => go('/services')}
                    className="inline-flex items-center gap-1 rounded-full bg-white border border-black/10 hover:border-black px-3.5 py-1.5 text-xs font-semibold text-[#09090B] transition-colors cursor-pointer"
                  >
                    View all services
                    <ChevronRight className="h-3.5 w-3.5" />
                  </button>
                  <button
                    type="button"
                    onClick={() => go('/work')}
                    className="inline-flex items-center gap-1 rounded-full bg-white border border-black/10 hover:border-black px-3.5 py-1.5 text-xs font-semibold text-[#09090B] transition-colors cursor-pointer"
                  >
                    Case studies
                    <ChevronRight className="h-3.5 w-3.5" />
                  </button>
                  <button
                    type="button"
                    onClick={() => {
                      setOpenMenu(null)
                      onStartProject()
                    }}
                    className="inline-flex items-center gap-1 rounded-full bg-[#5A2FC4]/10 hover:bg-[#5A2FC4] text-[#5A2FC4] hover:text-white px-3.5 py-1.5 text-xs font-semibold transition-colors cursor-pointer"
                  >
                    Talk to our engineers
                    <ChevronRight className="h-3.5 w-3.5" />
                  </button>
                </div>

                <div className="flex items-center gap-2 font-mono text-[10px] uppercase tracking-wider text-zinc-500">
                  <img
                    src="/images/nutzy-mascot-transparent.png"
                    alt=""
                    className="h-5 w-5 object-contain"
                  />
                  <span>BHOPAL, INDIA · 100+ PROJECTS · FROM ₹3,500</span>
                </div>
              </div>
            </div>
          </div>
        )}

        {/* ================= FLOATING APP-STYLE WORK SHEET ================= */}
        {openMenu === 'work' && (
          <div
            onMouseEnter={() => openMega('work')}
            className="hidden lg:block px-6 pt-3 pointer-events-none"
          >
            <div className="pointer-events-auto anim-mega-in mx-auto max-w-6xl rounded-[26px] bg-white/97 backdrop-blur-2xl text-[#09090B] border border-black/10 shadow-[0_32px_90px_rgba(0,0,0,0.22)] overflow-hidden">
              <div className="p-6 grid grid-cols-12 gap-6">
                {/* Left: 7 Project App Rows */}
                <div className="col-span-7 space-y-2.5">
                  <div className="px-2 flex items-center justify-between">
                    <span className="font-mono text-[10px] font-semibold uppercase tracking-[0.18em] text-zinc-400">
                      Completed Case Studies (100+ Global Deliveries)
                    </span>
                    <button
                      type="button"
                      onClick={() => go('/work')}
                      className="text-xs font-semibold text-[#5A2FC4] hover:underline cursor-pointer"
                    >
                      View all →
                    </button>
                  </div>

                  <div className="grid grid-cols-2 gap-1.5">
                    {STUDIO_WORKS.map((work) => {
                      const active = hoveredWork.id === work.id
                      return (
                        <button
                          key={work.id}
                          type="button"
                          onMouseEnter={() => {
                            setHoveredWork(work)
                            soundEngine.playHoverTick()
                          }}
                          onClick={() => go(`/work/${work.id}`)}
                          className={`flex items-center gap-3 p-2.5 rounded-2xl text-left transition-all cursor-pointer ${
                            active
                              ? 'bg-[#F3F1EC] shadow-[inset_0_0_0_1px_rgba(9,9,11,0.08)]'
                              : 'hover:bg-[#F7F6F3]'
                          }`}
                        >
                          <span
                            className="flex h-9 w-9 shrink-0 items-center justify-center rounded-xl font-mono text-xs font-bold text-black"
                            style={{
                              backgroundColor: active ? work.accent : `${work.accent}33`,
                            }}
                          >
                            {work.index}
                          </span>
                          <div className="min-w-0">
                            <div className="text-sm font-semibold text-[#09090B] truncate">
                              {work.title}
                            </div>
                            <div className="font-mono text-[10px] text-zinc-500 truncate">
                              {work.category}
                            </div>
                          </div>
                        </button>
                      )
                    })}
                  </div>
                </div>

                {/* Right: Dynamic Visual App Preview for Hovered Work */}
                <div className="col-span-5 rounded-2xl bg-[#09090B] text-[#F3F1EC] p-4 flex flex-col justify-between gap-4">
                  <div>
                    <div className="rounded-xl overflow-hidden aspect-[16/9] bg-black relative border border-white/10">
                      <img
                        src={WORK_THUMBS[hoveredWork.id] || '/images/proj-pilotai.jpg'}
                        alt={hoveredWork.title}
                        className="h-full w-full object-cover transition-all duration-300"
                      />
                      <div className="absolute inset-0 bg-gradient-to-t from-black/75 via-transparent to-transparent" />
                      <span
                        className="absolute top-2.5 left-2.5 rounded-full px-2.5 py-0.5 font-mono text-[9px] font-semibold text-black"
                        style={{ backgroundColor: hoveredWork.accent }}
                      >
                        {hoveredWork.category}
                      </span>
                      <span className="absolute bottom-2.5 right-2.5 rounded-md bg-black/75 px-2 py-0.5 font-mono text-[10px] text-zinc-200 border border-white/15">
                        {hoveredWork.sprint}
                      </span>
                    </div>

                    <div className="mt-3.5 text-lg font-semibold text-white">
                      {hoveredWork.title}
                    </div>
                    <p className="mt-1 text-xs text-zinc-400 leading-relaxed line-clamp-2">
                      {hoveredWork.tagline} — {hoveredWork.deliverable}
                    </p>
                  </div>

                  <div className="grid grid-cols-2 gap-2">
                    <button
                      type="button"
                      onClick={() => go(`/work/${hoveredWork.id}`)}
                      className="py-2.5 rounded-xl bg-white hover:bg-[#5EEAD4] text-black text-xs font-semibold transition-colors cursor-pointer"
                    >
                      Open Case Study →
                    </button>
                    <button
                      type="button"
                      onClick={() => {
                        setOpenMenu(null)
                        soundEngine.playDiveSweep()
                        const idx = STUDIO_WORKS.findIndex((w) => w.id === hoveredWork.id)
                        onOpenLibrary(idx >= 0 ? idx : 0)
                      }}
                      className="py-2.5 rounded-xl bg-[#B890FF]/20 hover:bg-[#B890FF] text-[#E3D1FF] hover:text-black border border-[#B890FF]/40 text-xs font-semibold inline-flex items-center justify-center gap-1.5 transition-colors cursor-pointer"
                    >
                      <Monitor className="h-3.5 w-3.5" />
                      <span>CRT Mode</span>
                    </button>
                  </div>
                </div>
              </div>
            </div>
          </div>
        )}

        {/* ================= MOBILE NAVIGATION SHEET ================= */}
        {mobileOpen && (
          <div className="lg:hidden anim-mega-in bg-white/98 backdrop-blur-xl text-[#09090B] border-b border-black/10 shadow-2xl max-h-[calc(100dvh-3.75rem)] overflow-y-auto px-4 py-4 space-y-4">
            {/* Branch Status + Sound Toggle Utility Row */}
            <div className="flex items-center justify-between gap-2 pb-3 border-b border-black/8">
              <span className="inline-flex items-center gap-1.5 font-mono text-[10px] uppercase tracking-widest px-2.5 py-1 rounded-full bg-[#5A2FC4]/10 text-[#5A2FC4]">
                <TirangaHairline className="w-3.5 h-[2px]" />
                <span>{t('India Branch · Bhopal', 'भारत शाखा · भोपाल')}</span>
              </span>

              <button
                type="button"
                onClick={onToggleMute}
                className="inline-flex items-center gap-2 rounded-full border border-black/12 bg-[#F3F1EC] px-3 py-1.5 font-mono text-[10px] font-medium text-zinc-700 cursor-pointer"
              >
                <span className="flex items-center gap-[2px] h-3">
                  {[0, 1, 2].map((bar) => (
                    <span
                      key={bar}
                      className={`w-[2px] rounded-full ${
                        muted ? 'h-1 bg-zinc-400' : 'anim-eq-bar bg-[#5A2FC4]'
                      }`}
                      style={{ animationDelay: `${bar * 0.14}s` }}
                    />
                  ))}
                </span>
                <span>{muted ? t('Sound Off', 'ध्वनि बंद') : t('Sound On', 'ध्वनि चालू')}</span>
              </button>
            </div>

            <div className="grid grid-cols-2 gap-2">
              {[
                { label: t('Home', 'होम'), path: '/', active: isHome },
                { label: t('About', 'परिचय'), path: '/about', active: isAbout },
                { label: t('All Services', 'सभी सेवाएं'), path: '/services', active: isServices },
                { label: t('All Work', 'सभी प्रोजेक्ट्स'), path: '/work', active: isWork },
                { label: t('Careers', 'करियर'), path: '/careers', active: isCareers },
              ].map((link) => (
                <button
                  key={link.path}
                  type="button"
                  onClick={() => go(link.path)}
                  className={`px-3.5 py-2.5 rounded-xl text-sm font-medium text-left cursor-pointer transition-colors ${
                    link.active
                      ? 'bg-[#09090B] text-white'
                      : 'bg-[#F3F1EC] text-[#09090B] hover:bg-[#E7E4DC]'
                  }`}
                >
                  {link.label}
                </button>
              ))}
              <button
                type="button"
                onClick={() => {
                  setMobileOpen(false)
                  soundEngine.playDiveSweep()
                  onOpenLibrary(0)
                }}
                className="px-3.5 py-2.5 rounded-xl bg-black text-[#5EEAD4] font-mono text-xs font-semibold text-left cursor-pointer"
              >
                CRT Library ↵
              </button>
            </div>

            <div className="border-t border-black/10 pt-3.5 space-y-2">
              <div className="font-mono text-[10px] uppercase tracking-widest text-zinc-400 px-1">
                {t('Engineering & AI Services', 'इंजीनियरिंग और AI सेवाएं')}
              </div>
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-1">
                {SERVICES_CATALOG.map((s) => (
                  <button
                    key={s.slug}
                    type="button"
                    onClick={() => go(`/services/${s.slug}`)}
                    className="flex items-center justify-between gap-2 px-3 py-2.5 rounded-xl hover:bg-[#F3F1EC] active:bg-[#EAE7DF] text-left text-xs font-medium cursor-pointer"
                  >
                    <span className="flex items-center gap-2 min-w-0">
                      <span
                        className="h-2 w-2 rounded-full shrink-0"
                        style={{ backgroundColor: s.accent }}
                      />
                      <span className="truncate">{s.title}</span>
                    </span>
                    <span className="font-mono text-[10px] text-zinc-500 shrink-0">
                      {s.startingInr}
                    </span>
                  </button>
                ))}
              </div>
            </div>
          </div>
        )}
      </header>
    </>
  )
}
