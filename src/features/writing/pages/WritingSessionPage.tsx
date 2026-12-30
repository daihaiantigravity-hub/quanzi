import { Menu, Settings, X } from 'lucide-react'
import { useCallback, useMemo, useRef, useState } from 'react'
import { useTranslation } from 'react-i18next'
import { useNavigate, useParams } from 'react-router-dom'
import {
  createInitialInteractionState,
  selectBoardDisplayState,
  type InteractionState,
} from '../../../core/session/writingContract'
import type { CharacterStrokeData } from '../../../core/stroke-engine/strokeEngine.types'
import { BASIC_ITEMS } from '../../../data/basicSet'
import { WritingBoard, type WritingBoardHandle } from '../components/WritingBoard/WritingBoard'
import { useWritingDemoStore } from '../stores/writingDemo.store'
import styles from './WritingSessionPage.module.scss'

export function WritingSessionPage() {
  const { t, i18n } = useTranslation()
  const navigate = useNavigate()
  const { itemId } = useParams<{ itemId: string }>()
  const boardRef = useRef<WritingBoardHandle | null>(null)
  const store = useWritingDemoStore()

  const item = BASIC_ITEMS.find((i) => i.id === itemId) ?? BASIC_ITEMS[0]
  
  // Determine set name from item ID prefix (e.g., "basic-一" → "Cơ bản")
  const setName = useMemo(() => {
    if (itemId?.startsWith('basic-')) return 'Cơ bản'
    if (itemId?.startsWith('hsk')) {
      const match = itemId.match(/hsk(\d+)/)
      return match ? `HSK ${match[1]}` : 'HSK'
    }
    return item.simplified
  }, [itemId, item.simplified])
  const [activeGlyphIndex, setActiveGlyphIndex] = useState(0)
  const activeGlyph = item.glyphs[activeGlyphIndex] ?? item.glyphs[0]

  const [interaction, setInteraction] = useState<InteractionState>(() =>
    createInitialInteractionState({
      sessionMode: 'demo',
      stage: 'trace',
      writingMode: store.writingMode,
      attemptId: `session-${Date.now().toString(36)}`,
    }),
  )

  const display = useMemo(() => selectBoardDisplayState(interaction), [interaction])

  const handleStrokeDataLoaded = useCallback((_data: CharacterStrokeData) => {
    // No-op for now
  }, [])

  const handleStrokeEvent = useCallback(
    (evt: {
      generation: number
      kind: 'correct' | 'mistake' | 'backwards' | 'autoHint' | 'hint' | 'blocked'
      strokeIndex?: number
      mistakesOnStroke?: number
      durationMs?: number
      pointerType?: string
    }) => {
      if (evt.generation !== interaction.generation) return

      // Progressive hints: when correct stroke is drawn, engine auto-advances to next stroke
      // No text feedback, just visual (Zishu behavior)
      if (evt.kind === 'correct') {
        // Engine handles showing next stroke automatically via HanziWriter
        return
      }

      if (evt.kind === 'mistake' || evt.kind === 'backwards') {
        setInteraction((prev) => ({ ...prev, mistakeCount: prev.mistakeCount + 1 }))
        return
      }

      if (evt.kind === 'autoHint' || evt.kind === 'hint') {
        setInteraction((prev) => ({ ...prev, hintCount: prev.hintCount + 1 }))
        return
      }
    },
    [interaction.generation],
  )

  const handleBack = useCallback(() => {
    navigate(-1)
  }, [navigate])

  const handleErase = useCallback(() => {
    boardRef.current?.erase()
    setInteraction((prev) => ({
      ...prev,
      phase: 'drawing',
      reveal: 'none',
      acceptedInkCount: 0,
      engineCompleted: false,
    }))
  }, [])

  const handleNextStep = useCallback(() => {
    boardRef.current?.hint()
  }, [])

  const handleShowAll = useCallback(() => {
    setInteraction((prev) => ({
      ...prev,
      reveal: prev.reveal === 'full' ? 'none' : 'full',
      usedReveal: prev.usedReveal || prev.reveal !== 'full',
    }))
  }, [])

  const handleEngineCompleted = useCallback(
    (gen: number) => {
      if (gen !== interaction.generation) return
      setInteraction((prev) => ({ ...prev, engineCompleted: true, phase: 'comparing' }))

      // Auto-advance to next glyph if multi-character word
      if (activeGlyphIndex + 1 < item.glyphs.length) {
        setTimeout(() => {
          setActiveGlyphIndex((idx) => idx + 1)
          setInteraction((prev) => ({
            ...prev,
            phase: 'drawing',
            reveal: 'none',
            acceptedInkCount: 0,
            engineCompleted: false,
            generation: prev.generation + 1,
          }))
        }, 800)
      } else {
        // All glyphs completed - show some feedback or return
        setTimeout(() => {
          navigate(-1)
        }, 1200)
      }
    },
    [interaction.generation, activeGlyphIndex, item.glyphs.length, navigate],
  )

  // Progress dots: filled for completed glyphs, outline for current/future
  const progressDots = item.glyphs.map((_, idx) => (
    <div
      key={idx}
      className={
        idx < activeGlyphIndex
          ? styles.dotFilled
          : idx === activeGlyphIndex
            ? styles.dotCurrent
            : styles.dotEmpty
      }
    />
  ))

  return (
    <div className={styles.container}>
      {/* Top Bar */}
      <header className={styles.topBar}>
        <button type="button" onClick={handleBack} className={styles.iconButton} aria-label="Back">
          <X size={22} strokeWidth={2} />
        </button>

        <div className={styles.titleSection}>
          <h1 className={styles.title}>{setName}</h1>
          <div className={styles.progressDots}>{progressDots}</div>
        </div>

        <div className={styles.rightButtons}>
          <button type="button" className={styles.iconButton} aria-label="Menu">
            <Menu size={20} strokeWidth={2} />
          </button>
          <button type="button" className={styles.iconButton} aria-label="Settings">
            <Settings size={20} strokeWidth={2} />
          </button>
        </div>
      </header>

      {/* Character Info (Pinyin + Meaning) */}
      <div className={styles.infoSection}>
        <div className={styles.pinyin}>{item.pinyin}</div>
        <div className={styles.meaning}>
          {i18n.language === 'en' ? item.meaningEn : item.meaningVi}
        </div>
      </div>

      {/* Writing Canvas */}
      <div className={styles.canvasSection}>
        <WritingBoard
          key={`${item.id}-${activeGlyphIndex}-${interaction.generation}`}
          ref={boardRef}
          char={activeGlyph}
          stage={interaction.stage}
          writingMode={interaction.writingMode}
          display={display}
          generation={interaction.generation}
          strokeType={store.strokeType}
          tolerancePercent={store.tolerancePercent}
          penOnly={store.penOnly}
          gridStyle={store.gridStyle}
          theme={store.theme}
          hideStrokeCounter={true}
          onAcceptedInkCountChange={(count) =>
            setInteraction((prev) => ({
              ...prev,
              acceptedInkCount: count,
              phase: count === 0 ? 'drawing' : prev.phase,
            }))
          }
          onEngineCompleted={handleEngineCompleted}
          onStrokeDataLoaded={handleStrokeDataLoaded}
          onStrokeEvent={handleStrokeEvent}
          onPointerSample={store.setPointerSample}
        />
      </div>

      {/* Bottom Toolbar */}
      <div className={styles.toolbar}>
        <button
          type="button"
          onClick={handleErase}
          disabled={interaction.acceptedInkCount === 0}
          className={styles.toolButton}
        >
          <X size={18} strokeWidth={2} />
          <span>{t('writing.tools.erase')}</span>
        </button>

        <button type="button" onClick={handleNextStep} className={styles.toolButton}>
          <span className={styles.hintIcon}>💡</span>
          <span>{t('writing.tools.nextStep')}</span>
        </button>

        <button type="button" onClick={handleShowAll} className={styles.toolButton}>
          <span className={styles.eyeIcon}>👁</span>
          <span>
            {interaction.reveal === 'full' ? t('writing.tools.hideAll') : t('writing.tools.showAll')}
          </span>
        </button>
      </div>
    </div>
  )
}
