import { useEffect, useMemo, useRef, type ReactNode, type RefObject } from 'react'
import {
  createRadialBulgeMapUrl,
  isChromiumEngine,
} from '../../shaders/svgDisplacement'
import crtFragShader from '../../shaders/crtBulge.glsl?raw'

interface CrtOverlayProps {
  children: ReactNode
  interferenceRef: RefObject<number>
  reducedMotion: boolean
}

/**
 * High-Clarity Optical CRT Post-Processing Wrapper (Zero React Re-Renders on Scroll):
 * - Chromium: subtle SVG <feDisplacementMap> radial barrel curve keeping UI razor-sharp
 * - Safari & Firefox: WebGL lens distortion/interference optical overlay fallback using crtBulge.glsl
 * - Shared layers: subtle RGB edge fringe, fine scanlines, rolling luminance bar,
 *   glass glare, and scroll-velocity analog static driven purely via refs inside rAF.
 */
export function CrtOverlay({
  children,
  interferenceRef,
  reducedMotion,
}: CrtOverlayProps) {
  const staticCanvasRef = useRef<HTMLCanvasElement>(null)
  const webglCanvasRef = useRef<HTMLCanvasElement>(null)
  const frameRef = useRef<HTMLDivElement>(null)
  const fringeRef = useRef<HTMLDivElement>(null)

  const isChromium = useMemo(() => isChromiumEngine(), [])
  const isMobileViewport =
    typeof window !== 'undefined' ? window.innerWidth < 768 : false
  const useSvgBulge = isChromium && !isMobileViewport
  const bulgeMapUrl = useMemo(
    () => (useSvgBulge ? createRadialBulgeMapUrl(256, 0.16) : ''),
    [useSvgBulge],
  )

  // Analog tube static noise, micro horizontal jitter & RGB fringe driven 100% outside React state
  useEffect(() => {
    if (reducedMotion) return
    const canvas = staticCanvasRef.current
    if (!canvas) return
    const ctx = canvas.getContext('2d')
    if (!ctx) return

    let rafId = 0
    let wasActive = false
    const resize = () => {
      canvas.width = Math.max(240, Math.floor(window.innerWidth / 3))
      canvas.height = Math.max(160, Math.floor(window.innerHeight / 3))
    }
    resize()

    const render = () => {
      rafId = requestAnimationFrame(render)
      const level = interferenceRef.current ?? 0
      const w = canvas.width
      const h = canvas.height

      if (level < 0.02) {
        if (wasActive) {
          ctx.clearRect(0, 0, w, h)
          if (frameRef.current) {
            frameRef.current.style.transform = !isChromium
              ? 'translate3d(0, 0, 0) scale(1.008)'
              : 'translate3d(0, 0, 0)'
          }
          if (fringeRef.current) {
            fringeRef.current.style.boxShadow =
              'inset 2px 0 10px rgba(255, 68, 92, 0.14), inset -2px 0 10px rgba(74, 178, 255, 0.14)'
          }
          wasActive = false
        }
        return
      }

      wasActive = true
      ctx.clearRect(0, 0, w, h)

      // Subtle micro-jitter on fast flicks
      if (frameRef.current) {
        const jx = level > 0.14 ? (Math.random() - 0.5) * level * 3.5 : 0
        frameRef.current.style.transform = `translate3d(${jx.toFixed(2)}px, 0, 0)${
          !isChromium ? ' scale(1.008)' : ''
        }`
      }

      if (fringeRef.current) {
        const spread = (2 + level * 2.5).toFixed(1)
        const alpha = (0.14 + level * 0.18).toFixed(2)
        fringeRef.current.style.boxShadow = `inset ${spread}px 0 12px rgba(255, 68, 92, ${alpha}), inset -${spread}px 0 12px rgba(74, 178, 255, ${alpha})`
      }

      // Sparse analog phosphor snow grains
      const grains = Math.floor(level * 620)
      for (let i = 0; i < grains; i++) {
        const x = Math.random() * w
        const y = Math.random() * h
        const bright = Math.random() > 0.45 ? 245 : 155
        ctx.fillStyle = `rgba(${bright}, ${bright}, 255, ${0.12 + level * 0.34})`
        ctx.fillRect(x, y, 2, 1)
      }

      // Brief horizontal analog sync shimmer bands
      const bands = Math.ceil(level * 4)
      for (let b = 0; b < bands; b++) {
        const y = Math.random() * h
        const bh = 1 + Math.random() * 3
        const tint =
          b % 2 === 0
            ? `rgba(184, 144, 255, ${level * 0.22})`
            : `rgba(94, 234, 212, ${level * 0.18})`
        ctx.fillStyle = tint
        ctx.fillRect(0, y, w, bh)
      }
    }

    window.addEventListener('resize', resize)
    rafId = requestAnimationFrame(render)
    return () => {
      cancelAnimationFrame(rafId)
      window.removeEventListener('resize', resize)
    }
  }, [interferenceRef, isChromium, reducedMotion])

  // Safari / Firefox WebGL optical CRT edge pass (references crtBulge.glsl)
  useEffect(() => {
    if (isChromium || reducedMotion) return
    const canvas = webglCanvasRef.current
    if (!canvas) return
    const gl = canvas.getContext('webgl', { alpha: true, premultipliedAlpha: true })
    if (!gl) return

    const vertSrc = `
      attribute vec2 aPos;
      varying vec2 vUv;
      void main() {
        vUv = aPos * 0.5 + 0.5;
        gl_Position = vec4(aPos, 0.0, 1.0);
      }
    `
    const compile = (type: number, src: string) => {
      const sh = gl.createShader(type)
      if (!sh) return null
      gl.shaderSource(sh, src)
      gl.compileShader(sh)
      if (!gl.getShaderParameter(sh, gl.COMPILE_STATUS)) {
        gl.deleteShader(sh)
        return null
      }
      return sh
    }

    const vs = compile(gl.VERTEX_SHADER, vertSrc)
    const fs = compile(gl.FRAGMENT_SHADER, crtFragShader)
    if (!vs || !fs) return

    const prog = gl.createProgram()
    if (!prog) return
    gl.attachShader(prog, vs)
    gl.attachShader(prog, fs)
    gl.linkProgram(prog)
    if (!gl.getProgramParameter(prog, gl.LINK_STATUS)) return

    const buf = gl.createBuffer()
    gl.bindBuffer(gl.ARRAY_BUFFER, buf)
    gl.bufferData(
      gl.ARRAY_BUFFER,
      new Float32Array([-1, -1, 1, -1, -1, 1, 1, 1]),
      gl.STATIC_DRAW,
    )

    const tex = gl.createTexture()
    gl.bindTexture(gl.TEXTURE_2D, tex)
    gl.texImage2D(
      gl.TEXTURE_2D,
      0,
      gl.RGBA,
      1,
      1,
      0,
      gl.RGBA,
      gl.UNSIGNED_BYTE,
      new Uint8Array([16, 16, 20, 255]),
    )

    const uTime = gl.getUniformLocation(prog, 'uTime')
    const uRes = gl.getUniformLocation(prog, 'uResolution')
    const uInt = gl.getUniformLocation(prog, 'uInterference')
    const uRed = gl.getUniformLocation(prog, 'uReducedMotion')
    const aPos = gl.getAttribLocation(prog, 'aPos')

    let raf = 0
    const start = performance.now()
    const resize = () => {
      canvas.width = window.innerWidth
      canvas.height = window.innerHeight
      gl.viewport(0, 0, canvas.width, canvas.height)
    }
    resize()

    const tick = (now: number) => {
      raf = requestAnimationFrame(tick)
      gl.useProgram(prog)
      gl.bindBuffer(gl.ARRAY_BUFFER, buf)
      gl.enableVertexAttribArray(aPos)
      gl.vertexAttribPointer(aPos, 2, gl.FLOAT, false, 0, 0)
      gl.uniform1f(uTime, (now - start) * 0.001)
      gl.uniform2f(uRes, canvas.width, canvas.height)
      gl.uniform1f(uInt, interferenceRef.current ?? 0)
      gl.uniform1f(uRed, reducedMotion ? 1.0 : 0.0)
      gl.drawArrays(gl.TRIANGLE_STRIP, 0, 4)
    }
    window.addEventListener('resize', resize)
    raf = requestAnimationFrame(tick)

    return () => {
      cancelAnimationFrame(raf)
      window.removeEventListener('resize', resize)
      gl.deleteTexture(tex)
      gl.deleteBuffer(buf)
      gl.deleteProgram(prog)
      gl.deleteShader(vs)
      gl.deleteShader(fs)
    }
  }, [interferenceRef, isChromium, reducedMotion])

  return (
    <div className="relative h-dvh w-full overflow-hidden bg-[#020205] select-none">
      {/* Chromium Procedural Radial Bulge SVG Filter — calibrated for crystal-clear UI text (desktop) */}
      {useSvgBulge && bulgeMapUrl && (
        <svg className="pointer-events-none absolute h-0 w-0" aria-hidden="true">
          <defs>
            <filter
              id="crt-bulge-filter"
              x="-3%"
              y="-3%"
              width="106%"
              height="106%"
              colorInterpolationFilters="sRGB"
            >
              <feImage
                href={bulgeMapUrl}
                x="0%"
                y="0%"
                width="100%"
                height="100%"
                preserveAspectRatio="none"
                result="bulgeMap"
              />
              <feDisplacementMap
                in="SourceGraphic"
                in2="bulgeMap"
                scale={6.5}
                xChannelSelector="R"
                yChannelSelector="G"
              />
            </filter>
          </defs>
        </svg>
      )}

      {/* Main Curved CRT Viewport Container */}
      <div
        ref={frameRef}
        className="relative h-full w-full overflow-hidden rounded-[16px] sm:rounded-[30px] border-[4px] sm:border-[12px] border-[#0A0A0E]"
        style={{
          filter: useSvgBulge ? 'url(#crt-bulge-filter)' : undefined,
          transform: !useSvgBulge && !isMobileViewport ? 'translate3d(0, 0, 0) scale(1.008)' : undefined,
          boxShadow:
            'inset 0 0 70px rgba(0,0,0,0.8), inset 0 0 18px rgba(184,144,255,0.16)',
        }}
      >
        {/* Studio OS Library Content */}
        {children}

        {/* Safari / Firefox WebGL Lens Pass Layer */}
        {!isChromium && !reducedMotion && (
          <canvas
            ref={webglCanvasRef}
            aria-hidden="true"
            className="pointer-events-none absolute inset-0 z-30 h-full w-full opacity-25 mix-blend-screen"
          />
        )}

        {/* RGB Chromatic Aberration Edge Fringe */}
        <div
          ref={fringeRef}
          aria-hidden="true"
          className="pointer-events-none absolute inset-0 z-40 rounded-[16px] sm:rounded-[24px]"
          style={{
            boxShadow:
              'inset 2px 0 10px rgba(255, 68, 92, 0.14), inset -2px 0 10px rgba(74, 178, 255, 0.14)',
          }}
        />

        {/* Subtle Phosphor RGB Dot Mask + Scanlines */}
        <div
          aria-hidden="true"
          className="crt-scanlines pointer-events-none absolute inset-0 z-40 opacity-50"
        />

        {/* Rolling Horizontal Luminance Refresh Bar */}
        {!reducedMotion && (
          <div
            aria-hidden="true"
            className="anim-crt-refresh pointer-events-none absolute inset-x-0 top-0 z-40 h-28"
            style={{
              background:
                'linear-gradient(180deg, transparent 0%, rgba(184,144,255,0.045) 45%, rgba(255,255,255,0.05) 52%, transparent 100%)',
            }}
          />
        )}

        {/* Scroll-Triggered Analog Tube Static Canvas */}
        <canvas
          ref={staticCanvasRef}
          aria-hidden="true"
          className="pointer-events-none absolute inset-0 z-50 h-full w-full mix-blend-screen"
        />

        {/* Static Diagonal Upper-Right CRT Glass Glare */}
        <div
          aria-hidden="true"
          className="pointer-events-none absolute inset-0 z-50"
          style={{
            background:
              'linear-gradient(132deg, transparent 54%, rgba(255,255,255,0.045) 69%, rgba(255,255,255,0.012) 80%, transparent 88%)',
          }}
        />

        {/* Curved Glass Corner Vignette */}
        <div
          aria-hidden="true"
          className="pointer-events-none absolute inset-0 z-50"
          style={{
            background:
              'radial-gradient(ellipse 80% 78% at 50% 50%, transparent 62%, rgba(0,0,0,0.6) 100%)',
          }}
        />
      </div>
    </div>
  )
}
