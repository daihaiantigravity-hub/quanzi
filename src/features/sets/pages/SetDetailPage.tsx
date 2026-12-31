import {
  BookOpen,
  CheckCircle2,
  ChevronDown,
  ChevronRight,
  ChevronUp,
  RotateCw,
} from "lucide-react";
import { useEffect, useMemo, useState } from "react";
import { useTranslation } from "react-i18next";
import { useNavigate, useParams } from "react-router-dom";
import { PageShell } from "../../../components/layout/PageShell";
import { Button } from "../../../components/ui/Button";
import { Card } from "../../../components/ui/Card";
import { usePreferencesStore } from "../../../core/preferences/preferencesStore";
import {
  buildStudySetItems,
  chunkIntoGroups,
  getStudyItemById,
  isItemDataAvailable,
  STUDY_SETS,
} from "../../../data/basicSet";
import {
  compactToPracticeItem,
  loadHskCatalog,
  loadHskSetEntries,
  type CompactHskEntry,
  type HskCatalogSetMeta,
} from "../../../data/hskCatalog";
import { studyRepository } from "../../../database/repositories/studyRepository";
import type {
  CustomDeckRecord,
  ItemProgressRecord,
  PracticeItem,
} from "../../../types/domain.types";
import { cn } from "../../../utils/cn";
import { useWritingDemoStore } from "../../writing/stores/writingDemo.store";
import { CharacterPreviewModal } from "../components/CharacterPreviewModal";

function makeSessionId(prefix: string): string {
  return `${prefix}-${Date.now().toString(36)}-${Math.random().toString(36).slice(2, 6)}`;
}

