import { useEffect, useRef } from 'react'
import { CardGlobe } from '../../three/CardGlobe'
import { soundEngine } from '../../audio/SoundEngine'
import { useLanguage } from '../../i18n/LanguageContext'

interface CardGlobeSectionProps {
  onOpenWork: (workIndex: number) => void
  reducedMotion: boolean
}

export function CardGlobeSection({
  onOpenWork,
  reducedMotion,
}: CardGlobeSectionProps) {
  const mountRef = useRef<HTMLDivElement>(null)
  const { t } = useLanguage()

  useEffect(() => {
    const el = mountRef.current
    if (!el) return

    let globe: CardGlobe | null = null
    try {
      globe = new CardGlobe(
        el,
        (workIndex) => {
          soundEngine.playDiveSweep()
          onOpenWork(workIndex)
        },
        reducedMotion,
        () => soundEngine.playHoverTick(),
      )
    } catch {
      // ignore if WebGL unavailable
    }

    return () => {
      globe?.dispose()
    }
  }, [onOpenWork, reducedMotion])

  return (
    <section
      id="about"
      className="relative w-full min-h-[82vh] sm:min-h-[92vh] bg-[#000000] text-[#F3F1EC] overflow-hidden flex flex-col justify-between"
    >
      {/* Top metadata bar cleanly below fixed header */}
      <div className="relative z-20 max-w-6xl w-full mx-auto flex flex-wrap items-end justify-between gap-4 px-4 sm:px-10 pt-20 sm:pt-28 pb-3 sm:pb-4 pointer-events-none">
        <div>
          <span className="inline-block font-pixel text-[11px] sm:text-xs tracking-widest text-[#5EEAD4] uppercase">
            {t('01 // GLOBAL TRACK RECORD ARCHIVE', '01 // ग्लोबल प्रोजेक्ट आर्काइव')}
          </span>
          <h2 className="mt-2 text-2xl sm:text-4xl font-medium tracking-[-0.03em] text-[#F3F1EC]">
            {t(
              '100+ projects delivered across 10+ countries.',
              '10+ देशों में 100+ प्रोजेक्ट्स सफलतापूर्वक डिलीवर।',
            )}
          </h2>
        </div>

        <button
          type="button"
          onClick={() => {
            soundEngine.playDiveSweep()
            onOpenWork(0)
          }}
          className="pointer-events-auto border border-white/25 bg-black/70 hover:bg-[#B890FF] hover:text-black hover:border-[#B890FF] px-3.5 sm:px-4 py-2 font-mono text-[11px] sm:text-xs uppercase tracking-wider text-[#F3F1EC] transition-colors cursor-pointer"
        >
          {t('ENTER CRT LIBRARY ↵', 'CRT लाइब्रेरी खोलें ↵')}
        </button>
      </div>

      {/* Interactive 3D Three.js Card Globe Canvas */}
      <div
        ref={mountRef}
        className="relative z-10 w-full h-[50vh] min-h-[340px] sm:h-[64vh] sm:min-h-[460px] max-h-[760px]"
      />

      {/* Bottom instructions */}
      <div className="relative z-20 flex flex-wrap items-center justify-between gap-2 sm:gap-3 px-4 sm:px-10 pb-6 sm:pb-8 pt-2 font-mono text-[10px] sm:text-[11px] uppercase tracking-[0.14em] sm:tracking-[0.18em] text-zinc-400 pointer-events-none">
        <span>{t('SWIPE TO SPIN · MOMENTUM ENABLED', 'घुमाने के लिए स्वाइप करें')}</span>
        <span className="text-[#FF786F]">
          {t('TAP ANY CARD TO INSPECT IN CRT', 'देखने के लिए किसी भी कार्ड पर टैप करें')}
        </span>
      </div>
    </section>
  )
}
