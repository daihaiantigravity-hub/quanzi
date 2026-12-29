import { BookOpen, CheckCircle2, Plus, RotateCw, Trash2 } from 'lucide-react'
import { useCallback, useEffect, useMemo, useState } from 'react'
import { useTranslation } from 'react-i18next'
import { useNavigate, useParams } from 'react-router-dom'
import { PageShell } from '../../../components/layout/PageShell'
import { Button } from '../../../components/ui/Button'
import { Card } from '../../../components/ui/Card'
import { parseCustomText } from '../../../core/sets/customTextParser'
import {
  buildBasicSetItems,
  chunkIntoGroups,
  getStudyItemById,
  isItemDataAvailable,
  STUDY_SETS,
} from '../../../data/basicSet'
import { STARTER_LEXICON } from '../../../data/lexiconFixture'
import { studyRepository } from '../../../database/repositories/studyRepository'
import type {
  CustomDeckRecord,
  CustomEntryRecord,
  ItemProgressRecord,
  PracticeItem,
} from '../../../types/domain.types'
import { cn } from '../../../utils/cn'
import { ConfirmDialog } from '../../writing/components/ConfirmDialog/ConfirmDialog'
import { useWritingDemoStore } from '../../writing/stores/writingDemo.store'

function makeSessionId(prefix: string): string {
  return `${prefix}-${Date.now().toString(36)}-${Math.random().toString(36).slice(2, 6)}`
}

