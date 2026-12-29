import { describe, expect, it } from 'vitest'
import {
  canCommitGrade,
  canRevealOrCheck,
  createInitialInteractionState,
  isInkStrokeValid,
  selectBoardDisplayState,
  transitionOnModeChange,
} from '../../src/core/session/writingContract'

describe('PR1 contract (A0-A3): grading guards, blank self-check, Memory isolation, generation', () => {
  it('T01/T03: rejects zero-length tap, micro drag (<0.5% board), and allows valid dot/stroke', () => {
    // Coordinates normalized to [0..1000]
    expect(isInkStrokeValid([], 'pointerup', true)).toBe(false)
    expect(isInkStrokeValid([{ x: 500, y: 500 }], 'pointerup', true)).toBe(false)
    // 2 units out of 1000 = 0.2% < 0.5%
    expect(
      isInkStrokeValid(
        [
          { x: 500, y: 500 },
          { x: 502, y: 500 },
        ],
        'pointerup',
        true,
      ),
    ).toBe(false)
    // Short dot >= 0.5% (e.g. 永 top dot)
    expect(
      isInkStrokeValid(
        [
          { x: 500, y: 180 },
          { x: 506, y: 185 },
        ],
        'pointerup',
        true,
      ),
    ).toBe(true)
    // pointercancel or non-primary pointer never valid
    expect(
      isInkStrokeValid(
        [
          { x: 200, y: 500 },
          { x: 800, y: 500 },
        ],
        'pointercancel',
        true,
      ),
    ).toBe(false)
    expect(
      isInkStrokeValid(
        [
          { x: 200, y: 500 },
          { x: 800, y: 500 },
        ],
        'pointerup',
        false,
      ),
    ).toBe(false)
  })

  it('T02/T04: blocks committing grade without valid evidence even if autoAdvance is requested', () => {
    const emptySelfCheck = createInitialInteractionState({
      sessionMode: 'practice',
      stage: 'memory',
      writingMode: 'selfCheck',
      attemptId: 'att-1',
    })
    expect(canRevealOrCheck(emptySelfCheck).canCheck).toBe(false)
    expect(
      canCommitGrade({
        state: emptySelfCheck,
        attemptId: 'att-1',
        verdict: 'correct',
        engineCompleted: false,
      }),
    ).toEqual({ allowed: false, reason: 'missing_evidence' })

    // After valid stroke and clicking Check -> phase comparing
    const comparing = {
      ...emptySelfCheck,
      acceptedInkCount: 1,
      phase: 'comparing' as const,
      reveal: 'full' as const,
    }
    expect(
      canCommitGrade({
        state: comparing,
        attemptId: 'att-1',
        verdict: 'correct',
        engineCompleted: false,
      }),
    ).toEqual({ allowed: true })

    // Wrong attemptId rejected
    expect(
      canCommitGrade({
        state: comparing,
        attemptId: 'att-stale',
        verdict: 'correct',
        engineCompleted: false,
      }),
    ).toEqual({ allowed: false, reason: 'attempt_mismatch' })

    // Forgot is allowed even without ink and never records 'correct'
    expect(
      canCommitGrade({
        state: emptySelfCheck,
        attemptId: 'att-1',
        verdict: 'forgot',
        engineCompleted: false,
      }),
    ).toEqual({ allowed: true })
  })

  it('T05/Q05/Q09: single display selector keeps guide layer and button labels strictly in sync', () => {
    const memoryInitial = createInitialInteractionState({
      sessionMode: 'learn',
      stage: 'memory',
      writingMode: 'guidedNeat',
      attemptId: 'att-m',
    })
    expect(selectBoardDisplayState(memoryInitial)).toEqual({
      showOutlineLayer: false,
      showAnimateGuide: false,
      revealButtonLabelKey: 'writing.tools.showAll',
      showCheckButton: false,
      checkButtonEnabled: false,
      showGradeButtons: false,
      showCheckmarkBadge: false,
      hideAnswerInChrome: true,
    })

    const memoryRevealed = { ...memoryInitial, reveal: 'full' as const, usedReveal: true }
    expect(selectBoardDisplayState(memoryRevealed).showOutlineLayer).toBe(true)
    expect(selectBoardDisplayState(memoryRevealed).revealButtonLabelKey).toBe('writing.tools.hideAll')
    // Revealing outline alone NEVER shows checkmark or grade buttons!
    expect(selectBoardDisplayState(memoryRevealed).showCheckmarkBadge).toBe(false)
    expect(selectBoardDisplayState(memoryRevealed).showGradeButtons).toBe(false)

    // Self-check always shows Check button & blank canvas on entry, even if reveal toggled
    const selfCheckBlank = createInitialInteractionState({
      sessionMode: 'practice',
      stage: 'memory',
      writingMode: 'selfCheck',
      attemptId: 'att-sc',
    })
    const scView = selectBoardDisplayState(selfCheckBlank)
    expect(scView.showOutlineLayer).toBe(false)
    expect(scView.showCheckButton).toBe(true)
    expect(scView.checkButtonEnabled).toBe(false)
    expect(scView.showGradeButtons).toBe(false)
    expect(scView.showCheckmarkBadge).toBe(false)

    const scRevealedNoInk = { ...selfCheckBlank, reveal: 'full' as const, usedReveal: true }
    const scRevView = selectBoardDisplayState(scRevealedNoInk)
    expect(scRevView.showOutlineLayer).toBe(true)
    expect(scRevView.showCheckButton).toBe(true)
    expect(scRevView.checkButtonEnabled).toBe(false)
    expect(scRevView.showGradeButtons).toBe(false)
    expect(scRevView.showCheckmarkBadge).toBe(false)
  })

  it('T09/T10: switching mode bumps generation, asks confirmation when ink exists, preserves recorded mistakes/hints/usedReveal', () => {
    const dirty = {
      ...createInitialInteractionState({
        sessionMode: 'demo',
        stage: 'memory',
        writingMode: 'guidedInk',
        attemptId: 'att-g',
      }),
      acceptedInkCount: 2,
      mistakeCount: 1,
      hintCount: 1,
      usedReveal: true,
      generation: 3,
    }
    expect(transitionOnModeChange(dirty, 'selfCheck', false)).toEqual({
      needsConfirm: true,
      nextState: dirty,
    })

    const confirmed = transitionOnModeChange(dirty, 'selfCheck', true)
    expect(confirmed.needsConfirm).toBe(false)
    expect(confirmed.nextState.writingMode).toBe('selfCheck')
    expect(confirmed.nextState.generation).toBe(4)
    expect(confirmed.nextState.acceptedInkCount).toBe(0)
    expect(confirmed.nextState.reveal).toBe('none')
    expect(confirmed.nextState.mistakeCount).toBe(1)
    expect(confirmed.nextState.hintCount).toBe(1)
    expect(confirmed.nextState.usedReveal).toBe(true)
  })
})
