import { createContext, type ReactNode, useContext, useEffect, useState } from 'react'
import type { Language } from '@/types/life'
import { isLanguage, readStoredValue, STORAGE_KEYS, writeStoredValue } from '@/utils/storage'
import { getLocale, TRANSLATIONS, type TranslationDictionary } from './translations'

interface LanguageContextValue {
  language: Language
  locale: string
  t: TranslationDictionary
  setLanguage: (nextLanguage: Language) => void
  toggleLanguage: () => void
}

const LanguageContext = createContext<LanguageContextValue | null>(null)

/** Provider เฉพาะสำหรับการจัดการภาษา (TH / EN) และซิงก์ค่ากับ <html lang> + localStorage */
export function LanguageProvider({ children }: { children: ReactNode }) {
  const [language, setLanguageState] = useState<Language>(() =>
    readStoredValue(STORAGE_KEYS.LANGUAGE, isLanguage, 'en'),
  )

  const t = TRANSLATIONS[language]
  const locale = getLocale(language)

  useEffect(() => {
    document.documentElement.lang = language
    document.title = t.app.title
    writeStoredValue(STORAGE_KEYS.LANGUAGE, language)
  }, [language, t.app.title])

  const setLanguage = (nextLanguage: Language) => {
    setLanguageState(nextLanguage)
  }

  const toggleLanguage = () => {
    setLanguageState((prev) => (prev === 'en' ? 'th' : 'en'))
  }

  return (
    <LanguageContext.Provider value={{ language, locale, t, setLanguage, toggleLanguage }}>
      {children}
    </LanguageContext.Provider>
  )
}

/** Hook สำหรับเข้าถึงภาษาและชุดคำแปลปัจจุบัน */
export function useLanguage(): LanguageContextValue {
  const context = useContext(LanguageContext)
  if (!context) {
    throw new Error('useLanguage must be used within a LanguageProvider.')
  }
  return context
}
