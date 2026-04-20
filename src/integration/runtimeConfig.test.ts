import {
  normalizeRuntimeConfig,
  parseRuntimeInput,
  type RuntimeConfigPayload,
} from './runtimeConfig'

describe('runtimeConfig normalization', () => {
  it('parses json string payloads', () => {
    const parsed = parseRuntimeInput(
      JSON.stringify({
        type: 'runtimeConfig',
        language: 'es',
      }),
    )

    expect(parsed).toEqual({
      type: 'runtimeConfig',
      language: 'es',
    })
  })

  it('returns null for invalid json strings', () => {
    expect(parseRuntimeInput('{oops')).toBeNull()
  })

  it('rejects payloads with non-runtimeConfig type', () => {
    expect(
      normalizeRuntimeConfig({
        type: 'scoreUpdate',
      }),
    ).toBeNull()
  })

  it('normalizes language, colorblind mode, and value', () => {
    const normalized = normalizeRuntimeConfig({
      type: 'runtimeConfig',
      version: '2',
      gameId: '4',
      language: 'JA',
      colorBlindMode: 'deuteranopia',
      colorBlindModeValue: 8.6,
    }) as RuntimeConfigPayload

    expect(normalized).toEqual({
      type: 'runtimeConfig',
      version: 2,
      gameId: 4,
      language: 'ja',
      colorBlindMode: 'deuteranopia',
      colorBlindModeValue: 3,
    })
  })

  it('falls back to defaults for unsupported values', () => {
    const normalized = normalizeRuntimeConfig({
      type: 'runtimeConfig',
      language: 'it',
      colorBlindMode: 'unknown',
      colorBlindModeValue: Number.NaN,
    }) as RuntimeConfigPayload

    expect(normalized.language).toBe('en')
    expect(normalized.colorBlindMode).toBe('none')
    expect(normalized.colorBlindModeValue).toBe(0)
  })
})
