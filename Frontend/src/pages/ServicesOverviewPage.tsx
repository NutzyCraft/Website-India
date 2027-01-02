import { useState } from 'react'
import {
  ArrowRight,
  Smartphone,
  Globe,
  Building2,
  Workflow,
  Database,
  Bot,
  Brain,
  ScanLine,
  Sparkles,
} from 'lucide-react'
import {
  SERVICES_CATALOG,
  type ServiceDetail,
  type ServiceGroup,
} from '../data/servicesData'
import { Pricing } from '../components/About/Pricing'
import { soundEngine } from '../audio/SoundEngine'
import { useLanguage } from '../i18n/LanguageContext'

interface ServicesOverviewPageProps {
  onNavigatePath: (path: string) => void
  onStartProject: (scope?: string) => void
}

function IconFor({ name }: { name: ServiceDetail['icon'] }) {
  const cls = 'h-5 w-5'
  switch (name) {
    case 'smartphone':
      return <Smartphone className={cls} />
    case 'globe':
      return <Globe className={cls} />
    case 'building':
      return <Building2 className={cls} />
    case 'workflow':
      return <Workflow className={cls} />
    case 'database':
      return <Database className={cls} />
    case 'bot':
      return <Bot className={cls} />
    case 'brain':
      return <Brain className={cls} />
    case 'scan':
      return <ScanLine className={cls} />
    case 'sparkles':
      return <Sparkles className={cls} />
  }
}

export function ServicesOverviewPage({
  onNavigatePath,
  onStartProject,
}: ServicesOverviewPageProps) {
  const [filter, setFilter] = useState<'All' | ServiceGroup>('All')
  const { isHi, t } = useLanguage()

  const filtered =
    filter === 'All'
      ? SERVICES_CATALOG
      : SERVICES_CATALOG.filter((s) => s.group === filter)

  return (
    <div className="min-h-screen bg-[#F0EFEE] text-[#09090B] pt-20 sm:pt-28">
      {/* Page Hero */}
      <section className="px-4 sm:px-10 pb-12 sm:pb-16 border-b border-black/10">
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
            <span className="text-black">{t('Services', 'सेवाएं')}</span>
          </div>

          <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 sm:gap-8 items-end">
            <div className="lg:col-span-8">
              <h1 className="text-3xl sm:text-5xl lg:text-6xl font-semibold tracking-[-0.04em] leading-[1.08]">
                {t(
                  'Engineering & AI built for every stage of your business.',
                  'आपके बिज़नेस के हर चरण के लिए इंजीनियरिंग और AI सेवाएं।',
                )}
              </h1>
              <p className="mt-5 text-base sm:text-lg text-zinc-600 max-w-2xl leading-relaxed">
                {isHi ? (
                  <>
                    <strong className="font-semibold text-black">10+ देशों में 100+ पूर्ण प्रोजेक्ट्स</strong> का भरोसा — ₹3,500 से कस्टम वेबसाइट शुरू करें या हमारी भोपाल शाखा से मोबाइल ऐप, ERP, व्हाट्सएप ऑटोमेशन और AI सिस्टम बनवाएं।
                  </>
                ) : (
                  <>
                    Trusted with <strong className="font-semibold text-black">100+ completed projects across 10+ countries</strong> — start with a clean ₹3,500 website or scale into custom mobile apps, ERPs, WhatsApp automation, and domain-trained AI systems from our Bhopal, India branch.
                  </>
                )}
              </p>
            </div>

            {/* Category Filter Pills */}
            <div className="lg:col-span-4 flex lg:justify-end">
              <div className="inline-flex rounded-xl border border-black/15 bg-[#F3F1EC] p-1 font-mono text-xs">
                {(['All', 'Engineering', 'AI'] as const).map((tab) => (
                  <button
                    key={tab}
                    type="button"
                    onClick={() => {
                      soundEngine.playHoverTick()
                      setFilter(tab)
                    }}
                    className={`px-3.5 py-2 rounded-lg transition-colors cursor-pointer ${
                      filter === tab
                        ? 'bg-black text-white font-semibold'
                        : 'text-zinc-600 hover:text-black'
                    }`}
                  >
                    {tab}
                  </button>
                ))}
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* Services Grid */}
      <section className="px-4 sm:px-10 py-12 sm:py-16 border-b border-black/10">
        <div className="max-w-6xl mx-auto grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-5 sm:gap-6">
          {filtered.map((service) => (
            <article
              key={service.slug}
              onClick={() => {
                soundEngine.playHoverTick()
                onNavigatePath(`/services/${service.slug}`)
              }}
              className="group bg-[#F3F1EC] border border-black/15 hover:border-black p-5 sm:p-6 flex flex-col justify-between gap-5 sm:gap-6 transition-all hover:-translate-y-1 sm:hover:shadow-[8px_8px_0_#000000] cursor-pointer"
            >
              <div>
                <div className="flex items-center justify-between gap-2 mb-5">
                  <span
                    className="h-10 w-10 rounded-xl border border-black/15 flex items-center justify-center text-black"
                    style={{ backgroundColor: service.accent }}
                  >
                    <IconFor name={service.icon} />
                  </span>
                  <span className="font-mono text-[10px] uppercase tracking-widest px-2.5 py-1 bg-black/[0.06] text-zinc-700">
                    {service.group}
                  </span>
                </div>

                <h2 className="text-xl font-semibold tracking-tight text-black group-hover:text-[#5A2FC4] transition-colors">
                  {service.title}
                </h2>
                <p className="mt-2 text-sm text-zinc-600 leading-relaxed">
                  {service.longDesc}
                </p>

                <div className="mt-4 flex flex-wrap gap-1.5">
                  {service.stack.slice(0, 4).map((tech) => (
                    <span
                      key={tech}
                      className="px-2 py-0.5 bg-white border border-black/10 font-mono text-[10px] text-zinc-600"
                    >
                      {tech}
                    </span>
                  ))}
                </div>
              </div>

              <div className="pt-4 border-t border-black/10 flex items-center justify-between">
                <div>
                  <div className="font-mono text-xs font-semibold text-black">
                    From {service.startingInr}{' '}
                    <span className="text-zinc-400 font-normal">/ {service.startingUsd}</span>
                  </div>
                  <div className="font-mono text-[10px] text-zinc-500 mt-0.5">
                    Timeline: {service.timeline}
                  </div>
                </div>

                <span className="inline-flex items-center gap-1 font-mono text-xs font-semibold text-[#5A2FC4] group-hover:translate-x-1 transition-transform">
                  Explore
                  <ArrowRight className="h-3.5 w-3.5" />
                </span>
              </div>
            </article>
          ))}
        </div>
      </section>

      {/* Transparent India & Global Pricing */}
      <Pricing onSelectPlan={onStartProject} />
    </div>
  )
}
