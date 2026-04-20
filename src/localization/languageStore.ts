import { useSyncExternalStore } from 'react'

import { SUPPORTED_LANGUAGES, TRANSLATIONS, type SupportedLanguage, type TranslationKey } from './translations'

const DEFAULT_LANGUAGE: SupportedLanguage = 'en'

const listeners = new Set<() => void>()
let currentLanguage: SupportedLanguage = DEFAULT_LANGUAGE

const languageSet = new Set<string>(SUPPORTED_LANGUAGES)

export const normalizeLanguage = (value: unknown): SupportedLanguage => {
  const raw = String(value ?? '').trim().toLowerCase()
  return languageSet.has(raw) ? (raw as SupportedLanguage) : DEFAULT_LANGUAGE
}

const emitChange = (): void => {
  listeners.forEach((listener) => listener())
}

export const getCurrentLanguage = (): SupportedLanguage => currentLanguage

export const applyGameLanguage = (value: unknown): SupportedLanguage => {
  const normalized = normalizeLanguage(value)

  if (normalized !== currentLanguage) {
    currentLanguage = normalized
    emitChange()
  }

  document.documentElement.lang = normalized
  return normalized
}

const subscribe = (listener: () => void): (() => void) => {
  listeners.add(listener)
  return () => {
    listeners.delete(listener)
  }
}

const replaceTemplateTokens = (
  template: string,
  placeholders: Record<string, string | number> | undefined,
): string => {
  if (!placeholders) {
    return template
  }

  return Object.entries(placeholders).reduce(
    (result, [key, value]) => result.replaceAll(`{${key}}`, String(value)),
    template,
  )
}

export const translate = (
  key: TranslationKey,
  placeholders?: Record<string, string | number>,
): string => {
  const languageMap = TRANSLATIONS[currentLanguage] ?? TRANSLATIONS.en
  return replaceTemplateTokens(languageMap[key], placeholders)
}

export interface LocalizationApi {
  language: SupportedLanguage
  t: (key: TranslationKey, placeholders?: Record<string, string | number>) => string
}

export const useLocalization = (): LocalizationApi => {
  const language = useSyncExternalStore(subscribe, getCurrentLanguage, getCurrentLanguage)

  return {
    language,
    t: translate,
  }
}
