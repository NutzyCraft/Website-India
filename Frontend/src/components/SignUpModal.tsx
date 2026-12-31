import { useEffect, useState, type FormEvent } from 'react'
import { X, Check, Copy, Send } from 'lucide-react'
import { soundEngine } from '../audio/SoundEngine'
import { useLanguage } from '../i18n/LanguageContext'

interface SignUpModalProps {
  isOpen: boolean
  initialScope?: string
  onClose: () => void
}

const SCOPES = [
  'Simple Website (₹3,500+)',
  'Full-Stack Web Software',
  'Mobile App (Android / iOS)',
  'AI Bots & Automation',
  'Custom ERP / Business Software',
  'UI/UX & Brand Design',
]

const BUDGET_INR = ['₹3.5K – ₹10K', '₹10K – ₹25K', '₹25K – ₹60K', '₹60K+ Custom']
const BUDGET_USD = ['$45 – $120', '$120 – $350', '$350 – $800', '$800+ Custom']

export function SignUpModal({
  isOpen,
  initialScope,
  onClose,
}: SignUpModalProps) {
  const [scope, setScope] = useState(initialScope || SCOPES[0])
  const [currency, setCurrency] = useState<'INR' | 'USD'>('INR')
  const [budget, setBudget] = useState(BUDGET_INR[1])
  const [name, setName] = useState('')
  const [contact, setContact] = useState('')
  const [notes, setNotes] = useState('')
  const [submitted, setSubmitted] = useState(false)
  const [copied, setCopied] = useState(false)
  const { t } = useLanguage()

  useEffect(() => {
    if (initialScope) setScope(initialScope)
  }, [initialScope])

  useEffect(() => {
    setBudget(currency === 'INR' ? BUDGET_INR[1] : BUDGET_USD[1])
  }, [currency])

  useEffect(() => {
    if (!isOpen) return
    const onKey = (e: KeyboardEvent) => {
      if (e.key === 'Escape') onClose()
    }
    window.addEventListener('keydown', onKey)
    return () => window.removeEventListener('keydown', onKey)
  }, [isOpen, onClose])

  if (!isOpen) return null

  const tiers = currency === 'INR' ? BUDGET_INR : BUDGET_USD
  const briefText = `NutzyCraft India — Project Signal\nName: ${name || 'Founder'}\nContact: ${contact}\nTrack: ${scope}\nBudget (${currency}): ${budget}\nBrief: ${notes || 'Looking to launch an IT project with NutzyCraft India.'}`

  const handleSubmit = (e: FormEvent) => {
    e.preventDefault()
    soundEngine.playDiveSweep()
    setSubmitted(true)
  }

  const copyBrief = () => {
    void navigator.clipboard?.writeText(briefText)
    soundEngine.playHoverTick()
    setCopied(true)
    window.setTimeout(() => setCopied(false), 1800)
  }

  return (
    <div className="fixed inset-0 z-[110] flex items-center justify-center p-4 sm:p-6 bg-black/75 backdrop-blur-sm">
      <div className="relative w-full max-w-xl bg-[#F3F1EC] text-[#09090B] border-2 border-black shadow-[12px_12px_0_#000000] max-h-[92vh] overflow-y-auto">
        {/* Top retro studio bar */}
        <div className="flex items-center justify-between px-5 py-3.5 bg-black text-[#F3F1EC]">
          <div className="flex items-center gap-2.5">
            <span className="h-2.5 w-2.5 bg-[#7B9EFF]" />
            <span className="h-2.5 w-2.5 bg-[#B890FF]" />
            <span className="h-2.5 w-2.5 bg-[#FF786F]" />
            <span className="font-mono text-[11px] uppercase tracking-[0.18em]">
              NUTZYCRAFT INDIA // PROJECT BRIEF
            </span>
          </div>
          <button
            type="button"
            onClick={() => {
              setSubmitted(false)
              onClose()
            }}
            aria-label="Close modal"
            className="text-zinc-400 hover:text-white cursor-pointer"
          >
            <X className="h-4 w-4" />
          </button>
        </div>

        <div className="p-6 sm:p-7">
          {!submitted ? (
            <form onSubmit={handleSubmit} className="space-y-5">
              <div className="flex items-center gap-4">
                <div className="h-16 w-16 shrink-0 rounded-xl bg-white border border-black/15 p-1.5 shadow-sm">
                  <img
                    src="/images/nutzy-mascot-transparent.png"
                    alt="NutzyCraft Mascot"
                    className="h-full w-full object-contain"
                  />
                </div>
                <div>
                  <h3 className="text-xl sm:text-2xl font-semibold tracking-tight">
                    {t(
                      'Start an IT project with NutzyCraft India.',
                      'नट्ज़ीक्राफ्ट इंडिया के साथ अपना IT प्रोजेक्ट शुरू करें।',
                    )}
                  </h3>
                  <p className="mt-1 font-mono text-[10px] uppercase text-zinc-600">
                    {t(
                      'DIRECT STUDIO POD PROPOSAL WITHIN 24 HOURS · INR (GST) OR USD',
                      '24 घंटे के अंदर सीधा प्रस्ताव · ₹ INR (GST) या $ USD',
                    )}
                  </p>
                </div>
              </div>

              {/* Project track */}
              <div>
                <label className="block font-mono text-[10px] uppercase tracking-widest text-zinc-600 mb-2">
                  {t('PROJECT TRACK', 'प्रोजेक्ट का प्रकार')}
                </label>
                <div className="flex flex-wrap gap-1.5">
                  {SCOPES.map((item) => {
                    const active = scope === item
                    return (
                      <button
                        key={item}
                        type="button"
                        onClick={() => {
                          soundEngine.playKeyClack()
                          setScope(item)
                        }}
                        className={`px-3 py-1.5 font-mono text-[11px] border transition-colors cursor-pointer ${
                          active
                            ? 'bg-[#B890FF] border-black text-black font-semibold'
                            : 'bg-white border-black/20 text-zinc-700 hover:border-black'
                        }`}
                      >
                        {item}
                      </button>
                    )
                  })}
                </div>
              </div>

              {/* Currency + Budget */}
              <div>
                <div className="flex items-center justify-between mb-2">
                  <label className="font-mono text-[10px] uppercase tracking-widest text-zinc-600">
                    {t('ESTIMATED BUDGET', 'अनुमानित बजट')}
                  </label>
                  <div className="inline-flex border border-black/25 bg-white font-mono text-[10px]">
                    {(['INR', 'USD'] as const).map((curr) => (
                      <button
                        key={curr}
                        type="button"
                        onClick={() => setCurrency(curr)}
                        className={`px-2.5 py-1 cursor-pointer ${
                          currency === curr ? 'bg-black text-white' : 'text-zinc-600'
                        }`}
                      >
                        {curr === 'INR' ? '₹ INR' : '$ USD'}
                      </button>
                    ))}
                  </div>
                </div>
                <div className="grid grid-cols-2 sm:grid-cols-4 gap-1.5">
                  {tiers.map((tier) => (
                    <button
                      key={tier}
                      type="button"
                      onClick={() => {
                        soundEngine.playHoverTick()
                        setBudget(tier)
                      }}
                      className={`py-2 px-2 font-mono text-[10px] border transition-colors cursor-pointer ${
                        budget === tier
                          ? 'bg-black text-white border-black font-semibold'
                          : 'bg-white text-zinc-700 border-black/20 hover:border-black'
                      }`}
                    >
                      {tier}
                    </button>
                  ))}
                </div>
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                <div>
                  <label className="block font-mono text-[10px] uppercase tracking-widest text-zinc-600 mb-1">
                    {t('YOUR NAME', 'आपका नाम')}
                  </label>
                  <input
                    type="text"
                    required
                    value={name}
                    onChange={(e) => setName(e.target.value)}
                    placeholder={t('Rohan Verma', 'रोहन वर्मा')}
                    className="w-full bg-white border border-black/25 px-3 py-2 text-sm focus:border-black focus:outline-none"
                  />
                </div>
                <div>
                  <label className="block font-mono text-[10px] uppercase tracking-widest text-zinc-600 mb-1">
                    {t('EMAIL OR WHATSAPP', 'ईमेल या व्हाट्सएप नंबर')}
                  </label>
                  <input
                    type="text"
                    required
                    value={contact}
                    onChange={(e) => setContact(e.target.value)}
                    placeholder="you@company.in / +91..."
                    className="w-full bg-white border border-black/25 px-3 py-2 text-sm focus:border-black focus:outline-none"
                  />
                </div>
              </div>

              <div>
                <label className="block font-mono text-[10px] uppercase tracking-widest text-zinc-600 mb-1">
                  {t('PROJECT DETAILS', 'प्रोजेक्ट का विवरण')}
                </label>
                <textarea
                  rows={3}
                  value={notes}
                  onChange={(e) => setNotes(e.target.value)}
                  placeholder={t(
                    'Tell us what you want to build — web, mobile, AI, ERP, or custom creative software...',
                    'हमें बताएं कि आप क्या बनवाना चाहते हैं — वेबसाइट, मोबाइल ऐप, AI, ERP या कस्टम सॉफ्टवेयर...',
                  )}
                  className="w-full bg-white border border-black/25 px-3 py-2 text-sm focus:border-black focus:outline-none resize-none"
                />
              </div>

              <button
                type="submit"
                className="w-full py-3 bg-black text-white hover:bg-[#5A2FC4] font-mono text-xs font-semibold uppercase tracking-widest flex items-center justify-center gap-2 transition-colors cursor-pointer"
              >
                {t('TRANSMIT BRIEF', 'प्रोजेक्ट विवरण भेजें')}
                <Send className="h-3.5 w-3.5" />
              </button>
            </form>
          ) : (
            <div className="space-y-5">
              <div className="inline-block px-2.5 py-1 bg-[#B890FF] font-mono text-[10px] font-semibold uppercase tracking-widest">
                SIGNAL READY
              </div>
              <h3 className="text-2xl font-medium tracking-tight">
                Your NutzyCraft India brief is packaged.
              </h3>
              <pre className="bg-black text-[#F3F1EC] p-4 font-mono text-xs whitespace-pre-wrap leading-relaxed">
                {briefText}
              </pre>
              <div className="flex flex-wrap gap-2.5">
                <a
                  href={`https://wa.me/94766899735?text=${encodeURIComponent(briefText)}`}
                  target="_blank"
                  rel="noreferrer"
                  className="px-4 py-2.5 bg-black text-white font-mono text-xs uppercase tracking-wider hover:bg-[#5A2FC4]"
                >
                  Send via WhatsApp ↗
                </a>
                <a
                  href={`mailto:info@nutzycraft.com?subject=${encodeURIComponent(
                    `NutzyCraft India Inquiry — ${scope}`,
                  )}&body=${encodeURIComponent(briefText)}`}
                  className="px-4 py-2.5 bg-[#7B9EFF] text-black font-mono text-xs font-semibold uppercase tracking-wider border border-black"
                >
                  Send via Email
                </a>
                <button
                  type="button"
                  onClick={copyBrief}
                  className="inline-flex items-center gap-1.5 px-4 py-2.5 bg-white border border-black/25 font-mono text-xs uppercase cursor-pointer"
                >
                  {copied ? <Check className="h-3.5 w-3.5" /> : <Copy className="h-3.5 w-3.5" />}
                  {copied ? 'Copied' : 'Copy'}
                </button>
              </div>
            </div>
          )}
        </div>
      </div>
    </div>
  )
}
