export const sanitizeNonNegativeInt = (value: unknown): number => {
  const numericValue = typeof value === 'number' ? value : Number(value)

  if (!Number.isFinite(numericValue)) {
    return 0
  }

  return Math.max(0, Math.floor(numericValue))
}
