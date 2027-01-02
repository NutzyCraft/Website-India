import type { CSSProperties } from 'react'
import { WHY_FOLDING_CARDS, type WhyFoldingCard } from '../../data/works'
import { useLanguage } from '../../i18n/LanguageContext'

const WHY_CARDS_HI: Record<string, { title: string; subtitle: string; body: string }> = {
  '01': {
    title: 'असली कोड में निर्मित',
    subtitle: 'कोई भारी टेम्पलेट नहीं — हर पिक्सेल स्क्रैच से बनाया गया।',
    body: 'चाहे आपको 3D वेबसाइट चाहिए, FinTech डैशबोर्ड या कस्टम एंटरप्राइज ERP — हमारी भोपाल इंजीनियरिंग टीम साफ, तेज़ और स्केलेबल कोड लिखती है।',
  },
  '02': {
    title: 'समय पर 60fps डिलीवरी',
    subtitle: 'फ्रीलांसर का जोखिम नहीं — पूरी तरह एजेंसी-मैनेज्ड प्रोजेक्ट।',
    body: 'nutzycraft.com के भरोसेमंद मॉडल के साथ हर हफ्ते लाइव डेमो, ऑटोमेटेड QA और मजबूत सिक्योरिटी की पूरी जिम्मेदारी एक ही टीम संभालती है।',
  },
  '03': {
    title: 'पेंटब्रश और रेंच का संगम',
    subtitle: 'हमारा नट्ज़ी मैस्कॉट दोनों थामे है — क्रिएटिव डिज़ाइन + मजबूत IT।',
    body: 'हम यादगार विजुअल मोशन और आकर्षक UI को मजबूत फुल-स्टैक बैकएंड, मोबाइल ऐप और AI पाइपलाइन के साथ जोड़ते हैं।',
  },
  '04': {
    title: 'हर स्क्रीन और स्टैक के लिए',
    subtitle: 'वेब, iOS, Android, AI एजेंट्स, क्लाउड और कस्टम सॉफ्टवेयर एक ही छत के नीचे।',
    body: '₹3,500+ की स्टार्टर वेबसाइट से लेकर पूरे भारत के लिए एंटरप्राइज प्लेटफॉर्म तक — INR (GST) और USD दोनों में आसान बिलिंग।',
  },
}

function LiveCssScene({ card }: { card: WhyFoldingCard }) {
  if (card.sceneType === 'wireframe') {
    // 1. Live animated CSS wireframe morphing grid
    return (
      <div className="relative h-48 sm:h-72 w-full bg-[#09090B] overflow-hidden flex items-center justify-center border border-black/15">
        <div
          className="anim-wire-morph grid grid-cols-4 grid-rows-4 gap-1.5 sm:gap-2 w-36 h-36 sm:w-48 sm:h-48 p-2.5 sm:p-3 border-2"
          style={{ borderColor: card.accent }}
        >
          {Array.from({ length: 16 }).map((_, idx) => (
            <div
              key={idx}
              className="border border-white/25 transition-colors"
              style={{
                backgroundColor:
                  idx === 5 || idx === 10
                    ? card.accent
                    : idx === 6
                      ? '#FF786F'
                      : 'rgba(255,255,255,0.04)',
              }}
            />
          ))}
        </div>
        <span className="absolute bottom-3 left-3 font-mono text-[10px] uppercase tracking-widest text-zinc-400">
          PURE CSS WIREFRAME // LIVE
        </span>
      </div>
    )
  }

  if (card.sceneType === 'fps') {
    // 2. Live CSS performance meter / sweeping frame-time bars
    const bars = [0.65, 0.9, 0.55, 0.95, 0.78, 0.88, 0.62, 0.92, 0.75, 0.84, 0.96, 0.7]
    return (
      <div className="relative h-48 sm:h-72 w-full bg-[#09090B] overflow-hidden flex flex-col justify-between p-4 sm:p-5 border border-black/15">
        <div className="flex items-center justify-between font-mono text-[10px] sm:text-[11px] text-zinc-400">
          <span>FRAME BUDGET: 16.6MS</span>
          <span className="text-[#B890FF]">60.0 FPS LOCKED</span>
        </div>

        <div className="flex items-end justify-between gap-1.5 sm:gap-2 h-28 sm:h-36 px-1 sm:px-2">
          {bars.map((heightRatio, i) => (
            <div
              key={i}
              className="flex-1 h-full flex items-end"
            >
              <div
                className="anim-bar-sweep w-full"
                style={{
                  height: `${heightRatio * 100}%`,
                  animationDelay: `${i * 0.11}s`,
                  backgroundColor:
                    i % 3 === 0 ? '#B890FF' : i % 3 === 1 ? '#7B9EFF' : '#FF786F',
                }}
              />
            </div>
          ))}
        </div>

        <div className="flex justify-between font-mono text-[10px] text-zinc-500">
          <span>WEEKLY LIVE DEMOS</span>
          <span>AUTOMATED QA GATE</span>
        </div>
      </div>
    )
  }

  if (card.sceneType === 'tactile') {
    // 3. Live CSS spring-physics keycaps + floating Nutzy Mascot!
    const keys = [
      { label: 'C', color: '#5EEAD4', delay: '0s' },
      { label: 'R', color: '#7B9EFF', delay: '0.16s' },
      { label: 'A', color: '#B890FF', delay: '0.32s' },
      { label: 'F', color: '#B890FF', delay: '0.48s' },
      { label: 'T', color: '#FF786F', delay: '0.64s' },
    ]
    return (
      <div className="relative h-48 sm:h-72 w-full bg-[#09090B] overflow-hidden flex flex-col items-center justify-center gap-3 sm:gap-4 p-4 sm:p-5 border border-black/15">
        <img
          src="/images/nutzy-mascot-transparent.png"
          alt="NutzyCraft Mascot"
          className="h-16 w-16 sm:h-24 sm:w-24 object-contain drop-shadow-[0_0_24px_rgba(94,234,212,0.45)]"
        />
        <div className="flex items-center gap-2 sm:gap-2.5 flex-wrap justify-center">
          {keys.map((k) => (
            <div
              key={k.label}
              className="anim-key-bounce h-10 w-10 sm:h-12 sm:w-12 rounded-lg flex items-center justify-center font-mono text-sm sm:text-base font-semibold text-black border border-black/25"
              style={{
                backgroundColor: k.color,
                animationDelay: k.delay,
              }}
            >
              {k.label}
            </div>
          ))}
        </div>
        <div className="font-mono text-[9px] sm:text-[10px] uppercase tracking-[0.16em] sm:tracking-[0.2em] text-zinc-400">
          PAINTBRUSH + WRENCH · NUTZYCRAFT INDIA
        </div>
      </div>
    )
  }

  // 4. Live morphing CSS device viewport frame (desktop -> tablet -> mobile)
  return (
    <div className="relative h-48 sm:h-72 w-full bg-[#09090B] overflow-hidden flex flex-col items-center justify-center p-4 sm:p-5 border border-black/15">
      <div className="anim-device-morph max-w-full max-h-[82%] border-2 border-[#F3F1EC] bg-[#141418] p-2.5 flex flex-col justify-between shadow-[0_0_40px_rgba(123,158,255,0.22)]">
        <div className="flex items-center justify-between">
          <span className="h-1.5 w-6 bg-[#7B9EFF]" />
          <span className="h-1.5 w-1.5 rounded-full bg-[#FF786F]" />
        </div>
        <div className="grid grid-cols-2 gap-1.5 flex-1 my-2">
          <div className="bg-[#B890FF]/35 border border-[#B890FF]/60" />
          <div className="bg-white/10 border border-white/15" />
          <div className="col-span-2 bg-[#FF786F]/30 border border-[#FF786F]/55" />
        </div>
        <div className="h-1 w-8 mx-auto bg-white/30 rounded-full" />
      </div>
      <span className="absolute bottom-3 right-3 font-mono text-[10px] uppercase tracking-widest text-zinc-400">
        DESKTOP → TABLET → MOBILE
      </span>
    </div>
  )
}

