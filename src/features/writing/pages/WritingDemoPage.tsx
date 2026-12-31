import { Check, ChevronDown, ChevronUp, Play, RotateCcw, Undo2 } from 'lucide-react'
import { useCallback, useEffect, useMemo, useRef, useState } from 'react'
import { useTranslation } from 'react-i18next'
import { useNavigate, useSearchParams } from 'react-router-dom'
import { SessionShell } from '../../../components/layout/SessionShell'
import {
  canCommitGrade,
  createInitialInteractionState,
  selectBoardDisplayState,
  transitionOnModeChange,
  type InteractionState,
} from '../../../core/session/writingContract'
import {
  computeSessionSummary,
  getNextStage,
  type CharacterStrokeData,
} from '../../../core/stroke-engine/strokeEngine.types'
import { BASIC_ITEMS } from '../../../data/basicSet'
import { usePreferencesStore } from '../../../core/preferences/preferencesStore'
import { M2_CHAR_MAP } from '../../../data/m2Characters'
import type { GradeVerdict, WritingMode, WritingStage } from '../../../types/domain.types'
import { cn } from '../../../utils/cn'
import styles from '../../study/pages/StudySessionPage.module.scss'
import { CharacterInfo } from '../components/CharacterInfo/CharacterInfo'
import { ConfirmDialog } from '../components/ConfirmDialog/ConfirmDialog'
import { M2Inspector } from '../components/M2Inspector/M2Inspector'
import { SessionSummaryDialog } from '../components/SessionSummaryDialog/SessionSummaryDialog'
import { StageIndicator } from '../components/StageIndicator/StageIndicator'
import { WritingBoard, type WritingBoardHandle } from '../components/WritingBoard/WritingBoard'
import { WritingQuickSettings } from '../components/WritingQuickSettings/WritingQuickSettings'
import { WritingToolbar } from '../components/WritingToolbar/WritingToolbar'
import { useWritingDemoStore } from '../stores/writingDemo.store'

function resolveDemoItemId(itemParam: string | null, charParam: string | null): string {
  if (itemParam) {
    if (BASIC_ITEMS.some((i) => i.id === itemParam)) return itemParam
    if (itemParam.startsWith('m2-')) {
      const normalized = `basic-${itemParam.slice(3)}`
      if (BASIC_ITEMS.some((i) => i.id === normalized)) return normalized
    }
    if (itemParam === 'demo-你好') return 'basic-你好'
  }
  if (charParam) {
    const matched = BASIC_ITEMS.find((i) => i.simplified === charParam)
    if (matched) return matched.id
  }
  return BASIC_ITEMS[0].id
}

function resolveStage(raw: string | null): WritingStage {
  if (raw === 'outline' || raw === 'memory') return raw
  return 'trace'
}

