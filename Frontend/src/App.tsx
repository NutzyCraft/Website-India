import { useCallback, useEffect, useRef, useState } from 'react'
import { soundEngine } from './audio/SoundEngine'
import { SERVICES_CATALOG } from './data/servicesData'
import { STUDIO_WORKS } from './data/works'
import { Preloader } from './components/Preloader'
import { CursorTrail } from './components/CursorTrail'
import { StudioHeader } from './components/StudioHeader'
import { CommandPalette } from './components/CommandPalette'
import { Hero } from './components/Hero'
import { CardGlobeSection } from './components/About/CardGlobeSection'
import { BrandShowcase } from './components/About/BrandShowcase'
import { GlobalReachMap } from './components/About/GlobalReachMap'
import { StudioStatement } from './components/About/StudioStatement'
import { BrowserPreview } from './components/About/BrowserPreview'
import { FoldingCards } from './components/About/FoldingCards'
import { Products } from './components/About/Products'
import { Pricing } from './components/About/Pricing'
import { AsciiFireFooter } from './components/About/AsciiFireFooter'
import { EndlessStrip } from './components/Library/EndlessStrip'
import { ScrollToTopButton } from './components/ScrollToTopButton'
import { EnterTransitionOverlay } from './components/EnterTransitionOverlay'
import { IndiaEasterEggs } from './components/IndiaEasterEggs'
import { NutzyChatbot } from './components/NutzyChatbot'
import { AboutPage } from './pages/AboutPage'
import { ServicesOverviewPage } from './pages/ServicesOverviewPage'
import { ServiceDetailPage } from './pages/ServiceDetailPage'
import { WorkOverviewPage } from './pages/WorkOverviewPage'
import { CaseStudyPage } from './pages/CaseStudyPage'
import { CareersPage } from './pages/CareersPage'
import { ContactPage } from './pages/ContactPage'

function getInitialPath(): string {
  if (typeof window === 'undefined') return '/'
  const p = window.location.pathname || '/'
  return p.length > 1 && p.endsWith('/') ? p.slice(0, -1) : p
}

