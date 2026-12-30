import type {
  CompletedAttempt,
  StrokeVisualType,
  WritingMode,
  WritingStage,
} from '../../types/domain.types'

export interface CharacterStrokeData {
  strokes: string[]
  medians: number[][][]
  radStrokes?: number[]
}

export interface StrokeResult {
  strokeIndex: number
  isCorrect: boolean
  isBackwards: boolean
  mistakesOnStroke: number
  totalMistakes: number
  strokesRemaining: number
  hintsUsed: number
  durationMs: number
}

export interface EngineThemeColors {
  strokeColor: string
  outlineColor: string
  drawingColor: string
  highlightColor: string
  radicalColor?: string | null
}

export interface StrokeQuizOptions {
  stage: WritingStage
  writingMode: WritingMode
  strokeType: StrokeVisualType
  tolerancePercent: number
  showHintAfterMisses: number
  startStrokeNum?: number
  colors: EngineThemeColors
  onStroke: (result: StrokeResult) => void
  onAutoHint?: (strokeIndex: number) => void
  onComplete: (summary: { character: string; totalMistakes: number }) => void
}

export interface StrokeEngine {
  loadCharacter(character: string): Promise<CharacterStrokeData>
  animateCharacter(): Promise<void>
  animateStroke(strokeIndex: number): Promise<void>
  animateStrokeLoop(strokeIndex: number): void
  stopLoopAnimation(): void
  startQuiz(options: StrokeQuizOptions): void
  showOutline(): void
  hideOutline(): void
  showCharacter(): void
  hideCharacter(): void
  showHint(strokeIndex?: number): void
  resize(size: number): void
  updateColors(colors: EngineThemeColors, strokeType: StrokeVisualType, writingMode: WritingMode): void
  reset(options?: StrokeQuizOptions): void
  destroy(): void
}

/**
 * Maps UI tolerance slider (0..100, default 50) to Hanzi Writer leniency.
 * 0% -> 0.55 (strict), 50% -> 1.0 (balanced), 100% -> 1.65 (loose).
 */
export function mapToleranceToLeniency(tolerancePercent: number): number {
  const clamped = Math.max(0, Math.min(100, tolerancePercent))
  if (clamped <= 50) {
    return Number((0.55 + (clamped / 50) * 0.45).toFixed(2))
  }
  return Number((1.0 + ((clamped - 50) / 50) * 0.65).toFixed(2))
}

/**
 * T31: In Pen Only mode, only stylus/pen pointer events are accepted.
 */
export function isPointerAllowed(pointerType: string, penOnly: boolean): boolean {
  if (!penOnly) return true
  return pointerType === 'pen'
}

/**
 * Computes summary metrics while excluding pending/unconfirmed attempts (DOMAIN.md / T24).
 */
export function computeSessionSummary(
  attempts: CompletedAttempt[],
  elapsedMs: number,
): {
  correct: number
  incorrect: number
  totalItems: number
  totalAttempts: number
  accuracyPercent: number
  elapsedSeconds: number
} {
  const finalized = attempts.filter((a) => a.grade === 'correct' || a.grade === 'incorrect')
  const correct = finalized.filter((a) => a.grade === 'correct').length
  const incorrect = finalized.filter((a) => a.grade === 'incorrect').length
  const totalItems = new Set(finalized.map((a) => a.itemId)).size
  const totalAttempts = finalized.length
  const accuracyPercent = totalAttempts === 0 ? 0 : Math.round((correct / totalAttempts) * 100)
  return {
    correct,
    incorrect,
    totalItems,
    totalAttempts,
    accuracyPercent,
    elapsedSeconds: Math.max(0, Math.round(elapsedMs / 1000)),
  }
}

export const STAGE_ORDER: WritingStage[] = ['trace', 'outline', 'memory']

export function getNextStage(current: WritingStage): WritingStage | null {
  const idx = STAGE_ORDER.indexOf(current)
  if (idx < 0 || idx >= STAGE_ORDER.length - 1) return null
  return STAGE_ORDER[idx + 1]
}