export function WritingDemoPage() {
  const { t, i18n } = useTranslation()
  const navigate = useNavigate()
  const [searchParams, setSearchParams] = useSearchParams()
  const boardRef = useRef<WritingBoardHandle | null>(null)
  const store = useWritingDemoStore()
  const writingPrefs = usePreferencesStore()

  const initialItemId = resolveDemoItemId(searchParams.get('item'), searchParams.get('char'))
  const initialStage = resolveStage(searchParams.get('stage'))

  const [activeItemId, setActiveItemId] = useState(initialItemId)
  const [activeGlyphIndex, setActiveGlyphIndex] = useState(0)
  const [completedGlyphIndices, setCompletedGlyphIndices] = useState<number[]>([])
  const [interaction, setInteraction] = useState<InteractionState>(() =>
    createInitialInteractionState({
      sessionMode: 'demo',
      stage: initialStage,
      writingMode: writingPrefs.writingMode,
      attemptId: `demo-${Date.now().toString(36)}`,
    }),
  )
  const [settingsOpen, setSettingsOpen] = useState(false)
  const [menuOpen, setMenuOpen] = useState(false)
  const [summaryOpen, setSummaryOpen] = useState(false)
  const [summaryElapsedMs, setSummaryElapsedMs] = useState(0)
  const [devDrawerOpen, setDevDrawerOpen] = useState(false)
  const [pendingModeConfirm, setPendingModeConfirm] = useState<WritingMode | null>(null)
  const [loadedStrokeCount, setLoadedStrokeCount] = useState(0)
  const [toast, setToast] = useState<{ text: string; undoId?: string } | null>(null)
  const attemptStartedAtRef = useRef(0)

  const activeItemIndex = Math.max(
    0,
    BASIC_ITEMS.findIndex((i) => i.id === activeItemId),
  )
  const activeItem = BASIC_ITEMS[activeItemIndex] ?? BASIC_ITEMS[0]
  const activeGlyph = activeItem.glyphs[activeGlyphIndex] ?? activeItem.glyphs[0]
  const glyphEntry = M2_CHAR_MAP[activeGlyph]

  const display = useMemo(() => selectBoardDisplayState(interaction), [interaction])

  useEffect(() => {
    attemptStartedAtRef.current = Date.now()
  }, [activeItemId, activeGlyphIndex, interaction.stage])

  const selectItem = useCallback(
    (itemId: string, nextStage: WritingStage = interaction.stage) => {
      setActiveItemId(itemId)
      setActiveGlyphIndex(0)
      setCompletedGlyphIndices([])
      setInteraction((prev) =>
        createInitialInteractionState({
          sessionMode: 'demo',
          stage: nextStage,
          writingMode: prev.writingMode,
          attemptId: `demo-${Date.now().toString(36)}`,
          generation: prev.generation + 1,
        }),
      )
      setSearchParams({ item: itemId, stage: nextStage }, { replace: true })
    },
    [interaction.stage, setSearchParams],
  )

  const selectStage = useCallback(
    (nextStage: WritingStage) => {
      setActiveGlyphIndex(0)
      setCompletedGlyphIndices([])
      setInteraction((prev) =>
        createInitialInteractionState({
          sessionMode: 'demo',
          stage: nextStage,
          writingMode: prev.writingMode,
          attemptId: prev.attemptId,
          usedReveal: prev.usedReveal,
          mistakeCount: prev.mistakeCount,
          hintCount: prev.hintCount,
          generation: prev.generation + 1,
        }),
      )
      setSearchParams({ item: activeItemId, stage: nextStage }, { replace: true })
    },
    [activeItemId, setSearchParams],
  )

  const handleRequestModeChange = useCallback(
    (nextMode: WritingMode) => {
      const res = transitionOnModeChange(interaction, nextMode, false)
      if (res.needsConfirm) {
        setPendingModeConfirm(nextMode)
        return
      }
      void writingPrefs.update('writingMode', nextMode)
      setInteraction(res.nextState)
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

  const handleStrokeDataLoaded = useCallback((data: CharacterStrokeData) => {
    setLoadedStrokeCount(data.strokes.length)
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
      const pType = evt.pointerType ?? store.lastPointerType
      if (evt.durationMs !== undefined) {
        store.setLastStrokeLatencyMs(evt.durationMs)
      }
      if (evt.kind === 'blocked') {
        store.incrementBlockedNonPen(pType)
        return
      }
      if (evt.kind === 'mistake') {
        setInteraction((prev) => ({ ...prev, mistakeCount: prev.mistakeCount + 1 }))
        store.appendLog({
          kind: 'mistake',
          message: t('writing.logs.mistake', { stroke: (evt.strokeIndex ?? 0) + 1, attempt: evt.mistakesOnStroke ?? 1 }),
          pointerType: pType,
          durationMs: evt.durationMs,
        })
        return
      }
      if (evt.kind === 'backwards') {
        setInteraction((prev) => ({ ...prev, mistakeCount: prev.mistakeCount + 1 }))
        store.appendLog({
          kind: 'backwards',
          message: t('writing.logs.backwards', { stroke: (evt.strokeIndex ?? 0) + 1 }),
          pointerType: pType,
          durationMs: evt.durationMs,
        })
        return
      }
      if (evt.kind === 'autoHint' || evt.kind === 'hint') {
        setInteraction((prev) => ({ ...prev, hintCount: prev.hintCount + 1 }))
        store.appendLog({
          kind: evt.kind,
          message:
            evt.kind === 'autoHint'
              ? t('writing.logs.autoHint', { stroke: (evt.strokeIndex ?? 0) + 1 })
              : t('writing.logs.manualHint'),
          pointerType: pType,
        })
        return
      }
      store.appendLog({
        kind: 'correct',
        message:
          evt.strokeIndex !== undefined ? t('writing.logs.correct', { stroke: evt.strokeIndex + 1 }) : t('writing.logs.freeStroke'),
        pointerType: pType,
        durationMs: evt.durationMs,
      })
    },
    [interaction.generation, store, t],
  )

  const handleGrade = useCallback(
    (verdict: GradeVerdict) => {
      const guard = canCommitGrade({
        state: interaction,
        attemptId: interaction.attemptId,
        verdict,
        engineCompleted: interaction.engineCompleted,
      })
      if (!guard.allowed) return

      store.recordAttempt({
        itemId: activeItem.id,
        glyph: activeGlyph,
        stage: interaction.stage,
        writingMode: interaction.writingMode,
        mistakes: interaction.mistakeCount,
        hintsUsed: interaction.hintCount,
        revealed: interaction.usedReveal,
        grade: verdict === 'forgot' ? 'incorrect' : verdict,
        durationMs: Math.max(0, Date.now() - attemptStartedAtRef.current),
        pointerTypes: [store.lastPointerType],
      })

      if (verdict === 'incorrect' || verdict === 'forgot') {
        boardRef.current?.erase()
        setInteraction((prev) => ({
          ...prev,
          phase: 'drawing',
          reveal: 'none',
          acceptedInkCount: 0,
          engineCompleted: false,
        }))
        return
      }

      if (activeGlyphIndex + 1 < activeItem.glyphs.length) {
        setCompletedGlyphIndices((prev) => [...prev, activeGlyphIndex])
        setActiveGlyphIndex((idx) => idx + 1)
        setInteraction((prev) => ({
          ...prev,
          phase: 'drawing',
          reveal: 'none',
          acceptedInkCount: 0,
          engineCompleted: false,
          generation: prev.generation + 1,
        }))
        return
      }

      const nextStage = getNextStage(interaction.stage)
      if (nextStage && interaction.writingMode !== 'selfCheck') {
        selectStage(nextStage)
        return
      }
      const nextItem = BASIC_ITEMS[(activeItemIndex + 1) % BASIC_ITEMS.length]
      selectItem(nextItem.id, 'trace')
    },
    [interaction, activeItem, activeGlyph, activeGlyphIndex, activeItemIndex, store, selectStage, selectItem],
  )

  const demoSummary = useMemo(
    () => computeSessionSummary(store.attempts, summaryElapsedMs),
    [store.attempts, summaryElapsedMs],
  )

  const handleBack = useCallback(() => {
    const finalized = store.attempts.filter(
      (a) => a.grade === 'correct' || a.grade === 'incorrect',
    ).length
    if (finalized > 0 && !summaryOpen) {
      setSummaryElapsedMs(Date.now() - store.sessionStartedAt)
      setSummaryOpen(true)
      return
    }
    navigate('/home')
  }, [store.attempts, store.sessionStartedAt, summaryOpen, navigate])

  const showComponents =
    writingPrefs.showComponents && !display.hideAnswerInChrome && Boolean(glyphEntry?.components?.length)

  return (
    <SessionShell
      title={t('writing.demoTitle', { current: activeItemIndex + 1, total: BASIC_ITEMS.length })}
      onBack={handleBack}
      onOpenMenu={() => setMenuOpen((v) => !v)}
      onOpenSettings={() => setSettingsOpen(true)}
    >
      {menuOpen && (
        <div className="fixed inset-0 z-40" onClick={() => setMenuOpen(false)} role="presentation">
          <div
            className="absolute right-12 top-12 w-56 rounded-[16px] border border-[var(--qz-border)] bg-[var(--qz-surface)] p-1.5"
            role="menu"
            onClick={(e) => e.stopPropagation()}
          >
            <button
              type="button"
              role="menuitem"
              className="flex min-h-[44px] w-full cursor-pointer items-center gap-2 rounded-[10px] px-3 text-left text-[14px] hover:bg-[var(--qz-surface-muted)]"
              onClick={() => {
                boardRef.current?.animate()
                setMenuOpen(false)
              }}
            >
              <Play size={16} />
              <span>{t('writing.menu.animate')}</span>
            </button>
            <button
              type="button"
              role="menuitem"
              className="flex min-h-[44px] w-full cursor-pointer items-center gap-2 rounded-[10px] px-3 text-left text-[14px] hover:bg-[var(--qz-surface-muted)]"
              onClick={() => {
                boardRef.current?.erase()
                setMenuOpen(false)
              }}
            >
              <RotateCcw size={16} />
              <span>{t('writing.menu.restartStage')}</span>
            </button>
            <button
              type="button"
              role="menuitem"
              className="flex min-h-[44px] w-full cursor-pointer items-center gap-2 rounded-[10px] px-3 text-left text-[14px] hover:bg-[var(--qz-surface-muted)]"
              onClick={() => {
                store.markKnownTemp(activeItem.id)
                setToast({ text: t('writing.menu.markedKnownToast'), undoId: activeItem.id })
                setMenuOpen(false)
              }}
            >
              <Check size={16} />
              <span>{t('writing.menu.markKnown')}</span>
            </button>
          </div>
        </div>
      )}

      {toast && (
        <div
          className="mx-auto mb-2 flex max-w-[440px] items-center justify-between gap-3 rounded-[12px] border border-[var(--qz-border)] bg-[var(--qz-surface)] px-3.5 py-2 text-[13px]"
          role="status"
        >
          <span>{toast.text}</span>
          {toast.undoId && (
            <button
              type="button"
              className="inline-flex shrink-0 cursor-pointer items-center gap-1 font-semibold underline"
              onClick={() => {
                store.undoMarkKnownTemp(toast.undoId!)
                setToast(null)
              }}
            >
              <Undo2 size={13} />
              <span>{t('writing.menu.undo')}</span>
            </button>
          )}
        </div>
      )}

      <div className={styles.workspace}>
        <div className={styles.infoMobile}>
          <CharacterInfo
            item={activeItem}
            activeGlyphIndex={activeGlyphIndex}
            hideAnswerInChrome={display.hideAnswerInChrome}
            completedGlyphIndices={completedGlyphIndices}
            showPinyin={writingPrefs.showPinyin}
            showMeaning={writingPrefs.showMeaning}
            showHanViet={writingPrefs.showHanViet}
            isCurrentCompleted={display.showCheckmarkBadge}
          />
        </div>

        <div className={styles.boardCol}>
          <div className={styles.stageIndicatorSlot}>
            <StageIndicator
              sessionMode="demo"
              stage={interaction.stage}
              maxReachedStage="memory"
              onSelectStage={selectStage}
            />
          </div>
          <WritingBoard
            key={`${activeItem.id}-${activeGlyphIndex}-${interaction.stage}-${interaction.writingMode}-${interaction.generation}`}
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
            onAcceptedInkCountChange={(count) =>
              setInteraction((prev) => ({
                ...prev,
                acceptedInkCount: count,
                phase: count === 0 ? 'drawing' : prev.phase,
              }))
            }
            onEngineCompleted={(gen) => {
              if (gen !== interaction.generation) return
              setInteraction((prev) => ({ ...prev, engineCompleted: true, phase: 'comparing' }))
            }}
            onStrokeDataLoaded={handleStrokeDataLoaded}
            onStrokeEvent={handleStrokeEvent}
            onPointerSample={store.setPointerSample}
          />
        </div>

        <div className={styles.sideCol}>
          <div className={styles.infoDesktop}>
            <CharacterInfo
              item={activeItem}
              activeGlyphIndex={activeGlyphIndex}
              hideAnswerInChrome={display.hideAnswerInChrome}
              completedGlyphIndices={completedGlyphIndices}
              showPinyin={writingPrefs.showPinyin}
              showMeaning={writingPrefs.showMeaning}
              showHanViet={writingPrefs.showHanViet}
              isCurrentCompleted={display.showCheckmarkBadge}
            />
          </div>

          <WritingToolbar
            display={display}
            canErase={interaction.acceptedInkCount > 0 || display.showCheckmarkBadge}
            onErase={() => {
              boardRef.current?.erase()
              setInteraction((prev) => ({
                ...prev,
                phase: 'drawing',
                reveal: 'none',
                acceptedInkCount: 0,
                engineCompleted: false,
              }))
            }}
            onHint={() => boardRef.current?.hint()}
            onCheck={() => {
              if (interaction.writingMode !== 'selfCheck' || interaction.acceptedInkCount <= 0) return
              setInteraction((prev) => ({
                ...prev,
                phase: 'comparing',
                reveal: 'full',
                usedReveal: true,
              }))
            }}
            onToggleReveal={() =>
              setInteraction((prev) => ({
                ...prev,
                reveal: prev.reveal === 'full' ? 'none' : 'full',
                usedReveal: prev.usedReveal || prev.reveal !== 'full',
              }))
            }
            onGrade={handleGrade}
          />

          <div className={styles.componentsRow}>
            {showComponents && glyphEntry?.components && (
              <>
                <span className={styles.componentChip}>
                  <span>{t('writing.radicalLabel')}:</span>
                  <span className={styles.componentGlyph}>{glyphEntry.radical}</span>
                  <span>({glyphEntry.radicalNameVi})</span>
                </span>
                {glyphEntry.components.map((c, idx) => (
                  <span key={idx} className={styles.componentChip}>
                    <span className={styles.componentGlyph}>{c.symbol}</span>
                    <span>- {i18n.resolvedLanguage?.split('-')[0] === 'vi' ? c.meaningVi : c.meaningEn}</span>
                  </span>
                ))}
              </>
            )}
          </div>
        </div>
      </div>

      {/* Collapsible sandbox drawer — keeps board clean & prevents Memory leaks (V1/V4) */}
      <section className={styles.devDrawer} aria-label={t('writing.inspector.devPickerLabel')}>
        <button
          type="button"
          className={styles.devToggle}
          aria-expanded={devDrawerOpen}
          onClick={() => setDevDrawerOpen((v) => !v)}
        >
          <span>{t('writing.demoBanner')}</span>
          {devDrawerOpen ? <ChevronUp size={17} /> : <ChevronDown size={17} />}
        </button>

        {devDrawerOpen && (
          <div className={styles.devBody}>
            <div
              className={styles.charStrip}
              role="tablist"
              aria-label={t('writing.inspector.devPickerLabel')}
            >
              {BASIC_ITEMS.map((item) => {
                const isActive = item.id === activeItem.id
                return (
                  <button
                    key={item.id}
                    type="button"
                    role="tab"
                    aria-selected={isActive}
                    onClick={() => selectItem(item.id, interaction.stage)}
                    className={cn(styles.charPill, isActive && styles.charPillActive)}
                  >
                    {item.simplified}
                  </button>
                )
              })}
            </div>

            <M2Inspector strokeCount={loadedStrokeCount || glyphEntry?.strokeCount || 0} defaultOpen />
          </div>
        )}
      </section>

      <WritingQuickSettings
        open={settingsOpen}
        activeWritingMode={interaction.writingMode}
        onRequestModeChange={handleRequestModeChange}
        onClose={() => setSettingsOpen(false)}
      />

      <ConfirmDialog
        open={pendingModeConfirm !== null}
        title={t('writing.modeConfirm.title')}
        description={t('writing.modeConfirm.description')}
        cancelLabel={t('writing.modeConfirm.cancel')}
        confirmLabel={t('writing.modeConfirm.confirm')}
        onCancel={() => setPendingModeConfirm(null)}
        onConfirm={handleConfirmModeChange}
      />

      <SessionSummaryDialog
        open={summaryOpen}
        confirmationRatePercent={demoSummary.totalAttempts === 0 ? null : demoSummary.accuracyPercent}
        completedCards={demoSummary.totalItems}
        confirmedAttempts={demoSummary.totalAttempts}
        correctCount={demoSummary.correct}
        incorrectCount={demoSummary.incorrect}
        forgotCount={0}
        totalMistakes={store.attempts.reduce((acc, a) => acc + a.mistakes, 0)}
        totalDurationMs={demoSummary.elapsedSeconds * 1000}
        onClose={() => setSummaryOpen(false)}
        onDone={() => {
          setSummaryOpen(false)
          navigate('/home')
        }}
      />
    </SessionShell>
  )
}
