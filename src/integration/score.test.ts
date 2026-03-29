import {
  applyScoreDelta,
  BASE_MATCH_POINTS,
  calculateMatchPoints,
  calculateMistakePenalty,
  MISTAKE_PENALTY,
} from './score'

describe('score engine', () => {
  it('rewards fast and streaked matches deterministically', () => {
    const fastStreaked = calculateMatchPoints(4, 320)
    const slowStarter = calculateMatchPoints(1, 3000)

    expect(fastStreaked).toBeGreaterThan(BASE_MATCH_POINTS)
    expect(fastStreaked).toBeGreaterThan(slowStarter)
  })

  it('applies mistake penalties and clamps score at zero', () => {
    expect(calculateMistakePenalty()).toBe(MISTAKE_PENALTY)
    expect(applyScoreDelta(30, -100)).toBe(0)
    expect(applyScoreDelta(200, -35)).toBe(165)
  })
})