export function SetDetailPage() {
  const { id } = useParams<{ id: string }>();
  const { t, i18n } = useTranslation();
  const navigate = useNavigate();
  const script = useWritingDemoStore((s) => s.scriptSystem);
  const groupSize = usePreferencesStore((s) => s.groupSize);

  const builtinSet = STUDY_SETS.find((s) => s.id === id);
  const isHskSet = Boolean(
    id && (id.startsWith("hsk3-") || id.startsWith("hsk2-")),
  );
  const [hskMeta, setHskMeta] = useState<HskCatalogSetMeta | null>(null);
  const [hskRawEntries, setHskRawEntries] = useState<CompactHskEntry[]>([]);
  const [customDeck, setCustomDeck] = useState<CustomDeckRecord | null>(null);
  const [customItems, setCustomItems] = useState<PracticeItem[]>([]);
  const [progress, setProgress] = useState<ItemProgressRecord[]>([]);
  const [loaded, setLoaded] = useState(false);
  const [loadError, setLoadError] = useState(false);
  const [busy, setBusy] = useState(false);
  const [sessionError, setSessionError] = useState(false);

  const [showGroups, setShowGroups] = useState(true);
  const [selectedGroupIdx, setSelectedGroupIdx] = useState<number | null>(null);
  const [previewItem, setPreviewItem] = useState<PracticeItem | null>(null);

  useEffect(() => {
    let cancelled = false;
    Promise.all([
      studyRepository.listAllProgress(),
      studyRepository.listCustomDecks(),
      studyRepository.listCustomEntries(),
      isHskSet && id ? loadHskCatalog() : Promise.resolve(null),
      isHskSet && id ? loadHskSetEntries(id) : Promise.resolve([]),
    ])
      .then(
        async ([allProgress, decks, customEntries, catalog, hskEntries]) => {
          if (cancelled) return;
          setProgress(allProgress);
          if (isHskSet && id) {
            setHskMeta(catalog?.sets.find((s) => s.id === id) ?? null);
            setHskRawEntries(hskEntries);
          } else if (!builtinSet && id) {
            const found = decks.find((d) => d.deckId === id) ?? null;
            setCustomDeck(found);
            if (found) {
              const members = await studyRepository.listDeckMemberships(
                found.deckId,
              );
              if (cancelled) return;
              setCustomItems(
                members
                  .map((m) => getStudyItemById(m.cardId, customEntries))
                  .filter((item): item is PracticeItem => Boolean(item)),
              );
            }
          }
          setLoaded(true);
        },
      )
      .catch(() => {
        if (!cancelled) setLoadError(true);
      });
    return () => {
      cancelled = true;
    };
  }, [builtinSet, id, isHskSet]);

  const knownIds = useMemo(
    () =>
      new Set(
        progress
          .filter((p) => p.firstLearnedAt !== null || p.declaredKnownAt != null)
          .map((p) => p.itemId),
      ),
    [progress],
  );

  const items = useMemo(() => {
    if (builtinSet) return buildStudySetItems(builtinSet.id, script);
    if (isHskSet)
      return hskRawEntries.map((e) => compactToPracticeItem(e, script));
    return customItems;
  }, [builtinSet, isHskSet, hskRawEntries, script, customItems]);

  const groups = useMemo(
    () => chunkIntoGroups(items, groupSize),
    [items, groupSize],
  );
  const inGroupDetail =
    selectedGroupIdx !== null && selectedGroupIdx < groups.length;
  const displayItems = inGroupDetail
    ? (groups[selectedGroupIdx] ?? [])
    : items.slice(0, showGroups ? 0 : 120);

  if (loaded && !builtinSet && !hskMeta && !customDeck) {
    return (
      <PageShell title={t("sets.title")} backTo="/sets">
        <Card className="space-y-3 text-center">
          <p className="text-[14px] text-[var(--qz-text-secondary)]">
            {t("writing.invalidSessionDesc")}
          </p>
          <Button variant="primary" onClick={() => navigate("/sets")}>
            {t("sets.backToSets")}
          </Button>
        </Card>
      </PageShell>
    );
  }

  const baseTitle = builtinSet
    ? i18n.language === "en"
      ? builtinSet.titleEn
      : builtinSet.titleVi
    : hskMeta
      ? i18n.language === "en"
        ? hskMeta.titleEn
        : hskMeta.titleVi
      : (customDeck?.name ?? t("sets.title"));

  const pageTitle = inGroupDetail
    ? `${baseTitle} · Nhóm ${(selectedGroupIdx ?? 0) + 1}`
    : baseTitle;

  const launchSession = async (
    mode: "learn" | "practice",
    queue: string[],
    groupId?: string,
  ) => {
    if (busy || queue.length === 0 || !id) return;
    setBusy(true);
    setSessionError(false);
    try {
      const sessionId = makeSessionId(mode);
      await studyRepository.createSession({
        sessionId,
        mode,
        setId: id,
        queue,
        script,
        groupId,
      });
      navigate(`/study/${sessionId}`);
    } catch {
      setSessionError(true);
    } finally {
      setBusy(false);
    }
  };

  const runnableGroupItems = inGroupDetail
    ? displayItems.filter((i) => isItemDataAvailable(i))
    : items.filter((i) => isItemDataAvailable(i)).slice(0, groupSize);
  const learnQueue = runnableGroupItems
    .filter((i) => !knownIds.has(i.id))
    .map((i) => i.id);
  const practiceQueue = runnableGroupItems.map((i) => i.id);

  return (
    <PageShell
      title={pageTitle}
      backTo={inGroupDetail ? undefined : "/sets"}
      onBack={inGroupDetail ? () => setSelectedGroupIdx(null) : undefined}
      rightSlot={
        customDeck && !inGroupDetail ? (
          <Button
            size="sm"
            variant="ghost"
            onClick={() => navigate(`/sets/${customDeck.deckId}/edit`)}
          >
            Sửa
          </Button>
        ) : undefined
      }
    >
      <div className="space-y-4 pb-28">
        {loadError && (
          <Card
            role="alert"
            className="flex flex-wrap items-center justify-between gap-3"
          >
            <span className="text-[14px] text-[var(--qz-error)]">
              Không tải được nội dung bộ chữ.
            </span>
            <Button size="sm" onClick={() => window.location.reload()}>
              Thử lại
            </Button>
          </Card>
        )}
        {sessionError && (
          <p
            role="alert"
            className="m-0 rounded-[12px] border border-[var(--qz-error)] px-3 py-2 text-[14px] text-[var(--qz-error)]"
          >
            Không thể mở phiên học. Hãy thử lại.
          </p>
        )}
        {!inGroupDetail && groups.length > 1 && (
          <div className="flex justify-center">
            <button
              type="button"
              onClick={() => setShowGroups((v) => !v)}
              className="inline-flex cursor-pointer items-center gap-1.5 rounded-full border border-[var(--qz-border)] bg-[var(--qz-surface)] px-4 py-1.5 text-[13px] font-medium text-[var(--qz-text)]"
            >
              {showGroups ? <ChevronUp size={15} /> : <ChevronDown size={15} />}
              <span>{showGroups ? "Ẩn nhóm" : "Hiện nhóm"}</span>
            </button>
          </div>
        )}

        {!inGroupDetail && showGroups && groups.length > 1 ? (
          <div className="space-y-2">
            {groups.map((grp, idx) => {
              const grpKnown = grp.filter((i) => knownIds.has(i.id)).length;
              const pct =
                grp.length > 0 ? Math.round((grpKnown / grp.length) * 100) : 0;
              return (
                <button
                  key={idx}
                  type="button"
                  onClick={() => setSelectedGroupIdx(idx)}
                  className="flex w-full cursor-pointer flex-col gap-2.5 rounded-[18px] border border-[var(--qz-border)] bg-[var(--qz-surface)] p-3.5 text-left transition-colors hover:bg-[var(--qz-surface-elevated)]"
                >
                  <div className="flex w-full items-center justify-between gap-3">
                    <span className="text-[14.5px] font-semibold">
                      Nhóm {idx + 1}
                    </span>
                    <span className="flex items-center gap-2">
                      <span className="qz-tabular text-[12.5px] font-medium text-[var(--qz-text-secondary)]">
                        {grpKnown}/{grp.length} · {pct}%
                      </span>
                      <ChevronRight
                        size={18}
                        className="shrink-0 text-[var(--qz-text-secondary)]"
                      />
                    </span>
                  </div>
                  <div className="h-1.5 w-full overflow-hidden rounded-full bg-[var(--qz-surface-muted)]">
                    <div
                      className="h-full rounded-full bg-[var(--qz-primary)] transition-all"
                      style={{ width: `${pct}%` }}
                    />
                  </div>
                  <div className="flex w-full flex-wrap gap-1.5">
                    {grp.map((item) => {
                      const learned = knownIds.has(item.id);
                      return (
                        <span
                          key={item.id}
                          className={cn(
                            "qz-hanzi-serif inline-flex min-h-9 min-w-9 items-center justify-center rounded-[10px] px-2 text-[16px] leading-none",
                            learned
                              ? "border border-[var(--qz-primary)] bg-[var(--qz-primary)] text-[var(--qz-primary-contrast)]"
                              : "border border-[var(--qz-border)] bg-[var(--qz-surface-elevated)] text-[var(--qz-text)]",
                          )}
                        >
                          {script === "traditional"
                            ? item.traditional
                            : item.simplified}
                        </span>
                      );
                    })}
                  </div>
                </button>
              );
            })}
          </div>
        ) : (
          <div className="grid grid-cols-3 gap-2.5">
            {(inGroupDetail
              ? displayItems
              : groups.length === 1
                ? items
                : items.slice(0, 120)
            ).map((item) => {
              const isKnown = knownIds.has(item.id);
              const runnable = isItemDataAvailable(item);
              return (
                <button
                  key={item.id}
                  type="button"
                  onClick={() => setPreviewItem(item)}
                  className={cn(
                    "relative flex cursor-pointer flex-col items-center rounded-[14px] border p-3 text-center transition-colors",
                    isKnown
                      ? "border-[var(--qz-primary)] bg-[var(--qz-primary)] text-[var(--qz-primary-contrast)]"
                      : "border-[var(--qz-border)] bg-[var(--qz-surface)] text-[var(--qz-text)] hover:bg-[var(--qz-surface-muted)]",
                  )}
                >
                  {isKnown && (
                    <CheckCircle2
                      size={13}
                      className="absolute right-2 top-2 opacity-85"
                      aria-hidden="true"
                    />
                  )}
                  <span className="qz-hanzi-serif whitespace-nowrap text-[26px] font-semibold leading-tight">
                    {script === "traditional"
                      ? item.traditional
                      : item.simplified}
                  </span>
                  <span className="mt-0.5 truncate text-[12px] font-medium opacity-90">
                    {item.pinyin || "—"}
                  </span>
                  <span className="mt-0.5 max-w-full truncate text-[10.5px] opacity-75">
                    {!runnable ? "Thiếu nét" : item.meaningVi || item.meaningEn}
                  </span>
                </button>
              );
            })}
          </div>
        )}
      </div>

      {/* Bottom pinned action bar in Group Detail */}
      {(inGroupDetail || groups.length === 1) && (
        <div className="fixed bottom-0 left-0 right-0 z-20 border-t border-[var(--qz-border)] bg-[var(--qz-bg)] px-4 pb-[calc(1.25rem+env(safe-area-inset-bottom))] pt-3">
          <div className="mx-auto max-w-[640px] space-y-2">
            <div className="grid grid-cols-2 gap-2.5">
              <Button
                variant="primary"
                className="rounded-full"
                disabled={busy || learnQueue.length === 0}
                onClick={() =>
                  void launchSession(
                    "learn",
                    learnQueue,
                    inGroupDetail
                      ? `g-${(selectedGroupIdx ?? 0) + 1}`
                      : undefined,
                  )
                }
              >
                <BookOpen size={15} />
                <span>Chế độ học ({learnQueue.length})</span>
              </Button>
              <Button
                variant="secondary"
                className="rounded-full"
                disabled={busy || practiceQueue.length === 0}
                onClick={() =>
                  void launchSession(
                    "practice",
                    practiceQueue,
                    inGroupDetail
                      ? `g-${(selectedGroupIdx ?? 0) + 1}`
                      : undefined,
                  )
                }
              >
                <RotateCw size={15} />
                <span>Luyện tất cả</span>
              </Button>
            </div>
            {inGroupDetail && (selectedGroupIdx ?? 0) < groups.length - 1 && (
              <Button
                variant="ghost"
                className="w-full rounded-full border border-[var(--qz-border)]"
                onClick={() =>
                  setSelectedGroupIdx((idx) => (idx === null ? 0 : idx + 1))
                }
              >
                → Tiếp theo: Nhóm {(selectedGroupIdx ?? 0) + 2}
              </Button>
            )}
          </div>
        </div>
      )}

      <CharacterPreviewModal
        open={Boolean(previewItem)}
        item={previewItem}
        script={script}
        isLearned={previewItem ? knownIds.has(previewItem.id) : false}
        runnable={previewItem ? isItemDataAvailable(previewItem) : false}
        onClose={() => setPreviewItem(null)}
        onStart={(item, mode) => {
          setPreviewItem(null);
          void launchSession(mode, [item.id]);
        }}
      />
    </PageShell>
  );
}
