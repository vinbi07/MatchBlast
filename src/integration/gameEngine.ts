export type Difficulty = 'easy' | 'medium' | 'hard'

export interface DifficultyConfig {
  key: Difficulty
  label: string
  rows: number
  cols: number
  pairCount: number
  maxMistakes: number
}

export interface GameCardModel {
  id: number
  pairKey: string
  icon: string
  isRevealed: boolean
  isMatched: boolean
}

const ICON_POOL = [
  '✦',
  '⬢',
  '⬡',
  '◎',
  '◉',
  '✶',
  '⟁',
  '⬣',
  '✹',
  '◈',
  '⌬',
  '✧',
  '❖',
  '⬟',
  '⟡',
  '◍',
  '⬤',
  '✺',
  '❂',
  '▣',
]

export const DIFFICULTY_CONFIGS: Record<Difficulty, DifficultyConfig> = {
  easy: {
    key: 'easy',
    label: 'Cadet',
    rows: 4,
    cols: 4,
    pairCount: 8,
    maxMistakes: 12,
  },
  medium: {
    key: 'medium',
    label: 'Pilot',
    rows: 4,
    cols: 5,
    pairCount: 10,
    maxMistakes: 10,
  },
  hard: {
    key: 'hard',
    label: 'Commander',
    rows: 4,
    cols: 6,
    pairCount: 12,
    maxMistakes: 8,
  },
}

const seededRandom = (seed: number): (() => number) => {
  let state = Math.abs(seed) + 1

  return () => {
    state = (state * 48271) % 2147483647
    return (state - 1) / 2147483646
  }
}

const shuffle = <T>(source: T[], seed: number): T[] => {
  const rand = seededRandom(seed)
  const items = [...source]

  for (let i = items.length - 1; i > 0; i -= 1) {
    const j = Math.floor(rand() * (i + 1))
    ;[items[i], items[j]] = [items[j], items[i]]
  }

  return items
}

export const createShuffledCards = (difficulty: Difficulty, level: number): GameCardModel[] => {
  const config = DIFFICULTY_CONFIGS[difficulty]
  const offset = (Math.max(1, level) - 1) % (ICON_POOL.length - config.pairCount)
  const symbols = ICON_POOL.slice(offset, offset + config.pairCount)

  const pairs = symbols.flatMap((icon, pairIndex) => [
    {
      pairKey: `p-${pairIndex}`,
      icon,
    },
    {
      pairKey: `p-${pairIndex}`,
      icon,
    },
  ])

  return shuffle(pairs, level * 97 + config.pairCount).map((pair, id) => ({
    id,
    pairKey: pair.pairKey,
    icon: pair.icon,
    isRevealed: false,
    isMatched: false,
  }))
}
