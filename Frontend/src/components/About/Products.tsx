import { useState } from 'react'
import { STUDIO_KITS, type StudioKitItem } from '../../data/works'
import { soundEngine } from '../../audio/SoundEngine'
import { useLanguage } from '../../i18n/LanguageContext'

const KITS_HI: Record<string, { title: string; tagline: string; priceInr: string }> = {
  'brand-mascot-kit': {
    title: 'सिंपल वेबसाइट और ब्रांड UI',
    tagline: 'बिज़नेस वेबसाइट, पोर्टफोलियो, लैंडिंग पेज, 3D मैस्कॉट ब्रांडिंग और मोबाइल-रेडी डिज़ाइन।',
    priceInr: '₹3,500 से शुरू',
  },
  'web-3d-kit': {
    title: 'फुल-स्टैक वेब और सॉफ्टवेयर',
    tagline: 'कस्टम वेब ऐप्स, ई-कॉमर्स, बुकिंग पोर्टल, एडमिन डैशबोर्ड और इंटरैक्टिव 3D वेबसाइट्स।',
    priceInr: '₹10,000 से शुरू',
  },
  'ai-agent-kit': {
    title: 'AI चैटबॉट्स और ML सिस्टम',
    tagline: 'व्हाट्सएप AI बॉट, कस्टम RAG असिस्टेंट, प्रेडिक्टिव ML टूल्स और वर्कफ़्लो ऑटोमेशन।',
    priceInr: '₹12,000 से शुरू',
  },
  'mobile-erp-kit': {
    title: 'मोबाइल ऐप्स और बिज़नेस ERP',
    tagline: 'Android और iOS ऐप्स, बिलिंग/इन्वेंट्री ERP, UPI/Razorpay पेमेंट्स और क्लाउड सेटअप।',
    priceInr: '₹15,000 से शुरू',
  },
}

interface ProductsProps {
  onSelectKit: (kitTitle: string) => void
  onNavigatePath?: (path: string) => void
}

