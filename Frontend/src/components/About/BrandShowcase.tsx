import { useMemo, useState } from 'react'
import {
  ArrowUpRight,
  Check,
  Clock,
  Coffee,
  Cpu,
  Globe,
  Layers,
  MessageCircle,
  ShieldCheck,
  Smartphone,
  Sparkles,
  Wallet,
  Building2,
} from 'lucide-react'
import { soundEngine } from '../../audio/SoundEngine'
import { JaaliLatticeOverlay, TirangaHairline } from '../IndianMotifs'
import { triggerIndianEasterEgg } from '../IndiaEasterEggs'
import { useLanguage } from '../../i18n/LanguageContext'

interface BrandShowcaseProps {
  onStartProject: (scope?: string) => void
  onOpenLibrary: () => void
  onNavigatePath?: (path: string) => void
}

interface ProjectTypeOption {
  id: string
  enLabel: string
  hiLabel: string
  enSub: string
  hiSub: string
  baseInr: number
  baseUsd: number
  daysMin: number
  daysMax: number
  accent: string
  icon: 'globe' | 'layers' | 'smartphone' | 'cpu' | 'building'
}

interface AddonOption {
  id: string
  enLabel: string
  hiLabel: string
  inr: number
  usd: number
  extraDays: number
}

const PROJECT_TYPES: ProjectTypeOption[] = [
  {
    id: 'simple-web',
    enLabel: 'Simple Website',
    hiLabel: 'सिंपल वेबसाइट',
    enSub: 'Business / Portfolio / Landing',
    hiSub: 'बिज़नेस / पोर्टफोलियो साइट',
    baseInr: 3500,
    baseUsd: 45,
    daysMin: 3,
    daysMax: 5,
    accent: '#5EEAD4',
    icon: 'globe',
  },
  {
    id: 'web-software',
    enLabel: 'Web & E-Commerce',
    hiLabel: 'वेब और ई-कॉमर्स',
    enSub: 'Store, Portal or SaaS Dashboard',
    hiSub: 'स्टोर, पोर्टल या डैशबोर्ड',
    baseInr: 10000,
    baseUsd: 125,
    daysMin: 7,
    daysMax: 14,
    accent: '#7B9EFF',
    icon: 'layers',
  },
  {
    id: 'mobile-app',
    enLabel: 'Mobile App',
    hiLabel: 'मोबाइल ऐप',
    enSub: 'Android & iOS (Flutter / RN)',
    hiSub: 'Android और iOS ऐप',
    baseInr: 15000,
    baseUsd: 190,
    daysMin: 14,
    daysMax: 28,
    accent: '#B890FF',
    icon: 'smartphone',
  },
  {
    id: 'ai-agent',
    enLabel: 'AI Bot / Automation',
    hiLabel: 'AI बॉट / ऑटोमेशन',
    enSub: 'WhatsApp AI, RAG or ML Tool',
    hiSub: 'व्हाट्सएप AI या ML सिस्टम',
    baseInr: 12000,
    baseUsd: 150,
    daysMin: 7,
    daysMax: 18,
    accent: '#FF9933',
    icon: 'cpu',
  },
  {
    id: 'custom-erp',
    enLabel: 'Custom ERP / CRM',
    hiLabel: 'कस्टम ERP / CRM',
    enSub: 'Billing, Inventory & Ops Suite',
    hiSub: 'बिलिंग, इन्वेंट्री और ERP',
    baseInr: 25000,
    baseUsd: 320,
    daysMin: 21,
    daysMax: 42,
    accent: '#FF786F',
    icon: 'building',
  },
]

