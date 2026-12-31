import { ArrowLeft, MoreVertical, Settings } from 'lucide-react'
import { useCallback, useMemo, useRef, useState } from 'react'
import { useTranslation } from 'react-i18next'
import { useNavigate, useParams } from 'react-router-dom'
import {
  createInitialInteractionState,
  selectBoardDisplayState,
  transitionOnModeChange,
  type InteractionState,
} from '../../../core/session/writingContract'
import type { CharacterStrokeData } from '../../../core/stroke-engine/strokeEngine.types'
import { BASIC_ITEMS } from '../../../data/basicSet'
import type { WritingMode } from '../../../types/domain.types'
import { WritingBoard, type WritingBoardHandle } from '../components/WritingBoard/WritingBoard'
import { ConfirmDialog } from '../components/ConfirmDialog/ConfirmDialog'
import { WritingQuickSettings } from '../components/WritingQuickSettings/WritingQuickSettings'
import { useWritingDemoStore } from '../stores/writingDemo.store'
import { usePreferencesStore } from '../../../core/preferences/preferencesStore'
import styles from './WritingSessionPage.module.scss'

export function WritingSessionPage() {
  const { t, i18n } = useTranslation()
  const navigate = useNavigate()
  const { itemId } = useParams<{ itemId: string }>()
  const boardRef = useRef<WritingBoardHandle | null>(null)
  const store = useWritingDemoStore()
  const writingPrefs = usePreferencesStore()
  const menuRef = useRef<HTMLDivElement | null>(null)

  const item = BASIC_ITEMS.find((i) => i.id === itemId) ?? BASIC_ITEMS[0]

  // Set name from itemId prefix
  const setName = useMemo(() => {
    if (itemId?.startsWith('basic-')) return t('sets.names.basic-core')
    const hskMatch = itemId?.match(/^hsk[23]?-(\d)/)
    if (hskMatch) return `HSK ${hskMatch[1]}`
    return item.simplified
  }, [itemId, item.simplified, t])

  const [activeGlyphIndex, setActiveGlyphIndex] = useState(0)
  const activeGlyph = item.glyphs[activeGlyphIndex] ?? item.glyphs[0]

  const [interaction, setInteraction] = useState<InteractionState>(() =>
    createInitialInteractionState({
      sessionMode: 'demo',
      stage: 'trace',
      writingMode: writingPrefs.writingMode,
      attemptId: `session-${Date.now().toString(36)}`,
    }),
  )

  const [menuOpen, setMenuOpen] = useState(false)
  const [settingsOpen, setSettingsOpen] = useState(false)
  const [pendingModeConfirm, setPendingModeConfirm] = useState<WritingMode | null>(null)

  // Close menu on Escape
  const handleMenuKeyDown = useCallback(
    (e: React.KeyboardEvent) => {
      if (e.key === 'Escape') {
        e.stopPropagation()
        setMenuOpen(false)
      }
    },
    [],
  )

  const display = useMemo(() => selectBoardDisplayState(interaction), [interaction])

  // ── Stroke events (no text feedback, visual-only like Zishu) ──────────────
  const handleStrokeEvent = useCallback(
    (evt: {
      generation: number
      kind: 'correct' | 'mistake' | 'backwards' | 'autoHint' | 'hint' | 'blocked'
    }) => {
      if (evt.generation !== interaction.generation) return
      if (evt.kind === 'mistake' || evt.kind === 'backwards') {
        setInteraction((prev) => ({ ...prev, mistakeCount: prev.mistakeCount + 1 }))
      } else if (evt.kind === 'autoHint' || evt.kind === 'hint') {
        setInteraction((prev) => ({ ...prev, hintCount: prev.hintCount + 1 }))
      }
      // 'correct' → HanziWriter engine automatically advances to next stroke (progressive hints)
    },
    [interaction.generation],
  )

  const handleStrokeDataLoaded = useCallback((_data: CharacterStrokeData) => {}, [])

  // ── Engine completed: auto-advance glyph or navigate back ─────────────────
  const handleEngineCompleted = useCallback(
    (gen: number) => {
      if (gen !== interaction.generation) return
      setInteraction((prev) => ({ ...prev, engineCompleted: true, phase: 'comparing' }))

      if (activeGlyphIndex + 1 < item.glyphs.length) {
        // Multi-character word: move to next character after short delay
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
        }, 600)
      } else {
        // All done: go back after brief success pause
        setTimeout(() => navigate(-1), 1000)
      }
    },
    [interaction.generation, activeGlyphIndex, item.glyphs.length, navigate],
  )

  // ── Toolbar actions ───────────────────────────────────────────────────────
  const handleBack = useCallback(() => navigate(-1), [navigate])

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

  // ── Settings / mode change ────────────────────────────────────────────────
  const handleRequestModeChange = useCallback(
    (nextMode: WritingMode) => {
      const res = transitionOnModeChange(interaction, nextMode, false)
      if (res.needsConfirm) {
        setPendingModeConfirm(nextMode)
        return
      }
      void writingPrefs.update('writingMode', nextMode)
      setInteraction(res.nextState)
      setSettingsOpen(false)
    },
    [interaction, writingPrefs],
  )

  const handleConfirmModeChange = useCallback(() => {
    if (!pendingModeConfirm) return
    const res = transitionOnModeChange(interaction, pendingModeConfirm, true)
    void writingPrefs.update('writingMode', pendingModeConfirm)
    setInteraction(res.nextState)
    setPendingModeConfirm(null)
    setSettingsOpen(false)
  }, [pendingModeConfirm, interaction, writingPrefs])

  // ── Menu actions ──────────────────────────────────────────────────────────
  const handleMenuAnimate = useCallback(() => {
    boardRef.current?.animate()
    setMenuOpen(false)
  }, [])

  const handleMenuRestart = useCallback(() => {
    boardRef.current?.erase()
    setActiveGlyphIndex(0)
    setInteraction((prev) =>
      createInitialInteractionState({
        sessionMode: 'demo',
        stage: prev.stage,
        writingMode: prev.writingMode,
        attemptId: `session-${Date.now().toString(36)}`,
        generation: prev.generation + 1,
      }),
    )
    setMenuOpen(false)
  }, [])

  // ── Progress dots (only for multi-glyph items like 你好) ──────────────────
  const progressDots =
    item.glyphs.length > 1
      ? item.glyphs.map((_, idx) => (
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
      : null

  return (
    <div className={styles.container}>
      {/* ── Top Bar ─────────────────────────────────────────────────────────── */}
      <header className={styles.topBar}>
        <button
          type="button"
          onClick={handleBack}
          className={styles.iconButton}
          aria-label={t('nav.back')}
        >
          <ArrowLeft size={22} strokeWidth={2} />
        </button>

        <div className={styles.titleSection}>
          <h1 className={styles.title}>{setName}</h1>
          {progressDots && <div className={styles.progressDots}>{progressDots}</div>}
        </div>

        <div className={styles.rightButtons}>
          {/* Menu button */}
          <div className={styles.menuWrapper} ref={menuRef} onKeyDown={handleMenuKeyDown}>
            <button
              type="button"
              className={styles.iconButton}
              aria-label={t('writing.menu.more')}
              aria-expanded={menuOpen}
              onClick={() => setMenuOpen((v) => !v)}
            >
              <MoreVertical size={20} strokeWidth={2} />
            </button>

            {menuOpen && (
              <>
                {/* backdrop */}
                <div
                  className={styles.menuBackdrop}
                  onClick={() => setMenuOpen(false)}
                  aria-hidden="true"
                />
                <div className={styles.menuDropdown} role="menu">
                  <button
                    type="button"
                    role="menuitem"
                    className={styles.menuItem}
                    onClick={handleMenuAnimate}
                  >
                    {t('writing.menu.animate')}
                  </button>
                  <button
                    type="button"
                    role="menuitem"
                    className={styles.menuItem}
                    onClick={handleMenuRestart}
                  >
                    {t('writing.menu.restartStage')}
                  </button>
                </div>
              </>
            )}
          </div>

          {/* Settings button */}
          <button
            type="button"
            className={styles.iconButton}
            aria-label={t('nav.settings')}
            onClick={() => setSettingsOpen(true)}
          >
            <Settings size={20} strokeWidth={2} />
          </button>
        </div>
      </header>

      {/* ── Character Info ───────────────────────────────────────────────────── */}
      <div className={styles.infoSection}>
        <div className={styles.pinyin}>{item.pinyin}</div>
        <div className={styles.meaning}>
          {i18n.resolvedLanguage?.split('-')[0] === 'vi' ? item.meaningVi : item.meaningEn}
        </div>
      </div>

      {/* ── Writing Canvas ───────────────────────────────────────────────────── */}
      <div className={styles.canvasSection}>
        <WritingBoard
          key={`${item.id}-${activeGlyphIndex}-${interaction.generation}`}
          ref={boardRef}
          char={activeGlyph}
          stage={interaction.stage}
          writingMode={interaction.writingMode}
          display={display}
          generation={interaction.generation}
          strokeType={writingPrefs.strokeType}
          tolerancePercent={writingPrefs.tolerancePercent}
          penOnly={writingPrefs.penOnly}
          gridStyle={writingPrefs.gridStyle}
          theme={store.theme}
          hideStrokeCounter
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

      {/* ── Bottom Toolbar ───────────────────────────────────────────────────── */}
      <div className={styles.toolbar} role="toolbar" aria-label={t('writing.tools.toolbar')}>
        <button
          type="button"
          onClick={handleErase}
          disabled={interaction.acceptedInkCount === 0 && !display.showCheckmarkBadge}
          className={styles.toolButton}
        >
          <span className={styles.toolIcon}>✕</span>
          <span>{t('writing.tools.erase')}</span>
        </button>

        <div className={styles.toolDivider} />

        <button
          type="button"
          onClick={handleNextStep}
          disabled={display.showCheckmarkBadge}
          className={styles.toolButton}
        >
          <span className={styles.toolIcon}>💡</span>
          <span>{t('writing.tools.nextStep')}</span>
        </button>

        <div className={styles.toolDivider} />

        <button
          type="button"
          onClick={handleShowAll}
          className={styles.toolButton}
          aria-pressed={interaction.reveal === 'full'}
        >
          <span className={styles.toolIcon}>{interaction.reveal === 'full' ? '🙈' : '👁'}</span>
          <span>
            {interaction.reveal === 'full'
              ? t('writing.tools.hideAll')
              : t('writing.tools.showAll')}
          </span>
        </button>
      </div>

      {/* ── Settings sheet ───────────────────────────────────────────────────── */}
      <WritingQuickSettings
        open={settingsOpen}
        activeWritingMode={interaction.writingMode}
        onRequestModeChange={handleRequestModeChange}
        onClose={() => setSettingsOpen(false)}
      />

      {/* ── Mode-change confirm dialog ───────────────────────────────────────── */}
      <ConfirmDialog
        open={pendingModeConfirm !== null}
        title={t('writing.modeConfirm.title')}
        description={t('writing.modeConfirm.description')}
        cancelLabel={t('writing.modeConfirm.cancel')}
        confirmLabel={t('writing.modeConfirm.confirm')}
        onCancel={() => setPendingModeConfirm(null)}
        onConfirm={handleConfirmModeChange}
      />
    </div>
  )
}
