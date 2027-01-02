import { useEffect, useRef, useState, type FormEvent } from 'react'
import {
  X,
  RotateCcw,
  MessageCircle,
  Sparkles,
  ArrowUpRight,
  Globe,
  Cpu,
  Layers,
  Flame,
  CornerDownLeft,
} from 'lucide-react'
import { soundEngine } from '../audio/SoundEngine'
import { useLanguage } from '../i18n/LanguageContext'
import {
  getNutzyBotReply,
  type ChatAction,
} from '../data/chatbotEngine'
import { triggerIndianEasterEgg, type IndianEggId } from './IndiaEasterEggs'
import { TirangaHairline } from './IndianMotifs'

interface ChatMessage {
  id: string
  role: 'bot' | 'user'
  text: string
  actions?: ChatAction[]
}

interface NutzyChatbotProps {
  currentPath: string
  onNavigatePath: (path: string) => void
  onStartProject: (scope?: string) => void
  onOpenLibrary: (workIndex?: number) => void
  onScrollToEstimator: () => void
}

const STARTER_TILES = [
  {
    id: 'web',
    enTitle: '₹3,500+ Website',
    hiTitle: '₹3,500+ वेबसाइट',
    enSub: 'Pricing & 3–5d launch',
    hiSub: 'कीमत और 3–5 दिन डिलीवरी',
    promptEn: 'Website price from ₹3,500?',
    promptHi: '₹3,500 वेबसाइट की पूरी जानकारी दें',
    accent: '#5EEAD4',
    icon: Globe,
  },
  {
    id: 'ai',
    enTitle: 'Apps & AI Bots',
    hiTitle: 'ऐप्स और AI बॉट्स',
    enSub: 'Android, iOS, RAG AI',
    hiSub: 'मोबाइल ऐप और AI एजेंट',
    promptEn: 'Tell me about Mobile Apps & AI services',
    promptHi: 'मोबाइल ऐप और AI सेवाओं के बारे में बताएं',
    accent: '#7B9EFF',
    icon: Cpu,
  },
  {
    id: 'work',
    enTitle: '100+ Projects',
    hiTitle: '100+ प्रोजेक्ट्स',
    enSub: 'Case studies & CRT OS',
    hiSub: 'केस स्टडी और 3D CRT',
    promptEn: 'Show me your 100+ projects & case studies',
    promptHi: 'अपने 100+ प्रोजेक्ट्स और केस स्टडी दिखाएं',
    accent: '#B890FF',
    icon: Layers,
  },
  {
    id: 'secret',
    enTitle: 'Bhopal Secret ✨',
    hiTitle: 'भोपाल सीक्रेट ✨',
    enSub: 'Diwali, Chai & perks',
    hiSub: 'दिवाली, चाय और ऑफर',
    promptEn: 'Show me a Diwali secret from Bhopal!',
    promptHi: 'भोपाल का दिवाली सीक्रेट दिखाएं!',
    accent: '#FF9933',
    icon: Flame,
  },
]

const FOLLOWUP_CHIPS_EN = [
  'How fast do you deliver?',
  'Bhopal & Colombo offices',
  'Custom ERP / software',
  'Careers / jobs',
]

const FOLLOWUP_CHIPS_HI = [
  'कितने दिन में बनेगा?',
  'भोपाल और कोलंबो ऑफिस',
  'कस्टम ERP सॉफ्टवेयर',
  'करियर / नौकरी',
]

function renderFormattedText(text: string) {
  const lines = text.split('\n')
  return lines.map((line, lineIdx) => {
    const parts = line.split(/(\*\*[^*]+\*\*)/g)
    return (
      <p key={lineIdx} className={lineIdx > 0 ? 'mt-1.5' : ''}>
        {parts.map((part, pIdx) => {
          if (part.startsWith('**') && part.endsWith('**')) {
            return (
              <strong key={pIdx} className="font-semibold text-[#09090B]">
                {part.slice(2, -2)}
              </strong>
            )
          }
          return <span key={pIdx}>{part}</span>
        })}
      </p>
    )
  })
}