const ADDONS: AddonOption[] = [
  {
    id: 'upi',
    enLabel: 'UPI / Razorpay Payments',
    hiLabel: 'UPI / Razorpay पेमेंट्स',
    inr: 1500,
    usd: 20,
    extraDays: 1,
  },
  {
    id: 'admin',
    enLabel: 'Admin Panel & Login',
    hiLabel: 'एडमिन पैनल और लॉगिन',
    inr: 3500,
    usd: 45,
    extraDays: 3,
  },
  {
    id: 'ai-chat',
    enLabel: 'WhatsApp AI Assistant',
    hiLabel: 'व्हाट्सएप AI चैटबॉट',
    inr: 4500,
    usd: 55,
    extraDays: 3,
  },
  {
    id: 'seo',
    enLabel: 'Domain, Hosting & SEO',
    hiLabel: 'डोमेन, होस्टिंग और SEO',
    inr: 1500,
    usd: 20,
    extraDays: 1,
  },
]

const PROCESS_STEPS = [
  {
    step: '01',
    enTitle: 'Free Scope',
    hiTitle: 'मुफ़्त प्लानिंग',
    enTime: 'Day 1',
    hiTime: 'दिन 1',
    enDesc: '15-min WhatsApp or call with our Bhopal lead to finalize features & fixed transparent quote.',
    hiDesc: 'हमारी भोपाल टीम के साथ 15 मिनट की कॉल में फीचर्स और पक्का बजट तय करें।',
    accent: '#5EEAD4',
  },
  {
    step: '02',
    enTitle: 'Live UI Preview',
    hiTitle: 'लाइव UI डिज़ाइन',
    enTime: 'Day 2–3',
    hiTime: 'दिन 2–3',
    enDesc: 'Interactive screen design tailored to your brand before writing production code.',
    hiDesc: 'कोडिंग से पहले आपके ब्रांड के अनुसार आधुनिक इंटरैक्टिव डिज़ाइन प्रीव्यू।',
    accent: '#7B9EFF',
  },
  {
    step: '03',
    enTitle: 'Build & Demo',
    hiTitle: 'कोडिंग और डेमो',
    enTime: 'Weekly',
    hiTime: 'हर सप्ताह',
    enDesc: 'Clean full-stack development with live staging links so you track real progress every few days.',
    hiDesc: 'लाइव प्रीव्यू लिंक के साथ साफ फुल-स्टैक कोडिंग ताकि आप हर अपडेट देख सकें।',
    accent: '#B890FF',
  },
  {
    step: '04',
    enTitle: 'Launch & Care',
    hiTitle: 'लॉन्च और सपोर्ट',
    enTime: '30d Free',
    hiTime: '30 दिन फ्री',
    enDesc: 'Zero-downtime deployment, 100% source code handover, and 30 days of free post-launch support.',
    hiDesc: 'लाइव होस्टिंग, 100% सोर्स कोड और लॉन्च के बाद 30 दिनों का मुफ़्त सपोर्ट।',
    accent: '#FF786F',
  },
]

function TypeIcon({ name, color }: { name: ProjectTypeOption['icon']; color: string }) {
  const cls = 'h-4 w-4 shrink-0'
  switch (name) {
    case 'globe':
      return <Globe className={cls} style={{ color }} />
    case 'layers':
      return <Layers className={cls} style={{ color }} />
    case 'smartphone':
      return <Smartphone className={cls} style={{ color }} />
    case 'cpu':
      return <Cpu className={cls} style={{ color }} />
    case 'building':
      return <Building2 className={cls} style={{ color }} />
  }
}

function formatMoney(amount: number, currency: 'INR' | 'USD'): string {
  if (currency === 'INR') {
    return `₹${amount.toLocaleString('en-IN')}`
  }
  return `$${amount.toLocaleString('en-US')}`
}

