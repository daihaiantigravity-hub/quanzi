import type {
  GradeVerdict,
  InputEvidence,
  InteractionPhase,
  RevealState,
  SessionMode,
  WritingMode,
  WritingStage,
} from '../../types/domain.types'

/** Minimum path displacement in normalized [0..1000] board space (0.5% of board edge). */
export const MIN_INK_DISPLACEMENT = 5

export interface InteractionState {
  sessionMode: SessionMode
  stage: WritingStage
  writingMode: WritingMode
  attemptId: string
  phase: InteractionPhase
  reveal: RevealState
  acceptedInkCount: number
  engineCompleted: boolean
  mistakeCount: number
  hintCount: number
  usedReveal: boolean
  generation: number
}

export interface CreateInteractionParams {
  sessionMode: SessionMode
  stage: WritingStage
  writingMode: WritingMode
  attemptId: string
  usedReveal?: boolean
  mistakeCount?: number
  hintCount?: number
  generation?: number
}

export function createInitialInteractionState(
  params: CreateInteractionParams,
): InteractionState {
  return {
    sessionMode: params.sessionMode,
    stage: params.stage,
    writingMode: params.writingMode,
    attemptId: params.attemptId,
    phase: 'drawing',
    reveal: 'none',
    acceptedInkCount: 0,
    engineCompleted: false,
    mistakeCount: params.mistakeCount ?? 0,
    hintCount: params.hintCount ?? 0,
    usedReveal: params.usedReveal ?? false,
    generation: params.generation ?? 0,
  }
}

/**
 * Validates whether a finished user stroke counts as real ink in self-check mode.
 * Requires pointerup of primary pointer and path displacement >= 0.5% of board edge.
 */
export function isInkStrokeValid(
  points: ReadonlyArray<{ x: number; y: number }>,
  eventType: 'pointerup' | 'pointercancel' | 'lostpointercapture',
  isPrimary: boolean,
): boolean {
  if (eventType !== 'pointerup' || !isPrimary || points.length < 2) {
    return false
  }
  let totalDist = 0
  for (let i = 1; i < points.length; i += 1) {
    const dx = points[i].x - points[i - 1].x
    const dy = points[i].y - points[i - 1].y
    totalDist += Math.hypot(dx, dy)
    if (totalDist >= MIN_INK_DISPLACEMENT) {
      return true
    }
  }
  return false
}

export function canRevealOrCheck(state: InteractionState): {
  canCheck: boolean
  canReveal: boolean
} {
  const isSelfCheck = state.writingMode === 'selfCheck'
  const notCommitting = state.phase !== 'committing' && state.phase !== 'complete'
  return {
    canCheck: isSelfCheck && state.acceptedInkCount > 0 && notCommitting,
    canReveal: notCommitting,
  }
}

export type CommitGuardResult =
  | { allowed: true }
  | {
      allowed: false
      reason: 'attempt_mismatch' | 'already_committing' | 'missing_evidence' | 'invalid_phase'
    }

/**
 * Shared guard for UI click, Enter key, auto-advance, and repository boundary (PR1 A1).
 * Never rely solely on button `disabled` attributes!
 */
export function canCommitGrade(args: {
  state: InteractionState
  attemptId: string
  verdict: GradeVerdict
  engineCompleted: boolean
}): CommitGuardResult {
  const { state, attemptId, verdict, engineCompleted } = args

  if (attemptId !== state.attemptId) {
    return { allowed: false, reason: 'attempt_mismatch' }
  }
  if (state.phase === 'committing' || state.phase === 'complete') {
    return { allowed: false, reason: 'already_committing' }
  }
  // "Không nhớ" (forgot) is explicitly permitted without ink and never records 'correct'
  if (verdict === 'forgot') {
    return { allowed: true }
  }

  if (state.writingMode === 'selfCheck') {
    if (state.acceptedInkCount <= 0) {
      return { allowed: false, reason: 'missing_evidence' }
    }
    if (state.phase !== 'comparing') {
      return { allowed: false, reason: 'invalid_phase' }
    }
    return { allowed: true }
  }

  // Guided modes (guidedNeat / guidedInk) require full engine completion
  if (!engineCompleted && !state.engineCompleted) {
    return { allowed: false, reason: 'missing_evidence' }
  }
  return { allowed: true }
}

