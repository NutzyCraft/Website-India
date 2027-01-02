import { useState } from 'react'
import { Check } from 'lucide-react'
import { PRICING_TIERS } from '../../data/works'
import { soundEngine } from '../../audio/SoundEngine'
import { useLanguage } from '../../i18n/LanguageContext'

const TIERS_HI: Record<
  string,
  { name: string; badge: string; description: string; features: string[]; cta: string }
> = {
  'starter-web': {
    name: 'सिंपल वेबसाइट',
    badge: 'छोटे बिज़नेस के लिए बेस्ट',
    description:
      'लोकल बिज़नेस, पोर्टफोलियो, स्टार्टअप्स और पर्सनल ब्रांड्स के लिए तेज़, आधुनिक वेबसाइट।',
    features: [
      'कस्टम रिस्पॉन्सिव वेबसाइट (मोबाइल + डेस्कटॉप)',
      'आधुनिक UI, एनीमेशन और तेज़ लोडिंग स्पीड',
      'कॉन्टैक्ट फॉर्म, व्हाट्सएप बटन और बेसिक SEO',
      'डोमेन, SSL और होस्टिंग सेटअप सपोर्ट',
      '100% कोड स्वामित्व · UPI / बैंक पेमेंट',
    ],
    cta: '₹3,500 से शुरू करें',
  },
  'software-app': {
    name: 'सॉफ्टवेयर और ऐप बिल्ड',
    badge: 'सबसे लोकप्रिय · सॉफ्टवेयर प्रोजेक्ट्स',
    description:
      'कस्टम फुल-स्टैक वेब सॉफ्टवेयर, ई-कॉमर्स, बुकिंग सिस्टम, एडमिन डैशबोर्ड और मोबाइल ऐप्स।',
    features: [
      'फुल-स्टैक वेब सॉफ्टवेयर, डेटाबेस और एडमिन पैनल',
      'Android / iOS क्रॉस-प्लेटफॉर्म मोबाइल ऐप तैयार',
      'यूज़र लॉगिन, रोल एक्सेस और UPI / Razorpay पेमेंट्स',
      'साप्ताहिक लाइव प्रीव्यू बिल्ड्स और पूरा QA टेस्टिंग',
      '30 दिन का मुफ़्त बग-फिक्स और डिप्लॉयमेंट सपोर्ट',
    ],
    cta: 'अपना सॉफ्टवेयर बनवाएं',
  },
  'ai-enterprise': {
    name: 'कस्टम AI और एंटरप्राइज IT',
    badge: 'ERP · AI एजेंट्स · स्केल',
    description:
      'एंड-टू-एंड बिज़नेस सॉफ्टवेयर, कस्टम ERP/CRM, AI ऑटोमेशन, ML मॉडल और डेडिकेटेड IT टीम।',
    features: [
      'कस्टम ERP, CRM, बिलिंग या मल्टी-टेनेंट SaaS',
      'AI एजेंट्स, व्हाट्सएप बॉट्स और प्रेडिक्टिव ML',
      'क्लाउड सेटअप (AWS / GCP / VPS), सिक्योरिटी और बैकअप',
      'व्हाट्सएप और कॉल पर सीधा इंजीनियरिंग सपोर्ट',
      '₹ INR (GST) या $ USD में आसान माइलस्टोन भुगतान',
    ],
    cta: 'कस्टम प्रोजेक्ट चर्चा करें',
  },
}

interface PricingProps {
  onSelectPlan: (planName: string) => void
}

