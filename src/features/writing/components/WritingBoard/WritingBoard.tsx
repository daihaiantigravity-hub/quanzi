import HanziWriter from 'hanzi-writer'
import { Check, RotateCw } from 'lucide-react'
import {
  useCallback,
  useEffect,
  useImperativeHandle,
  useMemo,
  useRef,
  useState,
  type Ref,
} from 'react'
import { useTranslation } from 'react-i18next'
import {
  isInkStrokeValid,
  type BoardDisplayState,
} from '../../../../core/session/writingContract'
import { HanziWriterAdapter } from '../../../../core/stroke-engine/HanziWriterAdapter'
import { loadLocalStrokeData } from '../../../../core/stroke-engine/strokeDataLoader'
import {
  isPointerAllowed,
  type CharacterStrokeData,
  type EngineThemeColors,
} from '../../../../core/stroke-engine/strokeEngine.types'
import type {
  StrokeVisualType,
  ThemeId,
  WritingMode,
  WritingStage,
} from '../../../../types/domain.types'
import type { GridStyle } from '../../../../core/preferences/preferencesStore'
import { WritingGrid } from '../WritingGrid/WritingGrid'
import styles from './WritingBoard.module.scss'

export interface WritingBoardHandle {
  erase: () => void
  hint: () => void
  animate: () => void
}

export interface InkStroke {
  points: Array<{ x: number; y: number; pressure: number }>
}

export interface WritingBoardProps {
  ref?: Ref<WritingBoardHandle>
  char: string
  stage: WritingStage
  writingMode: WritingMode
  display: BoardDisplayState
  generation: number
  strokeType: StrokeVisualType
  tolerancePercent: number
  penOnly: boolean
  gridStyle: GridStyle
  theme: ThemeId
  maxBoardPx?: number
  startStrokeNum?: number
  hideStrokeCounter?: boolean
  onAcceptedInkCountChange: (count: number) => void
  onEngineCompleted: (generation: number, summary: { character: string; totalMistakes: number }) => void
  onStrokeDataLoaded: (data: CharacterStrokeData) => void
  onStrokeEvent: (evt: {
    generation: number
    kind: 'correct' | 'mistake' | 'backwards' | 'autoHint' | 'hint' | 'blocked'
    strokeIndex?: number
    mistakesOnStroke?: number
    totalMistakes?: number
    strokesRemaining?: number
    hintsUsed?: number
    durationMs?: number
    pointerType?: string
  }) => void
  onPointerSample: (pointerType: string, pressure: number | null) => void
}


function readThemeColors(): EngineThemeColors {
  const cs = getComputedStyle(document.documentElement)
  const ink = cs.getPropertyValue('--qz-ink').trim() || '#111111'
  const outline = cs.getPropertyValue('--qz-outline').trim() || '#d8d4ca'
  const accent = cs.getPropertyValue('--qz-ink-hint').trim() || '#a33b32'
  return {
    strokeColor: ink,
    outlineColor: outline,
    drawingColor: ink,
    highlightColor: accent,
    radicalColor: null,
  }
}

const GUIDE_TRANSFORM = HanziWriter.getScalingTransform(1000, 1000, 80).transform