export function deriveInputEvidence(
  state: InteractionState,
  engineCompleted: boolean,
): InputEvidence {
  if (state.writingMode === 'selfCheck') {
    return state.acceptedInkCount > 0 ? 'self_check_ink' : 'none'
  }
  return engineCompleted || state.engineCompleted ? 'engine_complete' : 'none'
}

export interface BoardDisplayState {
  showOutlineLayer: boolean
  showAnimateGuide: boolean
  revealButtonLabelKey: 'writing.tools.showAll' | 'writing.tools.hideAll'
  showCheckButton: boolean
  checkButtonEnabled: boolean
  showGradeButtons: boolean
  showCheckmarkBadge: boolean
  hideAnswerInChrome: boolean
}

/**
 * Single source of truth computing BOTH rendered guide layer and button labels (PR1 A2).
 * Fixes Q05 (label/layer desync after reload) and Q09/Q10 (blank self-check checkmark/Check bug).
 */
export function selectBoardDisplayState(state: InteractionState): BoardDisplayState {
  const isSelfCheck = state.writingMode === 'selfCheck'
  const isMemory = state.stage === 'memory'
  const isComparing = state.phase === 'comparing'

  // Temporary reveal layer is driven strictly by `reveal` + `stage` + `writingMode`
  const baseOutlineVisible = !isSelfCheck && (state.stage === 'trace' || state.stage === 'outline')
  const showOutlineLayer =
    state.reveal === 'full' || (isSelfCheck && isComparing) || baseOutlineVisible

  const showAnimateGuide = !isSelfCheck && state.stage === 'trace' && !state.engineCompleted
  const hasEvidence = isSelfCheck ? state.acceptedInkCount > 0 : state.engineCompleted

  // Never show checkmark badge or grade buttons unless real evidence exists AND comparing/complete!
  const showGradeButtons =
      state.sessionMode !== 'tutorial' &&
      state.sessionMode !== 'learn' &&
    hasEvidence &&
    (isSelfCheck
      ? isComparing
      : state.engineCompleted &&
        (isMemory ||
          state.sessionMode === 'practice' ||
          state.sessionMode === 'review' ||
          state.sessionMode === 'endless' ||
          state.sessionMode === 'demo'))

  const showCheckmarkBadge = !isSelfCheck && state.engineCompleted

  const hideAnswerInChrome =
    isMemory && state.reveal !== 'full' && !isComparing && !state.engineCompleted

  return {
    showOutlineLayer,
    showAnimateGuide,
    revealButtonLabelKey: showOutlineLayer ? 'writing.tools.hideAll' : 'writing.tools.showAll',
    showCheckButton: isSelfCheck,
    checkButtonEnabled: isSelfCheck && state.acceptedInkCount > 0 && state.phase === 'drawing',
    showGradeButtons,
    showCheckmarkBadge,
    hideAnswerInChrome,
  }
}

/**
 * Handles writing mode change (PR1 A3).
 * Asks confirmation if ink/progress exists on the active glyph; preserves recorded mistakes/hints/usedReveal.
 */
export function transitionOnModeChange(
  state: InteractionState,
  nextMode: WritingMode,
  confirmed: boolean,
): { needsConfirm: boolean; nextState: InteractionState } {
  if (state.writingMode === nextMode) {
    return { needsConfirm: false, nextState: state }
  }
  const hasDirtyWork = state.acceptedInkCount > 0 || state.engineCompleted
  if (hasDirtyWork && !confirmed) {
    return { needsConfirm: true, nextState: state }
  }
  return {
    needsConfirm: false,
    nextState: {
      ...state,
      writingMode: nextMode,
      phase: 'drawing',
      reveal: 'none',
      acceptedInkCount: 0,
      engineCompleted: false,
      generation: state.generation + 1,
    },
  }
}

export interface FinalizedGlyphResult {
  sessionId: string
  attemptId: string
  itemId: string
  mode: SessionMode
  stage: WritingStage
  glyphIndex: number
  verdict: GradeVerdict
  mistakeCount: number
  hintCount: number
  usedReveal: boolean
  inputEvidence: InputEvidence
  timestamp: number
}
