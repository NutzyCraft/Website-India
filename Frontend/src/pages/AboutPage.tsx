import { ArrowRight } from 'lucide-react'
import { BrandShowcase } from '../components/About/BrandShowcase'
import { GlobalReachMap } from '../components/About/GlobalReachMap'
import { StudioStatement } from '../components/About/StudioStatement'
import { FoldingCards } from '../components/About/FoldingCards'
import { Pricing } from '../components/About/Pricing'
import { useLanguage } from '../i18n/LanguageContext'

interface AboutPageProps {
  reducedMotion: boolean
  onNavigatePath: (path: string) => void
  onOpenLibrary: () => void
  onStartProject: (scope?: string) => void
}

export function AboutPage({
  reducedMotion,
  onNavigatePath,
  onOpenLibrary,
  onStartProject,
}: AboutPageProps) {
  const { t } = useLanguage()

  return (
    <div className="min-h-screen bg-[#F0EFEE] text-[#09090B] pt-16 sm:pt-20">
      {/* Intro Banner */}
      <section className="px-4 sm:px-10 pt-8 sm:pt-12 pb-4 sm:pb-6">
        <div className="max-w-6xl mx-auto flex flex-wrap items-center justify-between gap-4">
          <div className="flex items-center gap-2 font-mono text-[11px] uppercase tracking-[0.2em] text-zinc-500">
            <button
              type="button"
              onClick={() => onNavigatePath('/')}
              className="hover:text-black cursor-pointer"
            >
              {t('Home', 'होम')}
            </button>
            <span>/</span>
            <span className="text-black">{t('About NutzyCraft India', 'नट्ज़ीक्राफ्ट इंडिया परिचय')}</span>
          </div>

          <button
            type="button"
            onClick={() => onNavigatePath('/services')}
            className="inline-flex items-center gap-1.5 font-mono text-xs uppercase text-[#5A2FC4] hover:underline cursor-pointer"
          >
            <span>{t('Explore All 9 Services', 'सभी 9 सेवाएं देखें')}</span>
            <ArrowRight className="h-3.5 w-3.5" />
          </button>
        </div>
      </section>

      <BrandShowcase
        onStartProject={onStartProject}
        onOpenLibrary={onOpenLibrary}
        onNavigatePath={onNavigatePath}
      />

      <GlobalReachMap reducedMotion={reducedMotion} />

      <StudioStatement reducedMotion={reducedMotion} />

      <FoldingCards />

      <Pricing onSelectPlan={onStartProject} />
    </div>
  )
}
