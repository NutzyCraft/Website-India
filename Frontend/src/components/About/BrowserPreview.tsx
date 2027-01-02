import { useEffect, useRef } from 'react'
import { STUDIO_WORKS } from '../../data/works'
import { soundEngine } from '../../audio/SoundEngine'
import { useLanguage } from '../../i18n/LanguageContext'

interface BrowserPreviewProps {
  onOpenLibrary: (workIndex: number) => void
  reducedMotion: boolean
}

export function BrowserPreview({
  onOpenLibrary,
  reducedMotion,
}: BrowserPreviewProps) {
  const sectionRef = useRef<HTMLElement>(null)
  const trackRef = useRef<HTMLDivElement>(null)
  const { t } = useLanguage()

  useEffect(() => {
    if (reducedMotion) return
    let raf = 0
    let visible = false

    const update = () => {
      if (!visible) return
      const el = sectionRef.current
      const track = trackRef.current
      if (!el || !track) return
      const rect = el.getBoundingClientRect()
      const viewH = window.innerHeight
      const raw = (viewH - rect.top) / (viewH + rect.height)
      const clamped = Math.max(0, Math.min(1, raw))
      track.style.transform = `translate3d(-${(clamped * 740).toFixed(1)}px, 0, 0)`
    }

    const onScroll = () => {
      if (!visible) return
      cancelAnimationFrame(raf)
      raf = requestAnimationFrame(update)
    }

    const io = new IntersectionObserver(
      (entries) => {
        visible = Boolean(entries[0]?.isIntersecting)
        if (visible) update()
      },
      { rootMargin: '120px' },
    )
    if (sectionRef.current) io.observe(sectionRef.current)

    window.addEventListener('scroll', onScroll, { passive: true })
    return () => {
      io.disconnect()
      cancelAnimationFrame(raf)
      window.removeEventListener('scroll', onScroll)
    }
  }, [reducedMotion])

  return (
    <section
      ref={sectionRef}
      className="relative w-full bg-[#F0EFEE] text-[#09090B] px-4 sm:px-10 py-16 sm:py-32 border-b border-black/10"
    >
      <div className="max-w-6xl mx-auto">
        <div className="flex flex-wrap items-end justify-between gap-4 mb-8 sm:mb-10">
          <div>
            <span className="font-mono text-[11px] uppercase tracking-[0.2em] text-zinc-500">
              {t('03 // LIVE LIBRARY PREVIEW', '03 // लाइव लाइब्रेरी प्रीव्यू')}
            </span>
            <h2 className="mt-2 text-2xl sm:text-4xl font-medium tracking-[-0.03em]">
              {t(
                'Scroll past to scrub the CRT archive.',
                'प्रोजेक्ट आर्काइव देखने के लिए नीचे स्क्रॉल करें।',
              )}
            </h2>
          </div>
          <button
            type="button"
            onClick={() => {
              soundEngine.playDiveSweep()
              onOpenLibrary(0)
            }}
            className="bg-black text-white px-4 py-2 font-mono text-xs uppercase tracking-wider hover:bg-[#5A2FC4] transition-colors cursor-pointer"
          >
            {t('OPEN FULL CRT LIBRARY ↗', 'पूरी CRT लाइब्रेरी खोलें ↗')}
          </button>
        </div>

        {/* Embedded Minimalist Browser Window Frame */}
        <div className="border border-black/20 bg-[#F3F1EC] shadow-[0_28px_70px_rgba(0,0,0,0.12)] overflow-hidden">
          {/* Browser Chrome Top Bar — True 3-Column Mathematical Centering */}
          <div className="grid grid-cols-[auto_1fr_auto] items-center gap-4 px-4 py-3 border-b border-black/15 bg-[#E9E7E1]">
            <div className="flex items-center gap-2">
              <span className="h-3 w-3 rounded-full bg-[#FF786F] border border-black/15" />
              <span className="h-3 w-3 rounded-full bg-[#B890FF] border border-black/15" />
              <span className="h-3 w-3 rounded-full bg-[#7B9EFF] border border-black/15" />
            </div>

            <div className="w-full max-w-md justify-self-center bg-[#F3F1EC] border border-black/15 px-3 py-1 text-center font-mono text-[11px] text-zinc-700 truncate">
              nutzycraft.in/library
            </div>

            <span className="hidden sm:inline font-pixel text-[11px] text-zinc-600 justify-self-end">
              07 WORKS
            </span>
          </div>

          {/* Embedded CRT Mini-Viewport Auto-Scrolling Horizontally on Page Scroll */}
          <div className="relative bg-[#000000] py-7 sm:py-10 px-4 sm:px-6 overflow-hidden">
            <div className="crt-scanlines pointer-events-none absolute inset-0 opacity-60 z-20" />

            <div
              ref={trackRef}
              className="flex gap-3 sm:gap-4 will-change-transform"
            >
              {STUDIO_WORKS.map((work, idx) => (
                <div
                  key={work.id}
                  onClick={() => {
                    soundEngine.playDiveSweep()
                    onOpenLibrary(idx)
                  }}
                  className="shrink-0 flex gap-2 sm:gap-2.5 cursor-pointer group"
                >
                  {/* Mini Dark Info Card */}
                  <div className="w-[172px] sm:w-[210px] h-[205px] sm:h-[230px] bg-[#0B0B0D] border border-white/15 p-3 sm:p-4 flex flex-col justify-between group-hover:border-[#B890FF] transition-colors">
                    <div className="flex justify-between gap-1 font-mono text-[8.5px] sm:text-[9px] text-zinc-400">
                      <span className="truncate">{work.category}</span>
                      <span className="shrink-0">{work.date}</span>
                    </div>
                    <div>
                      <div className="text-base sm:text-lg font-medium text-[#F3F1EC] tracking-tight">
                        {work.title}
                      </div>
                      <p className="mt-1 sm:mt-1.5 font-mono text-[8.5px] sm:text-[9px] leading-relaxed text-zinc-400 line-clamp-3">
                        {work.brief}
                      </p>
                    </div>
                    <div className="flex items-center justify-between font-mono text-[8.5px] sm:text-[9px]">
                      <span style={{ color: work.accent }}>{work.index} / 07</span>
                      <span className="text-zinc-500">{work.sprint}</span>
                    </div>
                  </div>

                  {/* Mini Editorial Light Contrast Card */}
                  <div className="w-[138px] sm:w-[175px] h-[205px] sm:h-[230px] bg-[#F3F1EC] text-black p-3 sm:p-4 flex flex-col justify-between">
                    <span className="font-mono text-[9px] uppercase tracking-wider text-zinc-600">
                      {work.editorialTitle}
                    </span>
                    <div className="space-y-1.5 my-auto">
                      {work.editorialLayers.slice(0, 5).map((layer, lIdx) => (
                        <div
                          key={layer}
                          className="h-3.5 px-1.5 flex items-center font-mono text-[8px] font-medium"
                          style={{
                            width: `${68 + ((lIdx * 11) % 32)}%`,
                            backgroundColor:
                              lIdx === 2
                                ? work.accent
                                : lIdx % 2 === 0
                                  ? '#111111'
                                  : '#DEDAD2',
                            color: lIdx === 2 || lIdx % 2 === 0 ? '#FFFFFF' : '#111111',
                          }}
                        >
                          {layer}
                        </div>
                      ))}
                    </div>
                    <span className="font-pixel text-[10px] text-black">
                      INSPECT ↵
                    </span>
                  </div>
                </div>
              ))}
            </div>
          </div>
        </div>
      </div>
    </section>
  )
}
