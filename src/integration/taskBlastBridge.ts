import { emitBridgeEvent } from '../bridge/emitter'
import type { BridgeMetrics, BridgePayload } from '../bridge/types'

export class TaskBlastBridge {
  private sessionClosed = false

  public resetSession(): void {
    this.sessionClosed = false
  }

  public emitScoreUpdate(metrics: BridgeMetrics): BridgePayload {
    return emitBridgeEvent('scoreUpdate', {
      ...metrics,
      status: metrics.status === 'playing' ? 'playing' : metrics.status,
    })
  }

  public emitSessionEnd(metrics: BridgeMetrics): BridgePayload | null {
    if (this.sessionClosed) {
      return null
    }

    this.sessionClosed = true
    return emitBridgeEvent('sessionEnd', metrics)
  }
}
