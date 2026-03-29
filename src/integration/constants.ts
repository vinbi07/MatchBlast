import { DIFFICULTY_CONFIGS, type Difficulty } from './gameEngine'

export const DEFAULT_DIFFICULTY: Difficulty = 'easy'
export const DIFFICULTIES = Object.values(DIFFICULTY_CONFIGS)
export const TUTORIAL_STORAGE_KEY = 'matchblast.tutorial.dismissed'
