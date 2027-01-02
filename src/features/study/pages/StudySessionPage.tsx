import { Check, Play, RotateCcw } from "lucide-react";
import { useCallback, useEffect, useMemo, useRef, useState } from "react";
import { useTranslation } from "react-i18next";
import { useLocation, useNavigate, useParams } from "react-router-dom";
import { SessionShell } from "../../../components/layout/SessionShell";
import { Button } from "../../../components/ui/Button";
import { Card } from "../../../components/ui/Card";
import { speakChinese } from "../../../core/audio/tts";
import { getLocalizedMeaning } from "../../../core/i18n/meaning";
import {
  getAllowedWritingModes,
  nextStageIndex,
  shouldAutoAdvanceStageOnComplete,
  shouldShowStageDots,
} from "../../../core/session/sessionMachine";
import { computeStudySummary } from "../../../core/session/studyMetrics";
import {
  canCommitGrade,
  createInitialInteractionState,
  deriveInputEvidence,
  selectBoardDisplayState,
  transitionOnModeChange,
  type InteractionState,
} from "../../../core/session/writingContract";
import { DEFAULT_STUDY_TIMEZONE } from "../../../core/srs/studyCalendar";
import {
  STAGE_ORDER,
  type CharacterStrokeData,
} from "../../../core/stroke-engine/strokeEngine.types";
import { getStudyItemById, STUDY_SETS } from "../../../data/basicSet";
import {
  loadFullLexicon,
  loadHskCatalog,
  type HskCatalogSetMeta,
} from "../../../data/hskCatalog";
import { M2_CHAR_MAP } from "../../../data/m2Characters";
import { studyRepository } from "../../../database/repositories/studyRepository";
import { usePreferencesStore } from "../../../core/preferences/preferencesStore";
import type {
  CommittedAttemptRecord,
  CustomEntryRecord,
  GradeVerdict,
  SessionRecord,
  StageMistakes,
  WritingMode,
  WritingStage,
} from "../../../types/domain.types";
import { CharacterInfo } from "../../writing/components/CharacterInfo/CharacterInfo";
import { ConfirmDialog } from "../../writing/components/ConfirmDialog/ConfirmDialog";
import { EditDefinitionDialog } from "../../writing/components/EditDefinitionDialog";
import { SessionSummaryDialog } from "../../writing/components/SessionSummaryDialog/SessionSummaryDialog";
import { StageIndicator } from "../../writing/components/StageIndicator/StageIndicator";
import {
  WritingBoard,
  type WritingBoardHandle,
} from "../../writing/components/WritingBoard/WritingBoard";
import { WritingQuickSettings } from "../../writing/components/WritingQuickSettings/WritingQuickSettings";
import { WritingToolbar } from "../../writing/components/WritingToolbar/WritingToolbar";
import { useWritingDemoStore } from "../../writing/stores/writingDemo.store";
import styles from "./StudySessionPage.module.scss";

function makeAttemptId(): string {
  return `att-${Date.now().toString(36)}-${Math.random().toString(36).slice(2, 7)}`;
}

interface PendingCommit {
  attemptId: string;
  itemId: string;
  verdict: GradeVerdict;
  inputEvidence: "none" | "engine_complete" | "self_check_ink";
  durationMs: number;
  stageMistakes: StageMistakes;
  memoryMistakesForSrs?: number;
  hintCount: number;
  usedReveal: boolean;
  roundsCompleted: number;
  glyphs: string[];
  isRelearn?: boolean;
  triggerAttemptId?: string | null;
}

function getAutomaticPracticeVerdict(args: {
  mistakes: number;
  hintCount: number;
  usedReveal: boolean;
}): GradeVerdict {
  return args.mistakes >= 3 || args.hintCount >= 3 || args.usedReveal
    ? "incorrect"
    : "correct";
}

