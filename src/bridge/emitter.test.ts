import { emitBridgeEvent } from './emitter'

describe('emitBridgeEvent', () => {
  it('sanitizes numeric fields and posts to ReactNativeWebView when available', () => {
    const postMessage = vi.fn()
    window.ReactNativeWebView = { postMessage }

    const payload = emitBridgeEvent('scoreUpdate', {
      score: -42,
      level: Number.NaN,
      elapsedTimeMs: 1450.7,
      mistakes: -4,
      status: 'playing',
    })

    expect(payload.score).toBe(0)
    expect(payload.rocks).toBe(0)
    expect(payload.level).toBe(0)
    expect(payload.elapsedTimeMs).toBe(1450)
    expect(payload.mistakes).toBe(0)
    expect(payload.source).toBe('matchBlast')
    expect(postMessage).toHaveBeenCalledTimes(1)

    delete window.ReactNativeWebView
  })

  it('falls back to parent.postMessage in browser context', () => {
    const parentSpy = vi.spyOn(window.parent, 'postMessage')

    emitBridgeEvent('sessionEnd', {
      score: 500,
      level: 2,
      elapsedTimeMs: 3000,
      mistakes: 1,
      status: 'won',
    })

    expect(parentSpy).toHaveBeenCalledTimes(1)
    expect(parentSpy).toHaveBeenCalledWith(expect.any(String), '*')
  })

  it('sends rocks as 10% of score', () => {
    const payload = emitBridgeEvent('scoreUpdate', {
      score: 987,
      level: 3,
      elapsedTimeMs: 2500,
      mistakes: 2,
      status: 'playing',
    })

    expect(payload.score).toBe(987)
    expect(payload.rocks).toBe(98)
  })
})