export function NutzyChatbot({
  currentPath,
  onNavigatePath,
  onStartProject,
  onOpenLibrary,
  onScrollToEstimator,
}: NutzyChatbotProps) {
  const { lang, isHi, setLang, t } = useLanguage()
  const [open, setOpen] = useState(false)
  const [hasOpened, setHasOpened] = useState(false)
  const [input, setInput] = useState('')
  const [typing, setTyping] = useState(false)
  const [nearHeroTop, setNearHeroTop] = useState(true)
  const [messages, setMessages] = useState<ChatMessage[]>([])

  const scrollEndRef = useRef<HTMLDivElement>(null)
  const inputRef = useRef<HTMLInputElement>(null)

  const hasUserChatted = messages.length > 0

  // Keep launcher cleanly clear of the Hero's bottom-right keycaps when at the top of '/'
  useEffect(() => {
    if (currentPath !== '/') {
      setNearHeroTop(false)
      return
    }
    const onScroll = () => {
      const topZone = window.scrollY < 180
      setNearHeroTop((prev) => (prev === topZone ? prev : topZone))
    }
    onScroll()
    window.addEventListener('scroll', onScroll, { passive: true })
    return () => window.removeEventListener('scroll', onScroll)
  }, [currentPath])

  useEffect(() => {
    if (open) {
      scrollEndRef.current?.scrollIntoView({ behavior: 'smooth' })
    }
  }, [messages, typing, open])

  useEffect(() => {
    if (!open) return
    const timer = window.setTimeout(() => inputRef.current?.focus(), 140)
    const onKey = (e: KeyboardEvent) => {
      if (e.key === 'Escape') setOpen(false)
    }
    window.addEventListener('keydown', onKey)
    return () => {
      window.clearTimeout(timer)
      window.removeEventListener('keydown', onKey)
    }
  }, [open])

  const sendPrompt = async (rawText: string) => {
    const clean = rawText.trim()
    if (!clean || typing) return

    soundEngine.playKeyClack()
    const userMsg: ChatMessage = {
      id: `u-${Date.now()}`,
      role: 'user',
      text: clean,
    }
    const nextHistory = [...messages, userMsg]
    setMessages(nextHistory)
    setInput('')
    setTyping(true)

    const [reply] = await Promise.all([
      getNutzyBotReply(
        clean,
        lang,
        nextHistory.map((m) => ({ role: m.role, text: m.text })),
      ),
      new Promise((resolve) => window.setTimeout(resolve, 340)),
    ])

    setTyping(false)
    soundEngine.playCrtBlip('next')

    if (reply.switchLang) {
      setLang(reply.switchLang)
    }
    if (reply.triggerEgg) {
      triggerIndianEasterEgg(reply.triggerEgg)
    }

    setMessages((prev) => [
      ...prev,
      {
        id: `b-${Date.now()}`,
        role: 'bot',
        text: reply.text,
        actions: reply.actions,
      },
    ])
  }

  const handleAction = (action: ChatAction) => {
    soundEngine.playKeyClack()
    if (action.type === 'navigate') {
      setOpen(false)
      onNavigatePath(action.value)
    } else if (action.type === 'contact') {
      setOpen(false)
      onStartProject(action.value)
    } else if (action.type === 'library') {
      setOpen(false)
      onOpenLibrary(Number(action.value) || 0)
    } else if (action.type === 'estimator') {
      setOpen(false)
      onScrollToEstimator()
    } else if (action.type === 'egg') {
      triggerIndianEasterEgg(action.value as IndianEggId)
    } else if (action.type === 'lang') {
      setLang(action.value === 'hi' ? 'hi' : 'en')
    } else if (action.type === 'whatsapp') {
      const msg = `Hi NutzyCraft India! Asking from Nutzy AI Mini-Deck: ${action.value}`
      window.open(
        `https://wa.me/94766899735?text=${encodeURIComponent(msg)}`,
        '_blank',
        'noopener,noreferrer',
      )
    }
  }

  const handleSubmit = (e: FormEvent) => {
    e.preventDefault()
    void sendPrompt(input)
  }

  const resetChat = () => {
    soundEngine.playHoverTick()
    setMessages([])
  }

  const lastUserPrompt =
    [...messages].reverse().find((m) => m.role === 'user')?.text ??
    'Interested in discussing an IT project with NutzyCraft India'

  const followupChips = isHi ? FOLLOWUP_CHIPS_HI : FOLLOWUP_CHIPS_EN

  return (
    <>
      {/* ==================== TACTILE MINI-DECK LAUNCHER (Compact Icon FAB on Mobile -> ZERO Hero overlap!) ==================== */}
      {!open && (
        <div
          className={`fixed right-3.5 sm:right-6 z-[95] transition-all duration-300 ${
            nearHeroTop ? 'bottom-[104px] sm:bottom-[120px]' : 'bottom-4 sm:bottom-6'
          }`}
        >
          <button
            type="button"
            onClick={() => {
              soundEngine.playKeyClack()
              setOpen(true)
              setHasOpened(true)
            }}
            aria-label="Open Nutzy AI Studio Assistant"
            className="group relative flex items-center gap-0 sm:gap-2.5 rounded-2xl bg-[#F3F1EC] hover:bg-white text-[#09090B] border-2 border-[#09090B] p-1 sm:pl-2 sm:pr-3.5 sm:py-2 shadow-[0_4px_0_#09090B,0_12px_26px_rgba(9,9,11,0.22)] sm:shadow-[0_5px_0_#09090B,0_14px_30px_rgba(9,9,11,0.22)] hover:-translate-y-0.5 active:translate-y-[2px] active:shadow-[0_2px_0_#09090B] transition-all cursor-pointer"
          >
            {/* Mini-CRT Mascot Screen Badge */}
            <span className="relative flex h-10 w-10 items-center justify-center rounded-xl bg-[#09090B] border border-black p-1 shrink-0 overflow-hidden">
              <span
                aria-hidden="true"
                className="pointer-events-none absolute inset-0 crt-scanlines opacity-50"
              />
              <img
                src="/images/nutzy-mascot-transparent.png"
                alt="Nutzy AI"
                className="relative z-10 h-full w-full object-contain group-hover:scale-110 transition-transform"
              />
              <span className="absolute top-1 right-1 z-20 h-2 w-2 rounded-full bg-[#5EEAD4]" />
            </span>

            {/* Mobile-only tiny AI badge pill at bottom center */}
            <span className="sm:hidden absolute -bottom-2 left-1/2 -translate-x-1/2 rounded bg-[#B890FF] border border-[#09090B] px-1.5 py-[1px] font-mono text-[8px] font-bold uppercase text-black leading-none shadow-xs">
              AI
            </span>

            <div className="hidden sm:block text-left leading-tight">
              <div className="flex items-center gap-1.5 text-xs font-bold tracking-tight text-black">
                <span>Nutzy AI</span>
                <span className="rounded bg-[#B890FF] px-1.5 py-0.5 font-mono text-[8px] font-bold uppercase text-black leading-none">
                  DECK
                </span>
              </div>
              <div className="mt-0.5 font-mono text-[9px] uppercase tracking-wider text-zinc-600">
                {t('Ask ₹3.5K+ / Apps', 'वेबसाइट / AI पूछें')}
              </div>
            </div>

            {!hasOpened && (
              <span
                aria-hidden="true"
                className="absolute -top-1.5 -right-1.5 flex h-3.5 w-3.5"
              >
                <span className="animate-ping absolute inline-flex h-full w-full rounded-full bg-[#FF786F] opacity-75" />
                <span className="relative inline-flex rounded-full h-3.5 w-3.5 bg-[#FF786F] border border-black" />
              </span>
            )}
          </button>
        </div>
      )}

      {/* ==================== NUTZY MINI-DECK CHAT CONSOLE ==================== */}
      {open && (
        <div
          role="dialog"
          aria-label="Nutzy AI Mini-Deck Assistant"
          className="fixed bottom-3 inset-x-3 sm:inset-x-auto sm:bottom-6 sm:right-6 z-[110] sm:w-[408px] max-h-[min(82dvh,585px)] rounded-[22px] sm:rounded-[24px] bg-[#F3F1EC] text-[#09090B] border-2 border-[#09090B] shadow-[0_7px_0_#09090B,0_28px_70px_rgba(9,9,11,0.34)] overflow-hidden flex flex-col anim-mega-in"
        >
          {/* 1. Tactile Hardware Chassis Top Bar */}
          <div className="flex items-center justify-between gap-2 px-4 py-3 bg-[#E9E7E1] border-b border-black/15 shrink-0">
            <div className="flex items-center gap-2 min-w-0">
              {/* Signature 3-Color Hardware Indicator Dots */}
              <div className="flex items-center gap-1 shrink-0">
                <span className="h-2.5 w-2.5 rounded-full bg-[#7B9EFF] border border-black/25" />
                <span className="h-2.5 w-2.5 rounded-full bg-[#B890FF] border border-black/25" />
                <span className="h-2.5 w-2.5 rounded-full bg-[#FF786F] border border-black/25" />
              </div>

              <span className="font-mono text-[10px] font-bold uppercase tracking-[0.14em] text-black truncate">
                NUTZY·AI DECK
              </span>

              <TirangaHairline className="w-4 h-[2.5px]" />
            </div>

            <div className="flex items-center gap-1.5 shrink-0">
              {/* Inline EN / हिं Hardware Toggle */}
              <div className="inline-flex rounded-lg bg-white border border-black/18 p-0.5 font-mono text-[9px]">
                <button
                  type="button"
                  onClick={() => setLang('en')}
                  className={`px-1.5 py-0.5 rounded font-bold cursor-pointer transition-colors ${
                    lang === 'en' ? 'bg-[#09090B] text-white' : 'text-zinc-500 hover:text-black'
                  }`}
                >
                  EN
                </button>
                <button
                  type="button"
                  onClick={() => setLang('hi')}
                  className={`px-1.5 py-0.5 rounded font-bold cursor-pointer transition-colors ${
                    lang === 'hi' ? 'bg-[#FF9933] text-black' : 'text-zinc-500 hover:text-black'
                  }`}
                >
                  हिं
                </button>
              </div>

              {hasUserChatted && (
                <button
                  type="button"
                  onClick={resetChat}
                  title={t('Reset console', 'नई चैट')}
                  aria-label="Reset chat"
                  className="flex h-7 w-7 items-center justify-center rounded-lg bg-white border border-black/15 text-zinc-700 hover:border-black hover:text-black transition-colors cursor-pointer"
                >
                  <RotateCcw className="h-3.5 w-3.5" />
                </button>
              )}

              <button
                type="button"
                onClick={() => {
                  soundEngine.playKeyClack()
                  setOpen(false)
                }}
                title={t('Close (Esc)', 'बंद करें')}
                aria-label="Close chat"
                className="flex h-7 w-7 items-center justify-center rounded-lg bg-[#09090B] hover:bg-[#FF786F] text-white hover:text-black transition-colors cursor-pointer"
              >
                <X className="h-3.5 w-3.5" />
              </button>
            </div>
          </div>

          {/* 2. Main Scrollable Conversation & Welcome Stage (ZERO awkward empty void!) */}
          <div className="flex-1 overflow-y-auto p-3.5 sm:p-4 space-y-3.5 bg-[#F3F1EC]">
            {/* Recessed Mini-CRT Console Screen (echoes our 3D Retro Computer!) */}
            <div className="relative rounded-2xl bg-[#09090B] text-[#F3F1EC] border-2 border-black p-4 overflow-hidden shadow-inner">
              <div
                aria-hidden="true"
                className="pointer-events-none absolute inset-0 crt-scanlines opacity-45"
              />
              <div
                aria-hidden="true"
                className="pointer-events-none absolute -top-10 -right-10 h-32 w-32 rounded-full opacity-35"
                style={{
                  background:
                    'radial-gradient(circle, rgba(94,234,212,0.55) 0%, rgba(184,144,255,0.2) 55%, transparent 75%)',
                }}
              />

              <div className="relative z-10 flex items-center gap-3.5">
                <div className="h-14 w-14 rounded-xl bg-white/[0.06] border border-[#5EEAD4]/35 p-1.5 flex items-center justify-center shrink-0">
                  <img
                    src="/images/nutzy-mascot-transparent.png"
                    alt="NutzyCraft AI"
                    className="h-full w-full object-contain anim-mascot-float"
                  />
                </div>

                <div className="min-w-0 flex-1">
                  <div className="flex items-center gap-2 font-mono text-[9px] uppercase tracking-widest text-[#5EEAD4]">
                    <span className="h-1.5 w-1.5 rounded-full bg-[#5EEAD4] animate-pulse" />
                    <span>{t('BHOPAL STUDIO · LIVE', 'भोपाल स्टूडियो · ऑनलाइन')}</span>
                  </div>
                  <div className="mt-1 text-sm sm:text-[15px] font-semibold tracking-tight text-white leading-snug">
                    {t(
                      'Namaste! What are we building today?',
                      'नमस्ते! आज हम क्या बनवाएं?',
                    )}
                  </div>
                  <div className="mt-1 font-mono text-[9px] text-zinc-400">
                    {t(
                      '100+ PROJECTS · 10+ COUNTRIES · WEBSITES ₹3.5K+',
                      '100+ प्रोजेक्ट्स · 10+ देश · वेबसाइट ₹3,500+',
                    )}
                  </div>
                </div>
              </div>
            </div>

            {/* Zero-Void Interactive 2×2 Tactile Quick-Launch Grid (when chat is fresh) */}
            {!hasUserChatted && (
              <div className="space-y-2.5">
                <div className="flex items-center justify-between px-1 font-mono text-[9px] uppercase tracking-widest text-zinc-500">
                  <span>{t('TAP A QUICK TOPIC', 'तुरंत विषय चुनें')}</span>
                  <span>{t('OR TYPE BELOW ↓', 'या नीचे लिखें ↓')}</span>
                </div>

                <div className="grid grid-cols-2 gap-2">
                  {STARTER_TILES.map((tile) => {
                    const Icon = tile.icon
                    return (
                      <button
                        key={tile.id}
                        type="button"
                        onClick={() =>
                          void sendPrompt(isHi ? tile.promptHi : tile.promptEn)
                        }
                        className="group rounded-xl bg-white hover:bg-white border border-black/18 hover:border-black p-3 text-left shadow-[0_3px_0_rgba(9,9,11,0.14)] hover:shadow-[0_3px_0_#09090B] hover:-translate-y-0.5 active:translate-y-[1px] transition-all cursor-pointer space-y-2"
                      >
                        <span
                          className="inline-flex h-7 w-7 items-center justify-center rounded-lg border border-black/15 text-black"
                          style={{ backgroundColor: tile.accent }}
                        >
                          <Icon className="h-3.5 w-3.5" />
                        </span>
                        <div>
                          <div className="text-xs font-semibold text-black leading-tight">
                            {isHi ? tile.hiTitle : tile.enTitle}
                          </div>
                          <div className="text-[10px] text-zinc-500 mt-0.5 leading-tight">
                            {isHi ? tile.hiSub : tile.enSub}
                          </div>
                        </div>
                      </button>
                    )
                  })}
                </div>

                {/* Direct Jump Pill Row */}
                <div className="flex items-center gap-2 pt-0.5">
                  <button
                    type="button"
                    onClick={() => {
                      soundEngine.playKeyClack()
                      setOpen(false)
                      onScrollToEstimator()
                    }}
                    className="flex-1 py-2 px-3 rounded-xl bg-[#5EEAD4] hover:brightness-105 text-black border border-black/25 shadow-[0_2px_0_#09090B] font-mono text-[10px] font-bold uppercase tracking-wider transition-all active:translate-y-[1px] cursor-pointer"
                  >
                    {t('Cost Estimator ↓', 'बजट कैलकुलेटर ↓')}
                  </button>
                  <button
                    type="button"
                    onClick={() => {
                      soundEngine.playKeyClack()
                      setOpen(false)
                      onNavigatePath('/services')
                    }}
                    className="flex-1 py-2 px-3 rounded-xl bg-white hover:bg-[#B890FF]/25 text-black border border-black/20 shadow-[0_2px_0_rgba(9,9,11,0.18)] font-mono text-[10px] font-bold uppercase tracking-wider transition-all active:translate-y-[1px] cursor-pointer"
                  >
                    {t('09 Services ↗', '09 सेवाएं ↗')}
                  </button>
                </div>
              </div>
            )}

            {/* Active Chat Conversation Stream */}
            {messages.map((msg) => (
              <div
                key={msg.id}
                className={`flex flex-col ${
                  msg.role === 'user' ? 'items-end' : 'items-start'
                }`}
              >
                {msg.role === 'bot' && (
                  <div className="flex items-center gap-1.5 mb-1 pl-1 font-mono text-[9px] uppercase tracking-wider text-zinc-500">
                    <span className="h-1.5 w-1.5 rounded-full bg-[#5A2FC4]" />
                    <span>NUTZY AI</span>
                  </div>
                )}

                <div
                  className={`max-w-[90%] rounded-2xl px-3.5 py-2.5 text-[12.5px] leading-relaxed ${
                    msg.role === 'user'
                      ? 'bg-[#09090B] text-[#F3F1EC] rounded-br-sm border border-black shadow-xs'
                      : 'bg-white text-zinc-700 border border-black/15 rounded-bl-sm shadow-[0_2px_0_rgba(9,9,11,0.08)]'
                  }`}
                >
                  {msg.role === 'bot' ? renderFormattedText(msg.text) : msg.text}
                </div>

                {/* Tactile Keycap Action Buttons inside Bot Replies */}
                {msg.role === 'bot' && msg.actions && msg.actions.length > 0 && (
                  <div className="mt-2 flex flex-wrap gap-1.5 max-w-[94%]">
                    {msg.actions.map((act) => (
                      <button
                        key={act.label}
                        type="button"
                        onClick={() => handleAction(act)}
                        className="inline-flex items-center gap-1 rounded-lg px-2.5 py-1.5 font-mono text-[10px] font-bold border border-black/25 shadow-[0_2px_0_#09090B] hover:-translate-y-0.5 active:translate-y-[1px] transition-all cursor-pointer"
                        style={{
                          backgroundColor: act.accent ?? '#FFFFFF',
                          color: '#09090B',
                        }}
                      >
                        <span>{act.label}</span>
                      </button>
                    ))}
                  </div>
                )}
              </div>
            ))}

            {/* Animated Typing Console Indicator */}
            {typing && (
              <div className="flex items-start">
                <div className="rounded-2xl rounded-bl-sm bg-white border border-black/15 px-3.5 py-2.5 inline-flex items-center gap-1.5 shadow-xs">
                  <Sparkles className="h-3.5 w-3.5 text-[#5A2FC4] animate-pulse" />
                  <span className="font-mono text-[10px] text-zinc-500 mr-1">
                    {t('THINKING', 'सोच रहा हूँ')}
                  </span>
                  <span className="h-1.5 w-1.5 rounded-full bg-[#5A2FC4] animate-bounce" />
                  <span
                    className="h-1.5 w-1.5 rounded-full bg-[#5EEAD4] animate-bounce"
                    style={{ animationDelay: '0.12s' }}
                  />
                  <span
                    className="h-1.5 w-1.5 rounded-full bg-[#FF786F] animate-bounce"
                    style={{ animationDelay: '0.24s' }}
                  />
                </div>
              </div>
            )}

            <div ref={scrollEndRef} />
          </div>

          {/* 3. Subtle Follow-Up Chips (only shown after chatting starts, keeps bottom clean) */}
          {hasUserChatted && (
            <div className="px-3.5 py-2 bg-[#ECEAE3] border-t border-black/10 flex items-center gap-1.5 overflow-x-auto no-scrollbar shrink-0">
              {followupChips.map((chip) => (
                <button
                  key={chip}
                  type="button"
                  onClick={() => void sendPrompt(chip)}
                  className="shrink-0 rounded-lg bg-white hover:bg-[#09090B] hover:text-white border border-black/15 px-2.5 py-1 font-mono text-[10px] text-zinc-700 transition-colors cursor-pointer"
                >
                  {chip}
                </button>
              ))}
            </div>
          )}

          {/* 4. Tactile Mechanical Keycap Input Deck (Matches 3D Computer's Purple ENTER Key!) */}
          <form
            onSubmit={handleSubmit}
            className="p-3 bg-[#E9E7E1] border-t border-black/15 flex items-center gap-2 shrink-0"
          >
            <input
              ref={inputRef}
              type="text"
              value={input}
              onChange={(e) => setInput(e.target.value)}
              placeholder={t(
                'Ask pricing, apps, AI or type "diwali"...',
                'कीमत, ऐप, AI या "दिवाली" पूछें...',
              )}
              className="flex-1 min-w-0 bg-white border border-black/20 focus:border-black rounded-xl px-3.5 py-2.5 text-base sm:text-[13px] text-[#09090B] placeholder:text-zinc-400 focus:outline-none shadow-inner"
            />
            <button
              type="submit"
              disabled={!input.trim() || typing}
              aria-label="Send message"
              className="h-10 px-3.5 shrink-0 rounded-xl bg-[#B890FF] hover:bg-[#5EEAD4] disabled:opacity-45 text-black border border-black/30 shadow-[0_3px_0_#09090B] active:translate-y-[2px] active:shadow-[0_1px_0_#09090B] font-mono text-[10px] font-bold uppercase tracking-wider inline-flex items-center gap-1 transition-all cursor-pointer"
            >
              <span>{t('SEND', 'भेजें')}</span>
              <CornerDownLeft className="h-3 w-3" />
            </button>
          </form>

          {/* 5. Recessed Mini LED Status Strip (echoes the 3D PC's bottom ticker bezel) */}
          <div className="px-4 py-2 bg-[#09090B] text-zinc-300 flex items-center justify-between gap-2 font-mono text-[9px] uppercase tracking-wider shrink-0">
            <button
              type="button"
              onClick={() => {
                soundEngine.playKeyClack()
                setOpen(false)
                onNavigatePath('/contact')
              }}
              className="text-zinc-300 hover:text-[#B890FF] transition-colors cursor-pointer truncate"
            >
              {t('TALK TO ENGINEER →', 'इंजीनियर से बात करें →')}
            </button>
            <a
              href={`https://wa.me/94766899735?text=${encodeURIComponent(
                `Hi NutzyCraft India! From Nutzy AI Deck: ${lastUserPrompt}`,
              )}`}
              target="_blank"
              rel="noreferrer"
              className="shrink-0 inline-flex items-center gap-1 text-[#5EEAD4] hover:text-white font-semibold"
            >
              <MessageCircle className="h-3 w-3" />
              <span>WhatsApp</span>
              <ArrowUpRight className="h-2.5 w-2.5" />
            </a>
          </div>
        </div>
      )}
    </>
  )
}
