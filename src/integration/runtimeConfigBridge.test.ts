import { setupTaskBlastRuntimeBridge } from './runtimeConfigBridge'

describe('runtimeConfigBridge', () => {
  beforeEach(() => {
    delete window.ReactNativeWebView
    delete window.onTaskBlastConfig
  })

  it('accepts window message events with json payload and sends ack', () => {
    const applyLanguage = vi.fn()
    const applyColorBlindMode = vi.fn()
    const postMessage = vi.fn()

    window.ReactNativeWebView = { postMessage }

    const teardown = setupTaskBlastRuntimeBridge({
      applyLanguage,
      applyColorBlindMode,
    })

    window.dispatchEvent(
      new MessageEvent('message', {
        data: JSON.stringify({
          type: 'runtimeConfig',
          gameId: 4,
          language: 'es',
          colorBlindMode: 'tritanopia',
          colorBlindModeValue: 2,
        }),
      }),
    )

    expect(applyLanguage).toHaveBeenCalledWith('es')
    expect(applyColorBlindMode).toHaveBeenCalledWith('tritanopia', 2)
    expect(postMessage).toHaveBeenCalledWith(
      JSON.stringify({
        type: 'runtimeConfigAck',
        received: 'runtimeConfig',
        gameId: 4,
      }),
    )

    teardown()
  })

  it('accepts window.onTaskBlastConfig object payload', () => {
    const applyLanguage = vi.fn()
    const applyColorBlindMode = vi.fn()

    const teardown = setupTaskBlastRuntimeBridge({
      applyLanguage,
      applyColorBlindMode,
    })

    window.onTaskBlastConfig?.({
      type: 'runtimeConfig',
      gameId: 4,
      language: 'fr',
      colorBlindMode: 'protanopia',
      colorBlindModeValue: 1,
    })

    expect(applyLanguage).toHaveBeenCalledWith('fr')
    expect(applyColorBlindMode).toHaveBeenCalledWith('protanopia', 1)

    teardown()
  })

  it('accepts taskblast runtime custom events and ignores wrong types', () => {
    const applyLanguage = vi.fn()
    const applyColorBlindMode = vi.fn()

    const teardown = setupTaskBlastRuntimeBridge({
      applyLanguage,
      applyColorBlindMode,
    })

    window.dispatchEvent(
      new CustomEvent('taskblast:runtime-config', {
        detail: {
          type: 'scoreUpdate',
        },
      }),
    )

    window.dispatchEvent(
      new CustomEvent('taskblast:runtime-config', {
        detail: {
          type: 'runtimeConfig',
          gameId: 4,
          language: 'de',
          colorBlindMode: 'deuteranopia',
          colorBlindModeValue: 0,
        },
      }),
    )

    expect(applyLanguage).toHaveBeenCalledTimes(1)
    expect(applyLanguage).toHaveBeenCalledWith('de')
    expect(applyColorBlindMode).toHaveBeenCalledWith('deuteranopia', 0)

    teardown()
  })
})