export function WritingBoard({
  ref,
  char,
  stage,
  writingMode,
  display,
  generation,
  strokeType,
  tolerancePercent,
  penOnly,
  gridStyle,
  theme,
  maxBoardPx,
  startStrokeNum = 0,
  hideStrokeCounter = false,
  onAcceptedInkCountChange,
  onEngineCompleted,
  onStrokeDataLoaded,
  onStrokeEvent,
  onPointerSample,
}: WritingBoardProps) {
  const { t } = useTranslation()
  const wrapperRef = useRef<HTMLDivElement | null>(null)
  const writerHostRef = useRef<HTMLDivElement | null>(null)
  const adapterRef = useRef<HanziWriterAdapter | null>(null)

  const penOnlyRef = useRef(penOnly)
  const generationRef = useRef(generation)
  const activePointerIdRef = useRef<number | null>(null)
  const lastPointerTypeRef = useRef<string>('mouse')
  const activeInkStrokeRef = useRef<InkStroke | null>(null)
  const acceptedInkCountRef = useRef(0)
  const selfCheckStartMsRef = useRef<number>(0)

  const callbacksRef = useRef({
    onAcceptedInkCountChange,
    onEngineCompleted,
    onStrokeDataLoaded,
    onStrokeEvent,
    onPointerSample,
  })
  useEffect(() => {
    penOnlyRef.current = penOnly
    generationRef.current = generation
    callbacksRef.current = {
      onAcceptedInkCountChange,
      onEngineCompleted,
      onStrokeDataLoaded,
      onStrokeEvent,
      onPointerSample,
    }
  })

  const [isLoading, setIsLoading] = useState(true)
  const [loadError, setLoadError] = useState<string | null>(null)
  const [strokeData, setStrokeData] = useState<CharacterStrokeData | null>(null)
  const [totalMistakes, setTotalMistakes] = useState(0)
  const [strokeProgress, setStrokeProgress] = useState({ current: startStrokeNum, total: 0 })
  // feedback state removed
  const [inkStrokes, setInkStrokes] = useState<InkStroke[]>([])
  const [draftStroke, setDraftStroke] = useState<InkStroke | null>(null)
  const [isAnimatingSelfCheck, setIsAnimatingSelfCheck] = useState(false)
  const [blockedInputNotice, setBlockedInputNotice] = useState(false)
  const blockedInputTimerRef = useRef<ReturnType<typeof setTimeout> | null>(null)

  const isSelfCheck = writingMode === 'selfCheck'
  const showUserInkLayer = writingMode === 'guidedInk' || writingMode === 'selfCheck' || (writingMode === 'guidedNeat' && strokeType === 'calligraphy')

  const toNormalizedPoint = useCallback((clientX: number, clientY: number, pressure: number) => {
    const el = wrapperRef.current
    if (!el) return { x: 0, y: 0, pressure }
    const rect = el.getBoundingClientRect()
    const x = Math.max(0, Math.min(1000, ((clientX - rect.left) / Math.max(1, rect.width)) * 1000))
    const y = Math.max(0, Math.min(1000, ((clientY - rect.top) / Math.max(1, rect.height)) * 1000))
    return { x, y, pressure }
  }, [])

  const makeQuizOptions = useCallback(
    (activeGen: number, overrideStartStroke?: number) => ({
      stage,
      writingMode,
      strokeType,
      tolerancePercent,
      showHintAfterMisses: 3,
      startStrokeNum: overrideStartStroke ?? 0,
      colors: readThemeColors(),
      onStroke: (res: {
        strokeIndex: number
        isCorrect: boolean
        isBackwards: boolean
        mistakesOnStroke: number
        totalMistakes: number
        strokesRemaining: number
        hintsUsed: number
        durationMs: number
      }) => {
        // Drop late callbacks from stale character/stage/mode (PR1 A3 / T09)
        if (activeGen !== generationRef.current) return
        setTotalMistakes(res.totalMistakes)

        if (!res.isCorrect) {
          if (res.isBackwards) {
            callbacksRef.current.onStrokeEvent({
              generation: activeGen,
              kind: 'backwards',
              strokeIndex: res.strokeIndex,
              mistakesOnStroke: res.mistakesOnStroke,
              totalMistakes: res.totalMistakes,
              strokesRemaining: res.strokesRemaining,
              hintsUsed: res.hintsUsed,
              durationMs: res.durationMs,
              pointerType: lastPointerTypeRef.current,
            })
          } else {
            callbacksRef.current.onStrokeEvent({
              generation: activeGen,
              kind: 'mistake',
              strokeIndex: res.strokeIndex,
              mistakesOnStroke: res.mistakesOnStroke,
              totalMistakes: res.totalMistakes,
              strokesRemaining: res.strokesRemaining,
              hintsUsed: res.hintsUsed,
              durationMs: res.durationMs,
              pointerType: lastPointerTypeRef.current,
            })
          }
          if (showUserInkLayer && !isSelfCheck) {
            activeInkStrokeRef.current = null
            setDraftStroke(null)
          }
          return
        }

        const nextCurrent = res.strokeIndex + 1
        setStrokeProgress((prev) => ({ current: nextCurrent, total: prev.total }))

        if (!isSelfCheck && showUserInkLayer && activeInkStrokeRef.current) {
          const accepted = activeInkStrokeRef.current
          acceptedInkCountRef.current += 1
          const nextCount = acceptedInkCountRef.current
          // In guidedNeat, Hanzi Writer leaves the canonical stroke visible after
          // validation. Keep the brush draft only while drawing so it cannot sit
          // on top of and obscure that reference stroke after being accepted.
          if (writingMode === 'guidedInk') {
            setInkStrokes((prev) => [...prev, accepted])
          }
          callbacksRef.current.onAcceptedInkCountChange(nextCount)
          activeInkStrokeRef.current = null
          setDraftStroke(null)
        } else {
          acceptedInkCountRef.current = nextCurrent
          callbacksRef.current.onAcceptedInkCountChange(nextCurrent)
        }

        // After a correct stroke in Trace stage, loop-highlight the next stroke as guide
        // Small delay so the user sees the completed stroke before the guide starts
        if (stage === 'trace' && res.strokesRemaining > 0) {
          const nextIdx = res.strokeIndex + 1
          setTimeout(() => {
            if (activeGen === generationRef.current && adapterRef.current) {
              adapterRef.current.animateStrokeLoop(nextIdx)
            }
          }, 400)
        }

        callbacksRef.current.onStrokeEvent({
          generation: activeGen,
          kind: 'correct',
          strokeIndex: res.strokeIndex,
          mistakesOnStroke: res.mistakesOnStroke,
          totalMistakes: res.totalMistakes,
          strokesRemaining: res.strokesRemaining,
          hintsUsed: res.hintsUsed,
          durationMs: res.durationMs,
          pointerType: lastPointerTypeRef.current,
        })
      },
      onAutoHint: (strokeIndex: number) => {
        if (activeGen !== generationRef.current) return
        callbacksRef.current.onStrokeEvent({
          generation: activeGen,
          kind: 'autoHint',
          strokeIndex,
          pointerType: lastPointerTypeRef.current,
        })
      },
      onComplete: (summary: { character: string; totalMistakes: number }) => {
        if (activeGen !== generationRef.current) return
        setTotalMistakes(summary.totalMistakes)
        callbacksRef.current.onEngineCompleted(activeGen, summary)
      },
    }),
    [stage, writingMode, strokeType, tolerancePercent, t, showUserInkLayer, isSelfCheck],
  )

  // Mount & load local stroke data. Parent remounts via key on (itemId, glyphIndex, stage, writingMode, generation).
  useEffect(() => {
    let cancelled = false
    const mountGen = generation

    const run = async () => {
      try {
        const data = await loadLocalStrokeData(char)
        if (cancelled) return

        setStrokeData(data)
        const clampedStart = Math.max(0, Math.min(data.strokes.length - 1, startStrokeNum))
        setStrokeProgress({ current: clampedStart, total: data.strokes.length })
        callbacksRef.current.onStrokeDataLoaded(data)

        if (writingMode === 'selfCheck') {
          adapterRef.current?.destroy()
          adapterRef.current = null
          setIsLoading(false)
          return
        }

        const host = writerHostRef.current
        if (!host) return
        const measured = Math.max(220, Math.round(wrapperRef.current?.clientWidth || 350))

        adapterRef.current?.destroy()
        const adapter = new HanziWriterAdapter(host, measured, readThemeColors())
        adapterRef.current = adapter
        await adapter.loadCharacter(char)
        if (cancelled || mountGen !== generationRef.current) {
          adapter.destroy()
          return
        }

        adapter.startQuiz(makeQuizOptions(mountGen, clampedStart))
        setIsLoading(false)

        if (stage === 'trace') {
          // Small delay so the outline layer renders before the first guide starts
          setTimeout(() => {
            if (!cancelled && mountGen === generationRef.current) {
              adapter.animateStrokeLoop(clampedStart)
            }
          }, 300)
        }
      } catch (err) {
        if (cancelled) return
        setLoadError(err instanceof Error ? err.message : t('writing.status.loadError'))
        setIsLoading(false)
      }
    }

    void run()

    return () => {
      cancelled = true
      adapterRef.current?.destroy()
      adapterRef.current = null
    }
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [char, stage, writingMode, generation])

  // Synchronize outline layer STRICTLY from the single display selector (PR1 A2 / T05)
  useEffect(() => {
    if (isLoading || isSelfCheck || !adapterRef.current) return
    if (display.showOutlineLayer) {
      adapterRef.current.showOutline()
    } else {
      adapterRef.current.hideOutline()
    }
  }, [display.showOutlineLayer, isLoading, isSelfCheck])

  // Update theme/strokeType live WITHOUT clearing strokes
  useEffect(() => {
    if (!adapterRef.current || isSelfCheck) return
    adapterRef.current.updateColors(readThemeColors(), strokeType, writingMode)
  }, [theme, strokeType, writingMode, isSelfCheck])

  // Reset quiz if user adjusts tolerance slider
  const prevToleranceRef = useRef(tolerancePercent)
  useEffect(() => {
    if (prevToleranceRef.current === tolerancePercent) return
    prevToleranceRef.current = tolerancePercent
    if (!adapterRef.current || isSelfCheck || display.showCheckmarkBadge) return
    setInkStrokes([])
    setDraftStroke(null)
    acceptedInkCountRef.current = 0
    setTotalMistakes(0)
    setStrokeProgress((prev) => ({ current: 0, total: prev.total }))
    callbacksRef.current.onAcceptedInkCountChange(0)
    adapterRef.current.reset(makeQuizOptions(generationRef.current))
  }, [tolerancePercent, isSelfCheck, display.showCheckmarkBadge, makeQuizOptions])

  // ResizeObserver — preserves completed strokes & cancels ONLY in-progress draft stroke (PR3 C3 / T14)
  useEffect(() => {
    const el = wrapperRef.current
    if (!el || typeof ResizeObserver === 'undefined') return
    const observer = new ResizeObserver((entries) => {
      const entry = entries[0]
      if (!entry) return
      const width = entry.contentRect.width
      if (activePointerIdRef.current !== null) {
        activePointerIdRef.current = null
        activeInkStrokeRef.current = null
        setDraftStroke(null)
      }
      if (width > 120 && adapterRef.current) {
        adapterRef.current.resize(width)
      }
    })
    observer.observe(el)
    return () => observer.disconnect()
  }, [])

  // Pointer Events capture guard: Pen Only (T31) + strict primary pointer tracking (T03)
  useEffect(() => {
    const el = wrapperRef.current
    if (!el) return

    const finishOrCancelDraft = (
      eventType: 'pointerup' | 'pointercancel' | 'lostpointercapture',
      e: PointerEvent,
    ) => {
      if (activePointerIdRef.current === null || e.pointerId !== activePointerIdRef.current) {
        return
      }
      activePointerIdRef.current = null
      try {
        if (el.hasPointerCapture?.(e.pointerId)) {
          el.releasePointerCapture(e.pointerId)
        }
      } catch {
        // Ignore if capture was already released
      }

      if (!isSelfCheck) {
        // Hanzi Writer validates on mouseup/touchend, after pointerup. Keep the
        // draft alive until its correct/mistake callback decides whether to save it.
        if (eventType !== 'pointerup') {
          activeInkStrokeRef.current = null
          setDraftStroke(null)
        }
        return
      }

      const draft = activeInkStrokeRef.current
      activeInkStrokeRef.current = null
      setDraftStroke(null)

      if (!draft) return
      if (!isInkStrokeValid(draft.points, eventType, e.isPrimary)) {
        return
      }

      acceptedInkCountRef.current += 1
      const nextCount = acceptedInkCountRef.current
      setInkStrokes((prev) => [...prev, draft])
      callbacksRef.current.onAcceptedInkCountChange(nextCount)
      const durationMs = Math.max(0, Math.round(performance.now() - selfCheckStartMsRef.current))
      callbacksRef.current.onStrokeEvent({
        generation: generationRef.current,
        kind: 'correct',
        durationMs,
        pointerType: e.pointerType || lastPointerTypeRef.current,
      })
    }

    const handlePointerDownCapture = (e: PointerEvent) => {
      lastPointerTypeRef.current = e.pointerType || 'mouse'
      const pressure = e.pointerType === 'pen' ? e.pressure : null
      callbacksRef.current.onPointerSample(lastPointerTypeRef.current, pressure)

      if (!isPointerAllowed(e.pointerType, penOnlyRef.current)) {
        e.preventDefault()
        e.stopPropagation()
        setBlockedInputNotice(true)
        if (blockedInputTimerRef.current) clearTimeout(blockedInputTimerRef.current)
        blockedInputTimerRef.current = setTimeout(() => setBlockedInputNotice(false), 1400)
        callbacksRef.current.onStrokeEvent({
          generation: generationRef.current,
          kind: 'blocked',
          pointerType: e.pointerType,
        })
        return
      }

      // Stop loop animation (Trace guide) as soon as user begins drawing
      if (!isSelfCheck && adapterRef.current) {
        adapterRef.current.stopLoopAnimation()
      }

      // Track only one primary pointer at a time (PR1 A1 / PR3 C3)
      if (!e.isPrimary || activePointerIdRef.current !== null) return
      activePointerIdRef.current = e.pointerId

      if (showUserInkLayer) {
        if (isSelfCheck) {
          try {
            el.setPointerCapture?.(e.pointerId)
          } catch {
            // Safe fallback in browsers/tests without pointer capture
          }
        }
        selfCheckStartMsRef.current = performance.now()
        const pt = toNormalizedPoint(e.clientX, e.clientY, e.pressure || 0.5)
        activeInkStrokeRef.current = { points: [pt] }
        setDraftStroke(activeInkStrokeRef.current)
      }
    }

    const handlePointerMoveCapture = (e: PointerEvent) => {
      if (!isPointerAllowed(e.pointerType, penOnlyRef.current)) {
        e.preventDefault()
        e.stopPropagation()
        return
      }
      if (
        showUserInkLayer &&
        activePointerIdRef.current !== null &&
        e.pointerId === activePointerIdRef.current &&
        activeInkStrokeRef.current
      ) {
        const pt = toNormalizedPoint(e.clientX, e.clientY, e.pressure || 0.5)
        activeInkStrokeRef.current = {
          points: [...activeInkStrokeRef.current.points, pt],
        }
        setDraftStroke(activeInkStrokeRef.current)
      }
    }

    const onUp = (e: PointerEvent) => finishOrCancelDraft('pointerup', e)
    const onCancel = (e: PointerEvent) => finishOrCancelDraft('pointercancel', e)
    const onLostCapture = (e: PointerEvent) => finishOrCancelDraft('lostpointercapture', e)

    const blockTouchIfPenOnly = (e: TouchEvent) => {
      // Pointer Events identifies the source as pen before compatibility touch
      // events may be emitted. Let those events reach Hanzi Writer for stylus input.
      if (penOnlyRef.current && lastPointerTypeRef.current !== 'pen') {
        e.preventDefault()
        e.stopPropagation()
        setBlockedInputNotice(true)
        if (blockedInputTimerRef.current) clearTimeout(blockedInputTimerRef.current)
        blockedInputTimerRef.current = setTimeout(() => setBlockedInputNotice(false), 1400)
      }
    }

    const blockMouseIfPenOnly = (e: MouseEvent) => {
      if (penOnlyRef.current && lastPointerTypeRef.current !== 'pen') {
        e.preventDefault()
        e.stopPropagation()
      }
    }

    el.addEventListener('pointerdown', handlePointerDownCapture, { capture: true, passive: false })
    el.addEventListener('pointermove', handlePointerMoveCapture, { capture: true, passive: false })
    el.addEventListener('pointerup', onUp, { capture: true })
    el.addEventListener('pointercancel', onCancel, { capture: true })
    el.addEventListener('lostpointercapture', onLostCapture, { capture: true })
    el.addEventListener('touchstart', blockTouchIfPenOnly, { capture: true, passive: false })
    el.addEventListener('touchmove', blockTouchIfPenOnly, { capture: true, passive: false })
    el.addEventListener('mousedown', blockMouseIfPenOnly, { capture: true, passive: false })
    el.addEventListener('mousemove', blockMouseIfPenOnly, { capture: true, passive: false })

    return () => {
      if (blockedInputTimerRef.current) clearTimeout(blockedInputTimerRef.current)
      el.removeEventListener('pointerdown', handlePointerDownCapture, true)
      el.removeEventListener('pointermove', handlePointerMoveCapture, true)
      el.removeEventListener('pointerup', onUp, true)
      el.removeEventListener('pointercancel', onCancel, true)
      el.removeEventListener('lostpointercapture', onLostCapture, true)
      el.removeEventListener('touchstart', blockTouchIfPenOnly, true)
      el.removeEventListener('touchmove', blockTouchIfPenOnly, true)
      el.removeEventListener('mousedown', blockMouseIfPenOnly, true)
      el.removeEventListener('mousemove', blockMouseIfPenOnly, true)
    }
  }, [isSelfCheck, showUserInkLayer, toNormalizedPoint, t])

  useImperativeHandle(ref, () => ({
    erase: () => {
      setInkStrokes([])
      setDraftStroke(null)
      activeInkStrokeRef.current = null
      activePointerIdRef.current = null
      acceptedInkCountRef.current = 0
      setStrokeProgress((prev) => ({ current: 0, total: prev.total }))
      callbacksRef.current.onAcceptedInkCountChange(0)

      if (!isSelfCheck && adapterRef.current) {
        adapterRef.current.reset(makeQuizOptions(generationRef.current))
      }
    },
    hint: () => {
      if (isSelfCheck || !adapterRef.current) return
      adapterRef.current.showHint()
      callbacksRef.current.onStrokeEvent({
        generation: generationRef.current,
        kind: 'hint',
        pointerType: lastPointerTypeRef.current,
      })
    },
    animate: () => {
      if (isSelfCheck) {
        setIsAnimatingSelfCheck(true)
        setTimeout(() => setIsAnimatingSelfCheck(false), 1100)
        return
      }
      if (!adapterRef.current) return
      const activeGen = generationRef.current
      void adapterRef.current.animateCharacter().then(() => {
        if (activeGen !== generationRef.current) return
        if (!display.showCheckmarkBadge) {
          adapterRef.current?.startQuiz(makeQuizOptions(activeGen))
        }
      })
    },
  }))

  const renderedInkStrokes = useMemo(() => {
    const list = draftStroke ? [...inkStrokes, draftStroke] : inkStrokes
    if (strokeType === 'invisible') return []
    return list.flatMap((stroke, strokeIndex) => {
      const points = stroke.points
      if (points.length < 2) return []
      const segmentLengths = points.slice(1).map((point, index) => {
        const previous = points[index]
        return Math.hypot(point.x - previous.x, point.y - previous.y)
      })
      const totalLength = segmentLengths.reduce((sum, length) => sum + length, 0) || 1
      let distance = 0
      return segmentLengths.map((length, index) => {
        const start = points[index]
        const end = points[index + 1]
        const progress = (distance + length / 2) / totalLength
        distance += length
        const averagePressure = (start.pressure + end.pressure) / 2
        const strokeWidth = strokeType === 'calligraphy'
          ? (18 + averagePressure * 28) * (0.42 + 0.58 * Math.sin(Math.PI * progress) ** 0.55)
          : 20
        return {
          id: `${strokeIndex}-${index}`,
          d: `M ${start.x.toFixed(1)} ${start.y.toFixed(1)} L ${end.x.toFixed(1)} ${end.y.toFixed(1)}`,
          strokeWidth,
        }
      })
    })
  }, [inkStrokes, draftStroke, strokeType])


  return (
    <div className={styles.container}>
      {blockedInputNotice && (
        <div className={styles.penOnlyNotice} role="status">
          {t('writing.status.penOnlyBlocked')}
        </div>
      )}
      <div
        ref={wrapperRef}
        className={styles.wrapper}
        style={maxBoardPx ? { maxWidth: `${maxBoardPx}px` } : undefined}
        data-testid="writing-board"
        data-grid-style={gridStyle}
        data-pen-only={penOnly ? 'true' : 'false'}
        data-mode={writingMode}
        data-stage={stage}
        data-outline={display.showOutlineLayer ? 'visible' : 'hidden'}
      >
        <WritingGrid style={gridStyle} />

        {/* Hanzi Writer host (guidedNeat & guidedInk) */}
        <div
          ref={writerHostRef}
          className={styles.writerHost}
          style={{ display: isSelfCheck ? 'none' : 'flex' }}
        />

        {/* Self-check reference SVG strictly driven by display.showOutlineLayer (never leaks before Check/Show) */}
        {isSelfCheck && strokeData && (display.showOutlineLayer || isAnimatingSelfCheck) && (
          <svg className={styles.inkOverlay} viewBox="0 0 1000 1000" aria-hidden="true">
            <g transform={GUIDE_TRANSFORM}>
              {strokeData.strokes.map((pathD, idx) => (
                <path key={idx} d={pathD} fill="var(--qz-outline)" opacity={0.82} />
              ))}
            </g>
          </svg>
        )}

        {/* User ink overlay (guidedInk, selfCheck, and calligraphy in guidedNeat) */}
        {showUserInkLayer && (
          <svg className={styles.inkOverlay} viewBox="0 0 1000 1000" aria-hidden="true">
            {renderedInkStrokes.map((s) => (
              <path
                key={s.id}
                d={s.d}
                fill="none"
                stroke="var(--qz-ink)"
                strokeWidth={s.strokeWidth}
                strokeLinecap="round"
                strokeLinejoin="round"
              />
            ))}
          </svg>
        )}

        {/* Self-check pointer surface */}
        {isSelfCheck && (
          <div
            className={styles.selfCheckSurface}
            aria-label={t('writing.status.selfCheckPrompt')}
          />
        )}

        {/* Top-left stroke progress counter */}
        {!hideStrokeCounter && (totalMistakes > 0 || (!isSelfCheck && strokeProgress.total > 0)) && (
          <div className={styles.badgeLeft} aria-live="polite">
            {totalMistakes > 0 && (
              <>
                <RotateCw size={12} strokeWidth={2.2} />
                <span>{totalMistakes}</span>
                <span aria-hidden="true">·</span>
              </>
            )}
            <span>
              {t('writing.status.strokeProgress', {
                current: Math.min(strokeProgress.current, strokeProgress.total),
                total: strokeProgress.total,
              })}
            </span>
          </div>
        )}

        {/* Checkmark badge strictly for verified engine completion (never on blank self-check!) */}
        {display.showCheckmarkBadge && (
          <div className={styles.badgeRight} aria-label={t('writing.status.completed')}>
            <Check size={22} strokeWidth={2.2} />
          </div>
        )}

        {(isLoading || loadError) && (
          <div
            className={styles.loadingOverlay}
            role={loadError ? 'alert' : 'status'}
            aria-label={loadError ? undefined : t('writing.status.loading')}
          >
            {loadError ? (
              <span className={styles.errorText}>{loadError}</span>
            ) : (
              <span className={styles.loadingSpinner} aria-hidden="true" />
            )}
          </div>
        )}
      </div>


    </div>
  )
}
