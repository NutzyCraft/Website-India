import { ArrowLeft, Mail } from 'lucide-react'
import { soundEngine } from '../audio/SoundEngine'
import { useLanguage } from '../i18n/LanguageContext'

interface CareersPageProps {
  onNavigatePath: (path: string) => void
  onApplyRole: (roleTitle: string) => void
}

export function CareersPage({ onNavigatePath, onApplyRole }: CareersPageProps) {
  const { t } = useLanguage()

  return (
    <div className="min-h-screen bg-[#F0EFEE] text-[#09090B] pt-20 sm:pt-28 pb-16 sm:pb-24 flex flex-col">
      <div className="max-w-4xl mx-auto w-full px-4 sm:px-10 flex-1 flex flex-col">
        {/* Breadcrumb */}
        <div className="flex items-center gap-2 font-mono text-[11px] uppercase tracking-[0.2em] text-zinc-500 mb-8 sm:mb-10">
          <button
            type="button"
            onClick={() => onNavigatePath('/')}
            className="hover:text-black cursor-pointer"
          >
            {t('Home', 'होम')}
          </button>
          <span>/</span>
          <span className="text-black">{t('Careers', 'करियर')}</span>
        </div>

        {/* Clean Honest Empty State */}
        <div className="my-auto bg-[#F3F1EC] border-2 border-black shadow-[5px_5px_0_#000000] sm:shadow-[10px_10px_0_#000000] p-6 sm:p-14 text-center space-y-5 sm:space-y-6">
          <img
            src="/images/nutzy-mascot-transparent.png"
            alt="NutzyCraft Mascot"
            className="h-28 w-28 object-contain mx-auto anim-mascot-float"
          />

          <div className="inline-flex items-center gap-2 px-3 py-1 bg-black text-[#F3F1EC] font-mono text-[10px] uppercase tracking-[0.2em]">
            <span className="h-2 w-2 rounded-full bg-zinc-400" />
            <span>{t('0 OPEN POSITIONS RIGHT NOW', 'अभी कोई पद खाली नहीं है (0 पद)')}</span>
          </div>

          <h1 className="text-3xl sm:text-5xl font-semibold tracking-[-0.035em] leading-tight">
            {t('No open roles at the moment.', 'फिलहाल कोई भर्ती खुली नहीं है।')}
          </h1>

          <p className="text-sm sm:text-base text-zinc-600 max-w-lg mx-auto leading-relaxed">
            {t(
              'Our NutzyCraft India team is currently at full capacity and not actively hiring right now. Check back soon as our India branch grows — or drop your portfolio so we can reach out when new positions open.',
              'हमारी नट्ज़ीक्राफ्ट इंडिया टीम फिलहाल पूरी तरह भरी हुई है और अभी कोई नई भर्ती नहीं चल रही है। जैसे ही हमारी भोपाल शाखा बढ़ेगी, नए पद खुलेंगे — तब तक आप अपना पोर्टफोलियो साझा कर सकते हैं।',
            )}
          </p>

          <div className="pt-2 flex flex-wrap items-center justify-center gap-3">
            <button
              type="button"
              onClick={() => {
                soundEngine.playKeyClack()
                onApplyRole('General Talent Pool / Future Openings')
              }}
              className="inline-flex items-center gap-2 px-6 py-3 rounded-full bg-black hover:bg-[#5A2FC4] text-white font-mono text-xs font-semibold uppercase tracking-wider transition-colors cursor-pointer"
            >
              <Mail className="h-3.5 w-3.5" />
              <span>{t('Share Portfolio for Later', 'भविष्य के लिए पोर्टफोलियो भेजें')}</span>
            </button>

            <button
              type="button"
              onClick={() => onNavigatePath('/')}
              className="inline-flex items-center gap-1.5 px-5 py-3 rounded-full bg-white border border-black/20 hover:border-black font-mono text-xs uppercase tracking-wider text-black transition-colors cursor-pointer"
            >
              <ArrowLeft className="h-3.5 w-3.5" />
              <span>{t('Back to Home', 'होम पर वापस जाएं')}</span>
            </button>
          </div>
        </div>
      </div>
    </div>
  )
}
