import { fireEvent, render, screen } from '@testing-library/react'
import { describe, expect, it, vi } from 'vitest'
import '../../src/locales/i18n'
import { COMPOUND_DEMO_ITEM } from '../../src/data/m2Characters'
import { CharacterInfo } from '../../src/features/writing/components/CharacterInfo/CharacterInfo'
import { StageIndicator } from '../../src/features/writing/components/StageIndicator/StageIndicator'

describe('Writing session components (PR1 A2, PR3 C1/C2, T05/T06/T20)', () => {
  it('T20: in real learn mode, allows jumping back to passed stages and locks future stages', () => {
    const onSelectStage = vi.fn()
    render(
      <StageIndicator
        sessionMode="learn"
        stage="outline"
        maxReachedStage="outline"
        onSelectStage={onSelectStage}
      />,
    )

    const buttons = screen.getAllByRole('button')
    expect(buttons).toHaveLength(3)
    expect(buttons[0]).toBeEnabled()
    expect(buttons[1]).toHaveAttribute('aria-current', 'step')
    expect(buttons[2]).toBeDisabled()

    // Try future stage -> locked
    fireEvent.click(buttons[2])
    expect(onSelectStage).not.toHaveBeenCalled()

    // Back jump to Trace -> allowed
    fireEvent.click(buttons[0])
    expect(onSelectStage).toHaveBeenCalledWith('trace')
  })

  it('T05/T06: hides glyphs completely in Memory (no dash placeholder) with Vietnamese position aria-labels', () => {
    const { rerender } = render(
      <CharacterInfo
        item={COMPOUND_DEMO_ITEM}
        activeGlyphIndex={0}
        hideAnswerInChrome={false}
        completedGlyphIndices={[]}
        showPinyin
        showMeaning
        showHanViet
      />,
    )

    expect(screen.getByText('你')).toBeInTheDocument()
    expect(screen.getByText('好')).toBeInTheDocument()
    expect(screen.getByText('nǐ hǎo')).toBeInTheDocument()

    rerender(
      <CharacterInfo
        item={COMPOUND_DEMO_ITEM}
        activeGlyphIndex={0}
        hideAnswerInChrome
        completedGlyphIndices={[]}
        showPinyin
        showMeaning
        showHanViet
      />,
    )

    expect(screen.queryByText('你')).not.toBeInTheDocument()
    expect(screen.queryByText('好')).not.toBeInTheDocument()
    expect(screen.getByRole('button', { name: 'Chữ 1 trên 2' })).toBeInTheDocument()
    expect(screen.getByRole('button', { name: 'Chữ 2 trên 2' })).toBeInTheDocument()
  })
})
