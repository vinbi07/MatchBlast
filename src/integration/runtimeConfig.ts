import { normalizeLanguage, type SupportedLanguage } from '../localization/languageStore'

export const ALLOWED_COLOR_MODES = ['none', 'deuteranopia', 'protanopia', 'tritanopia'] as const

export type ColorBlindMode = (typeof ALLOWED_COLOR_MODES)[number]

export interface RuntimeConfigPayload {
  type: 'runtimeConfig'
  version: number
  gameId: number
  language: SupportedLanguage
  colorBlindMode: ColorBlindMode
  colorBlindModeValue: number
}

export const parseRuntimeInput = (data: unknown): Record<string, unknown> | null => {
  if (typeof data === 'object' && data !== null) {
    return data as Record<string, unknown>
  }

  if (typeof data === 'string') {
    try {
      const parsed = JSON.parse(data)
      return typeof parsed === 'object' && parsed !== null
        ? (parsed as Record<string, unknown>)
        : null
    } catch {
      return null
    }
  }

  return null
}

const normalizeColorBlindMode = (value: unknown): ColorBlindMode => {
  const rawMode = String(value ?? '').trim().toLowerCase()
  return ALLOWED_COLOR_MODES.includes(rawMode as ColorBlindMode)
    ? (rawMode as ColorBlindMode)
    : 'none'
}

const normalizeColorBlindModeValue = (value: unknown): number => {
  const numeric = Number(value)

  if (!Number.isFinite(numeric)) {
    return 0
  }

  return Math.min(3, Math.max(0, Math.floor(numeric)))
}

const normalizeNumericField = (value: unknown, fallback: number): number => {
  const numeric = Number(value)
  return Number.isFinite(numeric) ? numeric : fallback
}

export const normalizeRuntimeConfig = (payload: unknown): RuntimeConfigPayload | null => {
  if (!payload || typeof payload !== 'object') {
    return null
  }

  const candidate = payload as Record<string, unknown>

  if (candidate.type !== 'runtimeConfig') {
    return null
  }

  return {
    type: 'runtimeConfig',
    version: normalizeNumericField(candidate.version, 1),
    gameId: normalizeNumericField(candidate.gameId, 0),
    language: normalizeLanguage(candidate.language),
    colorBlindMode: normalizeColorBlindMode(candidate.colorBlindMode),
    colorBlindModeValue: normalizeColorBlindModeValue(candidate.colorBlindModeValue),
  }
}
