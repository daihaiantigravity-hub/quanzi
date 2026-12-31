import { create } from 'zustand'
import { M2_PRACTICE_ITEMS } from '../../../data/m2Characters'
import type {
  CompletedAttempt,
  GradeStatus,
  LocaleCode,
  ScriptSystem,
  ThemeId,
  WritingStage,
} from '../../../types/domain.types'

export interface DiagnosticStrokeEvent {
  id: number
  timestamp: string
  kind: 'correct' | 'mistake' | 'backwards' | 'autoHint' | 'hint' | 'blocked' | 'complete'
  message: string
  pointerType: string
  durationMs?: number
}

interface WritingDemoState {
  // Demo-only app state. Durable preferences live in core/preferences.
  theme: ThemeId
  locale: LocaleCode
  scriptSystem: ScriptSystem
  hasSeenOnboarding: boolean

  // Session state
  sessionId: string
  sessionStartedAt: number
  activeItemId: string
  activeGlyphIndex: number
  activeStage: WritingStage
  markedKnownIds: string[]
  attempts: CompletedAttempt[]

  // Ephemeral M2 diagnostics
  lastPointerType: string
  lastPressure: number | null
  lastStrokeLatencyMs: number | null
  blockedNonPenCount: number
  eventLog: DiagnosticStrokeEvent[]
  nextEventId: number

  // Actions
  setTheme: (theme: ThemeId) => void
  setLocale: (locale: LocaleCode) => void
  setScriptSystem: (script: ScriptSystem) => void
  completeOnboarding: (locale: LocaleCode, script: ScriptSystem) => void

  selectItem: (itemId: string, stage?: WritingStage) => void
  setActiveGlyphIndex: (index: number) => void
  setActiveStage: (stage: WritingStage) => void
  markKnownTemp: (itemId: string) => void
  undoMarkKnownTemp: (itemId: string) => void
  recordAttempt: (attempt: Omit<CompletedAttempt, 'attemptId' | 'sessionId' | 'completedAt'>) => void
  updateLatestAttemptGrade: (itemId: string, glyph: string, grade: GradeStatus) => void
  resetSession: () => void

  setPointerSample: (pointerType: string, pressure: number | null) => void
  incrementBlockedNonPen: (pointerType: string) => void
  setLastStrokeLatencyMs: (ms: number) => void
  appendLog: (event: Omit<DiagnosticStrokeEvent, 'id' | 'timestamp'>) => void
  clearLog: () => void
}

function makeSessionId(): string {
  return `demo-${Date.now().toString(36)}`
}

function formatClock(): string {
  const d = new Date()
  return d.toTimeString().slice(0, 8)
}

export const useWritingDemoStore = create<WritingDemoState>((set) => ({
  theme: 'rice',
  locale: 'vi',
  scriptSystem: 'simplified',
  hasSeenOnboarding: false,

  sessionId: makeSessionId(),
  sessionStartedAt: Date.now(),
  activeItemId: M2_PRACTICE_ITEMS[0].id,
  activeGlyphIndex: 0,
  activeStage: 'trace',
  markedKnownIds: [],
  attempts: [],

  lastPointerType: '—',
  lastPressure: null,
  lastStrokeLatencyMs: null,
  blockedNonPenCount: 0,
  eventLog: [],
  nextEventId: 1,

  setTheme: (theme) => set({ theme }),
  setLocale: (locale) => set({ locale }),
  setScriptSystem: (scriptSystem) => set({ scriptSystem }),
  completeOnboarding: (locale, scriptSystem) =>
    set({
      locale,
      scriptSystem,
      hasSeenOnboarding: true,
      activeItemId: 'm2-一',
      activeGlyphIndex: 0,
      activeStage: 'trace',
    }),

  selectItem: (itemId, stage = 'trace') =>
    set({ activeItemId: itemId, activeGlyphIndex: 0, activeStage: stage }),
  setActiveGlyphIndex: (activeGlyphIndex) => set({ activeGlyphIndex }),
  setActiveStage: (activeStage) => set({ activeStage, activeGlyphIndex: 0 }),
  markKnownTemp: (itemId) =>
    set((s) => ({
      markedKnownIds: s.markedKnownIds.includes(itemId)
        ? s.markedKnownIds
        : [...s.markedKnownIds, itemId],
    })),
  undoMarkKnownTemp: (itemId) =>
    set((s) => ({ markedKnownIds: s.markedKnownIds.filter((id) => id !== itemId) })),

  recordAttempt: (attempt) =>
    set((s) => ({
      attempts: [
        ...s.attempts,
        {
          ...attempt,
          attemptId: `att-${s.attempts.length + 1}-${Date.now().toString(36)}`,
          sessionId: s.sessionId,
          completedAt: Date.now(),
        },
      ],
    })),

  updateLatestAttemptGrade: (itemId, glyph, grade) =>
    set((s) => {
      const idx = [...s.attempts]
        .reverse()
        .findIndex((a) => a.itemId === itemId && a.glyph === glyph)
      if (idx === -1) return s
      const realIdx = s.attempts.length - 1 - idx
      const next = [...s.attempts]
      next[realIdx] = { ...next[realIdx], grade }
      return { attempts: next }
    }),

  resetSession: () =>
    set({
      sessionId: makeSessionId(),
      sessionStartedAt: Date.now(),
      attempts: [],
      blockedNonPenCount: 0,
      eventLog: [],
    }),

  setPointerSample: (pointerType, pressure) =>
    set({ lastPointerType: pointerType, lastPressure: pressure }),
  incrementBlockedNonPen: (pointerType) =>
    set((s) => ({
      blockedNonPenCount: s.blockedNonPenCount + 1,
      lastPointerType: pointerType,
      eventLog: [
        {
          id: s.nextEventId,
          timestamp: formatClock(),
          kind: 'blocked' as const,
          message: `Chặn thao tác ${pointerType} (Pen Only)`,
          pointerType,
        },
        ...s.eventLog,
      ].slice(0, 40),
      nextEventId: s.nextEventId + 1,
    })),
  setLastStrokeLatencyMs: (ms) => set({ lastStrokeLatencyMs: ms }),
  appendLog: (event) =>
    set((s) => ({
      eventLog: [
        {
          ...event,
          id: s.nextEventId,
          timestamp: formatClock(),
        },
        ...s.eventLog,
      ].slice(0, 40),
      nextEventId: s.nextEventId + 1,
    })),
  clearLog: () => set({ eventLog: [] }),
}))