export function App() {
  const [path, setPath] = useState<string>(getInitialPath)
  const [libraryStartIndex, setLibraryStartIndex] = useState(0)
  const [preloaderDone, setPreloaderDone] = useState(false)
  const [contactScope, setContactScope] = useState<string | undefined>(undefined)
  const [contactScrollForm, setContactScrollForm] = useState(false)
  const [paletteOpen, setPaletteOpen] = useState(false)
  const [muted, setMuted] = useState(soundEngine.isMuted())
  const [reducedMotion, setReducedMotion] = useState(false)
  const [transitionActive, setTransitionActive] = useState(false)
  const pendingPathRef = useRef<string | null>(null)

  const isLibrary = path === '/library'

  // Browser back/forward navigation support
  useEffect(() => {
    const onPop = () => {
      setPath(getInitialPath())
      window.scrollTo({ top: 0, behavior: 'auto' })
    }
    window.addEventListener('popstate', onPop)
    return () => window.removeEventListener('popstate', onPop)
  }, [])

  // Detect prefers-reduced-motion live
  useEffect(() => {
    const mq = window.matchMedia('(prefers-reduced-motion: reduce)')
    setReducedMotion(mq.matches)
    const onChange = (e: MediaQueryListEvent) => setReducedMotion(e.matches)
    mq.addEventListener('change', onChange)
    return () => mq.removeEventListener('change', onChange)
  }, [])

  // Subscribe to SoundEngine mute state
  useEffect(() => {
    return soundEngine.subscribe(setMuted)
  }, [])

  // Global Cmd+K / Ctrl+K Studio Command Palette Shortcut
  useEffect(() => {
    const onKeyDown = (e: KeyboardEvent) => {
      if ((e.metaKey || e.ctrlKey) && e.key.toLowerCase() === 'k') {
        e.preventDefault()
        soundEngine.playKeyClack()
        setPaletteOpen((prev) => !prev)
      }
    }
    window.addEventListener('keydown', onKeyDown)
    return () => window.removeEventListener('keydown', onKeyDown)
  }, [])

  // Native hardware 120Hz scrolling (zero wheel-hijack latency or sticky jitter!)
  const navigatePath = useCallback((nextPath: string) => {
    const normalized =
      nextPath.length > 1 && nextPath.endsWith('/')
        ? nextPath.slice(0, -1)
        : nextPath

    if (window.location.pathname !== normalized) {
      window.history.pushState({}, '', normalized)
    }
    setPath(normalized)
    window.scrollTo({ top: 0, behavior: 'auto' })
  }, [])

  const scrollToHomeSection = useCallback(
    (selector: string) => {
      if (path !== '/') {
        navigatePath('/')
        window.setTimeout(() => {
          const target = document.querySelector<HTMLElement>(selector)
          target?.scrollIntoView({ behavior: 'smooth' })
        }, 80)
        return
      }
      const target = document.querySelector<HTMLElement>(selector)
      target?.scrollIntoView({ behavior: 'smooth' })
    },
    [navigatePath, path],
  )

  const openLibraryAt = useCallback(
    (workIndex = 0) => {
      setLibraryStartIndex(workIndex)
      if (reducedMotion) {
        navigatePath('/library')
        return
      }
      pendingPathRef.current = '/library'
      setTransitionActive(true)
    },
    [navigatePath, reducedMotion],
  )

  const exitLibraryToHome = useCallback(() => {
    if (reducedMotion) {
      navigatePath('/')
      return
    }
    pendingPathRef.current = '/'
    setTransitionActive(true)
  }, [navigatePath, reducedMotion])

  const openSignUp = useCallback(
    (scope?: string) => {
      setContactScope(scope)
      setContactScrollForm(Boolean(scope))
      navigatePath('/contact')
    },
    [navigatePath],
  )

  // Resolve current route cleanly
  const renderPage = () => {
    if (path === '/about') {
      return (
        <AboutPage
          reducedMotion={reducedMotion}
          onNavigatePath={navigatePath}
          onOpenLibrary={() => openLibraryAt(0)}
          onStartProject={openSignUp}
        />
      )
    }

    if (path === '/services') {
      return (
        <ServicesOverviewPage
          onNavigatePath={navigatePath}
          onStartProject={openSignUp}
        />
      )
    }

    if (path.startsWith('/services/')) {
      const slug = path.replace('/services/', '')
      const matched =
        SERVICES_CATALOG.find((s) => s.slug === slug) ?? SERVICES_CATALOG[0]
      return (
        <ServiceDetailPage
          service={matched}
          onNavigatePath={navigatePath}
          onStartProject={openSignUp}
        />
      )
    }

    if (path === '/work') {
      return (
        <WorkOverviewPage
          onNavigatePath={navigatePath}
          onOpenLibrary={openLibraryAt}
          onStartProject={openSignUp}
        />
      )
    }

    if (path.startsWith('/work/')) {
      const slug = path.replace('/work/', '')
      const idx = STUDIO_WORKS.findIndex((w) => w.id === slug)
      const safeIdx = idx >= 0 ? idx : 0
      return (
        <CaseStudyPage
          work={STUDIO_WORKS[safeIdx]}
          workIndex={safeIdx}
          onNavigatePath={navigatePath}
          onOpenLibrary={openLibraryAt}
          onStartProject={openSignUp}
        />
      )
    }

    if (path === '/careers') {
      return (
        <CareersPage
          onNavigatePath={navigatePath}
          onApplyRole={openSignUp}
        />
      )
    }

    if (path === '/contact') {
      return (
        <ContactPage
          initialScope={contactScope}
          scrollToForm={contactScrollForm}
          onNavigatePath={navigatePath}
        />
      )
    }

    // Default: Home ('/') — Interactive 3D NutzyCraft Computer + About Overview
    return (
      <>
        <Hero
          onEnterLibrary={openLibraryAt}
          onStartProject={openSignUp}
          onScrollToArchive={() => scrollToHomeSection('#about')}
          reducedMotion={reducedMotion}
        />
        <CardGlobeSection
          onOpenWork={openLibraryAt}
          reducedMotion={reducedMotion}
        />
        <BrandShowcase
          onStartProject={openSignUp}
          onOpenLibrary={() => openLibraryAt(0)}
          onNavigatePath={navigatePath}
        />
        <GlobalReachMap reducedMotion={reducedMotion} />
        <StudioStatement reducedMotion={reducedMotion} />
        <BrowserPreview
          onOpenLibrary={openLibraryAt}
          reducedMotion={reducedMotion}
        />
        <FoldingCards />
        <Products
          onSelectKit={openSignUp}
          onNavigatePath={navigatePath}
        />
        <Pricing onSelectPlan={openSignUp} />
      </>
    )
  }

  return (
    <div className="relative min-h-screen bg-[#F0EFEE] text-[#09090B]">
      {/* Bottom-up Geist Pixel decode Preloader (only on initial entry) */}
      {!preloaderDone && (
        <Preloader
          reducedMotion={reducedMotion}
          onComplete={() => setPreloaderDone(true)}
        />
      )}

      {/* Lightweight 60fps ASCII Flame Cursor Trail */}
      <CursorTrail reducedMotion={reducedMotion} darkMode={isLibrary} />

      {/* Global Navigation with Services & Work Mega-Menus */}
      {!isLibrary && (
        <StudioHeader
          currentPath={path}
          muted={muted}
          onToggleMute={() => soundEngine.toggleMute()}
          onNavigatePath={navigatePath}
          onOpenLibrary={openLibraryAt}
          onStartProject={openSignUp}
        />
      )}

      {/* Full Curved CRT Library OR Multi-Page Studio Experience */}
      {isLibrary ? (
        <EndlessStrip
          initialWorkIndex={libraryStartIndex}
          onBack={exitLibraryToHome}
          onStartProject={openSignUp}
          onNavigatePath={navigatePath}
          reducedMotion={reducedMotion}
        />
      ) : (
        <>
          <main>{renderPage()}</main>
          <AsciiFireFooter
            reducedMotion={reducedMotion}
            onOpenProject={() => openSignUp()}
            onOpenLibrary={() => openLibraryAt(0)}
            onNavigatePath={navigatePath}
          />
        </>
      )}

      {/* Global ⌘K Studio Command Palette */}
      <CommandPalette
        isOpen={paletteOpen}
        onClose={() => setPaletteOpen(false)}
        onNavigate={(sel) => {
          if (sel === '#brand') navigatePath('/about')
          else if (sel === '#capabilities') navigatePath('/services')
          else if (sel === '#pricing') navigatePath('/services')
          else scrollToHomeSection(sel)
        }}
        onOpenWork={(idx) => navigatePath(`/work/${STUDIO_WORKS[idx]?.id ?? 'pilot-ai'}`)}
        onStartProject={openSignUp}
        muted={muted}
        onToggleMute={() => soundEngine.toggleMute()}
      />

      {/* Silky 60fps Canvas CRT Transition Curtain for ENTER -> Library & Back */}
      <EnterTransitionOverlay
        active={transitionActive}
        reducedMotion={reducedMotion}
        onMidpoint={() => {
          if (pendingPathRef.current) {
            navigatePath(pendingPathRef.current)
            pendingPathRef.current = null
          }
        }}
        onComplete={() => setTransitionActive(false)}
      />

      {/* Quick Back-to-Top Floating Button (stacked cleanly above Nutzy AI Chatbot) */}
      {!isLibrary && (
        <ScrollToTopButton
          onScrollTop={() => {
            window.scrollTo({ top: 0, behavior: 'smooth' })
          }}
        />
      )}

      {/* Interactive Nutzy AI Studio Chatbot (EN / Hindi, live actions & WhatsApp handoff) */}
      {!isLibrary && (
        <NutzyChatbot
          currentPath={path}
          onNavigatePath={navigatePath}
          onStartProject={openSignUp}
          onOpenLibrary={openLibraryAt}
          onScrollToEstimator={() => scrollToHomeSection('#brand')}
        />
      )}

      {/* Interactive Indian Easter Eggs Engine (Diwali, Chai, Namaste, Bhopal Pass, Retro Signal) */}
      <IndiaEasterEggs
        reducedMotion={reducedMotion}
        onApplySecretCode={openSignUp}
      />
    </div>
  )
}

export default App
