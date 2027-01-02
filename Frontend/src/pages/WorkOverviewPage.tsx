import { useState } from 'react'
import {
  ArrowRight,
  ArrowUpRight,
  Check,
  MapPin,
  Monitor,
  Clock,
  Sparkles,
} from 'lucide-react'
import { STUDIO_WORKS } from '../data/works'
import { soundEngine } from '../audio/SoundEngine'
import { useLanguage } from '../i18n/LanguageContext'

interface WorkOverviewPageProps {
  onNavigatePath: (path: string) => void
  onOpenLibrary: (workIndex?: number) => void
  onStartProject: (scope?: string) => void
}

export function WorkOverviewPage({
  onNavigatePath,
  onOpenLibrary,
  onStartProject,
}: WorkOverviewPageProps) {
  const [filter, setFilter] = useState<'ALL' | 'AI' | 'WEB & SAAS' | 'SYSTEMS'>('ALL')
  const { t } = useLanguage()

  const filtered = STUDIO_WORKS.filter((w) => {
    if (filter === 'ALL') return true
    if (filter === 'AI')
      return w.category.includes('AI') || w.category.includes('LEARNING')
    if (filter === 'WEB & SAAS')
      return (
        w.category.includes('SAAS') ||
        w.category.includes('INDIA') ||
        w.category.includes('COMMUNITY')
      )
    return w.category.includes('HEALTH') || w.category.includes('TRANSIT')
  })

  return (
    <div className="min-h-screen bg-[#F0EFEE] text-[#09090B] pt-20 sm:pt-28 pb-16 sm:pb-20">
      {/* Header */}
      <section className="px-4 sm:px-10 pb-10 sm:pb-14 border-b border-black/10">
        <div className="max-w-6xl mx-auto">
          <div className="flex items-center gap-2 font-mono text-[11px] uppercase tracking-[0.2em] text-zinc-500 mb-4">
            <button
              type="button"
              onClick={() => onNavigatePath('/')}
              className="hover:text-black cursor-pointer"
            >
              {t('Home', 'होम')}
            </button>
            <span>/</span>
            <span className="text-black">{t('Completed Work', 'पूर्ण प्रोजेक्ट्स')}</span>
          </div>

          <div className="flex flex-wrap items-end justify-between gap-5 sm:gap-6">
            <div>
              <h1 className="text-3xl sm:text-5xl lg:text-6xl font-semibold tracking-[-0.04em] leading-[1.08]">
                {t(
                  '100+ projects shipped across 10+ countries.',
                  '10+ देशों में 100+ प्रोजेक्ट्स सफलतापूर्वक डिलीवर।',
                )}
              </h1>
              <p className="mt-4 text-base sm:text-lg text-zinc-600 max-w-2xl leading-relaxed">
                {t(
                  'Explore detailed case studies with real outcomes, architecture specs, features shipped, and transparent build estimates across AI, FinTech, HealthTech, transit, and custom software.',
                  'हमारे प्रमुख प्रोजेक्ट्स की पूरी केस स्टडी, वास्तविक परिणाम, फीचर्स और पारदर्शी बजट अनुमान देखें — AI, FinTech, HealthTech और कस्टम सॉफ्टवेयर।',
                )}
              </p>
            </div>

            <button
              type="button"
              onClick={() => {
                soundEngine.playDiveSweep()
                onOpenLibrary(0)
              }}
              className="inline-flex items-center gap-2 px-5 py-3 rounded-full bg-black text-[#5EEAD4] hover:bg-[#5A2FC4] hover:text-white font-mono text-xs font-semibold uppercase tracking-wider transition-colors cursor-pointer"
            >
              <Monitor className="h-4 w-4" />
              <span>{t('View Inside Curved CRT ↵', 'CRT लाइब्रेरी में देखें ↵')}</span>
            </button>
          </div>

          {/* Filter Strip + Total Count */}
          <div className="mt-8 flex flex-wrap items-center justify-between gap-4">
            <div className="flex flex-wrap gap-2 font-mono text-xs">
              {(['ALL', 'AI', 'WEB & SAAS', 'SYSTEMS'] as const).map((tab) => (
                <button
                  key={tab}
                  type="button"
                  onClick={() => {
                    soundEngine.playHoverTick()
                    setFilter(tab)
                  }}
                  className={`px-4 py-2 rounded-full border transition-all cursor-pointer ${
                    filter === tab
                      ? 'bg-[#09090B] text-white border-black font-semibold shadow-xs'
                      : 'bg-[#F3F1EC] text-zinc-700 border-black/15 hover:border-black'
                  }`}
                >
                  {tab}
                </button>
              ))}
            </div>

            <span className="font-mono text-[11px] uppercase tracking-wider text-zinc-500">
              {t(`Showing 0${filtered.length} Featured Case Studies`, `0${filtered.length} प्रमुख केस स्टडी`)}
            </span>
          </div>
        </div>
      </section>

      {/* Rich Editorial Case Studies Grid */}
      <section className="px-4 sm:px-10 py-12 sm:py-16">
        <div className="max-w-6xl mx-auto grid grid-cols-1 lg:grid-cols-2 gap-6 sm:gap-8">
          {filtered.map((work) => {
            const globalIdx = STUDIO_WORKS.findIndex((item) => item.id === work.id)
            return (
              <article
                key={work.id}
                onClick={() => {
                  soundEngine.playHoverTick()
                  onNavigatePath(`/work/${work.id}`)
                }}
                className="group rounded-2xl bg-[#F3F1EC] border border-black/15 hover:border-black overflow-hidden flex flex-col justify-between transition-all duration-300 hover:-translate-y-1 hover:shadow-[0_24px_60px_rgba(9,9,11,0.12)] cursor-pointer"
              >
                {/* Realistic Studio Product Photography Header */}
                <div className="relative aspect-[16/10] bg-[#111216] overflow-hidden border-b border-black/10">
                  <img
                    src={work.image}
                    alt={`${work.title} — ${work.category}`}
                    loading="lazy"
                    className="h-full w-full object-cover group-hover:scale-[1.04] transition-transform duration-700"
                  />
                  {/* Subtle edge vignette only at top/bottom for crisp pills while keeping product screen clear */}
                  <div className="pointer-events-none absolute inset-0 bg-gradient-to-t from-black/75 via-transparent to-black/35" />

                  <div className="absolute top-3.5 left-3.5 right-3.5 flex items-center justify-between gap-2">
                    <span
                      className="rounded-full px-3 py-1 font-mono text-[10px] font-semibold uppercase text-black shadow-sm"
                      style={{ backgroundColor: work.accent }}
                    >
                      {work.index} · {work.category}
                    </span>
                    <span className="inline-flex items-center gap-1 rounded-full bg-black/70 backdrop-blur-md border border-white/15 px-2.5 py-1 font-mono text-[10px] text-zinc-100">
                      <Clock className="h-3 w-3 text-[#5EEAD4]" />
                      {work.sprint}
                    </span>
                  </div>

                  <div className="absolute bottom-3 left-3.5 right-3.5 sm:bottom-3.5 sm:left-4 sm:right-4 flex items-end justify-between gap-2 sm:gap-3 text-white">
                    <div className="min-w-0">
                      <div className="inline-flex items-center gap-1 font-mono text-[9px] sm:text-[10px] text-zinc-300 mb-0.5">
                        <MapPin className="h-3 w-3 shrink-0 text-[#5EEAD4]" />
                        <span className="truncate">{work.region}</span>
                      </div>
                      <h2 className="text-xl sm:text-[26px] font-semibold tracking-tight leading-tight truncate">
                        {work.title}
                      </h2>
                    </div>

                    <span className="shrink-0 rounded-full bg-white/95 text-black px-2.5 sm:px-3 py-1 font-mono text-[9px] sm:text-[10px] font-semibold shadow-sm">
                      {work.startingSimilarInr}
                    </span>
                  </div>
                </div>

                {/* Detailed Case Study Card Body */}
                <div className="p-4 sm:p-6 flex-1 flex flex-col justify-between gap-4 sm:gap-5">
                  <div className="space-y-4">
                    {/* Client + Problem/Solution Summary */}
                    <div>
                      <div className="font-mono text-[10px] uppercase tracking-wider text-[#5A2FC4] font-semibold">
                        {work.client} · {work.date}
                      </div>
                      <p className="mt-1.5 text-sm text-zinc-700 leading-relaxed">
                        {work.solution}
                      </p>
                    </div>

                    {/* 3 Quantified Real Outcome KPIs */}
                    <div className="grid grid-cols-3 gap-1.5 sm:gap-2 rounded-xl bg-white border border-black/10 p-2.5 sm:p-3">
                      {work.metrics.map((m, idx) => (
                        <div
                          key={m.label}
                          className={`min-w-0 ${idx > 0 ? 'border-l border-black/10 pl-2 sm:pl-2.5' : ''}`}
                        >
                          <div className="text-sm sm:text-lg font-semibold tracking-tight text-black truncate">
                            {m.value}
                          </div>
                          <div className="font-mono text-[8px] sm:text-[9px] uppercase tracking-wider text-zinc-500 leading-tight mt-0.5">
                            {m.label}
                          </div>
                        </div>
                      ))}
                    </div>

                    {/* Top 3 Key Shipped Highlights */}
                    <ul className="space-y-1.5">
                      {work.keyFeatures.slice(0, 3).map((feat) => (
                        <li
                          key={feat}
                          className="flex items-start gap-2 text-xs text-zinc-700 leading-snug"
                        >
                          <span
                            className="mt-0.5 flex h-4 w-4 shrink-0 items-center justify-center rounded text-black"
                            style={{ backgroundColor: `${work.accent}55` }}
                          >
                            <Check className="h-2.5 w-2.5 stroke-[3]" />
                          </span>
                          <span>{feat}</span>
                        </li>
                      ))}
                    </ul>

                    {/* Tech Stack Chips */}
                    <div className="flex flex-wrap gap-1.5 pt-1">
                      {work.stack.map((tech) => (
                        <span
                          key={tech}
                          className="px-2.5 py-0.5 rounded-md bg-white border border-black/10 font-mono text-[10px] text-zinc-600"
                        >
                          {tech}
                        </span>
                      ))}
                    </div>
                  </div>

                  {/* Card Footer Action Bar */}
                  <div className="pt-4 border-t border-black/10 flex flex-wrap items-center justify-between gap-2">
                    <span className="inline-flex items-center gap-1.5 font-mono text-xs font-semibold text-[#5A2FC4] group-hover:translate-x-1 transition-transform">
                      {t('Read Full Case Study', 'पूरी केस स्टडी पढ़ें')}
                      <ArrowRight className="h-3.5 w-3.5" />
                    </span>

                    <div className="flex items-center gap-2">
                      <button
                        type="button"
                        onClick={(e) => {
                          e.stopPropagation()
                          soundEngine.playDiveSweep()
                          onOpenLibrary(globalIdx >= 0 ? globalIdx : 0)
                        }}
                        className="px-3 py-1.5 rounded-full bg-white border border-black/15 hover:border-black font-mono text-[10px] uppercase text-zinc-700 hover:text-black transition-colors cursor-pointer"
                      >
                        CRT ↵
                      </button>
                      <button
                        type="button"
                        onClick={(e) => {
                          e.stopPropagation()
                          soundEngine.playKeyClack()
                          onStartProject(`Similar to ${work.title} (${work.startingSimilarInr})`)
                        }}
                        className="inline-flex items-center gap-1 px-3 py-1.5 rounded-full bg-[#09090B] hover:bg-[#5A2FC4] text-white font-mono text-[10px] uppercase transition-colors cursor-pointer"
                      >
                        <span>{t('Build Similar', 'ऐसा बनवाएं')}</span>
                        <ArrowUpRight className="h-3 w-3" />
                      </button>
                    </div>
                  </div>
                </div>
              </article>
            )
          })}
        </div>

        {/* Bottom CTA */}
        <div className="max-w-6xl mx-auto mt-10 sm:mt-14 rounded-2xl bg-[#09090B] text-[#F3F1EC] p-6 sm:p-10 flex flex-wrap items-center justify-between gap-5 sm:gap-6">
          <div>
            <div className="inline-flex items-center gap-1.5 font-mono text-[11px] uppercase tracking-widest text-[#5EEAD4]">
              <Sparkles className="h-3.5 w-3.5" />
              <span>{t('HAVE A PROJECT IN MIND?', 'क्या आपके पास कोई आइडिया है?')}</span>
            </div>
            <h2 className="mt-2 text-2xl sm:text-3xl font-semibold tracking-tight">
              {t(
                'Simple websites from ₹3,500 to full AI & software platforms.',
                '₹3,500 की सिंपल वेबसाइट से लेकर फुल AI और सॉफ्टवेयर प्लेटफॉर्म तक।',
              )}
            </h2>
          </div>
          <button
            type="button"
            onClick={() => onStartProject()}
            className="px-6 py-3.5 rounded-full bg-[#B890FF] hover:bg-[#5EEAD4] text-black font-mono text-xs font-semibold uppercase tracking-wider transition-colors cursor-pointer"
          >
            {t('Start Your Project →', 'अपना प्रोजेक्ट शुरू करें →')}
          </button>
        </div>
      </section>
    </div>
  )
}
