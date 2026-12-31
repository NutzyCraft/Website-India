/**
 * Refined modern Indian architectural SVG motifs for NutzyCraft India:
 * - Subtle Jaali / Lotus-Star geometric screen corner patterns
 * - Crisp 3-color Tiranga hairline accent
 * - Minimal geometric Lotus crest icon
 */

export function TirangaHairline({ className = 'w-10 h-[2px]' }: { className?: string }) {
  return (
    <span
      aria-hidden="true"
      className={`inline-flex overflow-hidden rounded-full shrink-0 ${className}`}
    >
      <span className="flex-1 bg-[#FF9933]" />
      <span className="flex-1 bg-white" />
      <span className="flex-1 bg-[#138808]" />
    </span>
  )
}

export function LotusGlyph({ className = 'h-4 w-4' }: { className?: string }) {
  return (
    <svg
      viewBox="0 0 24 24"
      fill="none"
      aria-hidden="true"
      className={className}
    >
      <path
        d="M12 3.5C10.2 6.8 9.6 10.2 12 14.5C14.4 10.2 13.8 6.8 12 3.5Z"
        stroke="currentColor"
        strokeWidth="1.5"
        strokeLinejoin="round"
      />
      <path
        d="M12 14.5C8.6 13.2 6.2 10.8 5 7.5C7.9 8.2 10.3 10.4 12 14.5Z"
        stroke="currentColor"
        strokeWidth="1.5"
        strokeLinejoin="round"
      />
      <path
        d="M12 14.5C15.4 13.2 17.8 10.8 19 7.5C16.1 8.2 13.7 10.4 12 14.5Z"
        stroke="currentColor"
        strokeWidth="1.5"
        strokeLinejoin="round"
      />
      <path
        d="M12 14.5C7.6 15.2 4.4 14.5 2.5 12.2C5.2 11.8 8.6 12.8 12 14.5Z"
        stroke="currentColor"
        strokeWidth="1.4"
        strokeLinejoin="round"
      />
      <path
        d="M12 14.5C16.4 15.2 19.6 14.5 21.5 12.2C18.8 11.8 15.4 12.8 12 14.5Z"
        stroke="currentColor"
        strokeWidth="1.4"
        strokeLinejoin="round"
      />
      <path
        d="M7 18.5H17"
        stroke="currentColor"
        strokeWidth="1.5"
        strokeLinecap="round"
      />
    </svg>
  )
}

/**
 * Delicate Rajasthani / Bhopal architectural Jaali mandala lattice
 * Rendered at ultra-low opacity as a refined spatial watermark (0% runtime CPU).
 */
export function JaaliLatticeOverlay({
  dark = false,
  className = '',
}: {
  dark?: boolean
  className?: string
}) {
  const stroke = dark ? 'rgba(243,241,236,0.08)' : 'rgba(15,15,20,0.055)'
  const accent = dark ? 'rgba(255,153,51,0.12)' : 'rgba(90,47,196,0.075)'

  return (
    <svg
      aria-hidden="true"
      viewBox="0 0 240 240"
      fill="none"
      className={`pointer-events-none select-none ${className}`}
    >
      {/* Concentric geometric mandala rings */}
      <circle cx="120" cy="120" r="108" stroke={stroke} strokeWidth="1" strokeDasharray="4 6" />
      <circle cx="120" cy="120" r="82" stroke={stroke} strokeWidth="1" />
      <circle cx="120" cy="120" r="54" stroke={accent} strokeWidth="1" />
      <circle cx="120" cy="120" r="24" stroke={stroke} strokeWidth="1" />

      {/* 8-point Indian architectural star (Ashtalakshmi star polygon) */}
      <polygon
        points="120,24 146,94 216,120 146,146 120,216 94,146 24,120 94,94"
        stroke={stroke}
        strokeWidth="1"
      />
      <polygon
        points="52,52 120,82 188,52 158,120 188,188 120,158 52,188 82,120"
        stroke={accent}
        strokeWidth="0.9"
      />

      {/* Delicate petal arcs around outer ring */}
      {Array.from({ length: 12 }).map((_, i) => {
        const angle = (i * 30 * Math.PI) / 180
        const x1 = 120 + Math.cos(angle) * 54
        const y1 = 120 + Math.sin(angle) * 54
        const x2 = 120 + Math.cos(angle) * 108
        const y2 = 120 + Math.sin(angle) * 108
        return (
          <line
            key={i}
            x1={x1.toFixed(1)}
            y1={y1.toFixed(1)}
            x2={x2.toFixed(1)}
            y2={y2.toFixed(1)}
            stroke={stroke}
            strokeWidth="0.8"
          />
        )
      })}
    </svg>
  )
}

/**
 * Architectural Indian Toran / Scallop Geometric Border Strip
 */
export function IndianToranDivider({ dark = true }: { dark?: boolean }) {
  const stroke = dark ? 'rgba(255,255,255,0.14)' : 'rgba(9,9,11,0.12)'
  const dot = dark ? '#FF9933' : '#5A2FC4'
  return (
    <div
      aria-hidden="true"
      className="w-full overflow-hidden flex items-center justify-center opacity-85"
    >
      <svg
        viewBox="0 0 1200 22"
        preserveAspectRatio="none"
        className="w-full h-[18px]"
        fill="none"
      >
        <path
          d="M0 4 H1200"
          stroke={stroke}
          strokeWidth="1"
        />
        {Array.from({ length: 24 }).map((_, i) => {
          const x = i * 50
          return (
            <g key={i}>
              <path
                d={`M${x} 4 Q${x + 25} 20 ${x + 50} 4`}
                stroke={stroke}
                strokeWidth="1"
              />
              <circle
                cx={x + 25}
                cy="15"
                r="1.7"
                fill={i % 3 === 0 ? dot : i % 3 === 1 ? '#5EEAD4' : '#B890FF'}
                opacity="0.7"
              />
            </g>
          )
        })}
      </svg>
    </div>
  )
}
