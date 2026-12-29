import { describe, expect, it } from 'vitest'
import {
  canJumpToStage,
  getAllowedWritingModes,
  shouldAutoAdvanceStageOnComplete,
  shouldShowStageDots,
} from '../../src/core/session/sessionMachine'
import { BASIC_SET, buildSessionQueue } from '../../src/data/basicSet'

describe('PR3 session machine & queue filtering (C1, T20, T23, T30)', () => {
  it('T23: Learn excludes learned items, Practice includes full set, Tutorial has only 一', () => {
    const tutorialQueue = buildSessionQueue({
      mode: 'tutorial',
      setId: BASIC_SET.id,
      learnedItemIds: new Set(['basic-一']),
    })
    expect(tutorialQueue).toEqual(['basic-一'])

    const learnQueue = buildSessionQueue({
      mode: 'learn',
      setId: BASIC_SET.id,
      learnedItemIds: new Set(['basic-一']),
    })
    expect(learnQueue).toHaveLength(BASIC_SET.items.length - 1)
    expect(learnQueue).not.toContain('basic-一')

    const allLearned = new Set(BASIC_SET.items.map((i) => i.id))
    expect(
      buildSessionQueue({
        mode: 'learn',
        setId: BASIC_SET.id,
        learnedItemIds: allLearned,
      }),
    ).toHaveLength(0)

    const practiceQueue = buildSessionQueue({
      mode: 'practice',
      setId: BASIC_SET.id,
      learnedItemIds: allLearned,
    })
    expect(practiceQueue).toHaveLength(BASIC_SET.items.length)
  })

  it('T20: prevents skipping ahead in learn/tutorial while allowing free jumping in demo', () => {
    expect(
      canJumpToStage({ sessionMode: 'learn', targetStage: 'memory', maxReachedStage: 'trace' }),
    ).toBe(false)
    expect(
      canJumpToStage({ sessionMode: 'learn', targetStage: 'trace', maxReachedStage: 'memory' }),
    ).toBe(true)
    expect(
      canJumpToStage({ sessionMode: 'demo', targetStage: 'memory', maxReachedStage: 'trace' }),
    ).toBe(true)
    expect(shouldShowStageDots('practice')).toBe(false)
    expect(shouldShowStageDots('review')).toBe(false)
    expect(shouldShowStageDots('learn')).toBe(true)
  })

  it('T30: auto-advances Trace/Outline in learn/tutorial guided modes only, never self-check or memory', () => {
    expect(
      shouldAutoAdvanceStageOnComplete({
        sessionMode: 'learn',
        stage: 'trace',
        writingMode: 'guidedNeat',
      }),
    ).toBe(true)
    expect(
      shouldAutoAdvanceStageOnComplete({
        sessionMode: 'tutorial',
        stage: 'outline',
        writingMode: 'guidedInk',
      }),
    ).toBe(true)
    expect(
      shouldAutoAdvanceStageOnComplete({
        sessionMode: 'learn',
        stage: 'memory',
        writingMode: 'guidedNeat',
      }),
    ).toBe(false)
    expect(
      shouldAutoAdvanceStageOnComplete({
        sessionMode: 'learn',
        stage: 'trace',
        writingMode: 'selfCheck',
      }),
    ).toBe(false)
    expect(getAllowedWritingModes('learn', 'trace')).toEqual(['guidedNeat', 'guidedInk'])
    expect(getAllowedWritingModes('learn', 'memory')).toEqual([
      'guidedNeat',
      'guidedInk',
      'selfCheck',
    ])
  })
})
