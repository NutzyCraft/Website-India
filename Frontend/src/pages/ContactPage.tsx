import { useEffect, useState, type FormEvent } from 'react'
import {
  Check,
  Clock,
  Copy,
  Mail,
  MessageCircle,
  Send,
  Sparkles,
  ArrowDown,
  RotateCcw,
} from 'lucide-react'
import { soundEngine } from '../audio/SoundEngine'
import { JaaliLatticeOverlay, TirangaHairline } from '../components/IndianMotifs'
import { useLanguage } from '../i18n/LanguageContext'

interface ContactPageProps {
  initialScope?: string
  scrollToForm?: boolean
  onNavigatePath: (path: string) => void
}

const HELP_TOPICS = [
  { id: 'simple-web', en: 'Simple Website (₹3,500+)', hi: 'सिंपल वेबसाइट (₹3,500+)' },
  { id: 'web-app', en: 'Web apps & dashboards', hi: 'वेब ऐप्स और डैशबोर्ड' },
  { id: 'mobile', en: 'Mobile apps (iOS / Android)', hi: 'मोबाइल ऐप्स (iOS / Android)' },
  { id: 'ai-chat', en: 'AI chatbots & assistants', hi: 'AI चैटबॉट और असिस्टेंट' },
  { id: 'erp', en: 'Business ERP & billing', hi: 'बिज़नेस ERP और बिलिंग' },
  { id: 'automation', en: 'WhatsApp & process automation', hi: 'व्हाट्सएप ऑटोमेशन' },
  { id: 'doc-ai', en: 'Documents & OCR AI', hi: 'डॉक्यूमेंट AI और OCR' },
  { id: 'custom-ai', en: 'Custom AI models', hi: 'कस्टम AI मॉडल' },
  { id: 'ui-3d', en: 'UI/UX & 3D brand site', hi: 'UI/UX और 3D वेबसाइट' },
  { id: 'other', en: 'Something else', hi: 'कुछ और' },
]

const BUDGET_INR = ['₹3.5K – ₹10K', '₹10K – ₹25K', '₹25K – ₹60K', '₹60K+', 'Not sure yet']
const BUDGET_USD = ['$45 – $120', '$120 – $350', '$350 – $800', '$800+', 'Not sure yet']

function formatLocalTime(tz: string): string {
  try {
    return new Intl.DateTimeFormat('en-US', {
      timeZone: tz,
      hour: 'numeric',
      minute: '2-digit',
      hour12: true,
    }).format(new Date())
  } catch {
    return 'Online'
  }
}

function matchTopicsFromScope(scope?: string): string[] {
  if (!scope) return ['simple-web']
  const s = scope.toLowerCase()
  const matched: string[] = []
  if (s.includes('website') || s.includes('3,500') || s.includes('3.5k') || s.includes('web')) {
    matched.push('simple-web')
  }
  if (s.includes('software') || s.includes('saas') || s.includes('portal') || s.includes('dashboard') || s.includes('e-commerce')) {
    matched.push('web-app')
  }
  if (s.includes('mobile') || s.includes('app') || s.includes('android') || s.includes('ios')) {
    matched.push('mobile')
  }
  if (s.includes('ai') || s.includes('bot') || s.includes('agent') || s.includes('pilot')) {
    matched.push('ai-chat')
  }
  if (s.includes('erp') || s.includes('crm') || s.includes('business') || s.includes('budget')) {
    matched.push('erp')
  }
  if (s.includes('automation') || s.includes('whatsapp')) {
    matched.push('automation')
  }
  if (s.includes('document') || s.includes('ocr') || s.includes('vision')) {
    matched.push('doc-ai')
  }
  if (s.includes('3d') || s.includes('ui') || s.includes('brand')) {
    matched.push('ui-3d')
  }
  return matched.length > 0 ? Array.from(new Set(matched)) : ['simple-web']
}

