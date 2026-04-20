import { tokens } from './tokens'

import type { ColorBlindMode } from '../integration/runtimeConfig'

const COLOR_BLIND_PRESETS: Record<ColorBlindMode, string[]> = {
  none: [tokens.color.accent, tokens.color.accentStrong, tokens.color.success, tokens.color.danger],
  deuteranopia: ['#5ec8ff', '#83dcff', '#e7bf4f', '#ff7f7f'],
  protanopia: ['#63ccff', '#95e0ff', '#f2c75f', '#ff8ba3'],
  tritanopia: ['#57e2a9', '#82f0c4', '#f6c46b', '#ff7a95'],
}

const clampIntensity = (value: number): number => Math.max(0, Math.min(3, Math.floor(value)))

const toAlpha = (value: number): string => (value / 100).toFixed(2)

export const applyColorBlindMode = (mode: ColorBlindMode, value: number): void => {
  const root = document.documentElement
  const intensity = clampIntensity(value)
  const [accent, accentStrong, success, danger] = COLOR_BLIND_PRESETS[mode]
  const outlineAlpha = 30 + intensity * 8

  root.dataset.colorblindMode = mode
  root.dataset.colorblindStrength = String(intensity)

  root.style.setProperty('--accent', accent)
  root.style.setProperty('--accent-strong', accentStrong)
  root.style.setProperty('--success', success)
  root.style.setProperty('--danger', danger)
  root.style.setProperty('--cb-outline-alpha', toAlpha(outlineAlpha))
}
