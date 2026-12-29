import { STAGE_ORDER } from '../stroke-engine/strokeEngine.types'
import type { SessionMode, WritingMode, WritingStage } from '../../types/domain.types'

/**
 * Real study session rules (PR3 C1).
 * Keeps Demo flexible for QA while enforcing strict progression in real learning.
 */
export function getInitialStageForMode(mode: SessionMode): WritingStage {
  if (mode === 'practice' || mode === 'review' || mode === 'endless') return 'memory'
  return 'trace'
}

export function shouldShowStageDots(mode: SessionMode): boolean {
  return mode === 'tutorial' || mode === 'learn' || mode === 'demo'
}

export function canJumpToStage(args: {
  sessionMode: SessionMode
  targetStage: WritingStage
  maxReachedStage: WritingStage
}): boolean {
  if (args.sessionMode === 'demo') return true
  if (args.sessionMode === 'practice' || args.sessionMode === 'review' || args.sessionMode === 'endless') {
    return false
  }
  const targetIdx = STAGE_ORDER.indexOf(args.targetStage)
  const maxIdx = STAGE_ORDER.indexOf(args.maxReachedStage)
  return targetIdx >= 0 && targetIdx <= maxIdx
}

export function shouldAutoAdvanceStageOnComplete(args: {
  sessionMode: SessionMode
  stage: WritingStage
  writingMode: WritingMode
}): boolean {
  if (args.writingMode === 'selfCheck') return false
  if (
    args.sessionMode === 'demo' ||
    args.sessionMode === 'practice' ||
    args.sessionMode === 'review' ||
    args.sessionMode === 'endless'
  ) {
    return false
  }
  return args.stage === 'trace' || args.stage === 'outline'
}

export function getAllowedWritingModes(
  sessionMode: SessionMode,
  stage: WritingStage,
): WritingMode[] {
  if (sessionMode === 'demo') {
    return ['guidedNeat', 'guidedInk', 'selfCheck']
  }
  if (
    sessionMode === 'practice' ||
    sessionMode === 'review' ||
    sessionMode === 'endless' ||
    stage === 'memory'
  ) {
    return ['guidedNeat', 'guidedInk', 'selfCheck']
  }
  return ['guidedNeat', 'guidedInk']
}

export function nextStageIndex(current: WritingStage): WritingStage | null {
  const idx = STAGE_ORDER.indexOf(current)
  if (idx < 0 || idx >= STAGE_ORDER.length - 1) return null
  return STAGE_ORDER[idx + 1]
}