export function ContactPage({
  initialScope,
  scrollToForm,
}: ContactPageProps) {
  const { isHi, t } = useLanguage()

  const [selectedTopics, setSelectedTopics] = useState<string[]>(() =>
    matchTopicsFromScope(initialScope),
  )
  const [currency, setCurrency] = useState<'INR' | 'USD'>('INR')
  const [budget, setBudget] = useState<string>(BUDGET_INR[0])
  const [fullName, setFullName] = useState('')
  const [email, setEmail] = useState('')
  const [phone, setPhone] = useState('')
  const [company, setCompany] = useState('')
  const [details, setDetails] = useState(() =>
    initialScope ? `Interested in: ${initialScope}\n` : '',
  )
  const [submitted, setSubmitted] = useState(false)
  const [copiedEmail, setCopiedEmail] = useState(false)
  const [copiedBrief, setCopiedBrief] = useState(false)
  const [bhopalTime, setBhopalTime] = useState(() => formatLocalTime('Asia/Kolkata'))
  const [colomboTime, setColomboTime] = useState(() => formatLocalTime('Asia/Colombo'))

  useEffect(() => {
    const id = window.setInterval(() => {
      setBhopalTime(formatLocalTime('Asia/Kolkata'))
      setColomboTime(formatLocalTime('Asia/Colombo'))
    }, 30000)
    return () => window.clearInterval(id)
  }, [])

  useEffect(() => {
    if (initialScope) {
      setSelectedTopics(matchTopicsFromScope(initialScope))
      setDetails(`Interested in: ${initialScope}\n`)
    }
  }, [initialScope])

  useEffect(() => {
    if (scrollToForm) {
      const timer = window.setTimeout(() => {
        document
          .getElementById('conversation-form')
          ?.scrollIntoView({ behavior: 'smooth', block: 'start' })
      }, 120)
      return () => window.clearTimeout(timer)
    }
  }, [scrollToForm, initialScope])

  useEffect(() => {
    setBudget(currency === 'INR' ? BUDGET_INR[0] : BUDGET_USD[0])
  }, [currency])

  const toggleTopic = (id: string) => {
    soundEngine.playHoverTick()
    setSelectedTopics((prev) =>
      prev.includes(id)
        ? prev.length > 1
          ? prev.filter((item) => item !== id)
          : prev
        : [...prev, id],
    )
  }

  const copyEmail = () => {
    void navigator.clipboard?.writeText('info@nutzycraft.com')
    soundEngine.playHoverTick()
    setCopiedEmail(true)
    window.setTimeout(() => setCopiedEmail(false), 1800)
  }

  const topicLabels = HELP_TOPICS.filter((topic) => selectedTopics.includes(topic.id))
    .map((topic) => topic.en)
    .join(', ')

  const packagedBrief = [
    'NutzyCraft India — New Project Inquiry',
    `Name: ${fullName || 'Not provided'}`,
    `Email: ${email || 'Not provided'}`,
    `Phone / WhatsApp: ${phone || 'Not provided'}`,
    company ? `Company / Website: ${company}` : null,
    `Interested in: ${topicLabels}`,
    `Estimated Budget (${currency}): ${budget}`,
    `Project Details: ${details.trim() || 'Looking to discuss a new IT project.'}`,
  ]
    .filter(Boolean)
    .join('\n')

  const handleSubmit = (e: FormEvent) => {
    e.preventDefault()
    soundEngine.playSitarFlourish()
    setSubmitted(true)
  }

  const copyBrief = () => {
    void navigator.clipboard?.writeText(packagedBrief)
    soundEngine.playHoverTick()
    setCopiedBrief(true)
    window.setTimeout(() => setCopiedBrief(false), 1800)
  }

  const budgetOptions = currency === 'INR' ? BUDGET_INR : BUDGET_USD

  return (
    <div className="min-h-screen bg-white text-[#09090B] pt-14 sm:pt-16">
      {/* ==================== SECTION 1: AIRY CLEAN CONTACT HERO ==================== */}
      <section className="relative overflow-hidden bg-white px-4 sm:px-10 pt-12 pb-14 sm:pt-28 sm:pb-24 border-b border-black/[0.07]">
        {/* Whisper-light architectural Indian Jaali accent in top corners */}
        <JaaliLatticeOverlay className="absolute -top-24 -left-24 h-[220px] w-[220px] sm:h-[320px] sm:w-[320px] opacity-45" />
        <JaaliLatticeOverlay className="absolute -top-24 -right-24 h-[220px] w-[220px] sm:h-[320px] sm:w-[320px] opacity-45 rotate-45" />

        <div className="relative z-10 max-w-4xl mx-auto text-center">
          {/* Contact Eyebrow + Nutzy Namaste Pill */}
          <div className="inline-flex items-center gap-2 rounded-full bg-[#5A2FC4]/[0.07] border border-[#5A2FC4]/15 px-3.5 py-1.5 text-xs font-medium text-[#5A2FC4] mb-5 sm:mb-6">
            <TirangaHairline className="w-4 h-[2.5px]" />
            <span>{t('Contact · NutzyCraft India', 'संपर्क करें · नट्ज़ीक्राफ्ट इंडिया')}</span>
          </div>

          <h1 className="text-3xl sm:text-6xl md:text-[64px] font-semibold tracking-[-0.04em] leading-[1.08] text-[#09090B]">
            {t("Let's talk about what's next.", 'आइए मिलकर अगला बड़ा प्रोजेक्ट बनाएं।')}
          </h1>

          <p className="mt-5 text-base sm:text-lg text-zinc-500 max-w-2xl mx-auto leading-relaxed">
            {t(
              'Tell us what you want to build — from a ₹3,500 business website to custom apps, AI agents, or ERP software. An engineer, not a sales script, will read it and come back with an honest view of how to get there.',
              'हमें बताएं कि आप क्या बनवाना चाहते हैं — ₹3,500 की बिज़नेस वेबसाइट से लेकर मोबाइल ऐप, AI एजेंट्स या ERP सॉफ्टवेयर तक। हमारी इंजीनियरिंग टीम सीधे इसे पढ़कर आपको ईमानदार और स्पष्ट सलाह देगी।',
            )}
          </p>

          {/* Primary Action Row: Send us a message + info@nutzycraft.com [Copy] */}
          <div className="mt-9 flex flex-wrap items-center justify-center gap-3.5">
            <button
              type="button"
              onClick={() => {
                soundEngine.playKeyClack()
                document
                  .getElementById('conversation-form')
                  ?.scrollIntoView({ behavior: 'smooth', block: 'start' })
              }}
              className="inline-flex items-center gap-2 rounded-full bg-[#09090B] hover:bg-[#5A2FC4] text-white px-7 py-3.5 text-sm font-medium shadow-sm transition-all active:scale-95 cursor-pointer"
            >
              <span>{t('Send us a message', 'हमें संदेश भेजें')}</span>
              <ArrowDown className="h-4 w-4" />
            </button>

            <a
              href="https://wa.me/94766899735?text=Hi%20NutzyCraft%20India%2C%20I%27d%20love%20to%20talk%20about%20a%20project!"
              target="_blank"
              rel="noreferrer"
              onClick={() => soundEngine.playHoverTick()}
              className="inline-flex items-center gap-2 rounded-full bg-emerald-50 hover:bg-emerald-100 border border-emerald-200 text-emerald-800 px-5 py-3.5 text-sm font-medium transition-colors"
            >
              <MessageCircle className="h-4 w-4 text-emerald-600" />
              <span>{t('WhatsApp Chat', 'व्हाट्सएप चैट')}</span>
            </a>

            <div className="inline-flex items-center gap-2 pl-2">
              <a
                href="mailto:info@nutzycraft.com"
                className="text-sm font-medium text-[#5A2FC4] hover:underline"
              >
                info@nutzycraft.com
              </a>
              <button
                type="button"
                onClick={copyEmail}
                className="inline-flex items-center gap-1.5 rounded-full bg-zinc-100 hover:bg-zinc-200/80 text-zinc-700 px-3 py-1.5 text-xs font-medium transition-colors cursor-pointer"
              >
                {copiedEmail ? (
                  <>
                    <Check className="h-3.5 w-3.5 text-emerald-600" />
                    <span className="text-emerald-700">{t('Copied', 'कॉपी हुआ')}</span>
                  </>
                ) : (
                  <>
                    <Copy className="h-3.5 w-3.5" />
                    <span>{t('Copy', 'कॉपी')}</span>
                  </>
                )}
              </button>
            </div>
          </div>

          {/* Crisp Divider + Dual Live Studio Hub Clocks (Bhopal, India & Colombo, Sri Lanka) */}
          <div className="mt-14 pt-12 border-t border-black/[0.08] max-w-2xl mx-auto">
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-8 sm:gap-10">
              {/* Bhopal, India Branch */}
              <div className="flex flex-col items-center text-center space-y-1.5">
                <div className="inline-flex items-center gap-2">
                  <TirangaHairline className="w-4 h-[2.5px]" />
                  <h2 className="text-lg font-semibold tracking-tight text-[#09090B]">
                    {t('Bhopal, India', 'भोपाल, भारत')}
                  </h2>
                  <span className="rounded-full bg-[#5EEAD4]/25 text-[#0F766E] font-mono text-[9px] font-semibold px-2 py-0.5 uppercase">
                    {t('India Branch', 'भारत शाखा')}
                  </span>
                </div>
                <div className="inline-flex items-center gap-1.5 text-xs text-zinc-500">
                  <Clock className="h-3.5 w-3.5 text-zinc-400" />
                  <span>
                    {bhopalTime} {t('local time (IST)', 'स्थानीय समय (IST)')}
                  </span>
                </div>
                <a
                  href="https://wa.me/94766899735"
                  target="_blank"
                  rel="noreferrer"
                  className="text-sm font-medium text-[#5A2FC4] hover:underline pt-0.5"
                >
                  +94 76 689 9735 (WhatsApp &amp; Direct)
                </a>
              </div>

              {/* Colombo, Sri Lanka HQ */}
              <div className="flex flex-col items-center text-center space-y-1.5 sm:border-l sm:border-black/[0.08] sm:pl-10">
                <div className="inline-flex items-center gap-2">
                  <span className="h-2 w-2 rounded-full bg-[#FF786F]" />
                  <h2 className="text-lg font-semibold tracking-tight text-[#09090B]">
                    {t('Colombo, Sri Lanka', 'कोलंबो, श्रीलंका')}
                  </h2>
                  <span className="rounded-full bg-zinc-100 text-zinc-600 font-mono text-[9px] font-semibold px-2 py-0.5 uppercase">
                    {t('Global HQ', 'मुख्यालय')}
                  </span>
                </div>
                <div className="inline-flex items-center gap-1.5 text-xs text-zinc-500">
                  <Clock className="h-3.5 w-3.5 text-zinc-400" />
                  <span>
                    {colomboTime} {t('local time', 'स्थानीय समय')}
                  </span>
                </div>
                <a
                  href="https://www.nutzycraft.com/"
                  target="_blank"
                  rel="noreferrer"
                  className="text-sm font-medium text-[#5A2FC4] hover:underline pt-0.5"
                >
                  nutzycraft.com ↗
                </a>
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* ==================== SECTION 2: START A CONVERSATION SPLIT FORM ==================== */}
      <section
        id="conversation-form"
        className="scroll-mt-16 sm:scroll-mt-20 bg-[#F7F6F4] px-4 sm:px-10 py-14 sm:py-28"
      >
        <div className="max-w-6xl mx-auto grid grid-cols-1 lg:grid-cols-12 gap-10 lg:gap-14 items-start">
          {/* LEFT: Human 3-Step Story + Direct Inbox Option */}
          <div className="lg:col-span-5 space-y-7 sm:space-y-8 lg:sticky lg:top-28">
            <div>
              <div className="text-sm font-semibold text-[#5A2FC4] mb-2.5 sm:mb-3">
                {t('Start a conversation', 'बातचीत शुरू करें')}
              </div>
              <h2 className="text-3xl sm:text-5xl font-semibold tracking-[-0.04em] leading-[1.08] text-[#09090B]">
                {t('Tell us about your project.', 'अपने प्रोजेक्ट के बारे में बताएं।')}
              </h2>
            </div>

            {/* 3 Numbered Clean Steps (matching reference layout) */}
            <ol className="space-y-6">
              <li className="flex items-start gap-4">
                <span className="flex h-7 w-7 shrink-0 items-center justify-center rounded-full bg-[#5A2FC4]/10 text-[#5A2FC4] text-xs font-semibold mt-0.5">
                  1
                </span>
                <p className="text-sm sm:text-[15px] leading-relaxed text-zinc-600">
                  <strong className="font-semibold text-[#09090B]">
                    {t('We read it.', 'हम खुद पढ़ते हैं।')}
                  </strong>{' '}
                  {t(
                    'Every message goes directly to an engineer in Bhopal or Colombo, not a sales queue.',
                    'आपका संदेश सीधे भोपाल या कोलंबो के इंजीनियर तक पहुंचता है, किसी सेल्स बॉट तक नहीं।',
                  )}
                </p>
              </li>

              <li className="flex items-start gap-4">
                <span className="flex h-7 w-7 shrink-0 items-center justify-center rounded-full bg-[#5A2FC4]/10 text-[#5A2FC4] text-xs font-semibold mt-0.5">
                  2
                </span>
                <p className="text-sm sm:text-[15px] leading-relaxed text-zinc-600">
                  <strong className="font-semibold text-[#09090B]">
                    {t('We reply.', '24 घंटे में जवाब।')}
                  </strong>{' '}
                  {t(
                    'Within 24 hours, with clear questions, realistic timeline, and an honest ₹ INR or $ USD view.',
                    '24 घंटे के भीतर स्पष्ट सवालों, सही समय-सीमा और पारदर्शी ₹ INR या $ USD बजट के साथ।',
                  )}
                </p>
              </li>

              <li className="flex items-start gap-4">
                <span className="flex h-7 w-7 shrink-0 items-center justify-center rounded-full bg-[#5A2FC4]/10 text-[#5A2FC4] text-xs font-semibold mt-0.5">
                  3
                </span>
                <p className="text-sm sm:text-[15px] leading-relaxed text-zinc-600">
                  <strong className="font-semibold text-[#09090B]">
                    {t('We scope it together.', 'साथ मिलकर योजना बनाते हैं।')}
                  </strong>{' '}
                  {t(
                    "If it's a fit, a quick call or WhatsApp chat to agree on goals, milestones, and launch.",
                    'एक छोटी कॉल या व्हाट्सएप चैट में लक्ष्य, चरण और लॉन्च की तारीख पक्की करते हैं।',
                  )}
                </p>
              </li>
            </ol>

            {/* Rather write from your own inbox? */}
            <div className="pt-7 border-t border-black/10 space-y-3">
              <div className="text-xs text-zinc-500">
                {t('Rather write from your own inbox?', 'क्या आप सीधे ईमेल भेजना पसंद करेंगे?')}
              </div>

              <div className="flex flex-wrap items-center gap-2.5">
                <a
                  href="mailto:info@nutzycraft.com"
                  className="text-base font-semibold text-[#09090B] hover:text-[#5A2FC4] transition-colors"
                >
                  info@nutzycraft.com
                </a>
                <button
                  type="button"
                  onClick={copyEmail}
                  className="inline-flex items-center gap-1.5 rounded-full bg-white border border-black/10 hover:border-black/25 text-zinc-700 px-3 py-1 text-xs font-medium shadow-2xs transition-colors cursor-pointer"
                >
                  {copiedEmail ? (
                    <>
                      <Check className="h-3.5 w-3.5 text-emerald-600" />
                      <span className="text-emerald-700">{t('Copied', 'कॉपी हुआ')}</span>
                    </>
                  ) : (
                    <>
                      <Copy className="h-3.5 w-3.5" />
                      <span>{t('Copy', 'कॉपी')}</span>
                    </>
                  )}
                </button>
              </div>
            </div>

            {/* Subtle Creative Nutzy Studio Card */}
            <div className="rounded-2xl bg-white border border-black/[0.07] p-4 flex items-center gap-3.5 shadow-2xs">
              <div className="h-12 w-12 rounded-xl bg-[#F3F1EC] p-1.5 shrink-0 flex items-center justify-center">
                <img
                  src="/images/nutzy-mascot-transparent.png"
                  alt="NutzyCraft"
                  className="h-full w-full object-contain anim-mascot-float"
                />
              </div>
              <div className="text-xs leading-relaxed text-zinc-600">
                <div className="font-semibold text-[#09090B] flex items-center gap-1.5">
                  <span>{t('100+ Projects · 10+ Countries', '100+ प्रोजेक्ट्स · 10+ देश')}</span>
                  <Sparkles className="h-3 w-3 text-[#5A2FC4]" />
                </div>
                <div className="mt-0.5">
                  {t(
                    'Simple websites from ₹3,500+ · Custom software, mobile apps & AI.',
                    '₹3,500+ से सिंपल वेबसाइट · कस्टम सॉफ्टवेयर, मोबाइल ऐप और AI।',
                  )}
                </div>
              </div>
            </div>
          </div>

          {/* RIGHT: Clean Floating Rounded White Form Card */}
          <div className="lg:col-span-7">
            <div className="rounded-2xl sm:rounded-3xl bg-white border border-black/[0.07] shadow-[0_24px_65px_rgba(9,9,11,0.06)] p-5 sm:p-9">
              {!submitted ? (
                <form onSubmit={handleSubmit} className="space-y-6">
                  {/* Normal, Clean Airy Text Inputs (16px on mobile prevents iOS Safari focus zoom) */}
                  <div className="space-y-3.5">
                    <input
                      type="text"
                      required
                      value={fullName}
                      onChange={(e) => setFullName(e.target.value)}
                      placeholder={t('Full name', 'आपका पूरा नाम')}
                      className="w-full rounded-xl border border-zinc-200 bg-white px-4 py-3.5 text-base sm:text-sm text-[#09090B] placeholder:text-zinc-400 focus:border-[#5A2FC4] focus:ring-4 focus:ring-[#5A2FC4]/10 focus:outline-none transition-all"
                    />

                    <div className="grid grid-cols-1 sm:grid-cols-2 gap-3.5">
                      <input
                        type="email"
                        required
                        value={email}
                        onChange={(e) => setEmail(e.target.value)}
                        placeholder={t('Work email', 'ईमेल पता')}
                        className="w-full rounded-xl border border-zinc-200 bg-white px-4 py-3.5 text-base sm:text-sm text-[#09090B] placeholder:text-zinc-400 focus:border-[#5A2FC4] focus:ring-4 focus:ring-[#5A2FC4]/10 focus:outline-none transition-all"
                      />
                      <input
                        type="tel"
                        value={phone}
                        onChange={(e) => setPhone(e.target.value)}
                        placeholder={t('Phone or WhatsApp', 'फोन या व्हाट्सएप नंबर')}
                        className="w-full rounded-xl border border-zinc-200 bg-white px-4 py-3.5 text-base sm:text-sm text-[#09090B] placeholder:text-zinc-400 focus:border-[#5A2FC4] focus:ring-4 focus:ring-[#5A2FC4]/10 focus:outline-none transition-all"
                      />
                    </div>

                    <input
                      type="text"
                      value={company}
                      onChange={(e) => setCompany(e.target.value)}
                      placeholder={t(
                        'Company or website (optional)',
                        'कंपनी या वेबसाइट (वैकल्पिक)',
                      )}
                      className="w-full rounded-xl border border-zinc-200 bg-white px-4 py-3.5 text-base sm:text-sm text-[#09090B] placeholder:text-zinc-400 focus:border-[#5A2FC4] focus:ring-4 focus:ring-[#5A2FC4]/10 focus:outline-none transition-all"
                    />
                  </div>

                  {/* Multi-Select Rounded Pill Topics (matching Screenshot 3!) */}
                  <div className="space-y-3">
                    <div className="flex items-center justify-between gap-2">
                      <label className="text-sm font-semibold text-[#09090B]">
                        {t('What can we help with?', 'हम आपकी किस प्रकार मदद कर सकते हैं?')}
                      </label>
                      <span className="text-[11px] text-zinc-400">
                        {t('Select one or more', 'एक या अधिक चुनें')}
                      </span>
                    </div>

                    <div className="flex flex-wrap gap-2">
                      {HELP_TOPICS.map((topic) => {
                        const active = selectedTopics.includes(topic.id)
                        return (
                          <button
                            key={topic.id}
                            type="button"
                            onClick={() => toggleTopic(topic.id)}
                            className={`inline-flex items-center gap-1.5 rounded-full px-3.5 py-2 text-xs sm:text-[13px] font-medium border transition-all cursor-pointer ${
                              active
                                ? 'bg-[#09090B] text-white border-[#09090B] shadow-xs'
                                : 'bg-white text-zinc-700 border-zinc-200 hover:border-zinc-400 hover:bg-zinc-50'
                            }`}
                          >
                            {active && <Check className="h-3 w-3 text-[#5EEAD4]" />}
                            <span>{isHi ? topic.hi : topic.en}</span>
                          </button>
                        )
                      })}
                    </div>
                  </div>

                  {/* Clean Optional Budget Row */}
                  <div className="space-y-2.5">
                    <div className="flex items-center justify-between gap-2">
                      <label className="text-sm font-semibold text-[#09090B]">
                        {t('Approximate budget', 'अनुमानित बजट')}
                      </label>
                      <div className="inline-flex rounded-full bg-zinc-100 p-0.5 text-[11px] font-medium">
                        {(['INR', 'USD'] as const).map((curr) => (
                          <button
                            key={curr}
                            type="button"
                            onClick={() => {
                              soundEngine.playHoverTick()
                              setCurrency(curr)
                            }}
                            className={`px-2.5 py-0.5 rounded-full transition-colors cursor-pointer ${
                              currency === curr
                                ? 'bg-white text-[#09090B] shadow-2xs'
                                : 'text-zinc-500 hover:text-zinc-800'
                            }`}
                          >
                            {curr === 'INR' ? '₹ INR' : '$ USD'}
                          </button>
                        ))}
                      </div>
                    </div>

                    <div className="flex flex-wrap gap-1.5">
                      {budgetOptions.map((opt) => {
                        const active = budget === opt
                        return (
                          <button
                            key={opt}
                            type="button"
                            onClick={() => {
                              soundEngine.playHoverTick()
                              setBudget(opt)
                            }}
                            className={`rounded-full px-3 py-1.5 text-xs font-medium border transition-colors cursor-pointer ${
                              active
                                ? 'bg-[#5A2FC4]/10 text-[#5A2FC4] border-[#5A2FC4]/40'
                                : 'bg-white text-zinc-600 border-zinc-200 hover:border-zinc-300'
                            }`}
                          >
                            {opt}
                          </button>
                        )
                      })}
                    </div>
                  </div>

                  {/* Project Description Textarea */}
                  <div className="space-y-1.5">
                    <textarea
                      rows={5}
                      value={details}
                      onChange={(e) => setDetails(e.target.value)}
                      placeholder={t(
                        'Tell us about your project',
                        'अपने प्रोजेक्ट के बारे में विस्तार से लिखें',
                      )}
                      className="w-full rounded-2xl border border-zinc-200 bg-white px-4 py-3.5 text-base sm:text-sm text-[#09090B] placeholder:text-zinc-400 focus:border-[#5A2FC4] focus:ring-4 focus:ring-[#5A2FC4]/10 focus:outline-none resize-y transition-all"
                    />
                    <p className="text-xs text-zinc-400 pl-1">
                      {t(
                        "What you want to build, who it's for, and any timeline you're working to.",
                        'आप क्या बनवाना चाहते हैं, यह किसके लिए है और कब तक लॉन्च करना चाहते हैं।',
                      )}
                    </p>
                  </div>

                  {/* Clean Modern Action Footer */}
                  <div className="pt-2 flex flex-col sm:flex-row items-stretch sm:items-center gap-3">
                    <button
                      type="submit"
                      className="flex-1 inline-flex items-center justify-center gap-2 rounded-full bg-[#09090B] hover:bg-[#5A2FC4] text-white px-6 py-3.5 text-sm font-medium shadow-sm transition-all active:scale-[0.99] cursor-pointer"
                    >
                      <span>{t('Send Message', 'संदेश भेजें')}</span>
                      <Send className="h-4 w-4" />
                    </button>

                    <a
                      href={`https://wa.me/94766899735?text=${encodeURIComponent(packagedBrief)}`}
                      target="_blank"
                      rel="noreferrer"
                      onClick={() => soundEngine.playHoverTick()}
                      className="inline-flex items-center justify-center gap-2 rounded-full bg-emerald-50 hover:bg-emerald-100 border border-emerald-200 text-emerald-800 px-5 py-3.5 text-sm font-medium transition-colors"
                    >
                      <MessageCircle className="h-4 w-4 text-emerald-600" />
                      <span>{t('WhatsApp Directly ↗', 'सीधे व्हाट्सएप भेजें ↗')}</span>
                    </a>
                  </div>
                </form>
              ) : (
                /* Clean Celebratory Confirmation State */
                <div className="py-4 space-y-6">
                  <div className="flex items-center gap-4">
                    <div className="h-16 w-16 rounded-2xl bg-[#F3F1EC] p-2 flex items-center justify-center shrink-0">
                      <img
                        src="/images/nutzy-mascot-transparent.png"
                        alt="NutzyCraft"
                        className="h-full w-full object-contain anim-mascot-float"
                      />
                    </div>
                    <div>
                      <span className="inline-flex items-center gap-1.5 rounded-full bg-emerald-100 text-emerald-800 px-3 py-0.5 text-xs font-semibold">
                        <Check className="h-3.5 w-3.5" />
                        {t('Ready to send', 'भेजने के लिए तैयार')}
                      </span>
                      <h3 className="mt-1.5 text-2xl font-semibold tracking-tight text-[#09090B]">
                        {t(
                          'Your project brief is ready!',
                          'आपका प्रोजेक्ट संदेश तैयार है!',
                        )}
                      </h3>
                    </div>
                  </div>

                  <p className="text-sm text-zinc-600 leading-relaxed">
                    {t(
                      'Choose how you want to deliver this brief to our Bhopal & Colombo engineers — we usually reply within a few hours.',
                      'हमारी भोपाल और कोलंबो इंजीनियरिंग टीम को संदेश भेजने का तरीका चुनें — हम कुछ ही घंटों में जवाब देते हैं।',
                    )}
                  </p>

                  <pre className="rounded-2xl bg-[#F7F6F4] border border-black/[0.08] p-4 font-mono text-xs text-zinc-800 whitespace-pre-wrap leading-relaxed">
                    {packagedBrief}
                  </pre>

                  <div className="flex flex-wrap items-center gap-2.5">
                    <a
                      href={`https://wa.me/94766899735?text=${encodeURIComponent(packagedBrief)}`}
                      target="_blank"
                      rel="noreferrer"
                      className="inline-flex items-center gap-2 rounded-full bg-emerald-600 hover:bg-emerald-700 text-white px-5 py-3 text-sm font-medium transition-colors"
                    >
                      <MessageCircle className="h-4 w-4" />
                      <span>{t('Send on WhatsApp ↗', 'व्हाट्सएप पर भेजें ↗')}</span>
                    </a>

                    <a
                      href={`mailto:info@nutzycraft.com?subject=${encodeURIComponent(
                        `NutzyCraft India Inquiry — ${topicLabels}`,
                      )}&body=${encodeURIComponent(packagedBrief)}`}
                      className="inline-flex items-center gap-2 rounded-full bg-[#09090B] hover:bg-[#5A2FC4] text-white px-5 py-3 text-sm font-medium transition-colors"
                    >
                      <Mail className="h-4 w-4" />
                      <span>{t('Open in Email', 'ईमेल में खोलें')}</span>
                    </a>

                    <button
                      type="button"
                      onClick={copyBrief}
                      className="inline-flex items-center gap-1.5 rounded-full bg-zinc-100 hover:bg-zinc-200 text-zinc-800 px-4 py-3 text-sm font-medium transition-colors cursor-pointer"
                    >
                      {copiedBrief ? (
                        <Check className="h-4 w-4 text-emerald-600" />
                      ) : (
                        <Copy className="h-4 w-4" />
                      )}
                      <span>{copiedBrief ? t('Copied', 'कॉपी हुआ') : t('Copy', 'कॉपी')}</span>
                    </button>

                    <button
                      type="button"
                      onClick={() => setSubmitted(false)}
                      className="inline-flex items-center gap-1.5 rounded-full text-zinc-500 hover:text-black px-3 py-3 text-xs font-medium cursor-pointer ml-auto"
                    >
                      <RotateCcw className="h-3.5 w-3.5" />
                      <span>{t('Edit', 'बदलें')}</span>
                    </button>
                  </div>
                </div>
              )}
            </div>
          </div>
        </div>
      </section>
    </div>
  )
}
