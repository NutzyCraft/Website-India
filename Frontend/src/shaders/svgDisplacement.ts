/**
 * Generates a procedural radial barrel-bulge displacement map data URL
 * for Chromium's SVG <feDisplacementMap> CRT lens distortion filter,
 * plus browser engine detection for automatic Safari/Firefox WebGL fallback.
 */

export function isChromiumEngine(): boolean {
  if (typeof navigator === 'undefined') return false
  const ua = navigator.userAgent
  const isChromeLike =
    /Chrome|Chromium|Edg|OPR|Brave/i.test(ua) && !/Firefox|FxiOS/i.test(ua)
  const isSafariOnly = /Safari/i.test(ua) && !isChromeLike
  return isChromeLike && !isSafariOnly
}

let cachedDisplacementUrl: string | null = null

export function createRadialBulgeMapUrl(size = 256, strength = 0.24): string {
  if (cachedDisplacementUrl) return cachedDisplacementUrl
  if (typeof document === 'undefined') return ''

  const canvas = document.createElement('canvas')
  canvas.width = size
  canvas.height = size
  const ctx = canvas.getContext('2d')
  if (!ctx) return ''

  const img = ctx.createImageData(size, size)
  const data = img.data

  for (let y = 0; y < size; y++) {
    for (let x = 0; x < size; x++) {
      const nx = (x / (size - 1)) * 2 - 1
      const ny = (y / (size - 1)) * 2 - 1
      const r2 = nx * nx + ny * ny

      // Barrel bulge offset: pushes edges gently outward radially
      const factor = r2 * strength
      const dx = -nx * factor
      const dy = -ny * factor

      // Encode [-1, 1] displacement into [0, 255] R and G channels (128 = zero shift)
      const r = Math.max(0, Math.min(255, Math.round((dx * 0.5 + 0.5) * 255)))
      const g = Math.max(0, Math.min(255, Math.round((dy * 0.5 + 0.5) * 255)))

      const idx = (y * size + x) * 4
      data[idx] = r
      data[idx + 1] = g
      data[idx + 2] = 128
      data[idx + 3] = 255
    }
  }

  ctx.putImageData(img, 0, 0)
  cachedDisplacementUrl = canvas.toDataURL('image/png')
  return cachedDisplacementUrl
}