export function FoldingCards() {
  const { isHi, t } = useLanguage()

  return (
    <section className="relative w-full bg-[#F0EFEE] text-[#09090B] px-4 sm:px-10 py-16 sm:py-32 border-b border-black/10">
      <div className="max-w-6xl mx-auto">
        <div className="mb-10 sm:mb-14">
          <span className="font-mono text-[11px] uppercase tracking-[0.2em] text-zinc-500">
            {t('04 // WHY NUTZYCRAFT INDIA', '04 // नट्ज़ीक्राफ्ट इंडिया क्यों चुनें')}
          </span>
          <h2 className="mt-2 text-3xl sm:text-5xl font-medium tracking-[-0.035em]">
            {t(
              'Same business. Sharper engineering model.',
              'वही भरोसा। और भी स्मार्ट इंजीनियरिंग।',
            )}
          </h2>
        </div>

        {/* Four Sticky Folding Cards */}
        <div className="relative space-y-5 sm:space-y-6">
          {WHY_FOLDING_CARDS.map((card, idx) => {
            const hi = WHY_CARDS_HI[card.index]
            return (
              <article
                key={card.index}
                className="sticky folding-card-sticky border border-black/20 bg-[#F3F1EC] shadow-[0_-10px_30px_rgba(0,0,0,0.06)] transition-shadow"
                style={
                  {
                    '--card-idx': idx,
                    zIndex: 10 + idx,
                  } as CSSProperties
                }
              >
                {/* Top Folding Title Strip */}
                <div className="flex items-center justify-between gap-2 sm:gap-4 px-4 sm:px-7 py-3 sm:py-3.5 border-b border-black/12 bg-[#ECEAE3]">
                  <div className="flex items-center gap-2.5 sm:gap-3 min-w-0">
                    <span
                      className="inline-flex h-6 w-8 shrink-0 items-center justify-center font-mono text-xs font-semibold text-black"
                      style={{ backgroundColor: card.accent }}
                    >
                      {card.index}
                    </span>
                    <h3 className="text-sm sm:text-lg font-medium tracking-tight text-black truncate">
                      {isHi && hi ? hi.title : card.title}
                    </h3>
                  </div>
                  <span className="hidden sm:inline font-mono text-[10px] uppercase tracking-[0.2em] text-zinc-600 shrink-0">
                    {card.tag}
                  </span>
                </div>

                {/* Card Content Body + Live Pure-CSS Scene */}
                <div className="grid grid-cols-1 lg:grid-cols-12 gap-5 sm:gap-8 p-4 sm:p-8 items-center">
                  <div className="lg:col-span-6 space-y-3 sm:space-y-4">
                    <p className="font-mono text-[11px] sm:text-xs uppercase tracking-[0.12em] text-zinc-600">
                      {isHi && hi ? hi.subtitle : card.subtitle}
                    </p>
                    <p className="text-sm sm:text-lg leading-relaxed text-zinc-800">
                      {isHi && hi ? hi.body : card.body}
                    </p>
                  </div>

                  <div className="lg:col-span-6">
                    <LiveCssScene card={card} />
                  </div>
                </div>
              </article>
            )
          })}
        </div>
      </div>
    </section>
  )
}