export function Pricing({ onSelectPlan }: PricingProps) {
  const [billing, setBilling] = useState<'sprint' | 'retainer'>('sprint')
  const [currency, setCurrency] = useState<'INR' | 'USD'>('INR')
  const { isHi, t } = useLanguage()

  return (
    <section
      id="pricing"
      className="relative w-full bg-[#F0EFEE] text-[#09090B] px-4 sm:px-10 py-16 sm:py-32"
    >
      <div className="max-w-6xl mx-auto">
        <div className="flex flex-wrap items-end justify-between gap-6 mb-10 sm:mb-14">
          <div>
            <span className="font-mono text-[11px] uppercase tracking-[0.2em] text-zinc-500">
              {t('06 // TRANSPARENT ENGAGEMENTS', '06 // पारदर्शी प्राइसिंग')}
            </span>
            <h2 className="mt-2 text-3xl sm:text-5xl font-medium tracking-[-0.035em]">
              {t(
                'Simple websites from ₹3,500 to full software.',
                '₹3,500 की सिंपल वेबसाइट से लेकर फुल सॉफ्टवेयर तक।',
              )}
            </h2>
          </div>

          {/* Billing & Currency Toggles */}
          <div className="flex flex-wrap items-center gap-3">
            <div className="inline-flex border border-black/20 bg-[#F3F1EC] p-1 font-mono text-[11px]">
              <button
                type="button"
                onClick={() => {
                  soundEngine.playHoverTick()
                  setBilling('sprint')
                }}
                className={`px-3 py-1.5 uppercase cursor-pointer transition-colors ${
                  billing === 'sprint'
                    ? 'bg-black text-white'
                    : 'text-zinc-600 hover:text-black'
                }`}
              >
                {t('Per Project', 'प्रति प्रोजेक्ट')}
              </button>
              <button
                type="button"
                onClick={() => {
                  soundEngine.playHoverTick()
                  setBilling('retainer')
                }}
                className={`px-3 py-1.5 uppercase cursor-pointer transition-colors ${
                  billing === 'retainer'
                    ? 'bg-black text-white'
                    : 'text-zinc-600 hover:text-black'
                }`}
              >
                {t('Monthly Care', 'मासिक केयर')}
              </button>
            </div>

            <div className="inline-flex border border-black/20 bg-[#F3F1EC] p-1 font-mono text-[11px]">
              <button
                type="button"
                onClick={() => {
                  soundEngine.playHoverTick()
                  setCurrency('INR')
                }}
                className={`px-3 py-1.5 cursor-pointer transition-colors ${
                  currency === 'INR'
                    ? 'bg-[#B890FF] text-black font-semibold'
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
                className={`px-3 py-1.5 cursor-pointer transition-colors ${
                  currency === 'USD'
                    ? 'bg-[#7B9EFF] text-black font-semibold'
                    : 'text-zinc-600 hover:text-black'
                }`}
              >
                $ USD
              </button>
            </div>
          </div>
        </div>

        {/* 3 Structured Pricing Plans */}
        <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
          {PRICING_TIERS.map((tier) => {
            const price =
              billing === 'sprint'
                ? currency === 'INR'
                  ? tier.sprintInr
                  : tier.sprintUsd
                : currency === 'INR'
                  ? tier.retainerInr
                  : tier.retainerUsd

            const darkCard = Boolean(tier.featured)
            const hi = TIERS_HI[tier.id]
            const features = isHi && hi ? hi.features : tier.features
            return (
              <div
                key={tier.id}
                className={`flex flex-col justify-between p-5 sm:p-7 border transition-transform hover:-translate-y-1 ${
                  darkCard
                    ? 'bg-[#000000] text-[#F3F1EC] border-black shadow-[0_24px_60px_rgba(90,47,196,0.2)]'
                    : 'bg-[#F3F1EC] text-[#09090B] border-black/20'
                }`}
              >
                <div>
                  <div className="flex items-center justify-between gap-2 mb-6">
                    <span
                      className="px-2.5 py-1 font-mono text-[10px] font-semibold uppercase tracking-widest text-black"
                      style={{ backgroundColor: tier.accent }}
                    >
                      {isHi && hi ? hi.badge : tier.badge}
                    </span>
                  </div>

                  <h3 className="text-2xl font-medium tracking-tight">
                    {isHi && hi ? hi.name : tier.name}
                  </h3>
                  <p
                    className={`mt-2 text-sm leading-relaxed ${
                      darkCard ? 'text-zinc-400' : 'text-zinc-600'
                    }`}
                  >
                    {isHi && hi ? hi.description : tier.description}
                  </p>

                  <div className="mt-6 pb-6 border-b border-current/15 flex items-baseline gap-2">
                    <span className="text-3xl sm:text-4xl font-semibold tracking-tight">{price}</span>
                    <span
                      className={`font-mono text-xs uppercase ${
                        darkCard ? 'text-zinc-400' : 'text-zinc-500'
                      }`}
                    >
                      {billing === 'sprint'
                        ? t('/ project', '/ प्रोजेक्ट')
                        : t('/ month', '/ माह')}
                    </span>
                  </div>

                  <ul className="mt-6 space-y-3">
                    {features.map((feat) => (
                      <li key={feat} className="flex items-start gap-2.5 text-sm">
                        <span
                          className="mt-0.5 flex h-4 w-4 shrink-0 items-center justify-center text-black"
                          style={{ backgroundColor: tier.accent }}
                        >
                          <Check className="h-3 w-3 stroke-[3]" />
                        </span>
                        <span className={darkCard ? 'text-zinc-200' : 'text-zinc-800'}>
                          {feat}
                        </span>
                      </li>
                    ))}
                  </ul>
                </div>

                <button
                  type="button"
                  onClick={() => {
                    soundEngine.playKeyClack()
                    onSelectPlan(`${tier.name} (${price})`)
                  }}
                  className={`mt-8 w-full py-3.5 font-mono text-xs font-semibold uppercase tracking-widest transition-colors cursor-pointer ${
                    darkCard
                      ? 'bg-[#B890FF] text-black hover:bg-[#F3F1EC]'
                      : 'bg-black text-white hover:bg-[#5A2FC4]'
                  }`}
                >
                  {isHi && hi ? hi.cta : tier.cta} →
                </button>
              </div>
            )
          })}
        </div>
      </div>
    </section>
  )
}
