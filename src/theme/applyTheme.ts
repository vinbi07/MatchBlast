import { tokens } from './tokens'

export const applyThemeTokens = (): void => {
  const root = document.documentElement

  root.style.setProperty('--bg-base', tokens.color.bgBase)
  root.style.setProperty('--bg-deep', tokens.color.bgDeep)
  root.style.setProperty('--panel', tokens.color.panel)
  root.style.setProperty('--panel-raised', tokens.color.panelRaised)
  root.style.setProperty('--panel-stroke', tokens.color.panelStroke)
  root.style.setProperty('--text-primary', tokens.color.textPrimary)
  root.style.setProperty('--text-muted', tokens.color.textMuted)
  root.style.setProperty('--accent', tokens.color.accent)
  root.style.setProperty('--accent-strong', tokens.color.accentStrong)
  root.style.setProperty('--success', tokens.color.success)
  root.style.setProperty('--danger', tokens.color.danger)
  root.style.setProperty('--warning', tokens.color.warning)
  root.style.setProperty('--cb-outline-alpha', '0.30')

  root.style.setProperty('--space-xs', tokens.spacing.xs)
  root.style.setProperty('--space-sm', tokens.spacing.sm)
  root.style.setProperty('--space-md', tokens.spacing.md)
  root.style.setProperty('--space-lg', tokens.spacing.lg)
  root.style.setProperty('--space-xl', tokens.spacing.xl)
  root.style.setProperty('--space-xxl', tokens.spacing.xxl)

  root.style.setProperty('--radius-sm', tokens.radii.sm)
  root.style.setProperty('--radius-md', tokens.radii.md)
  root.style.setProperty('--radius-lg', tokens.radii.lg)

  root.style.setProperty('--font-display', tokens.typography.display)
  root.style.setProperty('--font-body', tokens.typography.body)
  root.style.setProperty('--font-mono', tokens.typography.mono)
}
