import type { BridgeEventType, BridgeMetrics, BridgePayload } from './types'
import { sanitizeNonNegativeInt } from './sanitizers'

const createPayload = (type: BridgeEventType, metrics: BridgeMetrics): BridgePayload => ({
  type,
  score: sanitizeNonNegativeInt(metrics.score),
  level: sanitizeNonNegativeInt(metrics.level),
  elapsedTimeMs: sanitizeNonNegativeInt(metrics.elapsedTimeMs),
  mistakes: sanitizeNonNegativeInt(metrics.mistakes),
  source: 'matchBlast',
  status: metrics.status,
  ts: sanitizeNonNegativeInt(Date.now()),
})

export const emitBridgeEvent = (type: BridgeEventType, metrics: BridgeMetrics): BridgePayload => {
  const payload = createPayload(type, metrics)
  const jsonPayload = JSON.stringify(payload)

  if (window.ReactNativeWebView?.postMessage) {
    window.ReactNativeWebView.postMessage(jsonPayload)
  } else {
    window.parent?.postMessage(jsonPayload, '*')
  }

  return payload
}

declare global {
  interface Window {
    ReactNativeWebView?: {
      postMessage: (payload: string) => void
    }
  }
}
