import { useEffect, useState } from 'react'

interface PreloaderProps {
  onComplete: () => void
  reducedMotion: boolean
}

const SCRAMBLE_CHARS = 'ABCDEFGHIJKLMNOPQRSTUVWXYZ0123456789@#$%&*+=-:/'
const TARGET_WORD = 'nutzycraft'
const TARGET_TAG = 'IT systems that glow on every screen.'

function scrambleText(target: string, revealCount: number): string {
  return target
    .split('')
    .map((ch, idx) => {
      if (ch === ' ') return ' '
      if (idx < revealCount) return ch
      return SCRAMBLE_CHARS[Math.floor(Math.random() * SCRAMBLE_CHARS.length)]
    })
    .join('')
}

export function Preloader({ onComplete, reducedMotion }: PreloaderProps) {
  const [phase, setPhase] = useState<'climb' | 'decode' | 'exit' | 'done'>(
    reducedMotion ? 'done' : 'climb',
  )
  const [wordText, setWordText] = useState(() => scrambleText(TARGET_WORD, 0))
  const [tagText, setTagText] = useState(() => scrambleText(TARGET_TAG, 0))
  const [gridLine, setGridLine] = useState('')

  useEffect(() => {
    if (reducedMotion) {
      onComplete()
      return
    }

    // Step 1: Curtain climbs from bottom edge (translateY 100% -> 0%)
    const climbTimer = window.setTimeout(() => {
      setPhase('decode')
    }, 60)

    let frame = 0
    const totalFrames = 26
    const interval = window.setInterval(() => {
      frame += 1
      const progress = Math.min(1, frame / totalFrames)
      const wordReveal = Math.floor(progress * (TARGET_WORD.length + 1))
      const tagReveal = Math.floor(Math.max(0, (progress - 0.18) / 0.82) * (TARGET_TAG.length + 1))

      setWordText(scrambleText(TARGET_WORD, wordReveal))
      setTagText(scrambleText(TARGET_TAG, tagReveal))

      let dense = ''
      for (let i = 0; i < 42; i++) {
        dense += SCRAMBLE_CHARS[Math.floor(Math.random() * SCRAMBLE_CHARS.length)]
      }
      setGridLine(dense)

      if (frame >= totalFrames + 6) {
        window.clearInterval(interval)
        setWordText(TARGET_WORD)
        setTagText(TARGET_TAG)
        setPhase('exit')
        window.setTimeout(() => {
          setPhase('done')
          onComplete()
        }, 560)
      }
    }, 45)

    return () => {
      window.clearTimeout(climbTimer)
      window.clearInterval(interval)
    }
  }, [onComplete, reducedMotion])

  if (phase === 'done') return null

  return (
    <div
      aria-hidden="true"
      className="fixed inset-0 z-[100] flex flex-col justify-between bg-[#000000] text-[#F3F1EC] px-4 sm:px-10 py-6 sm:py-8 transition-transform duration-[560ms] ease-[cubic-bezier(0.76,0,0.24,1)]"
      style={{
        transform:
          phase === 'climb'
            ? 'translateY(100%)'
            : phase === 'exit'
              ? 'translateY(-100%)'
              : 'translateY(0%)',
      }}
    >
      {/* Top pixel scramble header */}
      <div className="flex items-center justify-between gap-2 text-[10px] sm:text-xs font-pixel tracking-widest text-[#B890FF]">
        <span className="truncate">BOOT://NUTZYCRAFT.INDIA</span>
        <span className="hidden sm:inline text-[#7B9EFF] opacity-70">{gridLine}</span>
        <span className="text-[#FF786F] shrink-0">60HZ CRT</span>
      </div>

      {/* Center Geist Pixel decode + Floating Nutzy Mascot */}
      <div className="my-auto max-w-5xl flex flex-col sm:flex-row items-start sm:items-center gap-6 sm:gap-10">
        <div className="relative h-24 w-24 sm:h-32 sm:w-32 shrink-0 flex items-center justify-center">
          <div
            className="absolute inset-0 rounded-full blur-2xl opacity-55"
            style={{
              background:
                'radial-gradient(circle, #5EEAD4 0%, #B890FF 55%, transparent 75%)',
            }}
          />
          <img
            src="/images/nutzy-mascot-transparent.png"
            alt="NutzyCraft Mascot"
            className="relative z-10 h-full w-full object-contain drop-shadow-[0_10px_24px_rgba(94,234,212,0.35)]"
          />
        </div>

        <div>
          <div className="inline-flex items-center gap-2.5 mb-4">
            <span className="h-2.5 w-2.5 bg-[#5EEAD4]" />
            <span className="h-2.5 w-2.5 bg-[#B890FF]" />
            <span className="h-2.5 w-2.5 bg-[#FF786F]" />
            <span className="font-mono text-[11px] uppercase tracking-[0.22em] text-zinc-400">
              INDIA BRANCH · INITIALIZING NUTZYCRAFT STUDIO
            </span>
          </div>

          <div className="font-pixel text-[clamp(2.1rem,9.5vw,6.4rem)] leading-none tracking-tight text-[#F3F1EC]">
            {wordText}
          </div>

          <p className="mt-3 sm:mt-4 font-pixel text-sm sm:text-xl text-[#5EEAD4] tracking-wide">
            {tagText}
          </p>
        </div>
      </div>

      {/* Bottom decode progress bar */}
      <div className="flex items-center justify-between text-[11px] font-mono uppercase tracking-[0.2em] text-zinc-500">
        <span>SIGNAL &gt; NOISE</span>
        <span>COLOMBO → BHOPAL, INDIA</span>
      </div>
    </div>
  )
}
