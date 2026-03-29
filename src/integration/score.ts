export const BASE_MATCH_POINTS = 120
export const MAX_SPEED_BONUS = 60
export const MAX_STREAK_BONUS = 80
export const MISTAKE_PENALTY = 35

export const clampScore = (value: number): number => Math.max(0, Math.floor(value))

export const calculateMatchPoints = (streak: number, decisionTimeMs: number): number => {
  const safeStreak = Math.max(1, Math.floor(streak))
  const safeDecision = Math.max(0, Math.floor(decisionTimeMs))
  const speedBonus = Math.max(0, MAX_SPEED_BONUS - Math.floor(safeDecision / 100))
  const streakBonus = Math.min(MAX_STREAK_BONUS, (safeStreak - 1) * 15)

  return BASE_MATCH_POINTS + speedBonus + streakBonus
}

export const calculateMistakePenalty = (): number => MISTAKE_PENALTY

export const applyScoreDelta = (currentScore: number, delta: number): number =>
  clampScore(currentScore + delta)
