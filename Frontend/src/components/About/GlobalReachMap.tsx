import { useMemo, useState } from 'react'
import { soundEngine } from '../../audio/SoundEngine'
import { useLanguage } from '../../i18n/LanguageContext'

interface GlobalReachMapProps {
  reducedMotion: boolean
}

interface ClientNode {
  id: string
  city: string
  country: string
  lon: number
  lat: number
  hub: 'india' | 'srilanka'
  projects: string
  accent: string
  arcLift: number
}

// Accurate simplified landmass polygons in [longitude, latitude] for crisp uniform dot-matrix map
const LANDMASS_POLYGONS: Array<Array<[number, number]>> = [
  // North America
  [
    [-168, 66], [-156, 71], [-140, 70], [-126, 69], [-110, 68], [-94, 67],
    [-82, 62], [-78, 53], [-66, 59], [-55, 52], [-60, 46], [-70, 42],
    [-76, 35], [-81, 25], [-84, 30], [-90, 29], [-97, 26], [-96, 19],
    [-88, 21], [-83, 10], [-78, 8], [-85, 11], [-92, 15], [-105, 20],
    [-112, 31], [-117, 33], [-123, 39], [-125, 49], [-134, 57], [-152, 60],
    [-162, 56], [-166, 61],
  ],
  // Greenland
  [
    [-52, 60], [-42, 60], [-30, 68], [-18, 76], [-26, 82], [-46, 82],
    [-60, 77], [-56, 68],
  ],
  // South America
  [
    [-80, 9], [-72, 11], [-62, 10], [-50, 1], [-35, -6], [-38, -14],
    [-42, -23], [-52, -33], [-58, -38], [-65, -43], [-68, -54], [-74, -52],
    [-73, -40], [-71, -30], [-71, -18], [-81, -5], [-79, 2],
  ],
  // UK & Ireland
  [
    [-10, 52], [-6, 55], [-2, 58], [2, 52], [-5, 50],
  ],
  // Mainland Europe + Scandinavia
  [
    [-9, 37], [-9, 43], [-2, 44], [-4, 48], [2, 51], [8, 54],
    [5, 60], [11, 65], [18, 69], [28, 71], [32, 68], [26, 60],
    [30, 60], [38, 66], [56, 68], [60, 56], [48, 46], [40, 44],
    [30, 46], [28, 41], [23, 38], [18, 40], [14, 45], [8, 44],
    [3, 42], [-5, 36],
  ],
  // Africa
  [
    [-17, 15], [-13, 28], [-6, 36], [10, 37], [12, 33], [24, 32],
    [33, 31], [38, 22], [43, 12], [51, 11], [48, 4], [41, -2],
    [40, -14], [35, -24], [28, -33], [19, -35], [15, -26], [12, -16],
    [9, -4], [9, 4], [2, 6], [-8, 5], [-15, 11],
  ],
  // Madagascar
  [
    [44, -25], [47, -25], [50, -15], [48, -13], [44, -19],
  ],
  // Asia + Middle East + India + SE Asia
  [
    [27, 41], [36, 36], [35, 29], [43, 13], [52, 16], [59, 22],
    [56, 26], [49, 30], [58, 25], [67, 25], [70, 22], [73, 18],
    [77, 8], [80, 12], [85, 20], [90, 22], [96, 17], [98, 12],
    [101, 5], [104, 1], [104, 10], [109, 12], [108, 21], [116, 23],
    [122, 31], [120, 37], [126, 35], [129, 38], [134, 44], [141, 53],
    [156, 58], [164, 60], [176, 66], [160, 70], [132, 72], [104, 75],
    [74, 72], [60, 68], [58, 56], [46, 46], [41, 41],
  ],
  // Sri Lanka
  [
    [79.5, 9.8], [81.9, 8.2], [81.5, 6.0], [79.8, 6.1],
  ],
  // Japan
  [
    [130, 31], [135, 34], [141, 36], [145, 44], [140, 42], [136, 37], [130, 33],
  ],
  // Sumatra / Java / Borneo (SE Asia)
  [
    [96, 5], [105, -6], [114, -8], [103, -2],
  ],
  [
    [109, 1], [118, 5], [117, -3], [111, -3],
  ],
  // Australia
  [
    [114, -22], [122, -17], [131, -12], [137, -14], [143, -11], [147, -19],
    [153, -27], [150, -37], [140, -38], [131, -32], [115, -34], [113, -26],
  ],
  // New Zealand
  [
    [167, -46], [173, -41], [178, -37], [174, -36], [171, -43],
  ],
]

