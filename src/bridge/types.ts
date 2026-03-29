export type BridgeEventType = 'scoreUpdate' | 'sessionEnd'
export type GameStatus = 'playing' | 'won' | 'lost'

export interface BridgePayload {
  type: BridgeEventType
  score: number
  rocks: number
  level: number
  elapsedTimeMs: number
  mistakes: number
  source: 'matchBlast'
  status: GameStatus
  ts: number
}

export interface BridgeMetrics {
  score: number
  level: number
  elapsedTimeMs: number
  mistakes: number
  status: GameStatus
}
