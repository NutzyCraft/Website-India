import { useEffect, useRef, useState } from 'react'
import { ArrowUp } from 'lucide-react'
import { soundEngine } from '../audio/SoundEngine'

interface ScrollToTopButtonProps {
  onScrollTop: () => void
}

const RADIUS = 21
const CIRCUMFERENCE = 2 * Math.PI * RADIUS

/**
 * Zero-Re-Render Floating Back-to-Top Button with Live Circular Scroll Progress Ring
 */
export function ScrollToTopButton({ onScrollTop }: ScrollToTopButtonProps) {
  const [visible, setVisible] = useState(false)
  const ringRef = useRef<SVGCircleElement>(null)

  useEffect(() => {
    let raf = 0

    const update = () => {
      const y = window.scrollY
      const maxScroll = Math.max(
        1,
        document.documentElement.scrollHeight - window.innerHeight,
      )
      const nextVisible = y > 360
      setVisible((prev) => (prev === nextVisible ? prev : nextVisible))

      if (ringRef.current) {
        const pct = Math.max(0, Math.min(1, y / maxScroll))
        ringRef.current.style.strokeDashoffset = (
          CIRCUMFERENCE *
          (1 - pct)
        ).toFixed(2)
      }
    }

    const onScroll = () => {
      cancelAnimationFrame(raf)
      raf = requestAnimationFrame(update)
    }

    update()
    window.addEventListener('scroll', onScroll, { passive: true })
    window.addEventListener('resize', onScroll)
    return () => {
      cancelAnimationFrame(raf)
      window.removeEventListener('scroll', onScroll)
      window.removeEventListener('resize', onScroll)
    }
  }, [])

  return (
    <button
      type="button"
      onClick={() => {
        soundEngine.playKeyClack()
        onScrollTop()
      }}
      aria-label="Scroll back to top"
      title="Back to top"
      className={`fixed bottom-[82px] right-4 sm:bottom-[86px] sm:right-6 z-50 group flex h-10 w-10 sm:h-11 sm:w-11 items-center justify-center rounded-full bg-[#09090B]/92 text-[#F3F1EC] backdrop-blur-md shadow-[0_12px_32px_rgba(0,0,0,0.35)] border border-white/15 hover:bg-[#5A2FC4] transition-all duration-300 cursor-pointer ${
        visible
          ? 'opacity-100 translate-y-0 pointer-events-auto'
          : 'opacity-0 translate-y-5 pointer-events-none'
      }`}
    >
      <svg
        viewBox="0 0 48 48"
        className="pointer-events-none absolute inset-0 h-full w-full -rotate-90"
        aria-hidden="true"
      >
        <circle
          cx="24"
          cy="24"
          r={RADIUS}
          fill="none"
          stroke="rgba(255,255,255,0.12)"
          strokeWidth="2"
        />
        <circle
          ref={ringRef}
          cx="24"
          cy="24"
          r={RADIUS}
          fill="none"
          stroke="#5EEAD4"
          strokeWidth="2.2"
          strokeLinecap="round"
          strokeDasharray={CIRCUMFERENCE}
          strokeDashoffset={CIRCUMFERENCE}
        />
      </svg>

      <ArrowUp className="relative z-10 h-4 w-4 group-hover:-translate-y-0.5 transition-transform" />
    </button>
  )
}
