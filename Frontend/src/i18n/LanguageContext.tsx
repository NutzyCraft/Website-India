import {
  createContext,
  useCallback,
  useContext,
  useEffect,
  useMemo,
  useState,
  type ReactNode,
} from 'react'
import { soundEngine } from '../audio/SoundEngine'

export type AppLanguage = 'en' | 'hi'

interface LanguageContextValue {
  lang: AppLanguage
  isHi: boolean
  setLang: (next: AppLanguage) => void
  toggleLang: () => void
  /** Concise inline bilingual helper: t('English', 'हिन्दी') */
  t: (en: string, hi: string) => string
}

const STORAGE_KEY = 'nutzycraft_lang'

const LanguageContext = createContext<LanguageContextValue>({
  lang: 'en',
  isHi: false,
  setLang: () => {},
  toggleLang: () => {},
  t: (en) => en,
})

function readInitialLanguage(): AppLanguage {
  if (typeof window === 'undefined') return 'en'
  try {
    const saved = window.localStorage.getItem(STORAGE_KEY)
    if (saved === 'hi' || saved === 'en') return saved
  } catch {
    // ignore storage restrictions
  }
  return 'en'
}

export function LanguageProvider({ children }: { children: ReactNode }) {
  const [lang, setLangState] = useState<AppLanguage>(readInitialLanguage)

  useEffect(() => {
    document.documentElement.lang = lang
    try {
      window.localStorage.setItem(STORAGE_KEY, lang)
    } catch {
      // ignore
    }
  }, [lang])

  const setLang = useCallback((next: AppLanguage) => {
    soundEngine.playHoverTick()
    setLangState(next)
  }, [])

  const toggleLang = useCallback(() => {
    soundEngine.playKeyClack()
    setLangState((prev) => (prev === 'en' ? 'hi' : 'en'))
  }, [])

  const t = useCallback(
    (en: string, hi: string) => (lang === 'hi' ? hi : en),
    [lang],
  )

  const value = useMemo(
    () => ({
      lang,
      isHi: lang === 'hi',
      setLang,
      toggleLang,
      t,
    }),
    [lang, setLang, toggleLang, t],
  )

  return (
    <LanguageContext.Provider value={value}>{children}</LanguageContext.Provider>
  )
}

export function useLanguage() {
  return useContext(LanguageContext)
}