const HUB_INDIA = { lon: 77.41, lat: 23.26 } // Bhopal, Madhya Pradesh, India
const HUB_SRILANKA = { lon: 80.7, lat: 6.9 } // Colombo, Sri Lanka

const CLIENT_NODES: ClientNode[] = [
  {
    id: 'sf',
    city: 'San Francisco',
    country: 'USA',
    lon: -122.4,
    lat: 37.7,
    hub: 'india',
    projects: 'SaaS & AI Agents',
    accent: '#7B9EFF',
    arcLift: 112,
  },
  {
    id: 'ny',
    city: 'New York',
    country: 'USA',
    lon: -74.0,
    lat: 40.7,
    hub: 'srilanka',
    projects: 'FinTech & Web Apps',
    accent: '#5A2FC4',
    arcLift: 98,
  },
  {
    id: 'london',
    city: 'London',
    country: 'United Kingdom',
    lon: -0.1,
    lat: 51.5,
    hub: 'india',
    projects: 'Custom ERPs & Web',
    accent: '#7B9EFF',
    arcLift: 78,
  },
  {
    id: 'berlin',
    city: 'Berlin',
    country: 'Germany',
    lon: 13.4,
    lat: 52.5,
    hub: 'srilanka',
    projects: 'Data & Automation',
    accent: '#B890FF',
    arcLift: 86,
  },
  {
    id: 'dubai',
    city: 'Dubai',
    country: 'UAE',
    lon: 55.3,
    lat: 25.2,
    hub: 'india',
    projects: 'Mobile Apps & AI',
    accent: '#5EEAD4',
    arcLift: 44,
  },
  {
    id: 'singapore',
    city: 'Singapore',
    country: 'Singapore',
    lon: 103.8,
    lat: 1.35,
    hub: 'srilanka',
    projects: 'Commerce & Portals',
    accent: '#FF786F',
    arcLift: 36,
  },
  {
    id: 'tokyo',
    city: 'Tokyo',
    country: 'Japan',
    lon: 139.7,
    lat: 35.7,
    hub: 'india',
    projects: 'ML & Product UI',
    accent: '#7B9EFF',
    arcLift: 68,
  },
  {
    id: 'sydney',
    city: 'Sydney',
    country: 'Australia',
    lon: 151.2,
    lat: -33.9,
    hub: 'srilanka',
    projects: 'Cloud & Mobile',
    accent: '#B890FF',
    arcLift: 74,
  },
]

const MAP_W = 1000
const MAP_H = 470

function project(lon: number, lat: number): [number, number] {
  const x = ((lon + 175) / 360) * MAP_W
  const y = ((82 - lat) / 145) * MAP_H
  return [x, y]
}

function pointInPolygon(x: number, y: number, poly: Array<[number, number]>): boolean {
  let inside = false
  for (let i = 0, j = poly.length - 1; i < poly.length; j = i++) {
    const xi = poly[i][0]
    const yi = poly[i][1]
    const xj = poly[j][0]
    const yj = poly[j][1]
    const intersect =
      yi > y !== yj > y && x < ((xj - xi) * (y - yi)) / (yj - yi + 1e-9) + xi
    if (intersect) inside = !inside
  }
  return inside
}

function buildArcPath(
  x1: number,
  y1: number,
  x2: number,
  y2: number,
  lift: number,
): string {
  const mx = (x1 + x2) * 0.5
  const my = Math.min(y1, y2) - lift
  return `M ${x1.toFixed(1)} ${y1.toFixed(1)} Q ${mx.toFixed(1)} ${my.toFixed(1)} ${x2.toFixed(1)} ${y2.toFixed(1)}`
}

