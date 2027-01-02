import { useEffect, useState } from 'react'
import {
  Search,
  Monitor,
  Sparkles,
  Volume2,
  VolumeX,
  ArrowRight,
  Compass,
  X,
  Flame,
  Coffee,
} from 'lucide-react'
import { STUDIO_WORKS } from '../data/works'
import { soundEngine } from '../audio/SoundEngine'
import { openEasterEggVault, triggerIndianEasterEgg } from './IndiaEasterEggs'
import { useLanguage } from '../i18n/LanguageContext'

interface CommandPaletteProps {
  isOpen: boolean
  onClose: () => void
  onNavigate: (selector: string) => void
  onOpenWork: (workIndex: number) => void
  onStartProject: (scope?: string) => void
  muted: boolean
  onToggleMute: () => void
}

export function CommandPalette({
  isOpen,
  onClose,
  onNavigate,
  onOpenWork,
  onStartProject,
  muted,
  onToggleMute,
}: CommandPaletteProps) {
  const [query, setQuery] = useState('')
  const { isHi, toggleLang } = useLanguage()

  useEffect(() => {
    if (!isOpen) {
      setQuery('')
      return
    }
    const onKey = (e: KeyboardEvent) => {
      if (e.key === 'Escape') onClose()
    }
    window.addEventListener('keydown', onKey)
    return () => window.removeEventListener('keydown', onKey)
  }, [isOpen, onClose])

  if (!isOpen) return null

  const q = query.trim().toLowerCase()

  const quickActions = [
    {
      label: 'Start a New IT Project Brief (INR / USD)',
      meta: 'ACTION',
      color: '#5EEAD4',
      icon: Sparkles,
      run: () => {
        onClose()
        onStartProject()
      },
    },
    {
      label: 'Enter Curved CRT Library Exhibition',
      meta: 'CRT',
      color: '#B890FF',
      icon: Monitor,
      run: () => {
        onClose()
        soundEngine.playDiveSweep()
        onOpenWork(0)
      },
    },
    {
      label: 'Jump to Visual Brand & 3D Mascot Showcase',
      meta: 'SECTION',
      color: '#FF786F',
      icon: Compass,
      run: () => {
        onClose()
        onNavigate('#brand')
      },
    },
    {
      label: 'Jump to Services & Capabilities',
      meta: 'SECTION',
      color: '#7B9EFF',
      icon: Compass,
      run: () => {
        onClose()
        onNavigate('#capabilities')
      },
    },
    {
      label: 'Jump to India & Global Pricing Plans',
      meta: 'SECTION',
      color: '#B890FF',
      icon: Compass,
      run: () => {
        onClose()
        onNavigate('#pricing')
      },
    },
    {
      label: muted ? 'Unmute Procedural Web Audio Synth' : 'Mute Procedural Web Audio Synth',
      meta: 'AUDIO',
      color: '#5EEAD4',
      icon: muted ? Volume2 : VolumeX,
      run: () => {
        onToggleMute()
      },
    },
    {
      label: isHi ? 'Switch Language to English (EN)' : 'भाषा बदलें: हिन्दी (Hindi Mode)',
      meta: 'LANG',
      color: '#FF9933',
      icon: Sparkles,
      run: () => {
        toggleLang()
        onClose()
      },
    },
    {
      label: 'Trigger Diwali Rangoli Sparklers (Secret)',
      meta: 'EASTER EGG',
      color: '#FF9933',
      icon: Flame,
      run: () => {
        onClose()
        triggerIndianEasterEgg('diwali')
      },
    },
    {
      label: 'Pour Bhopal Cutting Chai Fuel (Secret)',
      meta: 'EASTER EGG',
      color: '#F59E0B',
      icon: Coffee,
      run: () => {
        onClose()
        triggerIndianEasterEgg('chai')
      },
    },
    {
      label: 'Open All 5 Hidden Indian Easter Eggs Vault',
      meta: 'SECRETS',
      color: '#B890FF',
      icon: Sparkles,
      run: () => {
        onClose()
        openEasterEggVault()
      },
    },
  ].filter((a) => !q || a.label.toLowerCase().includes(q) || a.meta.toLowerCase().includes(q))

  const matchingWorks = STUDIO_WORKS.map((w, index) => ({ work: w, index })).filter(
    ({ work }) =>
      !q ||
      work.title.toLowerCase().includes(q) ||
      work.category.toLowerCase().includes(q) ||
      work.tagline.toLowerCase().includes(q),
  )

  return (
    <div
      onClick={onClose}
      className="fixed inset-0 z-[120] flex items-start justify-center pt-[12vh] px-4 bg-black/65 backdrop-blur-md"
    >
      <div
        onClick={(e) => e.stopPropagation()}
        className="w-full max-w-xl rounded-2xl bg-[#0B0B0E] text-[#F3F1EC] border border-white/15 shadow-[0_32px_90px_rgba(0,0,0,0.75)] overflow-hidden"
      >
        {/* Search Input Row */}
        <div className="flex items-center gap-3 px-4 py-3.5 border-b border-white/10">
          <Search className="h-4 w-4 text-[#5EEAD4] shrink-0" />
          <input
            autoFocus
            type="text"
            value={query}
            onChange={(e) => setQuery(e.target.value)}
            placeholder="Search NutzyCraft India works, services, pricing..."
            className="flex-1 min-w-0 bg-transparent text-base sm:text-sm text-white placeholder:text-zinc-500 focus:outline-none"
          />
          <button
            type="button"
            onClick={onClose}
            className="flex h-7 w-7 items-center justify-center rounded-lg border border-white/10 text-zinc-400 hover:text-white cursor-pointer"
          >
            <X className="h-3.5 w-3.5" />
          </button>
        </div>

        <div className="max-h-[60vh] overflow-y-auto p-2.5 space-y-4">
          {/* Quick Actions */}
          {quickActions.length > 0 && (
            <div>
              <div className="px-2.5 py-1 font-mono text-[10px] uppercase tracking-widest text-zinc-500">
                STUDIO COMMANDS
              </div>
              <div className="space-y-0.5 mt-1">
                {quickActions.map((item) => {
                  const Icon = item.icon
                  return (
                    <button
                      key={item.label}
                      type="button"
                      onClick={() => {
                        soundEngine.playKeyClack()
                        item.run()
                      }}
                      className="w-full flex items-center justify-between gap-3 px-3 py-2.5 rounded-xl hover:bg-white/[0.07] text-left transition-colors cursor-pointer group"
                    >
                      <div className="flex items-center gap-3">
                        <span
                          className="flex h-7 w-7 items-center justify-center rounded-lg text-black"
                          style={{ backgroundColor: item.color }}
                        >
                          <Icon className="h-3.5 w-3.5" />
                        </span>
                        <span className="text-sm text-zinc-100 group-hover:text-white">
                          {item.label}
                        </span>
                      </div>
                      <span className="font-mono text-[9px] uppercase tracking-widest text-zinc-500">
                        {item.meta}
                      </span>
                    </button>
                  )
                })}
              </div>
            </div>
          )}

          {/* Direct Jump to CRT Library Works */}
          {matchingWorks.length > 0 && (
            <div>
              <div className="px-2.5 py-1 font-mono text-[10px] uppercase tracking-widest text-zinc-500">
                CRT ARCHIVE WORKS ({matchingWorks.length})
              </div>
              <div className="space-y-0.5 mt-1">
                {matchingWorks.map(({ work, index }) => (
                  <button
                    key={work.id}
                    type="button"
                    onClick={() => {
                      onClose()
                      soundEngine.playDiveSweep()
                      onOpenWork(index)
                    }}
                    className="w-full flex items-center justify-between gap-3 px-3 py-2 rounded-xl hover:bg-white/[0.07] text-left transition-colors cursor-pointer group"
                  >
                    <div className="flex items-center gap-3">
                      <span
                        className="font-mono text-xs font-semibold"
                        style={{ color: work.accent }}
                      >
                        {work.index}
                      </span>
                      <div>
                        <div className="text-sm font-medium text-zinc-100">
                          {work.title}
                        </div>
                        <div className="font-mono text-[10px] text-zinc-500">
                          {work.category} · {work.tagline}
                        </div>
                      </div>
                    </div>
                    <ArrowRight className="h-3.5 w-3.5 text-zinc-500 group-hover:text-[#5EEAD4] group-hover:translate-x-0.5 transition-all" />
                  </button>
                ))}
              </div>
            </div>
          )}
        </div>

        {/* Bottom Command Footer */}
        <div className="flex items-center justify-between px-4 py-2.5 border-t border-white/10 bg-black/50 font-mono text-[10px] text-zinc-500">
          <span>NUTZYCRAFT INDIA · QUICK LAUNCHER</span>
          <span>ESC TO CLOSE</span>
        </div>
      </div>
    </div>
  )
}
