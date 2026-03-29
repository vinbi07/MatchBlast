import { TaskBlastBridge } from './taskBlastBridge'
import { emitBridgeEvent } from '../bridge/emitter'

vi.mock('../bridge/emitter', () => ({
  emitBridgeEvent: vi.fn(() => ({})),
}))

describe('TaskBlastBridge', () => {
  beforeEach(() => {
    vi.clearAllMocks()
  })

  it('emits sessionEnd once per run', () => {
    const bridge = new TaskBlastBridge()

    bridge.emitSessionEnd({
      score: 400,
      level: 1,
      elapsedTimeMs: 2200,
      mistakes: 2,
      status: 'won',
    })

    bridge.emitSessionEnd({
      score: 410,
      level: 1,
      elapsedTimeMs: 2300,
      mistakes: 2,
      status: 'won',
    })

    const mockedEmit = vi.mocked(emitBridgeEvent)
    expect(mockedEmit).toHaveBeenCalledTimes(1)
    expect(mockedEmit).toHaveBeenCalledWith(
      'sessionEnd',
      expect.objectContaining({
        score: 400,
      }),
    )
  })

  it('allows next run to emit sessionEnd again after reset', () => {
    const bridge = new TaskBlastBridge()

    bridge.emitSessionEnd({
      score: 200,
      level: 1,
      elapsedTimeMs: 1000,
      mistakes: 1,
      status: 'lost',
    })
    bridge.resetSession()
    bridge.emitSessionEnd({
      score: 260,
      level: 2,
      elapsedTimeMs: 1500,
      mistakes: 0,
      status: 'won',
    })

    const mockedEmit = vi.mocked(emitBridgeEvent)
    expect(mockedEmit).toHaveBeenCalledTimes(2)
  })
})