export function GlobalReachMap({ reducedMotion }: GlobalReachMapProps) {
  const [activeId, setActiveId] = useState<string | null>(null)
  const { isHi, t } = useLanguage()

  // Generate crisp uniform dot matrix matching all landmasses
  const dots = useMemo(() => {
    const result: Array<[number, number]> = []
    const stepX = 11.2
    const stepY = 11.2

    for (let py = 12; py < MAP_H - 12; py += stepY) {
      for (let px = 12; px < MAP_W - 12; px += stepX) {
        const lon = (px / MAP_W) * 360 - 175
        const lat = 82 - (py / MAP_H) * 145
        for (const poly of LANDMASS_POLYGONS) {
          if (pointInPolygon(lon, lat, poly)) {
            result.push([px, py])
            break
          }
        }
      }
    }
    return result
  }, [])

  const [inX, inY] = project(HUB_INDIA.lon, HUB_INDIA.lat)
  const [lkX, lkY] = project(HUB_SRILANKA.lon, HUB_SRILANKA.lat)

  const activeNode = CLIENT_NODES.find((n) => n.id === activeId) ?? null

  return (
    <section className="relative w-full bg-white text-[#09090B] px-4 sm:px-10 py-16 sm:py-32 border-b border-black/10 overflow-hidden">
      {/* Soft top gradient wash matching crisp editorial tone */}
      <div
        aria-hidden="true"
        className="pointer-events-none absolute top-0 inset-x-0 h-28 bg-gradient-to-b from-[#5A2FC4]/[0.05] to-transparent"
      />

      <div className="relative z-10 max-w-6xl mx-auto">
        {/* Centered Header (matching reference composition) */}
        <div className="text-center max-w-3xl mx-auto mb-8 sm:mb-14">
          <div className="inline-flex items-center gap-2 font-mono text-xs sm:text-[13px] font-semibold text-[#5A2FC4] tracking-wide mb-3 sm:mb-4">
            <span>{t('Built in Sri Lanka', 'श्रीलंका में शुरू')}</span>
            <span className="text-zinc-300">×</span>
            <span>{t('Now in Bhopal, India', 'अब भोपाल, भारत में')}</span>
          </div>

          <h2 className="text-3xl sm:text-5xl lg:text-6xl font-semibold tracking-[-0.04em] leading-[1.1] text-[#09090B]">
            {isHi ? (
              <>
                कोलंबो और भोपाल से,
                <br className="hidden sm:inline" /> पूरी दुनिया की टीमों के लिए।
              </>
            ) : (
              <>
                From Colombo &amp; Bhopal, for
                <br className="hidden sm:inline" /> teams around the world.
              </>
            )}
          </h2>

          <p className="mt-5 text-base sm:text-lg text-zinc-500 leading-relaxed max-w-2xl mx-auto">
            {isHi ? (
              <>
                हमारे इंजीनियर कोलंबो और नई{' '}
                <strong className="font-semibold text-zinc-800">भोपाल, भारत</strong> शाखा से{' '}
                <strong className="font-semibold text-zinc-800">10+ देशों</strong> के क्लाइंट्स के
                साथ काम करते हैं — <strong className="font-semibold text-zinc-800">100+ IT प्रोजेक्ट्स</strong>{' '}
                की भरोसेमंद डिलीवरी के साथ।
              </>
            ) : (
              <>
                Our engineers collaborate from Colombo and our new{' '}
                <strong className="font-semibold text-zinc-800">Bhopal, India</strong> branch alongside
                founders across <strong className="font-semibold text-zinc-800">10+ countries</strong> —
                shipping <strong className="font-semibold text-zinc-800">100+ IT projects</strong> with
                the same standards and dedicated team from first workshop to live operations.
              </>
            )}
          </p>
        </div>

        {/* Interactive Dotted World Map SVG */}
        <div className="relative w-full max-w-5xl mx-auto">
          <svg
            viewBox={`0 0 ${MAP_W} ${MAP_H}`}
            className="w-full h-auto block select-none overflow-visible"
            role="img"
            aria-label="Global reach map showing NutzyCraft hubs in Sri Lanka and India connected to clients across 10+ countries"
          >
            <defs>
              <linearGradient id="hubBridge" x1="0%" y1="0%" x2="0%" y2="100%">
                <stop offset="0%" stopColor="#5EEAD4" />
                <stop offset="100%" stopColor="#5A2FC4" />
              </linearGradient>
            </defs>

            {/* 1. Uniform Dotted World Map */}
            <g fill="#D4D4DB">
              {dots.map(([x, y], i) => (
                <circle key={i} cx={x} cy={y} r={1.85} />
              ))}
            </g>

            {/* 2. Glowing Bridge Connecting India & Sri Lanka Hubs */}
            <path
              d={`M ${inX} ${inY} Q ${(inX + lkX) / 2 + 12} ${(inY + lkY) / 2} ${lkX} ${lkY}`}
              fill="none"
              stroke="url(#hubBridge)"
              strokeWidth={2.2}
              strokeDasharray="4 3"
            />

            {/* 3. Animated Flight / Signal Arcs from India & Sri Lanka to 10+ Countries */}
            {CLIENT_NODES.map((node, idx) => {
              const [tx, ty] = project(node.lon, node.lat)
              const [sx, sy] = node.hub === 'india' ? [inX, inY] : [lkX, lkY]
              const pathD = buildArcPath(sx, sy, tx, ty, node.arcLift)
              const isHighlighted = activeId === null || activeId === node.id

              return (
                <g
                  key={node.id}
                  onMouseEnter={() => {
                    setActiveId(node.id)
                    soundEngine.playHoverTick()
                  }}
                  onMouseLeave={() => setActiveId(null)}
                  onClick={() => {
                    soundEngine.playHoverTick()
                    setActiveId((prev) => (prev === node.id ? null : node.id))
                  }}
                  className="cursor-pointer"
                >
                  {/* Base curved connection line */}
                  <path
                    d={pathD}
                    fill="none"
                    stroke={activeId === node.id ? '#5A2FC4' : '#7B9EFF'}
                    strokeWidth={activeId === node.id ? 2 : 1.15}
                    strokeOpacity={isHighlighted ? 0.72 : 0.22}
                    className="transition-all duration-300"
                  />

                  {/* Traveling live signal pulse dot along the curved arc */}
                  {!reducedMotion && (
                    <circle
                      r={activeId === node.id ? 3.5 : 2.3}
                      fill={node.accent}
                      opacity={isHighlighted ? 0.95 : 0.25}
                    >
                      <animateMotion
                        dur={`${3.4 + (idx % 4) * 0.75}s`}
                        begin={`${idx * 0.4}s`}
                        repeatCount="indefinite"
                        path={pathD}
                      />
                    </circle>
                  )}

                  {/* Destination Country Node */}
                  <circle
                    cx={tx}
                    cy={ty}
                    r={activeId === node.id ? 10 : 6}
                    fill={node.accent}
                    fillOpacity={activeId === node.id ? 0.24 : 0.12}
                    className="transition-all duration-300"
                  />
                  <circle
                    cx={tx}
                    cy={ty}
                    r={activeId === node.id ? 4.5 : 3.2}
                    fill={activeId === node.id ? '#5A2FC4' : node.accent}
                    stroke="#FFFFFF"
                    strokeWidth={1.2}
                  />
                </g>
              )
            })}

            {/* 4. ORIGIN HUB 1: INDIA (Crisp Circular Tricolor Medallion) */}
            <g transform={`translate(${inX}, ${inY})`}>
              {!reducedMotion && (
                <circle r={19} fill="#5EEAD4" fillOpacity={0.22}>
                  <animate
                    attributeName="r"
                    values="14;25;14"
                    dur="2.8s"
                    repeatCount="indefinite"
                  />
                  <animate
                    attributeName="fill-opacity"
                    values="0.32;0.02;0.32"
                    dur="2.8s"
                    repeatCount="indefinite"
                  />
                </circle>
              )}
              <circle r={13} fill="#FFFFFF" stroke="#09090B" strokeWidth={1.6} />
              <clipPath id="inFlagClip">
                <circle r={10.8} />
              </clipPath>
              <g clipPath="url(#inFlagClip)">
                <rect x={-12} y={-11} width={24} height={7.4} fill="#FF9933" />
                <rect x={-12} y={-3.6} width={24} height={7.2} fill="#FFFFFF" />
                <rect x={-12} y={3.6} width={24} height={7.4} fill="#138808" />
                <circle r={2.5} fill="none" stroke="#1D4ED8" strokeWidth={0.9} />
              </g>
              <text
                x={18}
                y={-2}
                className="fill-[#09090B] text-[12px] font-semibold"
                style={{ fontFamily: 'Geist, sans-serif' }}
              >
                Bhopal, India
              </text>
              <text
                x={18}
                y={10}
                className="fill-[#5A2FC4] text-[9px] font-medium uppercase"
                style={{ fontFamily: 'Geist Mono, monospace' }}
              >
                INDIA BRANCH
              </text>
            </g>

            {/* 5. ORIGIN HUB 2: SRI LANKA (Crisp Circular Medallion) */}
            <g transform={`translate(${lkX}, ${lkY})`}>
              {!reducedMotion && (
                <circle r={18} fill="#FF786F" fillOpacity={0.2}>
                  <animate
                    attributeName="r"
                    values="14;23;14"
                    dur="3.2s"
                    repeatCount="indefinite"
                  />
                  <animate
                    attributeName="fill-opacity"
                    values="0.28;0.02;0.28"
                    dur="3.2s"
                    repeatCount="indefinite"
                  />
                </circle>
              )}
              <circle r={13} fill="#FFFFFF" stroke="#09090B" strokeWidth={1.6} />
              <clipPath id="lkFlagClip">
                <circle r={10.8} />
              </clipPath>
              <g clipPath="url(#lkFlagClip)">
                <rect x={-12} y={-11} width={24} height={22} fill="#F5B700" />
                <rect x={-9.5} y={-8.5} width={3.8} height={17} fill="#006A4E" />
                <rect x={-5.7} y={-8.5} width={3.8} height={17} fill="#EB7400" />
                <rect x={-0.6} y={-8.5} width={10.5} height={17} fill="#8D153A" />
                <circle cx={4.6} cy={0} r={2.6} fill="#F5B700" />
              </g>
              <text
                x={0}
                y={26}
                textAnchor="middle"
                className="fill-[#09090B] text-[12px] font-semibold"
                style={{ fontFamily: 'Geist, sans-serif' }}
              >
                Sri Lanka HQ
              </text>
            </g>
          </svg>

          {/* Interactive Country Pill Strip + Active Hover Callout */}
          <div className="mt-6 flex flex-col sm:flex-row items-center justify-between gap-4 border-t border-black/10 pt-5">
            <div className="flex flex-wrap items-center justify-center sm:justify-start gap-1.5">
              {CLIENT_NODES.map((node) => {
                const selected = activeId === node.id
                return (
                  <button
                    key={node.id}
                    type="button"
                    onMouseEnter={() => setActiveId(node.id)}
                    onMouseLeave={() => setActiveId(null)}
                    onClick={() => setActiveId(selected ? null : node.id)}
                    className={`px-2.5 py-1 rounded-full font-mono text-[10px] uppercase tracking-wider border transition-all cursor-pointer ${
                      selected
                        ? 'bg-[#09090B] text-white border-black'
                        : 'bg-[#F8F7F5] text-zinc-600 border-black/10 hover:border-black/40'
                    }`}
                  >
                    {node.country}
                  </button>
                )
              })}
              <span className="px-2.5 py-1 rounded-full bg-[#5EEAD4]/35 text-black font-mono text-[10px] font-semibold uppercase tracking-wider">
                + More Regions
              </span>
            </div>

            <div className="font-mono text-[11px] text-zinc-600 min-h-[20px]">
              {activeNode ? (
                <span>
                  <strong className="text-black">{activeNode.city}</strong> ·{' '}
                  <span className="text-[#5A2FC4]">{activeNode.projects}</span>
                </span>
              ) : (
                <span>100+ PROJECTS · 10+ COUNTRIES · IST / UTC+5:30</span>
              )}
            </div>
          </div>
        </div>
      </div>
    </section>
  )
}