export function StudySessionPage() {
  const { id: sessionId } = useParams<{ id: string }>();
  const { t, i18n } = useTranslation();
  const navigate = useNavigate();
  const location = useLocation();
  const returnTo =
    (location.state as { returnTo?: string } | null)?.returnTo ?? null;
  const quickPractice =
    (location.state as { quickPractice?: boolean } | null)?.quickPractice ??
    false;
  const returnState =
    (location.state as { returnState?: unknown } | null)?.returnState ?? null;
  const prefs = useWritingDemoStore();
  const writingPrefs = usePreferencesStore();
  const boardRef = useRef<WritingBoardHandle | null>(null);

  const [loadState, setLoadState] = useState<
    "loading" | "ready" | "missing" | "error"
  >("loading");
  const [session, setSession] = useState<SessionRecord | null>(null);
  const [customEntries, setCustomEntries] = useState<CustomEntryRecord[]>([]);
  const [committedAttempts, setCommittedAttempts] = useState<
    CommittedAttemptRecord[]
  >([]);
  const [activeAttemptId, setActiveAttemptId] = useState<string>("");
  const [activeGlyphIndex, setActiveGlyphIndex] = useState(0);
  const [restoredStartStroke, setRestoredStartStroke] = useState(0);
  const [completedGlyphIndices, setCompletedGlyphIndices] = useState<number[]>(
    [],
  );
  const [maxReachedStage, setMaxReachedStage] = useState<WritingStage>("trace");
  const [isRelearnCard, setIsRelearnCard] = useState(false);
  const [relearnTriggerId, setRelearnTriggerId] = useState<string | null>(null);
  const [stageMistakes, setStageMistakes] = useState<StageMistakes>({
    trace: 0,
    outline: 0,
    memory: 0,
  });
  const [stageMistakesThisPass, setStageMistakesThisPass] = useState(0);
  const [repeatCurrentStageOnComplete, setRepeatCurrentStageOnComplete] =
    useState(false);
  const [interaction, setInteraction] = useState<InteractionState>(() =>
    createInitialInteractionState({
      sessionMode: "learn",
      stage: "trace",
      writingMode: "guidedNeat",
      attemptId: "init",
    }),
  );

  const [settingsOpen, setSettingsOpen] = useState(false);
  const [menuOpen, setMenuOpen] = useState(false);
  const [summaryOpen, setSummaryOpen] = useState(false);
  const [pendingModeConfirm, setPendingModeConfirm] =
    useState<WritingMode | null>(null);
  const [confirmKnownOpen, setConfirmKnownOpen] = useState(false);
  const [saveError, setSaveError] = useState<string | null>(null);
  const [staleConflict, setStaleConflict] = useState(false);
  const [pendingCommit, setPendingCommit] = useState<PendingCommit | null>(
    null,
  );
  const [editDefOpen, setEditDefOpen] = useState(false);
  const [hskSetMeta, setHskSetMeta] = useState<HskCatalogSetMeta | null>(null);
  const [customMeaningMap, setCustomMeaningMap] = useState<Map<string, string>>(
    new Map(),
  );

  useEffect(() => {
    studyRepository
      .listOverrides()
      .then((rows) => {
        const m = new Map<string, string>();
        for (const r of rows) {
          if (r.locale === "vi") m.set(r.entryId, r.customMeaning);
        }
        setCustomMeaningMap(m);
      })
      .catch(() => {
        setCustomMeaningMap(new Map());
      });
  }, []);

  const revisionRef = useRef(0);
  const cardStartedAtRef = useRef(0);
  const isCommittingRef = useRef(false);
  const autoAdvanceTimerRef = useRef<number | null>(null);
  const checkpointChainRef = useRef<Promise<void>>(Promise.resolve());

  const clearAutoTimer = useCallback(() => {
    if (autoAdvanceTimerRef.current !== null) {
      window.clearTimeout(autoAdvanceTimerRef.current);
      autoAdvanceTimerRef.current = null;
    }
  }, []);

  const applyHydrated = useCallback(
    (
      sess: SessionRecord,
      draft: Awaited<ReturnType<typeof studyRepository.getDraft>>,
      attempts: CommittedAttemptRecord[],
      customs: CustomEntryRecord[],
    ) => {
      setCustomEntries(customs);
      const itemId =
        draft?.itemId ??
        sess.queue[
          Math.min(sess.cursorIndex, Math.max(0, sess.queue.length - 1))
        ];
      if (!itemId) {
        setSession(sess);
        setCommittedAttempts(attempts);
        setLoadState("ready");
        setSummaryOpen(true);
        return;
      }

      const defaultStage: WritingStage =
        sess.mode === "practice" ||
        sess.mode === "review" ||
        sess.mode === "endless"
          ? "memory"
          : "trace";
      const initialStage: WritingStage = draft?.stage ?? defaultStage;
      const attemptId = draft?.attemptId ?? makeAttemptId();
      const writingMode: WritingMode =
        quickPractice
          ? writingPrefs.writingMode === "selfCheck"
            ? "guidedNeat"
            : writingPrefs.writingMode
          : sess.mode === "practice" ||
        sess.mode === "review" ||
        sess.mode === "endless" ||
        initialStage === "memory"
          ? writingPrefs.writingMode
          : writingPrefs.writingMode === "selfCheck"
            ? "guidedNeat"
            : writingPrefs.writingMode;

      revisionRef.current = sess.revision;
      cardStartedAtRef.current = Date.now() - (draft?.elapsedMs ?? 0);

      setSession(sess);
      setCommittedAttempts(attempts);
      setActiveAttemptId(attemptId);
      setActiveGlyphIndex(draft?.glyphIndex ?? 0);
      setRestoredStartStroke(draft?.completedStrokes ?? 0);
      setCompletedGlyphIndices(
        Array.from({ length: draft?.glyphIndex ?? 0 }, (_, idx) => idx),
      );
      setMaxReachedStage(initialStage);
      setIsRelearnCard(Boolean(draft?.isRelearn));
      setRelearnTriggerId(draft?.triggerAttemptId ?? null);
      setStageMistakes(
        draft?.stageMistakes ?? { trace: 0, outline: 0, memory: 0 },
      );
      setStageMistakesThisPass(draft?.stageMistakesThisPass ?? 0);
      setInteraction(
        createInitialInteractionState({
          sessionMode: draft?.isRelearn ? "learn" : sess.mode,
          stage: initialStage,
          writingMode,
          attemptId,
          usedReveal: draft?.usedReveal ?? false,
          mistakeCount:
            (draft?.stageMistakes.trace ?? 0) +
            (draft?.stageMistakes.outline ?? 0) +
            (draft?.stageMistakes.memory ?? 0),
          hintCount: draft?.hintCount ?? 0,
        }),
      );
      setStaleConflict(false);
      setSaveError(null);
      setPendingCommit(null);
      setLoadState("ready");
    },
    [quickPractice, writingPrefs.writingMode],
  );

  const reloadSessionNow = useCallback(async () => {
    if (!sessionId) {
      setLoadState("missing");
      return;
    }
    try {
      const [sess, draft, attempts, customs] = await Promise.all([
        studyRepository.getSession(sessionId),
        studyRepository.getDraft(sessionId),
        studyRepository.listSessionAttempts(sessionId),
        studyRepository.listCustomEntries(),
      ]);
      if (!sess) {
        setLoadState("missing");
        return;
      }
      if (sess.queue.some((itemId) => !getStudyItemById(itemId, customs))) {
        await loadFullLexicon();
      }
      applyHydrated(sess, draft, attempts, customs);
    } catch {
      setLoadState("error");
    }
  }, [sessionId, applyHydrated]);

  useEffect(() => {
    let cancelled = false;
    const run = async () => {
      if (!sessionId) {
        if (!cancelled) setLoadState("missing");
        return;
      }
      try {
        const [sess, draft, attempts, customs] = await Promise.all([
          studyRepository.getSession(sessionId),
          studyRepository.getDraft(sessionId),
          studyRepository.listSessionAttempts(sessionId),
          studyRepository.listCustomEntries(),
        ]);
        if (cancelled) return;
        if (!sess) {
          setLoadState("missing");
          return;
        }
        if (sess.queue.some((itemId) => !getStudyItemById(itemId, customs))) {
          await loadFullLexicon();
        }
        if (cancelled) return;
        applyHydrated(sess, draft, attempts, customs);
        void loadHskCatalog().then((catalog) => {
          if (cancelled || !catalog) return;
          const meta = catalog.sets.find((s) => s.id === sess.setId);
          if (meta) setHskSetMeta(meta);
        });
      } catch {
        if (!cancelled) setLoadState("error");
      }
    };
    void run();
    return () => {
      cancelled = true;
      clearAutoTimer();
    };
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [sessionId]);

  const queueCheckpoint = useCallback(
    (patch: {
      attemptId?: string;
      itemId?: string;
      stage?: WritingStage;
      glyphIndex?: number;
      completedStrokes?: number;
      stageMistakes?: StageMistakes;
      stageMistakesThisPass?: number;
      hintCount?: number;
      usedReveal?: boolean;
      isRelearn?: boolean;
      triggerAttemptId?: string | null;
    }) => {
      if (!session || session.status === "finished") return;
      checkpointChainRef.current = checkpointChainRef.current
        .catch(() => undefined)
        .then(async () => {
          if (isCommittingRef.current) return;
          const res = await studyRepository.saveDraftCheckpoint({
            sessionId: session.sessionId,
            expectedRevision: revisionRef.current,
            attemptId: patch.attemptId ?? activeAttemptId,
            itemId: patch.itemId ?? session.queue[session.cursorIndex],
            stage: patch.stage ?? interaction.stage,
            glyphIndex: patch.glyphIndex ?? activeGlyphIndex,
            completedStrokes: patch.completedStrokes ?? 0,
            stageMistakes: patch.stageMistakes ?? stageMistakes,
            stageMistakesThisPass:
              patch.stageMistakesThisPass ?? stageMistakesThisPass,
            hintCount: patch.hintCount ?? interaction.hintCount,
            usedReveal: patch.usedReveal ?? interaction.usedReveal,
            elapsedMs: Math.max(0, Date.now() - cardStartedAtRef.current),
            isRelearn: patch.isRelearn ?? isRelearnCard,
            triggerAttemptId: patch.triggerAttemptId ?? relearnTriggerId,
          });
          if (res.status === "saved") {
            revisionRef.current = res.revision;
          } else if (res.status === "stale_revision") {
            setStaleConflict(true);
          }
        });
    },
    [
      session,
      activeAttemptId,
      interaction.stage,
      interaction.hintCount,
      interaction.usedReveal,
      activeGlyphIndex,
      stageMistakes,
      stageMistakesThisPass,
      isRelearnCard,
      relearnTriggerId,
    ],
  );

  const activeItemId = session
    ? session.queue[
        Math.min(session.cursorIndex, Math.max(0, session.queue.length - 1))
      ]
    : undefined;
  const activeItem = activeItemId
    ? getStudyItemById(activeItemId, customEntries)
    : undefined;
  const activeGlyph =
    activeItem?.glyphs[activeGlyphIndex] ?? activeItem?.glyphs[0] ?? "一";
  const glyphEntry = M2_CHAR_MAP[activeGlyph];
  const lastAutoPronouncedAttemptRef = useRef<string | null>(null);

  useEffect(() => {
    if (!writingPrefs.autoPronounce || !activeItem || !activeAttemptId) return;
    if (lastAutoPronouncedAttemptRef.current === activeAttemptId) return;

    const character =
      session?.script === "traditional"
        ? activeItem.traditional
        : activeItem.simplified;
    if (!character) return;

    lastAutoPronouncedAttemptRef.current = activeAttemptId;
    speakChinese(character, session?.script ?? "simplified");
  }, [activeAttemptId, activeItem, session?.script, writingPrefs.autoPronounce]);

  useEffect(() => {
  }, [activeItemId]);

  const display = useMemo(
    () => selectBoardDisplayState(interaction),
    [interaction],
  );
  const summaryStats = useMemo(
    () => computeStudySummary(committedAttempts),
    [committedAttempts],
  );

  const executeCommit = useCallback(
    async (payload: PendingCommit) => {
      if (!session || isCommittingRef.current) return;
      isCommittingRef.current = true;
      setSaveError(null);
      setInteraction((s) => ({ ...s, phase: "committing" }));

      try {
        const nextIndex = session.cursorIndex + 1;
        const isLast =
          quickPractice || session.mode === "endless"
            ? false
            : nextIndex >= session.queue.length;
        const nextItemId =
          quickPractice
            ? session.queue[session.cursorIndex]
            : session.mode === "endless"
            ? session.queue[nextIndex % session.queue.length]
            : isLast
              ? undefined
              : session.queue[nextIndex];
        const nextStage: WritingStage =
          session.mode === "practice" ||
          session.mode === "review" ||
          session.mode === "endless"
            ? "memory"
            : "trace";
        const nextAttemptId = makeAttemptId();

        const result = await studyRepository.commitAttempt({
          sessionId: session.sessionId,
          attemptId: payload.attemptId,
          expectedRevision: revisionRef.current,
          itemId: payload.itemId,
          glyphs: payload.glyphs,
          mode: session.mode,
          verdict: payload.verdict,
          roundsCompleted: payload.roundsCompleted,
          stageMistakes: payload.stageMistakes,
          memoryMistakesForSrs: payload.memoryMistakesForSrs,
          hintCount: payload.hintCount,
          usedReveal: payload.usedReveal,
          inputEvidence: payload.inputEvidence,
          durationMs: payload.durationMs,
          timeZone: DEFAULT_STUDY_TIMEZONE,
          isSelfCheck: interaction.writingMode === "selfCheck",
          isRelearn: payload.isRelearn,
          triggerAttemptId: payload.triggerAttemptId,
          nextCursor:
            isLast || !nextItemId
              ? null
              : {
                  attemptId: nextAttemptId,
                  itemId: nextItemId,
                  stage: nextStage,
                },
          finishSession: isLast,
        });

        if (result.status === "stale_revision") {
          setStaleConflict(true);
          setPendingCommit(payload);
          setInteraction((s) => ({ ...s, phase: "comparing" }));
          return;
        }
        if (result.status === "conflict") {
          setSaveError(t("writing.status.staleSession"));
          setInteraction((s) => ({ ...s, phase: "complete" }));
          return;
        }
        if (result.status === "session_missing") {
          setLoadState("missing");
          return;
        }

        if (result.status === "committed") {
          revisionRef.current = result.nextRevision;
          setCommittedAttempts((prev) => [...prev, result.record]);

          // PR4 §4.4: Immediate single relearn pass inside session on Memory fail/reveal
          if (result.needsRelearnNow) {
            const relearnId = `relearn-${payload.attemptId}`;
            cardStartedAtRef.current = Date.now();
            setPendingCommit(null);
            setActiveAttemptId(relearnId);
            setActiveGlyphIndex(0);
            setRestoredStartStroke(0);
            setCompletedGlyphIndices([]);
            setMaxReachedStage("trace");
            setIsRelearnCard(true);
            setRelearnTriggerId(payload.attemptId);
            setStageMistakes({ trace: 0, outline: 0, memory: 0 });
            setStageMistakesThisPass(0);
            setInteraction((prev) =>
              createInitialInteractionState({
                sessionMode: "learn",
                stage: "trace",
                writingMode:
                  prev.writingMode === "selfCheck"
                    ? "guidedNeat"
                    : prev.writingMode,
                attemptId: relearnId,
                generation: prev.generation + 1,
              }),
            );
            return;
          }
        }

        setPendingCommit(null);

        if (isLast) {
          setSession((prev) =>
            prev
              ? { ...prev, status: "finished", cursorIndex: prev.queue.length }
              : prev,
          );
          if (quickPractice) {
            navigate(returnTo ?? "/sets", {
              replace: true,
              state: returnState,
            });
          } else if (session.mode === "tutorial") {
            navigate("/sets", { replace: true });
          } else {
            setSummaryOpen(true);
          }
          return;
        }

        const nextMode: WritingMode =
          quickPractice
            ? writingPrefs.writingMode === "selfCheck"
              ? "guidedNeat"
              : writingPrefs.writingMode
            : session.mode === "practice" ||
          session.mode === "review" ||
          session.mode === "endless" ||
          nextStage === "memory"
            ? writingPrefs.writingMode
            : writingPrefs.writingMode === "selfCheck"
              ? "guidedNeat"
              : writingPrefs.writingMode;

        cardStartedAtRef.current = Date.now();
        setSession((prev) =>
          prev
            ? {
                ...prev,
                cursorIndex:
                  quickPractice
                    ? prev.cursorIndex
                    : prev.mode === "endless"
                    ? (prev.cursorIndex + 1) % prev.queue.length
                    : nextIndex,
              }
            : prev,
        );
        setActiveAttemptId(nextAttemptId);
        setActiveGlyphIndex(0);
        setRestoredStartStroke(0);
        setCompletedGlyphIndices([]);
        setMaxReachedStage(nextStage);
        setIsRelearnCard(false);
        setRelearnTriggerId(null);
        setStageMistakes({ trace: 0, outline: 0, memory: 0 });
        setStageMistakesThisPass(0);
        setInteraction((prev) =>
          createInitialInteractionState({
            sessionMode: session.mode,
            stage: nextStage,
            writingMode: nextMode,
            attemptId: nextAttemptId,
            generation: prev.generation + 1,
          }),
        );
      } catch {
        setPendingCommit(payload);
        setSaveError(t("writing.status.saveError"));
        setInteraction((s) => ({ ...s, phase: "comparing" }));
      } finally {
        isCommittingRef.current = false;
      }
    },
    [
      session,
      interaction.writingMode,
      navigate,
      writingPrefs.writingMode,
      quickPractice,
      returnTo,
      returnState,
      t,
    ],
  );

  const handleGrade = useCallback(
    (verdict: GradeVerdict) => {
      if (!session || !activeItem) return;
      const guard = canCommitGrade({
        state: interaction,
        attemptId: activeAttemptId,
        verdict,
        engineCompleted: interaction.engineCompleted,
      });
      if (!guard.allowed) return;

      const payload: PendingCommit = {
        attemptId: activeAttemptId,
        itemId: activeItem.id,
        verdict,
        inputEvidence:
          verdict === "forgot"
            ? "none"
            : deriveInputEvidence(interaction, interaction.engineCompleted),
        durationMs: Math.max(0, Date.now() - cardStartedAtRef.current),
        stageMistakes,
        memoryMistakesForSrs: stageMistakesThisPass,
        hintCount: interaction.hintCount,
        usedReveal: interaction.usedReveal,
        roundsCompleted:
          session.mode === "practice" ||
          session.mode === "review" ||
          session.mode === "endless"
            ? isRelearnCard
              ? 3
              : 1
            : 3,
        glyphs: activeItem.glyphs,
        isRelearn: isRelearnCard,
        triggerAttemptId: relearnTriggerId,
      };
      void executeCommit(payload);
    },
    [
      session,
      activeItem,
      interaction,
      activeAttemptId,
      stageMistakes,
      isRelearnCard,
      relearnTriggerId,
      executeCommit,
    ],
  );

  const advanceWithinCard = useCallback(
    (completedGen: number) => {
      if (!session || !activeItem) return;
      if (completedGen !== interaction.generation) return;

      const nextGlyph = activeGlyphIndex + 1;
      if (nextGlyph < activeItem.glyphs.length) {
        setCompletedGlyphIndices((prev) =>
          prev.includes(activeGlyphIndex) ? prev : [...prev, activeGlyphIndex],
        );
        setActiveGlyphIndex(nextGlyph);
        setRestoredStartStroke(0);
        setInteraction((prev) => ({
          ...prev,
          phase: "drawing",
          reveal: "none",
          acceptedInkCount: 0,
          engineCompleted: false,
          generation: prev.generation + 1,
        }));
        queueCheckpoint({ glyphIndex: nextGlyph, completedStrokes: 0 });
        return;
      }

      const isAutomaticPractice =
        quickPractice ||
        session.mode === "practice" ||
        session.mode === "review" ||
        session.mode === "endless";
      if (
        repeatCurrentStageOnComplete ||
        (!isAutomaticPractice && stageMistakesThisPass >= 3)
      ) {
        setActiveGlyphIndex(0);
        setRestoredStartStroke(0);
        setCompletedGlyphIndices([]);
        setStageMistakesThisPass(0);
        setInteraction((prev) => ({
          ...prev,
          phase: "drawing",
          reveal: "none",
          acceptedInkCount: 0,
          engineCompleted: false,
          generation: prev.generation + 1,
        }));
        queueCheckpoint({
          stage: interaction.stage,
          glyphIndex: 0,
          completedStrokes: 0,
          stageMistakesThisPass: 0,
        });
        return;
      }

      setStageMistakesThisPass(0);

      const nextStage = nextStageIndex(interaction.stage);
      if (
        nextStage &&
        (isRelearnCard ||
          (session.mode !== "practice" &&
            session.mode !== "review" &&
            session.mode !== "endless"))
      ) {
        const curMaxIdx = STAGE_ORDER.indexOf(maxReachedStage);
        const nextIdx = STAGE_ORDER.indexOf(nextStage);
        if (nextIdx > curMaxIdx) {
          setMaxReachedStage(nextStage);
        }
        setActiveGlyphIndex(0);
        setRestoredStartStroke(0);
        setCompletedGlyphIndices([]);
        const nextWritingMode: WritingMode =
          nextStage === "memory"
            ? interaction.writingMode
            : interaction.writingMode === "selfCheck"
              ? "guidedNeat"
              : interaction.writingMode;

        setInteraction((prev) => ({
          ...prev,
          stage: nextStage,
          writingMode: nextWritingMode,
          phase: "drawing",
          reveal: "none",
          acceptedInkCount: 0,
          engineCompleted: false,
          generation: prev.generation + 1,
        }));
        queueCheckpoint({
          stage: nextStage,
          glyphIndex: 0,
          completedStrokes: 0,
          stageMistakesThisPass: 0,
        });
      }
    },
    [
      session,
      activeItem,
      interaction,
      activeGlyphIndex,
      stageMistakesThisPass,
      repeatCurrentStageOnComplete,
      isRelearnCard,
      maxReachedStage,
      queueCheckpoint,
    ],
  );

  const handleEngineCompleted = useCallback(
    (gen: number) => {
      if (!session || !activeItem) return;
      if (gen !== interaction.generation) return;

      const isFinalGlyphOfStage =
        activeGlyphIndex >= activeItem.glyphs.length - 1;
      const isFinalStageOfCard =
        interaction.stage === "memory" ||
        (!isRelearnCard &&
          (session.mode === "practice" ||
            session.mode === "review" ||
            session.mode === "endless"));

      setInteraction((prev) => ({
        ...prev,
        engineCompleted: true,
        phase: "comparing",
      }));

      if (
        isFinalGlyphOfStage &&
        (repeatCurrentStageOnComplete ||
          (stageMistakesThisPass >= 3 &&
            !quickPractice &&
            session.mode !== "practice" &&
            session.mode !== "review" &&
            session.mode !== "endless"))
      ) {
        clearAutoTimer();
        autoAdvanceTimerRef.current = window.setTimeout(() => {
          advanceWithinCard(gen);
        }, 460);
        return;
      }

      const effectiveMode = isRelearnCard ? "learn" : session.mode;
      if (
        shouldAutoAdvanceStageOnComplete({
          sessionMode: effectiveMode,
          stage: interaction.stage,
          writingMode: interaction.writingMode,
        }) ||
        !isFinalGlyphOfStage
      ) {
        clearAutoTimer();
        autoAdvanceTimerRef.current = window.setTimeout(() => {
          advanceWithinCard(gen);
        }, 460);
        return;
      }

      const isAutomaticPractice =
        quickPractice ||
        session.mode === "practice" ||
        session.mode === "review" ||
        session.mode === "endless";
      if (isFinalStageOfCard && isAutomaticPractice) {
        const payload: PendingCommit = {
          attemptId: activeAttemptId,
          itemId: activeItem.id,
          verdict: getAutomaticPracticeVerdict({
            mistakes: stageMistakesThisPass,
            hintCount: interaction.hintCount,
            usedReveal: interaction.usedReveal,
          }),
          inputEvidence: deriveInputEvidence(interaction, true),
          durationMs: Math.max(0, Date.now() - cardStartedAtRef.current),
          stageMistakes,
          memoryMistakesForSrs: stageMistakesThisPass,
          hintCount: interaction.hintCount,
          usedReveal: interaction.usedReveal,
          roundsCompleted: isRelearnCard ? 3 : 1,
          glyphs: activeItem.glyphs,
          isRelearn: isRelearnCard,
          triggerAttemptId: relearnTriggerId,
        };
        clearAutoTimer();
        autoAdvanceTimerRef.current = window.setTimeout(() => {
          void executeCommit(payload);
        }, 450);
        return;
      }

      if (
        isFinalStageOfCard &&
        (session.mode === "learn" ||
          session.mode === "tutorial" ||
          (writingPrefs.autoAdvance &&
            interaction.writingMode !== "selfCheck" &&
            !interaction.usedReveal))
      ) {
        const payload: PendingCommit = {
          attemptId: activeAttemptId,
          itemId: activeItem.id,
          verdict: "correct",
          inputEvidence: deriveInputEvidence(interaction, true),
          durationMs: Math.max(0, Date.now() - cardStartedAtRef.current),
          stageMistakes,
          memoryMistakesForSrs: stageMistakesThisPass,
          hintCount: interaction.hintCount,
          usedReveal: interaction.usedReveal,
          roundsCompleted:
            session.mode === "practice" ||
            session.mode === "review" ||
            session.mode === "endless"
              ? isRelearnCard
                ? 3
                : 1
              : 3,
          glyphs: activeItem.glyphs,
          isRelearn: isRelearnCard,
          triggerAttemptId: relearnTriggerId,
        };
        clearAutoTimer();
        autoAdvanceTimerRef.current = window.setTimeout(() => {
          void executeCommit(payload);
        }, 450);
      }
    },
    [
      session,
      quickPractice,
      activeItem,
      interaction,
      activeGlyphIndex,
      stageMistakesThisPass,
      repeatCurrentStageOnComplete,
      isRelearnCard,
      writingPrefs.autoAdvance,
      activeAttemptId,
      stageMistakes,
      relearnTriggerId,
      advanceWithinCard,
      clearAutoTimer,
      executeCommit,
    ],
  );

  const handleStrokeEvent = useCallback(
    (evt: {
      generation: number;
      kind:
        "correct" | "mistake" | "backwards" | "autoHint" | "hint" | "blocked";
      strokeIndex?: number;
    }) => {
      if (evt.generation !== interaction.generation) return;
      if (evt.kind === "mistake" || evt.kind === "backwards") {
        const nextMistakes: StageMistakes = {
          ...stageMistakes,
          [interaction.stage]: stageMistakes[interaction.stage] + 1,
        };
        setStageMistakes(nextMistakes);
        const nextMistakesThisPass = stageMistakesThisPass + 1;
        setStageMistakesThisPass(nextMistakesThisPass);
        setInteraction((prev) => ({
          ...prev,
          mistakeCount: prev.mistakeCount + 1,
        }));
        queueCheckpoint({
          stageMistakes: nextMistakes,
          stageMistakesThisPass: nextMistakesThisPass,
        });
      } else if (evt.kind === "hint" || evt.kind === "autoHint") {
        const nextHint = interaction.hintCount + 1;
        setInteraction((prev) => ({ ...prev, hintCount: nextHint }));
        queueCheckpoint({ hintCount: nextHint });
      } else if (evt.kind === "correct" && evt.strokeIndex !== undefined) {
        queueCheckpoint({ completedStrokes: evt.strokeIndex + 1 });
      }
    },
    [
      interaction.generation,
      interaction.stage,
      interaction.hintCount,
      stageMistakes,
      stageMistakesThisPass,
      queueCheckpoint,
      session,
      activeItem,
    ],
  );

  const handleRequestModeChange = useCallback(
    (nextMode: WritingMode) => {
      const res = transitionOnModeChange(interaction, nextMode, false);
      if (res.needsConfirm) {
        setPendingModeConfirm(nextMode);
        return;
      }
      void writingPrefs.update("writingMode", nextMode);
      setInteraction(res.nextState);
    },
    [interaction, writingPrefs],
  );

  const handleConfirmModeChange = useCallback(() => {
    if (!pendingModeConfirm) return;
    const res = transitionOnModeChange(interaction, pendingModeConfirm, true);
    void writingPrefs.update("writingMode", pendingModeConfirm);
    setInteraction(res.nextState);
    setPendingModeConfirm(null);
    setSettingsOpen(false);
  }, [pendingModeConfirm, interaction, writingPrefs]);

  const handleSelectStage = useCallback(
    (targetStage: WritingStage) => {
      clearAutoTimer();
      setActiveGlyphIndex(0);
      setRestoredStartStroke(0);
      setCompletedGlyphIndices([]);
      setStageMistakesThisPass(0);
      setInteraction((prev) => ({
        ...prev,
        stage: targetStage,
        writingMode:
          targetStage === "memory" || prev.writingMode !== "selfCheck"
            ? prev.writingMode
            : "guidedNeat",
        phase: "drawing",
        reveal: "none",
        acceptedInkCount: 0,
        engineCompleted: false,
        generation: prev.generation + 1,
      }));
      queueCheckpoint({
        stage: targetStage,
        glyphIndex: 0,
        completedStrokes: 0,
        stageMistakesThisPass: 0,
      });
    },
    [clearAutoTimer, queueCheckpoint],
  );

  const handleToggleReveal = useCallback(() => {
    setInteraction((prev) => {
      const nextReveal = prev.reveal === "full" ? "none" : "full";
      const nextUsedReveal = prev.usedReveal || nextReveal === "full";
      if (nextUsedReveal && !prev.usedReveal) {
        queueCheckpoint({ usedReveal: true });
      }
      return {
        ...prev,
        reveal: nextReveal,
        usedReveal: nextUsedReveal,
      };
    });
  }, [queueCheckpoint]);

  const handleCheck = useCallback(() => {
    if (
      interaction.writingMode !== "selfCheck" ||
      interaction.acceptedInkCount <= 0
    )
      return;
    if (
      !quickPractice &&
      session?.mode === "learn" &&
      interaction.stage === "memory" &&
      activeItem
    ) {
      if (activeGlyphIndex < activeItem.glyphs.length - 1) {
        setInteraction((prev) => ({ ...prev, phase: "comparing", reveal: "full" }));
        clearAutoTimer();
        autoAdvanceTimerRef.current = window.setTimeout(() => {
          advanceWithinCard(interaction.generation);
        }, 450);
        return;
      }
      if (repeatCurrentStageOnComplete || stageMistakesThisPass >= 3) {
        setInteraction((prev) => ({ ...prev, phase: "comparing", reveal: "full" }));
        clearAutoTimer();
        autoAdvanceTimerRef.current = window.setTimeout(() => {
          advanceWithinCard(interaction.generation);
        }, 450);
        return;
      }
      const payload: PendingCommit = {
        attemptId: activeAttemptId,
        itemId: activeItem.id,
        verdict: "correct",
        inputEvidence: deriveInputEvidence(interaction, false),
        durationMs: Math.max(0, Date.now() - cardStartedAtRef.current),
        stageMistakes,
        memoryMistakesForSrs: stageMistakesThisPass,
        hintCount: interaction.hintCount,
        usedReveal: interaction.usedReveal,
        roundsCompleted: 3,
        glyphs: activeItem.glyphs,
        isRelearn: isRelearnCard,
        triggerAttemptId: relearnTriggerId,
      };
      setInteraction((prev) => ({ ...prev, phase: "comparing", reveal: "full" }));
      clearAutoTimer();
      autoAdvanceTimerRef.current = window.setTimeout(() => {
        void executeCommit(payload);
      }, 450);
      return;
    }
    const isAutomaticPractice =
      quickPractice ||
      session?.mode === "practice" ||
      session?.mode === "review" ||
      session?.mode === "endless";
    if (isAutomaticPractice && activeItem) {
      const payload: PendingCommit = {
        attemptId: activeAttemptId,
        itemId: activeItem.id,
        verdict: getAutomaticPracticeVerdict({
          mistakes: stageMistakesThisPass,
          hintCount: interaction.hintCount,
          usedReveal: interaction.usedReveal,
        }),
        inputEvidence: deriveInputEvidence(interaction, false),
        durationMs: Math.max(0, Date.now() - cardStartedAtRef.current),
        stageMistakes,
        memoryMistakesForSrs: stageMistakesThisPass,
        hintCount: interaction.hintCount,
        usedReveal: interaction.usedReveal,
        roundsCompleted: isRelearnCard ? 3 : 1,
        glyphs: activeItem.glyphs,
        isRelearn: isRelearnCard,
        triggerAttemptId: relearnTriggerId,
      };
      clearAutoTimer();
      setInteraction((prev) => ({ ...prev, phase: "comparing" }));
      autoAdvanceTimerRef.current = window.setTimeout(() => {
        void executeCommit(payload);
      }, 450);
      return;
    }
    setInteraction((prev) => ({
      ...prev,
      phase: "comparing",
      reveal: "full",
      usedReveal: true,
    }));
    queueCheckpoint({ usedReveal: true });
  }, [
    session,
    quickPractice,
    activeItem,
    activeGlyphIndex,
    activeAttemptId,
    interaction,
    repeatCurrentStageOnComplete,
    stageMistakesThisPass,
    stageMistakes,
    isRelearnCard,
    relearnTriggerId,
    clearAutoTimer,
    advanceWithinCard,
    executeCommit,
    queueCheckpoint,
  ]);

  const handleBack = useCallback(() => {
    if (committedAttempts.length > 0 && !summaryOpen) {
      setSummaryOpen(true);
      return;
    }
    navigate(
      returnTo ??
        (session?.mode === "tutorial" ||
        session?.mode === "review" ||
        session?.mode === "endless"
          ? "/home"
          : "/sets"),
    );
  }, [
    committedAttempts.length,
    summaryOpen,
    navigate,
    returnTo,
    session?.mode,
  ]);

  const handleFinishSession = useCallback(async () => {
    if (session && session.status !== "finished") {
      await studyRepository.finishSession(session.sessionId);
    }
    setSummaryOpen(false);
    navigate(session?.mode === "tutorial" ? "/sets" : returnTo ?? "/home");
  }, [session, navigate, returnTo]);

  const handleContinueFromSummary = useCallback(() => {
    const groupNumber = Number(session?.groupId?.match(/^g-(\d+)$/)?.[1]);
    if (
      session?.status === "finished" &&
      session.mode === "learn" &&
      Number.isInteger(groupNumber) &&
      groupNumber > 0
    ) {
      if (!session.groupCount || groupNumber >= session.groupCount) {
        navigate("/sets", { replace: true });
        return;
      }
      navigate(`/sets/${session.setId}`, {
        replace: true,
        state: { continueAfterGroup: groupNumber },
      });
      return;
    }
    setSummaryOpen(false);
  }, [session, navigate]);

  const completedGroupNumber = Number(
    session?.groupId?.match(/^g-(\d+)$/)?.[1],
  );
  const isCompletedGroupedLearnSession =
    session?.status === "finished" &&
    session.mode === "learn" &&
    Number.isInteger(completedGroupNumber) &&
    completedGroupNumber > 0;
  const hasNextLearnGroup =
    isCompletedGroupedLearnSession &&
    (session.hasNextGroup ??
      (session.groupCount !== undefined &&
        completedGroupNumber < session.groupCount));

  const handleStrokeDataLoaded = useCallback((_data: CharacterStrokeData) => {
    // Verified locally
  }, []);

  useEffect(() => {
    if (!menuOpen) return;
    const onKey = (e: KeyboardEvent) => {
      if (e.key === "Escape") setMenuOpen(false);
    };
    window.addEventListener("keydown", onKey);
    return () => window.removeEventListener("keydown", onKey);
  }, [menuOpen]);

  if (loadState === "loading") {
    return (
      <div
        className={styles.pageLoading}
        role="status"
        aria-label={t("progress.loading")}
      >
        <span className={styles.pageLoadingSpinner} aria-hidden="true" />
      </div>
    );
  }

  if (
    loadState === "missing" ||
    loadState === "error" ||
    !session ||
    !activeItem
  ) {
    return (
      <div className="flex min-h-dvh items-center justify-center bg-[var(--qz-bg)] p-4">
        <Card className="w-full max-w-[360px] space-y-3 text-center">
          <h1 className="text-[19px] font-bold">
            {t("writing.invalidSessionTitle")}
          </h1>
          <p className="text-[14px] text-[var(--qz-text-secondary)]">
            {t("writing.invalidSessionDesc")}
          </p>
          <Button variant="primary" onClick={() => navigate("/home")}>
            {t("writing.backHome")}
          </Button>
        </Card>
      </div>
    );
  }

  const studySet = STUDY_SETS.find((s) => s.id === session.setId);
  const modeHeaderMap: Record<string, string> = {
    review: `Ôn tập (${Math.min(session.cursorIndex + 1, session.queue.length)}/${session.queue.length})`,
    endless: `Luyện tự do (${committedAttempts.length + 1}/∞)`,
  };
  const setLabel =
    i18n.language === "en"
      ? (studySet?.titleEn ?? hskSetMeta?.titleEn)
      : (studySet?.titleVi ?? hskSetMeta?.titleVi);
  const headerTitle = isRelearnCard
    ? "Học lại"
    : quickPractice
      ? t("writing.quickPracticeSuccesses", {
          count: committedAttempts.filter((attempt) => attempt.verdict === "correct").length,
        })
    : (modeHeaderMap[session.mode] ??
      `${setLabel ?? "MíngQuán"} (${Math.min(session.cursorIndex + 1, session.queue.length)}/${session.queue.length})`);
  const showComponents =
    writingPrefs.showComponents &&
    !display.hideAnswerInChrome &&
    Boolean(glyphEntry?.components?.length);
  const componentDetails = showComponents && glyphEntry?.components ? (
    <>
      <span className={styles.componentChip}>
        <span>{t("writing.radicalLabel")}:</span>
        <span className={styles.componentGlyph}>{glyphEntry.radical}</span>
        <span>({glyphEntry.radicalNameVi})</span>
      </span>
      {glyphEntry.components.map((component, index) => (
        <span key={index} className={styles.componentChip}>
          <span className={styles.componentGlyph}>{component.symbol}</span>
          <span>
            - {getLocalizedMeaning(component, i18n.resolvedLanguage ?? i18n.language)}
          </span>
        </span>
      ))}
    </>
  ) : null;
  const allowedModes = getAllowedWritingModes(
    isRelearnCard ? "learn" : session.mode,
    interaction.stage,
  ).filter((mode) => !quickPractice || mode !== "selfCheck");

  return (
    <SessionShell
      title={headerTitle}
      onBack={handleBack}
      onOpenMenu={() => setMenuOpen((v) => !v)}
      onOpenSettings={() => setSettingsOpen(true)}
    >
      {menuOpen && (
        <div
          className="fixed inset-0 z-40"
          onClick={() => setMenuOpen(false)}
          role="presentation"
        >
          <div
            className={`${styles.menuDropdown} w-56 rounded-[16px] border border-[var(--qz-border)] bg-[var(--qz-surface)] p-1.5`}
            role="menu"
            onClick={(e) => e.stopPropagation()}
          >
            <button
              type="button"
              role="menuitem"
              className="flex min-h-[44px] w-full cursor-pointer items-center gap-2 rounded-[10px] px-3 text-left text-[14px] hover:bg-[var(--qz-surface-muted)]"
              onClick={() => {
                boardRef.current?.animate();
                setMenuOpen(false);
              }}
            >
              <Play size={16} />
              <span>{t("writing.menu.animate")}</span>
            </button>
            <button
              type="button"
              role="menuitem"
              className="flex min-h-[44px] w-full cursor-pointer items-center gap-2 rounded-[10px] px-3 text-left text-[14px] hover:bg-[var(--qz-surface-muted)]"
              onClick={() => {
                setRestoredStartStroke(0);
                boardRef.current?.erase();
                setMenuOpen(false);
              }}
            >
              <RotateCcw size={16} />
              <span>{t("writing.menu.restartStage")}</span>
            </button>
            {(session.mode === "learn" || session.mode === "tutorial") && (
              <button
                type="button"
                role="menuitem"
                className="flex min-h-[44px] w-full cursor-pointer items-center gap-2 rounded-[10px] px-3 text-left text-[14px] hover:bg-[var(--qz-surface-muted)]"
                onClick={() => {
                  setMenuOpen(false);
                  setConfirmKnownOpen(true);
                }}
              >
                <Check size={16} />
                <span>{t("known.confirmSingle.menu")}</span>
              </button>
            )}
          </div>
        </div>
      )}

      {staleConflict && (
        <div
          className={`${styles.bannerBox} ${styles.bannerWarn}`}
          role="alert"
        >
          <span>{t("writing.status.staleSession")}</span>
          <Button
            size="sm"
            variant="secondary"
            onClick={() => void reloadSessionNow()}
          >
            {t("writing.status.reloadSession")}
          </Button>
        </div>
      )}

      {saveError && pendingCommit && (
        <div
          className={`${styles.bannerBox} ${styles.bannerError}`}
          role="alert"
        >
          <span>{saveError}</span>
          <Button
            size="sm"
            variant="primary"
            onClick={() => void executeCommit(pendingCommit)}
          >
            {t("writing.status.retrySave")}
          </Button>
        </div>
      )}

      <div className={styles.workspace}>
        <div className={styles.infoMobile}>
          <CharacterInfo
            item={activeItem}
            activeGlyphIndex={activeGlyphIndex}
            hideAnswerInChrome={display.hideAnswerInChrome}
            completedGlyphIndices={completedGlyphIndices}
            showPinyin={session.setId === "visual-confusables" || writingPrefs.showPinyin}
            showMeaning={session.setId === "visual-confusables" || writingPrefs.showMeaning}
            showHanViet={session.setId === "visual-confusables" || writingPrefs.showHanViet}
            showGlyphIndicators={false}
            belowHanViet={componentDetails ? (
              <div className={`${styles.componentsRow} ${styles.componentsMobile}`}>
                {componentDetails}
              </div>
            ) : null}
            isCurrentCompleted={display.showCheckmarkBadge}
            customMeaning={customMeaningMap.get(`lex-${activeItem.simplified}`)}
            onEditMeaning={() => setEditDefOpen(true)}
            onSpeak={() =>
              speakChinese(
                session.script === "traditional"
                  ? activeItem.traditional
                  : activeItem.simplified,
                session.script,
              )
            }
          />
        </div>

        <div className={styles.boardCol}>
          <div className={styles.writingSurface}>
            <div className={styles.writingOverlay}>
              {isRelearnCard || shouldShowStageDots(session.mode) ? (
              <StageIndicator
                sessionMode={isRelearnCard ? "learn" : session.mode}
                stage={interaction.stage}
                maxReachedStage={maxReachedStage}
                onSelectStage={handleSelectStage}
                className={styles.stageDots}
              />
              ) : null}
              <div className={styles.glyphIndicators}>
                {activeItem.glyphs.map((glyph, index) => {
                  const isActive = index === activeGlyphIndex;
                  const isDone = completedGlyphIndices.includes(index) ||
                    (isActive && display.showCheckmarkBadge);
                  const revealGlyph = isDone || !display.hideAnswerInChrome;
                  return (
                    <button
                      key={index}
                      type="button"
                      onClick={() => setActiveGlyphIndex(index)}
                      disabled={activeItem.glyphs.length <= 1}
                      aria-current={isActive ? "true" : undefined}
                      aria-label={t("writing.glyphPositionAria", {
                        index: index + 1,
                        total: activeItem.glyphs.length,
                      })}
                      className={`${styles.glyphIndicator} ${isDone ? styles.glyphDone : isActive ? styles.glyphActive : ""}`}
                    >
                      {revealGlyph ? glyph : ""}
                    </button>
                  );
                })}
              </div>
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
            theme={prefs.theme}
            startStrokeNum={restoredStartStroke}
            onAcceptedInkCountChange={(count) =>
              setInteraction((prev) => ({
                ...prev,
                acceptedInkCount: count,
                phase: count === 0 ? "drawing" : prev.phase,
              }))
            }
            onEngineCompleted={handleEngineCompleted}
            onStrokeDataLoaded={handleStrokeDataLoaded}
            onStrokeEvent={handleStrokeEvent}
            onPointerSample={prefs.setPointerSample}
            />
          </div>
        </div>

        <div className={styles.sideCol}>
          <div className={styles.infoDesktop}>
            <CharacterInfo
              item={activeItem}
              activeGlyphIndex={activeGlyphIndex}
              hideAnswerInChrome={display.hideAnswerInChrome}
              completedGlyphIndices={completedGlyphIndices}
              showPinyin={session.setId === "visual-confusables" || writingPrefs.showPinyin}
              showMeaning={session.setId === "visual-confusables" || writingPrefs.showMeaning}
              showHanViet={session.setId === "visual-confusables" || writingPrefs.showHanViet}
              showGlyphIndicators={false}
              isCurrentCompleted={display.showCheckmarkBadge}
              customMeaning={customMeaningMap.get(
                `lex-${activeItem.simplified}`,
              )}
              onEditMeaning={() => setEditDefOpen(true)}
              onSpeak={() =>
                speakChinese(
                  session.script === "traditional"
                    ? activeItem.traditional
                    : activeItem.simplified,
                  session.script,
                )
              }
            />
          </div>
          {componentDetails ? (
            <div className={`${styles.componentsRow} ${styles.componentsDesktop}`}>
              {componentDetails}
            </div>
          ) : null}

          <WritingToolbar
            display={display}
            repeatCurrentStage={repeatCurrentStageOnComplete}
            onToggleRepeat={
              session.mode === "learn" ||
              session.mode === "tutorial" ||
              isRelearnCard
                ? () => setRepeatCurrentStageOnComplete((value) => !value)
                : undefined
            }
            canErase={
              interaction.acceptedInkCount > 0 || display.showCheckmarkBadge
            }
            isCommitting={interaction.phase === "committing"}
            onErase={() => {
              clearAutoTimer();
              setRestoredStartStroke(0);
              boardRef.current?.erase();
              setInteraction((prev) => ({
                ...prev,
                phase: "drawing",
                reveal: "none",
                acceptedInkCount: 0,
                engineCompleted: false,
              }));
            }}
            onHint={() => boardRef.current?.hint()}
            onCheck={handleCheck}
            onToggleReveal={handleToggleReveal}
            onGrade={
              quickPractice ||
              session.mode === "learn" ||
              session.mode === "practice" ||
              session.mode === "review" ||
              session.mode === "endless"
                ? undefined
                : handleGrade
            }
          />
        </div>
      </div>

      <WritingQuickSettings
        open={settingsOpen}
        allowedModes={allowedModes}
        activeWritingMode={interaction.writingMode}
        onRequestModeChange={handleRequestModeChange}
        onClose={() => setSettingsOpen(false)}
      />

      <ConfirmDialog
        open={pendingModeConfirm !== null}
        title={t("writing.modeConfirm.title")}
        description={t("writing.modeConfirm.description")}
        cancelLabel={t("writing.modeConfirm.cancel")}
        confirmLabel={t("writing.modeConfirm.confirm")}
        onCancel={() => setPendingModeConfirm(null)}
        onConfirm={handleConfirmModeChange}
      />

      <ConfirmDialog
        open={confirmKnownOpen}
        title={t("known.confirmSingle.title")}
        description={t("known.confirmSingle.description")}
        cancelLabel={t("progress.cancel")}
        confirmLabel={t("known.confirmSingle.confirm")}
        onCancel={() => setConfirmKnownOpen(false)}
        onConfirm={async () => {
          setConfirmKnownOpen(false);
          if (!activeItem || !session) return;
          await studyRepository.declareKnownBatch({
            itemIds: [activeItem.id],
            script: session.script,
          });
          const nextIdx = session.cursorIndex + 1;
          if (nextIdx >= session.queue.length) {
            await handleFinishSession();
          } else {
            await studyRepository.finishSession(session.sessionId);
            navigate("/sets");
          }
        }}
      />

      <EditDefinitionDialog
        open={editDefOpen}
        title={activeItem.simplified}
        defaultMeaning={getLocalizedMeaning(activeItem, i18n.resolvedLanguage ?? i18n.language)}
        initialValue={
          customMeaningMap.get(`lex-${activeItem.simplified}`) ?? ""
        }
        onClose={() => setEditDefOpen(false)}
        onSave={async (val) => {
          const entryId = `lex-${activeItem.simplified}`;
          const next = new Map(customMeaningMap);
          if (!val) {
            await studyRepository.deleteOverride(entryId, "vi");
            next.delete(entryId);
          } else {
            await studyRepository.saveOverride({
              entryId,
              locale: "vi",
              customMeaning: val,
              updatedAt: Date.now(),
            });
            next.set(entryId, val);
          }
          setCustomMeaningMap(next);
        }}
      />

      <SessionSummaryDialog
        open={summaryOpen}
        confirmationRatePercent={summaryStats.confirmationRatePercent}
        completedCards={summaryStats.completedCards}
        confirmedAttempts={summaryStats.confirmedAttempts}
        correctCount={summaryStats.correctCount}
        incorrectCount={summaryStats.incorrectCount}
        forgotCount={summaryStats.forgotCount}
        totalMistakes={summaryStats.totalMistakes}
        totalDurationMs={summaryStats.totalDurationMs}
        hasUnfinishedCard={
          session.cursorIndex < session.queue.length &&
          session.mode !== "endless"
        }
        showContinueButton={
          session.status !== "finished" ||
          (isCompletedGroupedLearnSession && hasNextLearnGroup)
        }
        continueLabel={hasNextLearnGroup ? t("writing.summary.continueGroup") : undefined}
        onClose={() => setSummaryOpen(false)}
        onContinue={handleContinueFromSummary}
        onDone={() => void handleFinishSession()}
      />
    </SessionShell>
  );
}
