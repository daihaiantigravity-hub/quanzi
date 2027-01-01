export type LocaleCode = 'vi' | 'en' | 'zh'
export type ScriptSystem = 'simplified' | 'traditional'
export type ThemeId = 'rice' | 'white' | 'dark' | 'bamboo'

/**
 * Strictly separated axes per PR1–PR6.
 */
export type SessionMode = 'demo' | 'tutorial' | 'learn' | 'practice' | 'review' | 'endless'
export type WritingStage = 'trace' | 'outline' | 'memory'
export type WritingMode = 'guidedNeat' | 'guidedInk' | 'selfCheck'
export type InteractionPhase = 'drawing' | 'comparing' | 'committing' | 'complete'
export type RevealState = 'none' | 'hint' | 'full'
export type StrokeVisualType = 'calligraphy' | 'classic' | 'invisible'
export type GradeVerdict = 'correct' | 'incorrect' | 'forgot'
export type GradeStatus = 'pending' | GradeVerdict
export type InputEvidence = 'none' | 'engine_complete' | 'self_check_ink'
export type SessionStatus = 'active' | 'paused' | 'finished'
export type SrsPhase = 'new' | 'learning' | 'scheduled' | 'needsRelearn'
export type MeaningRecallOutcome = 'remembered' | 'forgot' | 'notAvailable'

export interface GlyphComponent {
  symbol: string
  meaningVi: string
  meaningEn: string
}

export interface CharacterEntry {
  char: string
  traditional: string
  simplified: string
  pinyin: string
  hanViet: string
  meaningVi: string
  meaningEn: string
  radical: string
  radicalNameVi: string
  strokeCount: number
  structure?: string
  components?: GlyphComponent[]
  focusTagVi: string
  isTraditionalDemo?: boolean
}

export interface PracticeItem {
  id: string
  simplified: string
  traditional: string
  pinyin: string
  hanViet: string
  meaningVi: string
  meaningEn: string
  glyphs: string[]
  isCompound?: boolean
  focusTagVi?: string
  scriptTrack?: ScriptSystem | 'shared'
  sourceId?: string
  strokeCoverage?: 'complete' | 'partial' | 'none'
}

export interface StageMistakes {
  trace: number
  outline: number
  memory: number
}

export interface PendingRelearn {
  triggerAttemptId: string
  penaltyApplied: boolean
  penaltyLevel: number
  day: string
}

export interface SessionRecord {
  sessionId: string
  mode: Exclude<SessionMode, 'demo'>
  setId: string
  queue: string[]
  cursorIndex: number
  script: ScriptSystem
  status: SessionStatus
  activeDurationMs: number
  revision: number
  createdAt: number
  updatedAt: number
  groupId?: string
  groupCount?: number
  hasNextGroup?: boolean
  repeatCurrentItem?: boolean
  isRelearnActive?: boolean
  relearnTriggerAttemptId?: string | null
  relearnCountForCurrentCard?: number
  packVersion?: string
}

export interface DraftRecord {
  sessionId: string
  attemptId: string
  itemId: string
  stage: WritingStage
  glyphIndex: number
  completedStrokes: number
  stageMistakes: StageMistakes
  stageMistakesThisPass?: number
  hintCount: number
  usedReveal: boolean
  elapsedMs: number
  strokeDataVersion: number
  revision: number
  updatedAt: number
  isRelearn?: boolean
  triggerAttemptId?: string | null
}

export interface CommittedAttemptRecord {
  sessionId: string
  attemptId: string
  itemId: string
  glyphs: string[]
  mode: Exclude<SessionMode, 'demo'>
  verdict: GradeVerdict
  roundsCompleted: number
  stageMistakes: StageMistakes
  mistakeCount: number
  hintCount: number
  usedReveal: boolean
  inputEvidence: InputEvidence
  durationMs: number
  studyDay: string
  timezoneOffsetMin: number
  committedAt: number
  meaningRecallOutcome?: MeaningRecallOutcome
  srsLevelBefore?: number
  srsLevelAfter?: number
  isRelearn?: boolean
}

export interface ItemProgressRecord {
  itemId: string
  firstLearnedAt: number | null
  declaredKnownAt?: number | null
  lastPracticedAt: number
  lastReviewedAt?: number | null
  attemptCount: number
  correctCount: number
  incorrectCount: number
  forgotCount: number
  script: ScriptSystem
  // PR4 SRS fields (populated via migration v1->v2 and applySrs)
  level: number
  phase: SrsPhase
  nextReviewDate: string | null
  nextReviewAt: number | null
  srsLastEvaluatedDay: string | null
  streakCorrect: number
  pendingRelearn: PendingRelearn | null
  provenance?: 'live' | 'manual' | 'migrated'
}

export interface GoalRecord {
  goalId: string
  mode: 'byDay' | 'byDate'
  targetPerDay?: number
  targetAdditional?: number
  baselineLearned: number
  effectiveDay: string
  deadlineDate?: string
  timeZone: string
  createdAt: number
}

export interface DayLedgerRecord {
  studyDay: string
  quota: number
  learnedNewCount: number
  reviewedCount: number
  activeMs: number
}

export interface FolderRecord {
  folderId: string
  name: string
  parentId: string | null // null = root
  createdAt: number
  updatedAt: number
}

export interface CustomDeckRecord {
  deckId: string
  name: string
  parentId: string | null // folderId or null for root
  coverChar: string
  createdAt: number
  updatedAt: number
}

export interface DeckMembershipRecord {
  deckId: string
  cardId: string
  order: number
  addedAt: number
}

export interface CustomEntryRecord {
  entryId: string
  simplified: string
  traditional: string
  pinyin: string
  meaningVi: string
  meaningEn: string
  glyphs: string[]
  strokeCoverage?: 'complete' | 'partial' | 'none'
  source: 'manual'
  createdAt: number
}

export interface EntryOverrideRecord {
  entryId: string
  locale: 'vi' | 'en'
  customMeaning: string
  updatedAt: number
}

export interface PreferenceRecord {
  key: string
  value: unknown
  updatedAt: number
}

export interface PackRegistryRecord {
  packId: string
  version: string
  active: boolean
  totalBytes: number
  artifactCount: number
  installedAt: number
  verified: boolean
}

export interface RecognitionAttemptRecord {
  id: string
  cardId: string
  kind: 'r1_char_to_meaning' | 'r2_prompt_to_char'
  correct: boolean
  skipped: boolean
  committedAt: number
}

export interface CompletedAttempt {
  attemptId: string
  sessionId: string
  itemId: string
  glyph: string
  stage: WritingStage
  writingMode: WritingMode
  mistakes: number
  hintsUsed: number
  revealed: boolean
  grade: GradeStatus
  durationMs: number
  pointerTypes: string[]
  completedAt: number
}
