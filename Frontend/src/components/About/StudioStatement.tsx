import { useEffect, useRef, useState } from 'react'
import { useLanguage } from '../../i18n/LanguageContext'

interface StudioStatementProps {
  reducedMotion: boolean
}

const DIGITS = '0123456789#%@'

function ScrambleMetric({
  target,
  label,
  accent,
  active,
  reducedMotion,
}: {
  target: string
  label: string
  accent: string
  active: boolean
  reducedMotion: boolean
}) {
  const [display, setDisplay] = useState(target)

  useEffect(() => {
    if (!active || reducedMotion) {
      setDisplay(target)
      return
    }

    let step = 0
    const maxSteps = 18
    const timer = window.setInterval(() => {
      step += 1
      const locked = Math.floor((step / maxSteps) * target.length)
      const next = target
        .split('')
        .map((ch, i) => {
          if (i < locked || ch === '%' || ch === '+' || ch === ' ') return ch
          return DIGITS[Math.floor(Math.random() * DIGITS.length)]
        })
        .join('')
      setDisplay(next)

      if (step >= maxSteps) {
        window.clearInterval(timer)
        setDisplay(target)
      }
    }, 36)

    return () => window.clearInterval(timer)
  }, [active, reducedMotion, target])

  return (
    <span
      className="inline-flex items-center gap-1 sm:gap-1.5 mx-1 sm:mx-1.5 px-2 sm:px-2.5 py-0.5 align-middle -translate-y-[0.06em] border border-black/15 font-mono text-[0.62em] font-medium tracking-tight text-black leading-tight"
      style={{ backgroundColor: accent }}
    >
      <span>{display}</span>
      <span className="uppercase text-[0.75em] opacity-80">{label}</span>
    </span>
  )
}

export function StudioStatement({ reducedMotion }: StudioStatementProps) {
  const ref = useRef<HTMLElement>(null)
  const [inView, setInView] = useState(false)
  const { isHi, t } = useLanguage()

  useEffect(() => {
    const el = ref.current
    if (!el) return
    const obs = new IntersectionObserver(
      (entries) => {
        if (entries[0]?.isIntersecting) {
          setInView(true)
          obs.disconnect()
        }
      },
      { threshold: 0.35 },
    )
    obs.observe(el)
    return () => obs.disconnect()
  }, [])

  return (
    <section
      ref={ref}
      className="relative w-full bg-[#F0EFEE] text-[#09090B] px-4 sm:px-10 py-16 sm:py-36 border-b border-black/10"
    >
      <div className="max-w-6xl mx-auto">
        <div className="flex flex-wrap items-center justify-between gap-2 sm:gap-4 mb-7 sm:mb-10 font-mono text-[10px] sm:text-[11px] uppercase tracking-[0.14em] sm:tracking-[0.2em] text-zinc-500">
          <span>{t('02 // NUTZYCRAFT INDIA MANIFESTO', '02 // नट्ज़ीक्राफ्ट इंडिया परिचय')}</span>
          <span>{t('COLOMBO ROOTS × BHOPAL, INDIA SCALE', 'कोलंबो नींव × भोपाल, भारत विस्तार')}</span>
        </div>

        <p className="text-[clamp(1.45rem,4.4vw,3.7rem)] font-medium leading-[1.32] sm:leading-[1.24] tracking-[-0.03em] text-[#09090B]">
          {isHi ? (
            <>
              NutzyCraft India,{' '}
              <a
                href="https://www.nutzycraft.com/"
                target="_blank"
                rel="noreferrer"
                className="underline decoration-[#FF786F] decoration-2 underline-offset-8 hover:text-[#5A2FC4] transition-colors"
              >
                nutzycraft.com
              </a>{' '}
              की नई भारतीय इंजीनियरिंग शाखा है — जिसने
              <ScrambleMetric
                target="100+"
                label="प्रोजेक्ट्स"
                accent="#5EEAD4"
                active={inView}
                reducedMotion={reducedMotion}
              />
              और
              <ScrambleMetric
                target="10+"
                label="देशों"
                accent="#7B9EFF"
                active={inView}
                reducedMotion={reducedMotion}
              />
              में
              <ScrambleMetric
                target="60"
                label="fps"
                accent="#B890FF"
                active={inView}
                reducedMotion={reducedMotion}
              />
              रफ़्तार और
              <ScrambleMetric
                target="100%"
                label="मैनेज्ड कोड"
                accent="#FF786F"
                active={inView}
                reducedMotion={reducedMotion}
              />
              के साथ भरोसा जीता है।
            </>
          ) : (
            <>
              NutzyCraft India is a managed creative-engineering branch expanding{' '}
              <a
                href="https://www.nutzycraft.com/"
                target="_blank"
                rel="noreferrer"
                className="underline decoration-[#FF786F] decoration-2 underline-offset-8 hover:text-[#5A2FC4] transition-colors"
              >
                nutzycraft.com
              </a>{' '}
              — trusted with over
              <ScrambleMetric
                target="100+"
                label="projects"
                accent="#5EEAD4"
                active={inView}
                reducedMotion={reducedMotion}
              />
              delivered across
              <ScrambleMetric
                target="10+"
                label="countries"
                accent="#7B9EFF"
                active={inView}
                reducedMotion={reducedMotion}
              />
              at
              <ScrambleMetric
                target="60"
                label="fps"
                accent="#B890FF"
                active={inView}
                reducedMotion={reducedMotion}
              />
              with
              <ScrambleMetric
                target="100%"
                label="managed code"
                accent="#FF786F"
                active={inView}
                reducedMotion={reducedMotion}
              />
              under one studio contract.
            </>
          )}
        </p>
      </div>
    </section>
  )
}
