import { useEffect, useRef } from 'react'

interface CursorTrailProps {
  reducedMotion: boolean
  darkMode?: boolean
}

interface GlyphParticle {
  x: number
  y: number
  vx: number
  vy: number
  char: string
  color: string
  born: number
  life: number
  size: number
}

const ASCII_FLAME = ['.', ':', '*', '+', '#', '@']

/**
 * Zero-Idle-Cost 60fps ASCII Flame Cursor Trail
 * Automatically sleeps its animation loop whenever no particles are active!
 */
export function CursorTrail({ reducedMotion, darkMode = false }: CursorTrailProps) {
  const canvasRef = useRef<HTMLCanvasElement>(null)
  const darkRef = useRef(darkMode)
  darkRef.current = darkMode

  useEffect(() => {
    if (reducedMotion || typeof window === 'undefined') return
    const isTouch = window.matchMedia('(pointer: coarse)').matches
    if (isTouch) return

    const canvas = canvasRef.current
    if (!canvas) return
    const ctx = canvas.getContext('2d')
    if (!ctx) return

    const particles: GlyphParticle[] = []
    let lastSpawn = 0
    let rafId = 0
    let running = false

    const resize = () => {
      const dpr = Math.min(window.devicePixelRatio || 1, 1.5)
      canvas.width = window.innerWidth * dpr
      canvas.height = window.innerHeight * dpr
      ctx.setTransform(dpr, 0, 0, dpr, 0, 0)
    }
    resize()

    const render = (now: number) => {
      ctx.clearRect(0, 0, window.innerWidth, window.innerHeight)

      for (let i = particles.length - 1; i >= 0; i--) {
        const p = particles[i]
        const age = now - p.born
        if (age >= p.life) {
          particles.splice(i, 1)
          continue
        }
        const t = age / p.life
        p.x += p.vx
        p.y += p.vy

        const charIdx = Math.max(0, Math.floor((1 - t) * (ASCII_FLAME.length - 1)))
        const glyph = Math.random() < 0.3 ? ASCII_FLAME[charIdx] : p.char

        ctx.globalAlpha = (1 - t) * 0.85
        ctx.fillStyle = p.color
        ctx.font = `500 ${p.size}px "Geist Pixel", "Geist Mono", monospace`
        ctx.fillText(glyph, p.x, p.y)
      }
      ctx.globalAlpha = 1

      if (particles.length > 0) {
        rafId = requestAnimationFrame(render)
      } else {
        running = false
      }
    }

    const onPointerMove = (e: PointerEvent) => {
      if (e.pointerType === 'touch') return
      const now = performance.now()
      if (now - lastSpawn < 22) return
      lastSpawn = now

      const palette = darkRef.current
        ? ['#B890FF', '#FF786F', '#7B9EFF', '#F3F1EC']
        : ['#5A2FC4', '#B890FF', '#FF786F', '#111111']

      particles.push({
        x: e.clientX + (Math.random() - 0.5) * 10,
        y: e.clientY + (Math.random() - 0.5) * 10,
        vx: (Math.random() - 0.5) * 0.45,
        vy: -(0.65 + Math.random() * 0.8),
        char: ASCII_FLAME[Math.floor(Math.random() * ASCII_FLAME.length)],
        color: palette[Math.floor(Math.random() * palette.length)],
        born: now,
        life: 320 + Math.random() * 80,
        size: 11 + Math.floor(Math.random() * 4),
      })

      if (particles.length > 36) {
        particles.splice(0, particles.length - 36)
      }

      if (!running) {
        running = true
        rafId = requestAnimationFrame(render)
      }
    }

    window.addEventListener('pointermove', onPointerMove, { passive: true })
    window.addEventListener('resize', resize)

    return () => {
      cancelAnimationFrame(rafId)
      window.removeEventListener('pointermove', onPointerMove)
      window.removeEventListener('resize', resize)
    }
  }, [reducedMotion])

  if (reducedMotion) return null

  return (
    <canvas
      ref={canvasRef}
      aria-hidden="true"
      className="pointer-events-none fixed inset-0 z-[90] h-full w-full"
    />
  )
}
