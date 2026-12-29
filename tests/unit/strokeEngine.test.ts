import { describe, expect, it } from 'vitest'
import {
  computeSessionSummary,
  getNextStage,
  isPointerAllowed,
  mapToleranceToLeniency,
} from '../../src/core/stroke-engine/strokeEngine.types'
import type { CompletedAttempt } from '../../src/types/domain.types'

describe('Stroke Engine pure helpers (M2)', () => {
  it('maps UI tolerance slider 0..100 to expected Hanzi Writer leniency', () => {
    expect(mapToleranceToLeniency(0)).toBe(0.55)
    expect(mapToleranceToLeniency(50)).toBe(1)
    expect(mapToleranceToLeniency(100)).toBe(1.65)
    expect(mapToleranceToLeniency(-20)).toBe(0.55)
    expect(mapToleranceToLeniency(150)).toBe(1.65)
  })

  it('T31: enforces Pen Only pointer filtering', () => {
    expect(isPointerAllowed('mouse', false)).toBe(true)
    expect(isPointerAllowed('touch', false)).toBe(true)
    expect(isPointerAllowed('pen', false)).toBe(true)

    expect(isPointerAllowed('pen', true)).toBe(true)
    expect(isPointerAllowed('touch', true)).toBe(false)
    expect(isPointerAllowed('mouse', true)).toBe(false)
  })

  it('advances stages strictly trace -> outline -> memory -> null', () => {
    expect(getNextStage('trace')).toBe('outline')
    expect(getNextStage('outline')).toBe('memory')
    expect(getNextStage('memory')).toBeNull()
  })

  it('T24: computes session summary excluding pending attempts', () => {
    const attempts: CompletedAttempt[] = [
      {
        attemptId: 'a1',
        sessionId: 's1',
        itemId: 'm2-一',
        glyph: '一',
        stage: 'memory',
        writingMode: 'guidedNeat',
        mistakes: 0,
        hintsUsed: 0,
        revealed: false,
        grade: 'correct',
        durationMs: 12000,
        pointerTypes: ['mouse'],
        completedAt: 1,
      },
      {
        attemptId: 'a2',
        sessionId: 's1',
        itemId: 'm2-一',
        glyph: '一',
        stage: 'memory',
        writingMode: 'guidedNeat',
        mistakes: 0,
        hintsUsed: 0,
        revealed: false,
        grade: 'pending',
        durationMs: 2000,
        pointerTypes: ['mouse'],
        completedAt: 2,
      },
    ]

    const summary = computeSessionSummary(attempts, 26000)
    expect(summary).toEqual({
      correct: 1,
      incorrect: 0,
      totalItems: 1,
      totalAttempts: 1,
      accuracyPercent: 100,
      elapsedSeconds: 26,
    })
  })
})
