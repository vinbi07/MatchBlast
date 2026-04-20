import type { SupportedLanguage } from '../localization/translations'
import type { ColorBlindMode, RuntimeConfigPayload } from './runtimeConfig'
import { normalizeRuntimeConfig, parseRuntimeInput } from './runtimeConfig'

export interface RuntimeConfigBridgeHandlers {
  applyLanguage: (language: SupportedLanguage) => void
  applyColorBlindMode: (mode: ColorBlindMode, value: number) => void
}

const sendRuntimeConfigAck = (config: RuntimeConfigPayload): void => {
  if (typeof window.ReactNativeWebView?.postMessage !== 'function') {
    return
  }

  window.ReactNativeWebView.postMessage(
    JSON.stringify({
      type: 'runtimeConfigAck',
      received: 'runtimeConfig',
      gameId: config.gameId,
    }),
  )
}

const applyRuntimeConfig = (
  config: RuntimeConfigPayload,
  handlers: RuntimeConfigBridgeHandlers,
): void => {
  handlers.applyLanguage(config.language)
  handlers.applyColorBlindMode(config.colorBlindMode, config.colorBlindModeValue)
  sendRuntimeConfigAck(config)
}

const tryAcceptRuntimeConfig = (
  input: unknown,
  handlers: RuntimeConfigBridgeHandlers,
): RuntimeConfigPayload | null => {
  const parsed = parseRuntimeInput(input)
  const normalized = normalizeRuntimeConfig(parsed)

  if (!normalized) {
    return null
  }

  applyRuntimeConfig(normalized, handlers)
  return normalized
}

export const setupTaskBlastRuntimeBridge = (
  handlers: RuntimeConfigBridgeHandlers,
): (() => void) => {
  const onMessage = (event: MessageEvent): void => {
    tryAcceptRuntimeConfig(event.data, handlers)
  }

  const onRuntimeEvent = (event: Event): void => {
    const customEvent = event as CustomEvent
    tryAcceptRuntimeConfig(customEvent.detail, handlers)
  }

  const previousOnTaskBlastConfig = window.onTaskBlastConfig

  const onTaskBlastConfig = (config: unknown): void => {
    tryAcceptRuntimeConfig(config, handlers)
  }

  window.addEventListener('message', onMessage)
  window.addEventListener('taskblast:runtime-config', onRuntimeEvent)
  window.onTaskBlastConfig = onTaskBlastConfig

  return () => {
    window.removeEventListener('message', onMessage)
    window.removeEventListener('taskblast:runtime-config', onRuntimeEvent)

    if (window.onTaskBlastConfig === onTaskBlastConfig) {
      if (previousOnTaskBlastConfig) {
        window.onTaskBlastConfig = previousOnTaskBlastConfig
      } else {
        delete window.onTaskBlastConfig
      }
    }
  }
}

declare global {
  interface Window {
    onTaskBlastConfig?: (config: unknown) => void
    applyGameLanguage?: (language: SupportedLanguage) => SupportedLanguage
    applyColorBlindMode?: (mode: ColorBlindMode, value: number) => void
    ReactNativeWebView?: {
      postMessage: (payload: string) => void
    }
  }
}