export function BrandShowcase({
  onStartProject,
  onOpenLibrary,
  onNavigatePath,
}: BrandShowcaseProps) {
  const { isHi, t } = useLanguage()
  const [selectedTypeId, setSelectedTypeId] = useState<string>('simple-web')
  const [selectedAddons, setSelectedAddons] = useState<string[]>([])
  const [currency, setCurrency] = useState<'INR' | 'USD'>('INR')
  const [activeStep, setActiveStep] = useState(0)

  const selectedType =
    PROJECT_TYPES.find((p) => p.id === selectedTypeId) ?? PROJECT_TYPES[0]

  const toggleAddon = (id: string) => {
    soundEngine.playHoverTick()
    setSelectedAddons((prev) =>
      prev.includes(id) ? prev.filter((item) => item !== id) : [...prev, id],
    )
  }

  const estimate = useMemo(() => {
    const pickedAddons = ADDONS.filter((a) => selectedAddons.includes(a.id))
    const base = currency === 'INR' ? selectedType.baseInr : selectedType.baseUsd
    const addonTotal = pickedAddons.reduce(
      (sum, a) => sum + (currency === 'INR' ? a.inr : a.usd),
      0,
    )
    const minCost = base + addonTotal
    const maxCost = Math.round((minCost * 1.28) / (currency === 'INR' ? 500 : 10)) * (currency === 'INR' ? 500 : 10)
    const extraDays = pickedAddons.reduce((sum, a) => sum + a.extraDays, 0)
    const minDays = selectedType.daysMin + extraDays
    const maxDays = selectedType.daysMax + extraDays
    return { minCost, maxCost, minDays, maxDays, pickedAddons }
  }, [currency, selectedAddons, selectedType])

  const estimateScopeSummary = useMemo(() => {
    const addonNames = estimate.pickedAddons.map((a) => a.enLabel).join(', ')
    return `${selectedType.enLabel}${addonNames ? ` + ${addonNames}` : ''} (${formatMoney(
      estimate.minCost,
      currency,
    )}–${formatMoney(estimate.maxCost, currency)})`
  }, [currency, estimate, selectedType.enLabel])

  const whatsappUrl = `https://wa.me/94766899735?text=${encodeURIComponent(
    `Hi NutzyCraft India (Bhopal)! I used your website estimator:\n• Project: ${selectedType.enLabel}\n• Add-ons: ${
      estimate.pickedAddons.length > 0
        ? estimate.pickedAddons.map((a) => a.enLabel).join(', ')
        : 'None'
    }\n• Estimated Budget: ${formatMoney(estimate.minCost, currency)} – ${formatMoney(
      estimate.maxCost,
      currency,
    )}\n• Target Timeline: ${estimate.minDays}–${estimate.maxDays} days\n\nCan we discuss this project?`,
  )}`

  const currentStep = PROCESS_STEPS[activeStep]

  return (
    <section
      id="brand"
      className="relative w-full bg-[#F0EFEE] text-[#09090B] px-4 sm:px-10 py-16 sm:py-32 border-b border-black/10 overflow-hidden"
    >
      {/* Subtle Rajasthani / Bhopal Jaali Architectural Watermark */}
      <JaaliLatticeOverlay className="absolute -top-24 -right-24 h-[260px] w-[260px] sm:h-[380px] sm:w-[380px] opacity-75" />

      <div className="relative z-10 max-w-6xl mx-auto">
        {/* Top Eyebrow Strip */}
        <div className="flex flex-wrap items-center justify-between gap-2 sm:gap-3 mb-7 sm:mb-10 font-mono text-[10px] sm:text-[11px] uppercase tracking-[0.14em] sm:tracking-[0.18em] text-zinc-500">
          <span className="inline-flex items-center gap-2">
            <TirangaHairline className="w-5 h-[2.5px]" />
            <span>
              {t(
                'NUTZYCRAFT INDIA // LIVE PROJECT ESTIMATOR & DELIVERY HUB',
                'नट्ज़ीक्राफ्ट इंडिया // लाइव प्रोजेक्ट बजट कैलकुलेटर',
              )}
            </span>
          </span>
          <span>
            {t(
              'BHOPAL, INDIA × COLOMBO, SRI LANKA',
              'भोपाल, भारत × कोलंबो, श्रीलंका',
            )}
          </span>
        </div>

        <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 lg:gap-10 items-stretch">
          {/* LEFT COLUMN: Studio-Native Project Cost & Timeline Estimator (matches #F3F1EC + #09090B design system) */}
          <div className="lg:col-span-6 flex flex-col">
            <div className="relative flex-1 rounded-2xl bg-[#F3F1EC] text-[#09090B] border border-black/18 shadow-[0_22px_55px_rgba(9,9,11,0.08)] overflow-hidden flex flex-col justify-between">
              {/* Studio Chrome Header Bar (matches BrowserPreview & FoldingCards) */}
              <div className="flex items-center justify-between gap-2.5 sm:gap-3 px-3.5 sm:px-5 py-3 sm:py-3.5 bg-[#E9E7E1] border-b border-black/12">
                <div className="flex items-center gap-2.5 sm:gap-3 min-w-0">
                  <div className="hidden sm:flex items-center gap-1.5 shrink-0">
                    <span className="h-2.5 w-2.5 rounded-full bg-[#FF786F] border border-black/15" />
                    <span className="h-2.5 w-2.5 rounded-full bg-[#B890FF] border border-black/15" />
                    <span className="h-2.5 w-2.5 rounded-full bg-[#7B9EFF] border border-black/15" />
                  </div>
                  <div className="h-8 w-8 rounded-lg bg-white border border-black/10 p-1 flex items-center justify-center shrink-0">
                    <img
                      src="/images/nutzy-mascot-transparent.png"
                      alt="NutzyCraft India"
                      className="h-full w-full object-contain"
                    />
                  </div>
                  <div className="min-w-0">
                    <div className="text-xs sm:text-sm font-semibold text-black truncate">
                      {t('Instant Project Estimator', 'तुरंत प्रोजेक्ट खर्च जानें')}
                    </div>
                    <div className="font-mono text-[9px] uppercase tracking-wider text-zinc-500 truncate">
                      {t('LIVE ₹ / $ STUDIO CALCULATOR', 'लाइव ₹ / $ बजट कैलकुलेटर')}
                    </div>
                  </div>
                </div>

                {/* Currency Switcher (matches Pricing.tsx) */}
                <div className="inline-flex rounded-lg border border-black/15 bg-white p-0.5 font-mono text-[10px] shrink-0">
                  <button
                    type="button"
                    onClick={() => {
                      soundEngine.playHoverTick()
                      setCurrency('INR')
                    }}
                    className={`px-2.5 py-1 rounded-md font-semibold transition-colors cursor-pointer ${
                      currency === 'INR'
                        ? 'bg-[#B890FF] text-black'
                        : 'text-zinc-600 hover:text-black'
                    }`}
                  >
                    ₹ INR
                  </button>
                  <button
                    type="button"
                    onClick={() => {
                      soundEngine.playHoverTick()
                      setCurrency('USD')
                    }}
                    className={`px-2.5 py-1 rounded-md font-semibold transition-colors cursor-pointer ${
                      currency === 'USD'
                        ? 'bg-[#7B9EFF] text-black'
                        : 'text-zinc-600 hover:text-black'
                    }`}
                  >
                    $ USD
                  </button>
                </div>
              </div>

              {/* Estimator Interactive Body */}
              <div className="p-4 sm:p-6 flex-1 flex flex-col justify-between gap-4 sm:gap-5">
                {/* Step 1: Select What You Want to Build */}
                <div className="space-y-2.5">
                  <div className="flex items-center justify-between font-mono text-[10px] uppercase tracking-wider text-zinc-500">
                    <span>{t('01 // WHAT ARE YOU BUILDING?', '01 // आप क्या बनवाना चाहते हैं?')}</span>
                    <span className="font-semibold text-[#5A2FC4]">
                      {formatMoney(
                        currency === 'INR' ? selectedType.baseInr : selectedType.baseUsd,
                        currency,
                      )}
                      +
                    </span>
                  </div>

                  <div className="grid grid-cols-1 sm:grid-cols-2 gap-2.5">
                    {PROJECT_TYPES.map((item) => {
                      const active = item.id === selectedTypeId
                      return (
                        <button
                          key={item.id}
                          type="button"
                          onClick={() => {
                            soundEngine.playKeyClack()
                            setSelectedTypeId(item.id)
                          }}
                          className={`rounded-xl border p-3 text-left transition-all cursor-pointer flex items-start gap-2.5 ${
                            active
                              ? 'bg-white border-black shadow-[0_3px_0_#09090B] -translate-y-[1px]'
                              : 'bg-white/75 border-black/12 hover:bg-white hover:border-black/35'
                          } ${item.id === 'custom-erp' ? 'sm:col-span-2' : ''}`}
                        >
                          <span
                            className="mt-0.5 flex h-8 w-8 shrink-0 items-center justify-center rounded-lg border border-black/12"
                            style={{ backgroundColor: active ? item.accent : `${item.accent}35` }}
                          >
                            <TypeIcon name={item.icon} color="#09090B" />
                          </span>
                          <div className="min-w-0 flex-1">
                            <div className="flex items-center justify-between gap-1.5">
                              <span className="text-xs font-semibold text-black leading-snug">
                                {isHi ? item.hiLabel : item.enLabel}
                              </span>
                              <span className="font-mono text-[10px] font-semibold text-[#5A2FC4] shrink-0">
                                {formatMoney(
                                  currency === 'INR' ? item.baseInr : item.baseUsd,
                                  currency,
                                )}
                              </span>
                            </div>
                            <div className="text-[11px] text-zinc-500 leading-snug mt-0.5">
                              {isHi ? item.hiSub : item.enSub}
                            </div>
                          </div>
                        </button>
                      )
                    })}
                  </div>
                </div>

                {/* Step 2: Optional Power Add-ons */}
                <div className="space-y-2.5">
                  <div className="font-mono text-[10px] uppercase tracking-wider text-zinc-500">
                    {t('02 // OPTIONAL ADD-ONS (TAP TO ADD)', '02 // अतिरिक्त फीचर्स (जोड़ने के लिए टैप करें)')}
                  </div>
                  <div className="grid grid-cols-1 sm:grid-cols-2 gap-2">
                    {ADDONS.map((addon) => {
                      const active = selectedAddons.includes(addon.id)
                      return (
                        <button
                          key={addon.id}
                          type="button"
                          onClick={() => toggleAddon(addon.id)}
                          className={`rounded-xl border px-3 py-2.5 text-left flex items-center justify-between gap-2 transition-all cursor-pointer ${
                            active
                              ? 'bg-[#B890FF]/20 border-black text-black font-medium'
                              : 'bg-white/75 border-black/12 text-zinc-700 hover:bg-white hover:border-black/35'
                          }`}
                        >
                          <span className="inline-flex items-center gap-2 text-[11px] truncate">
                            <span
                              className={`flex h-4 w-4 shrink-0 items-center justify-center rounded border ${
                                active
                                  ? 'bg-[#09090B] border-[#09090B] text-[#5EEAD4]'
                                  : 'bg-white border-black/25'
                              }`}
                            >
                              {active && <Check className="h-2.5 w-2.5 stroke-[3]" />}
                            </span>
                            <span className="truncate">
                              {isHi ? addon.hiLabel : addon.enLabel}
                            </span>
                          </span>
                          <span className="font-mono text-[10px] text-zinc-500 shrink-0">
                            +{formatMoney(currency === 'INR' ? addon.inr : addon.usd, currency)}
                          </span>
                        </button>
                      )
                    })}
                  </div>
                </div>

                {/* Live Obsidian Studio Readout Display (signature CRT contrast strip) */}
                <div className="rounded-xl bg-[#09090B] text-[#F3F1EC] border border-black p-4 space-y-3.5">
                  <div className="flex flex-wrap items-end justify-between gap-3">
                    <div>
                      <div className="font-mono text-[9px] uppercase tracking-[0.18em] text-zinc-400">
                        {t('ESTIMATED INVESTMENT', 'अनुमानित बजट')}
                      </div>
                      <div className="mt-0.5 text-2xl sm:text-3xl font-semibold tracking-tight text-white">
                        {formatMoney(estimate.minCost, currency)}
                        <span className="text-zinc-500 mx-1.5 text-lg">–</span>
                        <span style={{ color: selectedType.accent }}>
                          {formatMoney(estimate.maxCost, currency)}
                        </span>
                      </div>
                    </div>

                    <div className="inline-flex items-center gap-1.5 rounded-full bg-white/[0.08] border border-white/15 px-3 py-1 font-mono text-[10px] text-zinc-200">
                      <Clock className="h-3 w-3 text-[#5EEAD4]" />
                      <span>
                        {estimate.minDays}–{estimate.maxDays}{' '}
                        {t('days delivery', 'दिनों में डिलीवरी')}
                      </span>
                    </div>
                  </div>

                  <div className="grid grid-cols-1 sm:grid-cols-2 gap-2">
                    <a
                      href={whatsappUrl}
                      target="_blank"
                      rel="noreferrer"
                      onClick={() => soundEngine.playKeyClack()}
                      className="py-2.5 px-3.5 rounded-lg bg-[#5EEAD4] hover:bg-white text-black font-mono text-[10px] font-semibold uppercase tracking-wider inline-flex items-center justify-center gap-1.5 transition-colors"
                    >
                      <MessageCircle className="h-3.5 w-3.5" />
                      <span>{t('Send on WhatsApp ↗', 'व्हाट्सएप पर भेजें ↗')}</span>
                    </a>

                    <button
                      type="button"
                      onClick={() => {
                        soundEngine.playKeyClack()
                        onStartProject(estimateScopeSummary)
                      }}
                      className="py-2.5 px-3.5 rounded-lg bg-[#B890FF] hover:bg-[#F3F1EC] text-black font-mono text-[10px] font-semibold uppercase tracking-wider inline-flex items-center justify-center gap-1.5 transition-colors cursor-pointer"
                    >
                      <span>{t('Get Exact Quote', 'पक्का कोटेशन लें')}</span>
                      <ArrowUpRight className="h-3.5 w-3.5" />
                    </button>
                  </div>
                </div>
              </div>
            </div>
          </div>

          {/* RIGHT COLUMN: Real Business Guarantees + Interactive 4-Step Delivery Timeline + Proof */}
          <div className="lg:col-span-6 flex flex-col justify-between gap-6">
            <div className="space-y-4">
              <div className="flex flex-wrap items-center gap-2.5">
                <div className="inline-flex items-center gap-2 rounded-full border border-black/15 bg-white px-3.5 py-1 font-mono text-[10px] uppercase tracking-widest shadow-xs">
                  <TirangaHairline className="w-5 h-[2.5px]" />
                  <span>{t('WHY NUTZYCRAFT INDIA · भारत', 'नट्ज़ीक्राफ्ट इंडिया क्यों · भारत')}</span>
                </div>

                <button
                  type="button"
                  onClick={() => triggerIndianEasterEgg('chai')}
                  title="Click for a Bhopal Cutting Chai break!"
                  className="inline-flex items-center gap-1.5 rounded-full border border-[#FF9933]/40 bg-[#FF9933]/12 hover:bg-[#FF9933]/22 px-3 py-1 font-mono text-[10px] font-medium text-[#9A4D00] transition-colors cursor-pointer"
                >
                  <Coffee className="h-3 w-3" />
                  <span>{t('Chai + Code in Bhopal', 'भोपाल में चाय + कोड')}</span>
                </button>
              </div>

              <h2 className="text-3xl sm:text-5xl font-semibold tracking-[-0.035em] leading-[1.08] text-black">
                {t('Build any IT project.', 'कोई भी IT प्रोजेक्ट बनवाएं।')}
                <span className="block text-[#5A2FC4]">
                  {t('Fast, clear & zero guesswork.', 'तेज़, पारदर्शी और भरोसेमंद।')}
                </span>
              </h2>

              <p className="text-sm sm:text-base text-zinc-600 leading-relaxed">
                {isHi ? (
                  <>
                    श्रीलंका की अनुभवी{' '}
                    <a
                      href="https://www.nutzycraft.com/"
                      target="_blank"
                      rel="noreferrer"
                      className="font-medium text-black underline decoration-[#FF786F] decoration-2 underline-offset-4 hover:text-[#5A2FC4]"
                    >
                      nutzycraft.com
                    </a>{' '}
                    टीम अब{' '}
                    <strong className="font-semibold text-black">भोपाल, भारत</strong> में है —
                    बाईं ओर दिए कैलकुलेटर से तुरंत बजट जानें और बिना किसी झंझट के अपना प्रोजेक्ट
                    शुरू करें।
                  </>
                ) : (
                  <>
                    Expanding{' '}
                    <a
                      href="https://www.nutzycraft.com/"
                      target="_blank"
                      rel="noreferrer"
                      className="font-medium text-black underline decoration-[#FF786F] decoration-2 underline-offset-4 hover:text-[#5A2FC4]"
                    >
                      nutzycraft.com
                    </a>{' '}
                    into <strong className="font-semibold text-black">Bhopal, India</strong>. Use
                    the live estimator on the left to configure your website, app, AI bot, or ERP
                    — and get an agency-backed team from day one.
                  </>
                )}
              </p>
            </div>

            {/* 3 Concrete Client Guarantees (Modern Rounded App Cards) */}
            <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
              <div className="rounded-2xl bg-white border border-black/10 p-4 shadow-xs space-y-2">
                <div className="h-9 w-9 rounded-xl bg-[#5EEAD4]/20 text-[#0F766E] flex items-center justify-center">
                  <Wallet className="h-4 w-4" />
                </div>
                <div className="font-semibold text-sm text-black">
                  {t('Starts at ₹3,500', '₹3,500 से शुरुआत')}
                </div>
                <p className="text-xs leading-relaxed text-zinc-600">
                  {t(
                    'Honest INR (GST/UPI) or USD milestone billing with zero hidden charges.',
                    'UPI, GST (INR) या USD में साफ-सुथरा और पारदर्शी भुगतान।',
                  )}
                </p>
              </div>

              <div className="rounded-2xl bg-white border border-black/10 p-4 shadow-xs space-y-2">
                <div className="h-9 w-9 rounded-xl bg-[#B890FF]/20 text-[#5A2FC4] flex items-center justify-center">
                  <ShieldCheck className="h-4 w-4" />
                </div>
                <div className="font-semibold text-sm text-black">
                  {t('100% Code Ownership', '100% कोड आपका')}
                </div>
                <p className="text-xs leading-relaxed text-zinc-600">
                  {t(
                    'Full GitHub repository, cloud deployment & 30 days free bug-fix care.',
                    'पूरा GitHub सोर्स कोड, लाइव सेटअप और 30 दिन का मुफ़्त सपोर्ट।',
                  )}
                </p>
              </div>

              <div className="rounded-2xl bg-white border border-black/10 p-4 shadow-xs space-y-2">
                <div className="h-9 w-9 rounded-xl bg-[#FF786F]/20 text-[#C2410C] flex items-center justify-center">
                  <Sparkles className="h-4 w-4" />
                </div>
                <div className="font-semibold text-sm text-black">
                  {t('100+ Projects Proof', '100+ सफल प्रोजेक्ट्स')}
                </div>
                <p className="text-xs leading-relaxed text-zinc-600">
                  {t(
                    'Battle-tested engineers serving clients across 10+ countries worldwide.',
                    '10+ देशों के क्लाइंट्स के लिए अनुभवी फुल-स्टैक इंजीनियरिंग टीम।',
                  )}
                </p>
              </div>
            </div>

            {/* Interactive 4-Step "How We Deliver" Timeline Card */}
            <div className="rounded-2xl bg-white border border-black/10 p-5 shadow-xs space-y-4">
              <div className="flex items-center justify-between gap-2">
                <span className="font-mono text-[10px] uppercase tracking-widest text-zinc-500">
                  {t('HOW YOUR PROJECT SHIPS', 'हमारा काम करने का तरीका')}
                </span>
                <span className="font-mono text-[10px] text-[#5A2FC4] font-semibold">
                  {isHi ? currentStep.hiTime : currentStep.enTime}
                </span>
              </div>

              <div className="grid grid-cols-2 sm:grid-cols-4 gap-1.5 rounded-xl bg-[#F3F1EC] p-1">
                {PROCESS_STEPS.map((step, idx) => {
                  const active = idx === activeStep
                  return (
                    <button
                      key={step.step}
                      type="button"
                      onClick={() => {
                        soundEngine.playHoverTick()
                        setActiveStep(idx)
                      }}
                      className={`py-2 px-1.5 rounded-lg text-center transition-all cursor-pointer ${
                        active
                          ? 'bg-[#09090B] text-white shadow-xs'
                          : 'text-zinc-600 hover:text-black hover:bg-white/70'
                      }`}
                    >
                      <div
                        className="font-mono text-[9px] font-semibold"
                        style={{ color: active ? step.accent : undefined }}
                      >
                        {step.step}
                      </div>
                      <div className="text-[11px] font-medium truncate mt-0.5">
                        {isHi ? step.hiTitle : step.enTitle}
                      </div>
                    </button>
                  )
                })}
              </div>

              <p className="text-xs sm:text-[13px] text-zinc-700 leading-relaxed min-h-[40px]">
                {isHi ? currentStep.hiDesc : currentStep.enDesc}
              </p>
            </div>

            {/* Bottom Proof Metrics + Quick Navigation Row */}
            <div className="flex flex-wrap items-center justify-between gap-3 pt-1">
              <div className="flex items-center gap-4 font-mono text-[11px] text-zinc-600">
                <span>
                  <strong className="text-black text-sm">100+</strong>{' '}
                  {t('Projects', 'प्रोजेक्ट्स')}
                </span>
                <span className="text-zinc-300">•</span>
                <span>
                  <strong className="text-black text-sm">10+</strong>{' '}
                  {t('Countries', 'देश')}
                </span>
                <span className="text-zinc-300">•</span>
                <span>
                  <strong className="text-[#5A2FC4] text-sm">24h</strong>{' '}
                  {t('Reply', 'रिप्लाई')}
                </span>
              </div>

              <div className="flex items-center gap-2">
                {onNavigatePath && (
                  <button
                    type="button"
                    onClick={() => {
                      soundEngine.playKeyClack()
                      onNavigatePath('/services')
                    }}
                    className="inline-flex items-center gap-1.5 rounded-full bg-[#09090B] hover:bg-[#5A2FC4] text-white px-4 py-2.5 font-mono text-[11px] font-semibold uppercase tracking-wider transition-colors cursor-pointer"
                  >
                    <span>{t('All 09 Services', 'सभी 09 सेवाएं')}</span>
                    <ArrowUpRight className="h-3.5 w-3.5" />
                  </button>
                )}

                <button
                  type="button"
                  onClick={() => {
                    soundEngine.playDiveSweep()
                    onOpenLibrary()
                  }}
                  className="inline-flex items-center gap-1.5 rounded-full bg-white border border-black/15 hover:border-black px-4 py-2.5 font-mono text-[11px] font-semibold uppercase tracking-wider text-black transition-colors cursor-pointer"
                >
                  {t('Open CRT ↵', 'CRT खोलें ↵')}
                </button>
              </div>
            </div>
          </div>
        </div>
      </div>
    </section>
  )
}