function KitHoverMicroScene({
  kit,
  hovered,
}: {
  kit: StudioKitItem
  hovered: boolean
}) {
  if (kit.hoverScene === 'keyrow') {
    return (
      <div className="h-48 w-full bg-[#09090B] p-4 flex flex-col justify-between border border-black/15 overflow-hidden">
        <div className="flex justify-between font-mono text-[10px] text-zinc-500">
          <span>INTERACTIVE KEY MATRIX</span>
          <span style={{ color: hovered ? kit.accent : '#52525b' }}>
            {hovered ? 'ROW 02 ACTIVE' : 'HOVER TO IGNITE'}
          </span>
        </div>
        <div className="grid grid-cols-8 gap-1.5 my-auto">
          {Array.from({ length: 24 }).map((_, i) => {
            const row = Math.floor(i / 8)
            const lit = hovered && row === 1
            return (
              <div
                key={i}
                className="h-7 rounded transition-all duration-300 border"
                style={{
                  transitionDelay: `${(i % 8) * 28}ms`,
                  backgroundColor: lit ? kit.accent : 'rgba(255,255,255,0.06)',
                  borderColor: lit ? '#FFFFFF' : 'rgba(255,255,255,0.1)',
                  transform: lit ? 'translateY(-2px)' : 'translateY(0)',
                }}
              />
            )
          })}
        </div>
      </div>
    )
  }

  if (kit.hoverScene === 'neural') {
    return (
      <div className="h-48 w-full bg-[#09090B] p-4 flex flex-col justify-between border border-black/15 overflow-hidden">
        <div className="flex justify-between font-mono text-[10px] text-zinc-500">
          <span>AGENT RAG PIPELINE</span>
          <span className="text-[#B890FF]">{hovered ? 'INFERENCE 180MS' : 'STANDBY'}</span>
        </div>
        <div className="flex items-center justify-between gap-1.5 sm:gap-2 my-auto px-0.5 sm:px-2">
          {['PROMPT', 'VECTOR', 'AGENT', 'ACTION'].map((node, idx) => (
            <div key={node} className="flex-1 min-w-0 flex flex-col items-center gap-2">
              <div
                className="h-10 sm:h-11 w-full flex items-center justify-center font-mono text-[8px] sm:text-[10px] border transition-all duration-300"
                style={{
                  transitionDelay: `${idx * 75}ms`,
                  backgroundColor: hovered ? '#B890FF' : 'rgba(255,255,255,0.05)',
                  color: hovered ? '#000000' : '#A1A1AA',
                  borderColor: hovered ? '#FFFFFF' : 'rgba(255,255,255,0.14)',
                  transform: hovered ? 'scale(1.05)' : 'scale(1)',
                }}
              >
                {node}
              </div>
            </div>
          ))}
        </div>
      </div>
    )
  }

  if (kit.hoverScene === 'layers') {
    const colors = ['#7B9EFF', '#B890FF', '#FF786F', '#F3F1EC', '#5A2FC4']
    return (
      <div className="h-48 w-full bg-[#09090B] p-4 flex flex-col justify-between border border-black/15 overflow-hidden">
        <div className="flex justify-between font-mono text-[10px] text-zinc-500">
          <span>MULTI-STACK ARCHITECTURE</span>
          <span className="text-[#FF786F]">{hovered ? 'EXPANDED' : 'STACKED'}</span>
        </div>
        <div className="relative h-28 flex items-center justify-center">
          {colors.map((col, i) => (
            <div
              key={col}
              className="absolute w-44 h-7 border border-black/30 flex items-center px-3 font-mono text-[9px] font-semibold text-black transition-all duration-500"
              style={{
                backgroundColor: col,
                transform: hovered
                  ? `translate(${(i - 2) * 16}px, ${(i - 2) * 16}px) rotate(-6deg)`
                  : `translate(0px, ${(i - 2) * 4}px) rotate(0deg)`,
              }}
            >
              LAYER 0{i + 1}
            </div>
          ))}
        </div>
      </div>
    )
  }

  // Mascot 2.0 Identity Hover Switcher (Transparent Official Mascot <-> 3D Studio Mascot!)
  return (
    <div className="h-44 sm:h-48 w-full bg-[#09090B] p-3.5 sm:p-4 flex items-center justify-between gap-3 sm:gap-4 border border-black/15 overflow-hidden">
      <div className="space-y-1.5 min-w-0">
        <span className="inline-block font-pixel text-[10px] sm:text-[11px] text-[#5EEAD4]">
          {hovered ? '3D STUDIO EDITION' : 'OFFICIAL MASCOT'}
        </span>
        <p className="font-mono text-[9.5px] sm:text-[10px] text-zinc-400 max-w-[175px] leading-relaxed">
          {hovered
            ? 'Next-level 3D Octane vinyl mascot crafted for dark interfaces.'
            : 'Your Nutzy craftsman logo — tap or hover to inspect.'}
        </p>
      </div>

      <div className="relative h-28 w-28 sm:h-36 sm:w-36 shrink-0 rounded-xl overflow-hidden bg-black border border-white/15 flex items-center justify-center p-2">
        <img
          src="/images/nutzy-mascot-transparent.png"
          alt="Official NutzyCraft Mascot"
          className={`absolute inset-2 h-[calc(100%-16px)] w-[calc(100%-16px)] object-contain transition-all duration-500 ${
            hovered ? 'opacity-0 scale-90' : 'opacity-100 scale-100'
          }`}
        />
        <img
          src="/images/nutzy-3d-mascot.jpg"
          alt="NutzyCraft 3D Studio Mascot"
          className={`absolute inset-0 h-full w-full object-contain transition-all duration-500 ${
            hovered ? 'opacity-100 scale-105' : 'opacity-0 scale-115'
          }`}
        />
      </div>
    </div>
  )
}

