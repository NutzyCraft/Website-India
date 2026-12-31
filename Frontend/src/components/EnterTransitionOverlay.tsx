import { useEffect, useRef } from 'react'

interface EnterTransitionOverlayProps {
  active: boolean
  onMidpoint: () => void
  onComplete: () => void
  reducedMotion: boolean
}

const ACCENTS = ['#5EEAD4', '#B890FF', '#7B9EFF', '#FF786F']

/**
 * Silky 60fps Canvas CRT Transition Curtain (mounted above Header & Router in App.tsx)
 * Phase 1 (0.0 -> 0.48): Radial phosphor pixel-sweep smoothly closes into solid #000000
 * Midpoint (~0.48): App silently swaps route from Hero -> Curved CRT Library
 * Phase 2 (0.52 -> 1.0): Smooth CRT scanline bloom opens cleanly to reveal Library
 */
export function EnterTransitionOverlay({
  active,
  onMidpoint,
  onComplete,
  reducedMotion,
}: EnterTransitionOverlayProps) {
  const canvasRef = useRef<HTMLCanvasElement>(null)
  const midRef = useRef(onMidpoint)
  const doneRef = useRef(onComplete)
  midRef.current = onMidpoint
  doneRef.current = onComplete

  useEffect(() => {
    if (!active) return

    if (reducedMotion) {
      midRef.current()
      doneRef.current()
      return
    }

    const canvas = canvasRef.current
    if (!canvas) return
    const ctx = canvas.getContext('2d')
    if (!ctx) return

    const dpr = Math.min(window.devicePixelRatio || 1, 2)
    const w = window.innerWidth
    const h = window.innerHeight
    canvas.width = w * dpr
    canvas.height = h * dpr
    ctx.setTransform(dpr, 0, 0, dpr, 0, 0)

    const cols = w < 640 ? 10 : 18
    const rows = Math.max(8, Math.round((cols * h) / w))
    const cw = Math.ceil(w / cols) + 1
    const ch = Math.ceil(h / rows) + 1

    // Precompute smooth radial + organic delay per tile
    const tiles: Array<{
      x: number
      y: number
      delayIn: number
      delayOut: number
      accent: string
    }> = []

    for (let r = 0; r < rows; r++) {
      for (let c = 0; c < cols; c++) {
        const nx = c / (cols - 1) - 0.5
        const ny = r / (rows - 1) - 0.5
        const dist = Math.sqrt(nx * nx + ny * ny) // 0 at center -> ~0.71 at corners
        const jitter = (Math.sin(c * 12.9 + r * 78.2) * 43758.5) % 1
        const rand = Math.abs(jitter)
        tiles.push({
          x: c * (w / cols),
          y: r * (h / rows),
          // Sweep inward from edges to center -> feels like diving into CRT glass!
          delayIn: (0.72 - dist) * 0.24 + rand * 0.08,
          // Sweep outward from center -> feels like CRT tube powering ON!
          delayOut: dist * 0.26 + rand * 0.07,
          accent: ACCENTS[Math.floor(rand * ACCENTS.length) % ACCENTS.length],
        })
      }
    }

    const totalMs = 860
    const start = performance.now()
    let firedMid = false
    let rafId = 0

    const easeInOutCubic = (t: number) =>
      t < 0.5 ? 4 * t * t * t : 1 - Math.pow(-2 * t + 2, 3) / 2

    const tick = (now: number) => {
      const elapsed = now - start
      const progress = Math.min(1, elapsed / totalMs)

      ctx.clearRect(0, 0, w, h)

      if (progress < 0.48) {
        // PHASE 1: Smooth radial pixel wave closing to pure #000000
        const phaseT = progress / 0.48 // 0..1

        // Soft obsidian veil rising smoothly underneath
        ctx.fillStyle = `rgba(0, 0, 0, ${easeInOutCubic(phaseT) * 0.92})`
        ctx.fillRect(0, 0, w, h)

        for (const tile of tiles) {
          const local = Math.max(0, Math.min(1, (phaseT - tile.delayIn) / 0.36))
          if (local <= 0) continue

          const eased = easeInOutCubic(local)
          // Brief crisp phosphor accent flash on leading edge, then settles into sleek #050508
          const flash = Math.sin(eased * Math.PI)
          const inset = (1 - eased) * 6

          ctx.fillStyle = '#040406'
          ctx.globalAlpha = eased
          ctx.fillRect(
            tile.x + inset,
            tile.y + inset,
            cw - inset * 2,
            ch - inset * 2,
          )

          if (flash > 0.05) {
            ctx.fillStyle = tile.accent
            ctx.globalAlpha = flash * 0.38
            ctx.fillRect(
              tile.x + inset,
              tile.y + inset,
              cw - inset * 2,
              ch - inset * 2,
            )
          }
        }
        ctx.globalAlpha = 1
      } else {
        // Fire route swap cleanly once completely veiled in pure black
        if (!firedMid) {
          firedMid = true
          midRef.current()
        }

        // PHASE 2: Silky CRT Power-On Iris Reveal from center outward!
        const phaseOut = Math.max(0, Math.min(1, (progress - 0.52) / 0.48))

        for (const tile of tiles) {
          const local = Math.max(0, Math.min(1, (phaseOut - tile.delayOut) / 0.38))
          const remaining = 1 - easeInOutCubic(local)
          if (remaining <= 0.01) continue

          ctx.fillStyle = '#000000'
          ctx.globalAlpha = remaining
          ctx.fillRect(tile.x, tile.y, cw, ch)

          // Delicate cyan/purple phosphor edge gleam as each tile dissolves
          const edgeGlow = Math.sin(local * Math.PI)
          if (edgeGlow > 0.05 && phaseOut > 0.02) {
            ctx.fillStyle = tile.accent
            ctx.globalAlpha = edgeGlow * 0.22
            ctx.fillRect(tile.x, tile.y, cw, ch)
          }
        }

        // Crisp brief horizontal CRT power-on flash line right at midpoint
        if (phaseOut < 0.28) {
          const lineAlpha = (1 - phaseOut / 0.28) * 0.65
          const lineH = 2 + (1 - phaseOut / 0.28) * 6
          const grad = ctx.createLinearGradient(0, h / 2 - 20, 0, h / 2 + 20)
          grad.addColorStop(0, 'rgba(94, 234, 212, 0)')
          grad.addColorStop(0.5, `rgba(255, 255, 255, ${lineAlpha})`)
          grad.addColorStop(1, 'rgba(184, 144, 255, 0)')
          ctx.globalAlpha = 1
          ctx.fillStyle = grad
          ctx.fillRect(0, h / 2 - lineH * 2, w, lineH * 4)
        }
        ctx.globalAlpha = 1
      }

      if (progress < 1) {
        rafId = requestAnimationFrame(tick)
      } else {
        doneRef.current()
      }
    }

    rafId = requestAnimationFrame(tick)
    return () => cancelAnimationFrame(rafId)
  }, [active, reducedMotion])

  if (!active || reducedMotion) return null

  return (
    <canvas
      ref={canvasRef}
      aria-hidden="true"
      className="pointer-events-none fixed inset-0 z-[130] h-screen w-screen"
    />
  )
}