export function SetDetailPage() {
  const { id } = useParams<{ id: string }>()
  const { t, i18n } = useTranslation()
  const navigate = useNavigate()
  const script = useWritingDemoStore((s) => s.scriptSystem)

  const builtinSet = STUDY_SETS.find((s) => s.id === id)
  const [customDeck, setCustomDeck] = useState<CustomDeckRecord | null>(null)
  const [customItems, setCustomItems] = useState<PracticeItem[]>([])
  const [progress, setProgress] = useState<ItemProgressRecord[]>([])
  const [loaded, setLoaded] = useState(false)
  const [busy, setBusy] = useState(false)

  // Group config (5..30, default 10)
  const [groupSize, setGroupSize] = useState(10)
  const [selectedGroupIdx, setSelectedGroupIdx] = useState(0)

  // Custom deck management
  const [manageMode, setManageMode] = useState(false)
  const [selectedRemoveIds, setSelectedRemoveIds] = useState<string[]>([])
  const [addText, setAddText] = useState('')
  const [confirmDeleteDeck, setConfirmDeleteDeck] = useState(false)
  const [confirmMarkAll, setConfirmMarkAll] = useState(false)

  const reload = useCallback(async () => {
    const [allProgress, decks, customEntries] = await Promise.all([
      studyRepository.listAllProgress(),
      studyRepository.listCustomDecks(),
      studyRepository.listCustomEntries(),
    ])
    setProgress(allProgress)

    if (!builtinSet && id) {
      const found = decks.find((d) => d.deckId === id) ?? null
      setCustomDeck(found)
      if (found) {
        const members = await studyRepository.listDeckMemberships(found.deckId)
        const resolved = members
          .map((m) => getStudyItemById(m.cardId, customEntries))
          .filter((item): item is PracticeItem => Boolean(item))
        setCustomItems(resolved)
      }
    }
    setLoaded(true)
  }, [builtinSet, id])

  useEffect(() => {
    let cancelled = false
    Promise.all([
      studyRepository.listAllProgress(),
      studyRepository.listCustomDecks(),
      studyRepository.listCustomEntries(),
    ]).then(async ([allProgress, decks, customEntries]) => {
      if (cancelled) return
      setProgress(allProgress)
      if (!builtinSet && id) {
        const found = decks.find((d) => d.deckId === id) ?? null
        setCustomDeck(found)
        if (found) {
          const members = await studyRepository.listDeckMemberships(found.deckId)
          const resolved = members
            .map((m) => getStudyItemById(m.cardId, customEntries))
            .filter((item): item is PracticeItem => Boolean(item))
          if (!cancelled) setCustomItems(resolved)
        }
      }
      if (!cancelled) setLoaded(true)
    })
    return () => {
      cancelled = true
    }
  }, [builtinSet, id])

  const knownIds = useMemo(
    () =>
      new Set(
        progress
          .filter((p) => p.firstLearnedAt !== null || p.declaredKnownAt != null)
          .map((p) => p.itemId),
      ),
    [progress],
  )

  const items = useMemo(() => {
    if (builtinSet) return buildBasicSetItems(script)
    return customItems
  }, [builtinSet, script, customItems])

  const groups = useMemo(() => chunkIntoGroups(items, groupSize), [items, groupSize])
  const safeGroupIdx = Math.min(selectedGroupIdx, Math.max(0, groups.length - 1))
  const currentGroupItems = groups[safeGroupIdx] ?? items

  if (loaded && !builtinSet && !customDeck) {
    return (
      <PageShell title={t('sets.title')} backTo="/sets">
        <Card className="space-y-3 text-center">
          <p className="text-[14px] text-[var(--qz-text-secondary)]">
            {t('writing.invalidSessionDesc')}
          </p>
          <Button variant="primary" onClick={() => navigate('/sets')}>
            {t('sets.backToSets')}
          </Button>
        </Card>
      </PageShell>
    )
  }

  const title = builtinSet
    ? i18n.language === 'en'
      ? builtinSet.titleEn
      : builtinSet.titleVi
    : (customDeck?.name ?? t('sets.title'))
  const desc = builtinSet
    ? i18n.language === 'en'
      ? builtinSet.descriptionEn
      : builtinSet.descriptionVi
    : `Bộ cá nhân · ${items.length} thẻ`

  const runnableGroupItems = currentGroupItems.filter((i) => isItemDataAvailable(i))
  const learnQueue = runnableGroupItems.filter((i) => !knownIds.has(i.id)).map((i) => i.id)
  const practiceQueue = runnableGroupItems.map((i) => i.id)
  const totalKnownCount = items.filter((i) => knownIds.has(i.id)).length

  const launchSession = async (mode: 'learn' | 'practice', queue: string[]) => {
    if (busy || queue.length === 0 || !id) return
    setBusy(true)
    try {
      const sessionId = makeSessionId(mode)
      await studyRepository.createSession({
        sessionId,
        mode,
        setId: id,
        queue,
        script,
        groupId: `g-${safeGroupIdx + 1}`,
      })
      navigate(`/study/${sessionId}`)
    } finally {
      setBusy(false)
    }
  }

  const handleAddTokens = async () => {
    if (!customDeck || !addText.trim()) return
    const report = parseCustomText(addText, 'word')
    const allTokens = [...report.validTokens, ...report.missingStrokeTokens]
    if (allTokens.length === 0) return

    const cardIds: string[] = []
    const customEntries: CustomEntryRecord[] = []
    for (const tok of allTokens) {
      const lex = STARTER_LEXICON.find((e) => e.simplified === tok.text || e.traditional === tok.text)
      if (lex) {
        cardIds.push(lex.simplified === tok.text ? `basic-${lex.simplified}` : `trad-${lex.traditional}`)
      } else {
        const cid = `custom-${tok.text}`
        cardIds.push(cid)
        customEntries.push({
          entryId: cid,
          simplified: tok.text,
          traditional: tok.text,
          pinyin: '',
          meaningVi: 'Chưa có nghĩa',
          meaningEn: 'No definition yet',
          glyphs: tok.glyphs,
          source: 'manual',
          createdAt: Date.now(),
        })
      }
    }
    await studyRepository.addMembersToDeck(customDeck.deckId, cardIds, customEntries)
    setAddText('')
    await reload()
  }

  const handleRemoveSelected = async () => {
    if (!customDeck || selectedRemoveIds.length === 0) return
    await studyRepository.removeMembersFromDeck(customDeck.deckId, selectedRemoveIds)
    setSelectedRemoveIds([])
    await reload()
  }

  return (
    <PageShell
      title={title}
      backTo="/sets"
      rightSlot={
        customDeck ? (
          <Button size="sm" variant="ghost" onClick={() => setManageMode((v) => !v)}>
            {manageMode ? 'Xong' : 'Quản lý'}
          </Button>
        ) : undefined
      }
    >
      <div className="space-y-4">
        <Card className="space-y-3">
          <div className="flex items-start justify-between gap-3">
            <div>
              <p className="text-[13.5px] text-[var(--qz-text-secondary)]">{desc}</p>
              <div className="qz-tabular mt-1 text-[13px] font-medium">
                {totalKnownCount}/{items.length} đã học / đã biết
              </div>
            </div>
            <span className="qz-hanzi-serif flex h-12 w-12 shrink-0 items-center justify-center rounded-[12px] bg-[var(--qz-surface-muted)] text-[28px]">
              {builtinSet ? builtinSet.coverChar : (customDeck?.coverChar ?? '字')}
            </span>
          </div>

          {groups.length > 1 && (
            <div className="flex flex-wrap items-center justify-between gap-2 border-t border-[var(--qz-border)] pt-2.5 text-[12.5px]">
              <div className="flex flex-wrap gap-1.5">
                {groups.map((grp, idx) => {
                  const grpKnown = grp.filter((i) => knownIds.has(i.id)).length
                  return (
                    <button
                      key={idx}
                      type="button"
                      onClick={() => setSelectedGroupIdx(idx)}
                      className={cn(
                        'cursor-pointer rounded-full border px-3 py-1 font-medium',
                        idx === safeGroupIdx
                          ? 'border-[var(--qz-primary)] bg-[var(--qz-primary)] text-[var(--qz-primary-contrast)]'
                          : 'border-[var(--qz-border)] bg-[var(--qz-surface-elevated)]',
                      )}
                    >
                      Nhóm {idx + 1} ({grpKnown}/{grp.length})
                    </button>
                  )
                })}
              </div>
              <label className="inline-flex items-center gap-1.5 text-[var(--qz-text-secondary)]">
                <span>Cỡ nhóm:</span>
                <select
                  value={groupSize}
                  onChange={(e) => {
                    setGroupSize(Number(e.target.value))
                    setSelectedGroupIdx(0)
                  }}
                  className="rounded-md border border-[var(--qz-border)] bg-[var(--qz-surface-elevated)] px-1.5 py-0.5 text-[var(--qz-text)]"
                >
                  {[5, 10, 15, 20, 30].map((sz) => (
                    <option key={sz} value={sz}>
                      {sz}
                    </option>
                  ))}
                </select>
              </label>
            </div>
          )}

          {loaded && learnQueue.length === 0 && practiceQueue.length > 0 && (
            <div className="rounded-[12px] bg-[var(--qz-surface-muted)] p-3 text-[13px]">
              <div className="font-semibold">{t('sets.allLearnedTitle')}</div>
              <div className="mt-0.5 text-[var(--qz-text-secondary)]">
                {t('sets.allLearnedDesc')}
              </div>
            </div>
          )}

          <div className="grid grid-cols-2 gap-2.5">
            <Button
              variant="primary"
              disabled={busy || !loaded || learnQueue.length === 0}
              onClick={() => void launchSession('learn', learnQueue)}
            >
              <BookOpen size={16} />
              <span>
                {t('sets.learnAction')} ({learnQueue.length})
              </span>
            </Button>
            <Button
              variant="secondary"
              disabled={busy || practiceQueue.length === 0}
              onClick={() => void launchSession('practice', practiceQueue)}
            >
              <RotateCw size={16} />
              <span>
                {t('sets.practiceAction')} ({practiceQueue.length})
              </span>
            </Button>
          </div>

          <div className="flex flex-wrap justify-end gap-3 text-[12.5px]">
            <button
              type="button"
              onClick={() => setConfirmMarkAll(true)}
              className="cursor-pointer text-[var(--qz-text-secondary)] underline hover:text-[var(--qz-text)]"
            >
              Đánh dấu tất cả đã biết
            </button>
            {customDeck && (
              <button
                type="button"
                onClick={() => setConfirmDeleteDeck(true)}
                className="cursor-pointer text-[var(--qz-error)] underline"
              >
                Xóa bộ này
              </button>
            )}
          </div>
        </Card>

        {manageMode && customDeck && (
          <Card className="space-y-3">
            <div className="flex gap-2">
              <input
                type="text"
                value={addText}
                onChange={(e) => setAddText(e.target.value)}
                placeholder="Thêm từ/chữ (VD: 好, 世界)"
                className="flex-1 rounded-[10px] border border-[var(--qz-border)] bg-[var(--qz-surface-elevated)] px-3 py-2 text-[14px]"
              />
              <Button size="sm" variant="primary" onClick={() => void handleAddTokens()}>
                <Plus size={15} />
                <span>Thêm</span>
              </Button>
            </div>
            {selectedRemoveIds.length > 0 && (
              <div className="flex items-center justify-between rounded-[10px] bg-[var(--qz-surface-muted)] px-3 py-2 text-[13px]">
                <span>Đã chọn {selectedRemoveIds.length} thẻ</span>
                <Button size="sm" variant="danger" onClick={() => void handleRemoveSelected()}>
                  <Trash2 size={14} />
                  <span>Gỡ khỏi bộ</span>
                </Button>
              </div>
            )}
          </Card>
        )}

        <div className="grid grid-cols-3 gap-2.5 sm:grid-cols-4">
          {currentGroupItems.map((item) => {
            const isKnown = knownIds.has(item.id)
            const runnable = isItemDataAvailable(item)
            const checked = selectedRemoveIds.includes(item.id)

            return (
              <button
                key={item.id}
                type="button"
                disabled={!manageMode && !runnable}
                onClick={() => {
                  if (manageMode) {
                    setSelectedRemoveIds((prev) =>
                      prev.includes(item.id) ? prev.filter((x) => x !== item.id) : [...prev, item.id],
                    )
                    return
                  }
                  if (runnable) {
                    void launchSession(isKnown ? 'practice' : 'learn', [item.id])
                  }
                }}
                className={cn(
                  'relative flex cursor-pointer flex-col items-center rounded-[14px] border p-3 text-center transition-colors disabled:cursor-not-allowed disabled:opacity-50',
                  checked
                    ? 'border-2 border-[var(--qz-error)] bg-[var(--qz-surface-muted)]'
                    : isKnown
                      ? 'border-[var(--qz-primary)] bg-[var(--qz-primary)] text-[var(--qz-primary-contrast)] hover:opacity-90'
                      : 'border-[var(--qz-border)] bg-[var(--qz-surface)] text-[var(--qz-text)] hover:border-[var(--qz-border-strong)] hover:bg-[var(--qz-surface-muted)]',
                )}
              >
                {isKnown && !manageMode && (
                  <CheckCircle2
                    size={13}
                    className="absolute right-2 top-2 opacity-85"
                    aria-hidden="true"
                  />
                )}
                <span className="qz-hanzi-serif whitespace-nowrap text-[28px] font-semibold leading-tight">
                  {script === 'traditional' ? item.traditional : item.simplified}
                </span>
                <span className="mt-0.5 text-[12px] font-medium opacity-90">{item.pinyin || '—'}</span>
                <span className="mt-1 text-[10.5px] opacity-75">
                  {!runnable
                    ? 'Thiếu nét'
                    : isKnown
                      ? t('sets.learnedBadge')
                      : t('sets.newBadge')}
                </span>
              </button>
            )
          })}
        </div>
      </div>

      <ConfirmDialog
        open={confirmMarkAll}
        title="Đánh dấu tất cả đã biết?"
        description={`Đánh dấu ${items.length} thẻ là đã biết (không qua kiểm tra viết). Các thẻ đã học thật sẽ giữ nguyên lịch ôn.`}
        cancelLabel="Hủy"
        confirmLabel="Xác nhận"
        onCancel={() => setConfirmMarkAll(false)}
        onConfirm={async () => {
          setConfirmMarkAll(false)
          await studyRepository.declareKnownBatch({ itemIds: items.map((i) => i.id), script })
          await reload()
        }}
      />

      <ConfirmDialog
        open={confirmDeleteDeck}
        title="Xóa bộ chữ này?"
        description="Bộ chữ sẽ bị xóa nhưng toàn bộ lịch sử học và tiến độ SRS các thẻ bên trong vẫn được giữ nguyên."
        cancelLabel="Hủy"
        confirmLabel="Xóa bộ"
        onCancel={() => setConfirmDeleteDeck(false)}
        onConfirm={async () => {
          if (customDeck) {
            await studyRepository.deleteCustomDeckKeepProgress(customDeck.deckId)
          }
          setConfirmDeleteDeck(false)
          navigate('/sets')
        }}
      />
    </PageShell>
  )
}