export function Products({ onSelectKit, onNavigatePath }: ProductsProps) {
  const [hoveredId, setHoveredId] = useState<string | null>(null)
  const { isHi, t } = useLanguage()

  const kitRouteMap: Record<string, string> = {
    'brand-mascot-kit': '/services/web-development',
    'web-3d-kit': '/services/web-development',
    'ai-agent-kit': '/services/ai-agents',
    'mobile-erp-kit': '/services/app-development',
  }

  return (
    <section
      id="capabilities"
      className="relative w-full bg-[#F0EFEE] text-[#09090B] px-4 sm:px-10 py-16 sm:py-32 border-b border-black/10"
    >
      <div className="max-w-6xl mx-auto">
        <div className="flex flex-wrap items-end justify-between gap-4 mb-10 sm:mb-12">
          <div>
            <span className="font-mono text-[11px] uppercase tracking-[0.2em] text-zinc-500">
              {t('05 // STUDIO KITS & CAPABILITIES', '05 // हमारी सेवाएं और सॉल्यूशंस')}
            </span>
            <h2 className="mt-2 text-3xl sm:text-5xl font-medium tracking-[-0.035em]">
              {t(
                'Any IT project. Pick your launch track.',
                'कोई भी IT प्रोजेक्ट। अपना ट्रैक चुनें।',
              )}
            </h2>
          </div>
          <button
            type="button"
            onClick={() => onNavigatePath?.('/services')}
            className="font-mono text-xs font-semibold text-[#5A2FC4] hover:underline cursor-pointer"
          >
            {t('VIEW ALL 9 SERVICES →', 'सभी 9 सेवाएं देखें →')}
          </button>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
          {STUDIO_KITS.map((kit) => {
            const isHovered = hoveredId === kit.id
            const hi = KITS_HI[kit.id]
            return (
              <div
                key={kit.id}
                onMouseEnter={() => {
                  setHoveredId(kit.id)
                  soundEngine.playHoverTick()
                }}
                onMouseLeave={() => setHoveredId(null)}
                onClick={() => {
                  const target = kitRouteMap[kit.id]
                  if (target && onNavigatePath) {
                    onNavigatePath(target)
                  } else {
                    onSelectKit(kit.title)
                  }
                }}
                className="group bg-[#F3F1EC] border border-black/18 p-4 sm:p-6 flex flex-col justify-between gap-4 sm:gap-5 cursor-pointer hover:border-black transition-all"
              >
                <div className="flex flex-wrap items-center justify-between gap-2">
                  <span
                    className="px-2.5 py-0.5 font-mono text-[10px] font-semibold uppercase tracking-widest text-black"
                    style={{ backgroundColor: kit.accent }}
                  >
                    {kit.badge}
                  </span>
                  <span className="font-mono text-xs text-zinc-600">
                    {isHi && hi ? hi.priceInr : kit.priceInr}{' '}
                    <span className="text-zinc-400">/</span> {kit.priceUsd}
                  </span>
                </div>

                <KitHoverMicroScene kit={kit} hovered={isHovered} />

                <div>
                  <h3 className="text-xl sm:text-2xl font-medium tracking-tight text-black">
                    {isHi && hi ? hi.title : kit.title}
                  </h3>
                  <p className="mt-1.5 text-sm text-zinc-600 leading-relaxed">
                    {isHi && hi ? hi.tagline : kit.tagline}
                  </p>
                </div>

                <div className="flex flex-wrap items-center justify-between gap-3 pt-3 border-t border-black/10">
                  <div className="flex flex-wrap gap-1.5">
                    {kit.stack.map((tech) => (
                      <span
                        key={tech}
                        className="px-2 py-0.5 bg-black/[0.05] font-mono text-[10px] text-zinc-700"
                      >
                        {tech}
                      </span>
                    ))}
                  </div>
                  <span className="font-mono text-xs font-medium text-black group-hover:translate-x-1 transition-transform">
                    {t('SCOPE THIS →', 'विवरण देखें →')}
                  </span>
                </div>
              </div>
            )
          })}
        </div>
      </div>
    </section>
  )
}
