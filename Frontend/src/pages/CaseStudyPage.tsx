import {
  ArrowLeft,
  ArrowRight,
  ArrowUpRight,
  Check,
  MapPin,
  Monitor,
  Quote,
  Users,
  Wallet,
  Sparkles,
} from 'lucide-react'
import { STUDIO_WORKS, type StudioWork } from '../data/works'
import { soundEngine } from '../audio/SoundEngine'
import { useLanguage } from '../i18n/LanguageContext'

interface CaseStudyPageProps {
  work: StudioWork
  workIndex: number
  onNavigatePath: (path: string) => void
  onOpenLibrary: (index: number) => void
  onStartProject: (scope?: string) => void
}

export function CaseStudyPage({
  work,
  workIndex,
  onNavigatePath,
  onOpenLibrary,
  onStartProject,
}: CaseStudyPageProps) {
  const { t } = useLanguage()
  const prevWork =
    STUDIO_WORKS[(workIndex - 1 + STUDIO_WORKS.length) % STUDIO_WORKS.length]
  const nextWork = STUDIO_WORKS[(workIndex + 1) % STUDIO_WORKS.length]

  return (
    <div className="min-h-screen bg-[#F0EFEE] text-[#09090B] pt-20 sm:pt-28 pb-16 sm:pb-20">
      <div className="max-w-6xl mx-auto px-4 sm:px-10">
        {/* Breadcrumb */}
        <div className="flex items-center gap-2 font-mono text-[11px] uppercase tracking-[0.2em] text-zinc-500 mb-6">
          <button
            type="button"
            onClick={() => onNavigatePath('/')}
            className="hover:text-black cursor-pointer"
          >
            {t('Home', 'होम')}
          </button>
          <span>/</span>
          <button
            type="button"
            onClick={() => onNavigatePath('/work')}
            className="hover:text-black cursor-pointer"
          >
            {t('Work', 'प्रोजेक्ट्स')}
          </button>
          <span>/</span>
          <span className="text-black">{work.title}</span>
        </div>

        {/* Hero Header */}
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 items-end pb-10 border-b border-black/12">
          <div className="lg:col-span-8 space-y-4">
            <div className="flex flex-wrap items-center gap-2">
              <span
                className="inline-block rounded-full px-3 py-1 font-mono text-[11px] font-semibold uppercase tracking-widest text-black border border-black/15"
                style={{ backgroundColor: work.accent }}
              >
                CASE STUDY {work.index} · {work.category}
              </span>
              <span className="inline-flex items-center gap-1.5 rounded-full bg-white border border-black/12 px-3 py-1 font-mono text-[10px] text-zinc-700">
                <MapPin className="h-3 w-3 text-[#5A2FC4]" />
                {work.region}
              </span>
              <span className="inline-flex items-center gap-1.5 rounded-full bg-[#09090B] text-[#5EEAD4] px-3 py-1 font-mono text-[10px] font-semibold">
                <Wallet className="h-3 w-3" />
                {t('Similar Build:', 'अनुमानित बजट:')} {work.startingSimilarInr}
              </span>
            </div>

            <h1 className="text-3xl sm:text-5xl lg:text-6xl font-semibold tracking-[-0.04em] leading-[1.06]">
              {work.title}
            </h1>

            <p className="text-lg sm:text-2xl text-zinc-600 font-medium">
              {work.tagline}
            </p>

            <p className="text-sm sm:text-base text-zinc-700 leading-relaxed max-w-2xl">
              {work.brief.charAt(0) + work.brief.slice(1).toLowerCase()}
            </p>
          </div>

          <div className="lg:col-span-4 flex flex-wrap lg:justify-end gap-2.5">
            <button
              type="button"
              onClick={() => {
                soundEngine.playDiveSweep()
                onOpenLibrary(workIndex)
              }}
              className="inline-flex items-center gap-2 px-4 py-2.5 rounded-full bg-black text-[#5EEAD4] font-mono text-xs uppercase tracking-wider hover:bg-[#5A2FC4] hover:text-white transition-colors cursor-pointer"
            >
              <Monitor className="h-3.5 w-3.5" />
              <span>{t('View in CRT', 'CRT में देखें')}</span>
            </button>
            <button
              type="button"
              onClick={() => {
                soundEngine.playKeyClack()
                onStartProject(`Similar to ${work.title} (${work.startingSimilarInr})`)
              }}
              className="inline-flex items-center gap-1.5 px-5 py-2.5 rounded-full bg-[#B890FF] text-black font-mono text-xs font-semibold uppercase tracking-wider hover:bg-[#5EEAD4] transition-colors cursor-pointer"
            >
              <span>{t('Build Similar', 'ऐसा प्रोजेक्ट बनवाएं')}</span>
              <ArrowUpRight className="h-3.5 w-3.5" />
            </button>
          </div>
        </div>

        {/* Rich 5-Column Project Metadata Bar */}
        <div className="grid grid-cols-2 sm:grid-cols-5 gap-4 py-6 border-b border-black/12 font-mono text-xs">
          <div>
            <div className="text-[10px] text-zinc-500 uppercase">
              {t('CLIENT', 'क्लाइंट')}
            </div>
            <div className="mt-1 font-semibold text-black">{work.client}</div>
          </div>
          <div>
            <div className="text-[10px] text-zinc-500 uppercase">
              {t('DELIVERABLE', 'डिलीवरेबल')}
            </div>
            <div className="mt-1 font-semibold text-black">{work.deliverable}</div>
          </div>
          <div>
            <div className="text-[10px] text-zinc-500 uppercase">
              {t('SQUAD', 'टीम')}
            </div>
            <div className="mt-1 font-semibold text-black">{work.team}</div>
          </div>
          <div>
            <div className="text-[10px] text-zinc-500 uppercase">
              {t('SPRINT', 'समय')}
            </div>
            <div className="mt-1 font-semibold text-[#5A2FC4]">{work.sprint}</div>
          </div>
          <div>
            <div className="text-[10px] text-zinc-500 uppercase">
              {t('YEAR', 'वर्ष')}
            </div>
            <div className="mt-1 font-semibold text-black">{work.date}</div>
          </div>
        </div>

        {/* Realistic Commercial Product Showcase Photo + Clean Caption Strip */}
        <div className="my-10 rounded-2xl overflow-hidden bg-[#F3F1EC] border border-black/18 shadow-[0_24px_65px_rgba(9,9,11,0.1)]">
          <div className="relative aspect-[16/9] bg-[#111216] overflow-hidden">
            <img
              src={work.image}
              alt={`${work.title} real product showcase`}
              className="h-full w-full object-cover"
            />
          </div>
          <div className="px-5 sm:px-6 py-4 bg-[#E9E7E1] border-t border-black/12 flex flex-wrap items-center justify-between gap-3">
            <div className="flex items-center gap-2.5">
              <span
                className="h-2.5 w-2.5 rounded-full"
                style={{ backgroundColor: work.accent }}
              />
              <span className="font-semibold text-sm sm:text-base text-black">
                {work.heroHeadline}
              </span>
            </div>
            <div className="flex flex-wrap gap-1.5">
              {work.stack.map((tech) => (
                <span
                  key={tech}
                  className="px-2.5 py-0.5 rounded-md bg-white border border-black/12 font-mono text-[10px] text-zinc-700"
                >
                  {tech}
                </span>
              ))}
            </div>
          </div>
        </div>

        {/* 3 Real Quantified Outcome KPI Cards */}
        <div className="grid grid-cols-1 sm:grid-cols-3 gap-4 mb-10">
          {work.metrics.map((m) => (
            <div
              key={m.label}
              className="rounded-2xl bg-white border border-black/12 p-6 shadow-xs"
            >
              <div className="text-3xl sm:text-4xl font-semibold tracking-tight text-black">
                {m.value}
              </div>
              <div className="mt-1 font-mono text-[11px] uppercase tracking-wider text-zinc-500">
                {m.label}
              </div>
            </div>
          ))}
        </div>

        {/* The Challenge vs. Our Engineering Solution */}
        <div className="grid grid-cols-1 lg:grid-cols-2 gap-6 mb-10">
          <div className="rounded-2xl bg-[#F3F1EC] border border-black/15 p-6 sm:p-7 space-y-3">
            <span className="inline-block rounded-full bg-black/8 px-3 py-1 font-mono text-[10px] font-semibold uppercase tracking-widest text-zinc-700">
              {t('01 // THE CHALLENGE', '01 // मुख्य चुनौती')}
            </span>
            <h2 className="text-xl sm:text-2xl font-semibold tracking-tight text-black">
              {t('What was holding the client back', 'क्लाइंट के सामने क्या समस्या थी')}
            </h2>
            <p className="text-sm sm:text-base text-zinc-700 leading-relaxed">
              {work.challenge}
            </p>
          </div>

          <div className="rounded-2xl bg-white border border-black/15 p-6 sm:p-7 space-y-3 shadow-xs">
            <span
              className="inline-block rounded-full px-3 py-1 font-mono text-[10px] font-semibold uppercase tracking-widest text-black"
              style={{ backgroundColor: work.accent }}
            >
              {t('02 // WHAT NUTZYCRAFT ENGINEERED', '02 // नट्ज़ीक्राफ्ट का समाधान')}
            </span>
            <h2 className="text-xl sm:text-2xl font-semibold tracking-tight text-black">
              {t('How our team solved it in production', 'हमारी टीम ने इसे कैसे हल किया')}
            </h2>
            <p className="text-sm sm:text-base text-zinc-700 leading-relaxed">
              {work.solution}
            </p>
          </div>
        </div>

        {/* Key Shipped Features Checklist (6 Concrete Features) */}
        <div className="rounded-2xl bg-white border border-black/12 p-6 sm:p-8 mb-10 shadow-xs">
          <div className="flex flex-wrap items-center justify-between gap-2 mb-6">
            <div>
              <span className="font-mono text-[10px] uppercase tracking-[0.2em] text-zinc-500">
                {t('SHIPPED CAPABILITIES', 'प्रमुख फीचर्स')}
              </span>
              <h2 className="mt-1 text-2xl sm:text-3xl font-semibold tracking-tight text-black">
                {t('Key features built & deployed', 'इस प्रोजेक्ट में बनाए गए मुख्य फीचर्स')}
              </h2>
            </div>
            <span className="inline-flex items-center gap-1.5 font-mono text-[11px] text-[#5A2FC4] font-semibold">
              <Users className="h-3.5 w-3.5" />
              {work.role}
            </span>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-2 gap-3.5">
            {work.keyFeatures.map((feat) => (
              <div
                key={feat}
                className="flex items-start gap-3 rounded-xl bg-[#F8F7F4] border border-black/8 p-4"
              >
                <span
                  className="mt-0.5 flex h-5 w-5 shrink-0 items-center justify-center rounded-md text-black"
                  style={{ backgroundColor: work.accent }}
                >
                  <Check className="h-3 w-3 stroke-[3]" />
                </span>
                <span className="text-sm text-zinc-800 leading-relaxed">{feat}</span>
              </div>
            ))}
          </div>
        </div>

        {/* Deep Dive Architecture + 7 Pulled-Apart Layers */}
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 py-4">
          {/* Left: Structured Spec Breakdown */}
          <div className="lg:col-span-7 space-y-5">
            <div>
              <span className="font-mono text-[11px] uppercase tracking-[0.2em] text-zinc-500">
                {t('ARCHITECTURE BREAKDOWN', 'आर्किटेक्चर विवरण')}
              </span>
              <h2 className="mt-1.5 text-2xl sm:text-3xl font-semibold tracking-tight">
                {work.specsTitle}
              </h2>
            </div>

            <div className="space-y-4">
              {work.specs.map((spec) => (
                <div
                  key={spec.label}
                  className="rounded-xl bg-[#F3F1EC] border border-black/15 p-5 sm:p-6 border-l-4"
                  style={{ borderLeftColor: work.accent }}
                >
                  <div className="font-mono text-xs font-semibold uppercase tracking-widest text-black">
                    {spec.label}
                  </div>
                  <p className="mt-2 text-sm sm:text-base text-zinc-700 leading-relaxed">
                    {spec.body}
                  </p>
                </div>
              ))}
            </div>
          </div>

          {/* Right: 7 Pulled-Apart System Layers */}
          <div className="lg:col-span-5 rounded-2xl bg-[#09090B] text-[#F3F1EC] p-5 sm:p-7 border border-black flex flex-col justify-between gap-6 overflow-hidden">
            <div>
              <span className="font-mono text-[10px] uppercase tracking-widest text-zinc-400">
                {t('SYSTEM ARCHITECTURE', 'सिस्टम लेयर्स')}
              </span>
              <h3 className="mt-1 text-xl sm:text-2xl font-semibold tracking-tight">
                {work.editorialTitle}
              </h3>
            </div>

            <div className="space-y-2.5">
              {work.editorialLayers.map((layer, idx) => {
                const palette = [
                  '#5EEAD4',
                  '#7B9EFF',
                  '#B890FF',
                  work.accent,
                  '#FF786F',
                  '#F3F1EC',
                  '#B890FF',
                ]
                const bg = palette[idx % palette.length]
                return (
                  <div
                    key={layer}
                    className="h-9 rounded-lg px-3 sm:px-3.5 flex items-center justify-between gap-2 font-mono text-[10px] sm:text-xs font-semibold text-black transition-transform hover:translate-x-1 sm:hover:translate-x-2"
                    style={{
                      backgroundColor: bg,
                      marginLeft: `${idx * 4}px`,
                      marginRight: `${(work.editorialLayers.length - 1 - idx) * 4}px`,
                    }}
                  >
                    <span className="shrink-0">0{idx + 1}</span>
                    <span className="truncate">{layer}</span>
                  </div>
                )
              })}
            </div>

            <p className="font-mono text-[10px] uppercase tracking-wider text-zinc-400 border-t border-white/12 pt-4">
              {work.editorialSub}
            </p>
          </div>
        </div>

        {/* Client Feedback Quote + Instant Similar-Build CTA */}
        <div className="mt-10 grid grid-cols-1 lg:grid-cols-12 gap-6 items-stretch">
          <div className="lg:col-span-7 rounded-2xl bg-white border border-black/12 p-7 flex flex-col justify-between gap-5 shadow-xs">
            <Quote className="h-7 w-7 text-[#5A2FC4]/45" />
            <blockquote className="text-lg sm:text-xl font-medium tracking-tight text-black leading-relaxed">
              &ldquo;{work.testimonial.quote}&rdquo;
            </blockquote>
            <div className="pt-3 border-t border-black/10">
              <div className="text-sm font-semibold text-black">
                {work.testimonial.author}
              </div>
              <div className="font-mono text-[11px] text-zinc-500">
                {work.testimonial.role}
              </div>
            </div>
          </div>

          <div className="lg:col-span-5 rounded-2xl bg-[#09090B] text-[#F3F1EC] p-7 flex flex-col justify-between gap-5">
            <div>
              <div className="inline-flex items-center gap-1.5 font-mono text-[10px] uppercase tracking-widest text-[#5EEAD4]">
                <Sparkles className="h-3.5 w-3.5" />
                <span>{t('WANT SOMETHING SIMILAR?', 'ऐसा ही प्रोजेक्ट बनवाना है?')}</span>
              </div>
              <h3 className="mt-2 text-2xl font-semibold tracking-tight text-white">
                {t('Launch your version in', 'अपना प्रोजेक्ट शुरू करें')} {work.sprint.toLowerCase()}.
              </h3>
              <p className="mt-2 text-xs text-zinc-400 leading-relaxed">
                {t(
                  `Typical similar builds start around ${work.startingSimilarInr} with full source code, cloud hosting & 30-day free support.`,
                  `इसी तरह के प्रोजेक्ट ${work.startingSimilarInr} से शुरू होते हैं — पूरे सोर्स कोड और 30 दिन के मुफ़्त सपोर्ट के साथ।`,
                )}
              </p>
            </div>

            <button
              type="button"
              onClick={() => {
                soundEngine.playKeyClack()
                onStartProject(`Similar to ${work.title} (${work.startingSimilarInr})`)
              }}
              className="w-full py-3.5 rounded-full bg-[#5EEAD4] hover:bg-white text-black font-mono text-xs font-semibold uppercase tracking-wider inline-flex items-center justify-center gap-2 transition-colors cursor-pointer"
            >
              <span>{t('Request Estimate', 'अनुमानित बजट पूछें')}</span>
              <ArrowUpRight className="h-4 w-4" />
            </button>
          </div>
        </div>

        {/* Prev / Next Case Study Footer Nav */}
        <div className="mt-14 pt-8 border-t border-black/15 flex flex-wrap items-center justify-between gap-4">
          <button
            type="button"
            onClick={() => onNavigatePath(`/work/${prevWork.id}`)}
            className="inline-flex items-center gap-2 px-5 py-3 rounded-full bg-[#F3F1EC] border border-black/15 hover:border-black font-mono text-xs uppercase cursor-pointer"
          >
            <ArrowLeft className="h-4 w-4" />
            <span>
              {t('Prev:', 'पिछला:')} {prevWork.index} {prevWork.title}
            </span>
          </button>

          <button
            type="button"
            onClick={() => onNavigatePath(`/work/${nextWork.id}`)}
            className="inline-flex items-center gap-2 px-5 py-3 rounded-full bg-black text-white hover:bg-[#5A2FC4] font-mono text-xs uppercase cursor-pointer"
          >
            <span>
              {t('Next:', 'अगला:')} {nextWork.index} {nextWork.title}
            </span>
            <ArrowRight className="h-4 w-4" />
          </button>
        </div>
      </div>
    </div>
  )
}
