import {
  ArrowRight,
  Check,
  Folder,
  FolderPlus,
  MoreVertical,
  Plus,
  Search,
  Trash2,
  X,
} from 'lucide-react'
import { useCallback, useEffect, useMemo, useState } from 'react'
import { useTranslation } from 'react-i18next'
import { useNavigate } from 'react-router-dom'
import { AppShell } from '../../../components/layout/AppShell'
import { BottomSheet } from '../../../components/ui/BottomSheet'
import { Button } from '../../../components/ui/Button'
import { Modal } from '../../../components/ui/Modal'
import { usePreferencesStore } from '../../../core/preferences/preferencesStore'
import {
  parseCustomText,
  type TokenizeMode,
} from '../../../core/sets/customTextParser'
import { STUDY_SETS } from '../../../data/basicSet'
import {
  compactToPracticeItem,
  loadHskCatalog,
  loadHskSetEntries,
  type HskCatalogSetMeta,
} from '../../../data/hskCatalog'
import { STARTER_LEXICON } from '../../../data/lexiconFixture'
import { quanziDb } from '../../../database/db'
import { studyRepository } from '../../../database/repositories/studyRepository'
import type {
  CustomDeckRecord,
  CustomEntryRecord,
  FolderRecord,
  ItemProgressRecord,
} from '../../../types/domain.types'
import { cn } from '../../../utils/cn'
import { HanziCover } from '../components/HanziCover'
import { ConfirmDialog } from '../../writing/components/ConfirmDialog/ConfirmDialog'
import { useWritingDemoStore } from '../../writing/stores/writingDemo.store'
import {
  SetPreviewModal,
  type SetPreviewChip,
} from '../components/SetPreviewModal'
import styles from './SetsPage.module.scss'

const HSK_NUMERALS: Record<string, string> = {
  n1: '一',
  n2: '二',
  n3: '三',
  n4: '四',
  n5: '五',
  n6: '六',
}

function makeId(prefix: string): string {
  return `${prefix}-${Date.now().toString(36)}-${Math.random().toString(36).slice(2, 6)}`
}

interface PreviewState {
  id: string
  kind: 'builtin' | 'hsk' | 'custom'
  title: string
  description: string
  totalCount: number
  learnedCount: number
  chips: SetPreviewChip[]
  itemIds: string[]
}

export function SetsPage() {
  const { t, i18n } = useTranslation()
  const navigate = useNavigate()
  const script = useWritingDemoStore((s) => s.scriptSystem)
  const visibleBuiltinIds = usePreferencesStore((s) => s.visibleBuiltinSetIds)
  const updatePref = usePreferencesStore((s) => s.update)

  const [tab, setTab] = useState<'builtin' | 'custom'>('builtin')
  const [progress, setProgress] = useState<ItemProgressRecord[]>([])
  const [customDecks, setCustomDecks] = useState<CustomDeckRecord[]>([])
  const [folders, setFolders] = useState<FolderRecord[]>([])
  const [memberCounts, setMemberCounts] = useState<
    Record<string, { total: number; known: number }>
  >({})
  const [hskSets, setHskSets] = useState<HskCatalogSetMeta[]>([])
  const [hskStandard, setHskStandard] = useState<'hsk3' | 'hsk2'>('hsk3')
  const [loaded, setLoaded] = useState(false)

  // Built-in picker mode (FAB kính lúp)
  const [pickerMode, setPickerMode] = useState(false)
  const [pickerQuery, setPickerQuery] = useState('')

  // Preview modal & Custom menus
  const [preview, setPreview] = useState<PreviewState | null>(null)
  const [confirmMarkAllPreview, setConfirmMarkAllPreview] = useState(false)
  const [createSheetOpen, setCreateSheetOpen] = useState(false)
  const [deckMenuTarget, setDeckMenuTarget] = useState<CustomDeckRecord | null>(
    null,
  )
  const [confirmDeleteTarget, setConfirmDeleteTarget] =
    useState<CustomDeckRecord | null>(null)
  const [renameTarget, setRenameTarget] = useState<CustomDeckRecord | null>(
    null,
  )
  const [renameDraft, setRenameDraft] = useState('')

  // Folder / Create Set dialogs
  const [activeFolderId, setActiveFolderId] = useState<string | null>(null)
  const [showFolderModal, setShowFolderModal] = useState(false)
  const [folderName, setFolderName] = useState('')
  const [folderError, setFolderError] = useState<string | null>(null)

  const [showCreateSet, setShowCreateSet] = useState(false)
  const [setName, setSetName] = useState('')
  const [setRawText, setSetRawText] = useState('')
  const [tokenizeMode, setTokenizeMode] = useState<TokenizeMode>('word')
  const [saveError, setSaveError] = useState<string | null>(null)

  const reload = useCallback(async () => {
    const [allProgress, decks, allFolders] = await Promise.all([
      studyRepository.listAllProgress(),
      studyRepository.listCustomDecks(),
      studyRepository.listFolders(),
    ])
    const knownSet = new Set(
      allProgress
        .filter((p) => p.firstLearnedAt !== null || p.declaredKnownAt != null)
        .map((p) => p.itemId),
    )
    const counts: Record<string, { total: number; known: number }> = {}
    for (const d of decks) {
      const members = await studyRepository.listDeckMemberships(d.deckId)
      counts[d.deckId] = {
        total: members.length,
        known: members.filter((m) => knownSet.has(m.cardId)).length,
      }
    }
    setProgress(allProgress)
    setCustomDecks(decks)
    setFolders(allFolders)
    setMemberCounts(counts)
    setLoaded(true)
  }, [])

  useEffect(() => {
    let cancelled = false
    Promise.all([
      studyRepository.listAllProgress(),
      studyRepository.listCustomDecks(),
      studyRepository.listFolders(),
      loadHskCatalog(),
    ]).then(async ([allProgress, decks, allFolders, catalog]) => {
      if (cancelled) return
      const knownSet = new Set(
        allProgress
          .filter((p) => p.firstLearnedAt !== null || p.declaredKnownAt != null)
          .map((p) => p.itemId),
      )
      const counts: Record<string, { total: number; known: number }> = {}
      for (const d of decks) {
        const members = await studyRepository.listDeckMemberships(d.deckId)
        counts[d.deckId] = {
          total: members.length,
          known: members.filter((m) => knownSet.has(m.cardId)).length,
        }
      }
      if (cancelled) return
      setProgress(allProgress)
      setCustomDecks(decks)
      setFolders(allFolders)
      setMemberCounts(counts)
      if (catalog?.sets) setHskSets(catalog.sets)
      setLoaded(true)
    })
    return () => {
      cancelled = true
    }
  }, [])

  const knownIds = useMemo(
    () =>
      new Set(
        progress
          .filter((p) => p.firstLearnedAt !== null || p.declaredKnownAt != null)
          .map((p) => p.itemId),
      ),
    [progress],
  )

  const parsedPreview = useMemo(
    () => parseCustomText(setRawText, tokenizeMode),
    [setRawText, tokenizeMode],
  )
  const totalParsedSaveable =
    parsedPreview.validTokens.length + parsedPreview.missingStrokeTokens.length
  const canCreateSet =
    setName.trim().length > 0 && totalParsedSaveable > 0 && !parsedPreview.error

  const allStandardHsk = useMemo(
    () => hskSets.filter((s) => s.standard === hskStandard),
    [hskSets, hskStandard],
  )

  const isSetVisible = (setId: string) => {
    if (visibleBuiltinIds === null) return true
    return visibleBuiltinIds.includes(setId)
  }

  const toggleBuiltinVisibility = async (setId: string) => {
    const allIds = [...STUDY_SETS.map((s) => s.id), ...hskSets.map((s) => s.id)]
    const current = visibleBuiltinIds ?? allIds
    const next = current.includes(setId)
      ? current.filter((x) => x !== setId)
      : [...current, setId]
    await updatePref('visibleBuiltinSetIds', next)
  }

  const openBuiltinPreview = (setId: string) => {
    const set = STUDY_SETS.find((s) => s.id === setId)
    if (!set) return
    const learned = set.items.filter((i) => knownIds.has(i.id)).length
    setPreview({
      id: set.id,
      kind: 'builtin',
      title: i18n.language === 'en' ? set.titleEn : set.titleVi,
      description:
        i18n.language === 'en' ? set.descriptionEn : set.descriptionVi,
      totalCount: set.items.length,
      learnedCount: learned,
      chips: set.items.slice(0, 10).map((i) => ({
        id: i.id,
        text: script === 'traditional' ? i.traditional : i.simplified,
        learned: knownIds.has(i.id),
      })),
      itemIds: set.items.map((i) => i.id),
    })
  }

  const openHskPreview = async (meta: HskCatalogSetMeta) => {
    const entries = await loadHskSetEntries(meta.id)
    const items = entries.map((e) => compactToPracticeItem(e, script))
    const learned = items.filter((i) => knownIds.has(i.id)).length
    setPreview({
      id: meta.id,
      kind: 'hsk',
      title: i18n.language === 'en' ? meta.titleEn : meta.titleVi,
      description: meta.descVi,
      totalCount: items.length,
      learnedCount: learned,
      chips: items.slice(0, 10).map((i) => ({
        id: i.id,
        text: script === 'traditional' ? i.traditional : i.simplified,
        learned: knownIds.has(i.id),
      })),
      itemIds: items.map((i) => i.id),
    })
  }

  const openCustomPreview = async (deck: CustomDeckRecord) => {
    const members = await studyRepository.listDeckMemberships(deck.deckId)
    const ids = members.map((m) => m.cardId)
    const learned = ids.filter((id) => knownIds.has(id)).length
    setPreview({
      id: deck.deckId,
      kind: 'custom',
      title: deck.name,
      description: `Bộ chữ cá nhân · ${ids.length} thẻ`,
      totalCount: ids.length,
      learnedCount: learned,
      chips: ids.slice(0, 10).map((cid) => ({
        id: cid,
        text: cid.replace(/^(basic-|trad-|custom-)/, ''),
        learned: knownIds.has(cid),
      })),
      itemIds: ids,
    })
  }

  const launchFromPreview = async (mode: 'learn' | 'practice') => {
    if (!preview) return
    const queue =
      mode === 'learn'
        ? preview.itemIds.filter((id) => !knownIds.has(id)).slice(0, 15)
        : preview.itemIds.slice(0, 15)
    if (queue.length === 0) {
      navigate(`/sets/${preview.id}`)
      setPreview(null)
      return
    }
    const sessionId = makeId(mode)
    await studyRepository.createSession({
      sessionId,
      mode,
      setId: preview.id,
      queue,
      script,
    })
    setPreview(null)
    navigate(`/study/${sessionId}`)
  }

  const handleCreateFolder = async () => {
    const trimmed = folderName.trim()
    if (!trimmed) {
      setFolderError('Tên thư mục không được để trống.')
      return
    }
    try {
      await studyRepository.saveFolder({
        folderId: makeId('fld'),
        name: trimmed,
        parentId: activeFolderId,
        createdAt: Date.now(),
        updatedAt: Date.now(),
      })
      setFolderName('')
      setFolderError(null)
      setShowFolderModal(false)
      await reload()
    } catch (err) {
      setFolderError(
        err instanceof Error ? err.message : 'Không tạo được thư mục.',
      )
    }
  }

  const handleCreateSet = async () => {
    if (!canCreateSet) return
    setSaveError(null)
    const now = Date.now()
    const deckId = makeId('deck')
    const allTokens = [
      ...parsedPreview.validTokens,
      ...parsedPreview.missingStrokeTokens,
    ]
    const cardIds: string[] = []
    const customEntries: CustomEntryRecord[] = []

    for (const tok of allTokens) {
      const lex = STARTER_LEXICON.find(
        (e) => e.simplified === tok.text || e.traditional === tok.text,
      )
      if (lex) {
        cardIds.push(
          lex.simplified === tok.text
            ? `basic-${lex.simplified}`
            : `trad-${lex.traditional}`,
        )
      } else {
        const customId = `custom-${tok.text}`
        cardIds.push(customId)
        customEntries.push({
          entryId: customId,
          simplified: tok.text,
          traditional: tok.text,
          pinyin: '',
          meaningVi: 'Chưa có nghĩa',
          meaningEn: 'No definition yet',
          glyphs: tok.glyphs,
          source: 'manual',
          createdAt: now,
        })
      }
    }

    try {
      await studyRepository.saveCustomDeckWithMembers({
        deck: {
          deckId,
          name: setName.trim(),
          parentId: activeFolderId,
          coverChar: allTokens[0].glyphs[0] ?? '字',
          createdAt: now,
          updatedAt: now,
        },
        cardIds,
        customEntries,
      })
      setSetName('')
      setSetRawText('')
      setShowCreateSet(false)
      await reload()
      navigate(`/sets/${deckId}`)
    } catch (err) {
      setSaveError(
        err instanceof Error ? err.message : 'Không tạo được bộ chữ.',
      )
    }
  }

  const handleRenameDeck = async () => {
    if (!renameTarget) return
    const cleaned = renameDraft.trim().slice(0, 80)
    if (!cleaned) return
    await quanziDb.customDecks.update(renameTarget.deckId, {
      name: cleaned,
      updatedAt: Date.now(),
    })
    setRenameTarget(null)
    await reload()
  }

  const currentFolders = folders.filter((f) => f.parentId === activeFolderId)
  const currentDecks = customDecks.filter((d) => d.parentId === activeFolderId)
  const activeFolder = folders.find((f) => f.folderId === activeFolderId)
  const qLower = pickerQuery.trim().toLowerCase()
  const matchesQuery = (set: { titleVi: string; titleEn: string }) =>
    !qLower ||
    set.titleVi.toLowerCase().includes(qLower) ||
    set.titleEn.toLowerCase().includes(qLower)
  const filteredBasicSets = STUDY_SETS.filter(
    (set) => (pickerMode || isSetVisible(set.id)) && matchesQuery(set),
  )
  const filteredHskSets = allStandardHsk.filter(
    (set) => (pickerMode || isSetVisible(set.id)) && matchesQuery(set),
  )

  return (
    <AppShell variant="sets">
      <div className={styles.page}>
        <div className={styles.pageHeader}>
          <h1>{t('sets.title')}</h1>
          <div className={styles.tabs}>
            <button
              type="button"
              onClick={() => {
                setTab('builtin')
              }}
              className={cn(
                'min-h-[36px] cursor-pointer rounded-full px-3.5 text-[13px] font-medium transition-colors',
                tab === 'builtin'
                  ? 'bg-[var(--qz-primary)] text-[var(--qz-primary-contrast)]'
                  : 'text-[var(--qz-text-secondary)]',
              )}
            >
              Thư viện
            </button>
            <button
              type="button"
              onClick={() => {
                setTab('custom')
              }}
              className={cn(
                'min-h-[36px] cursor-pointer rounded-full px-3.5 text-[13px] font-medium transition-colors',
                tab === 'custom'
                  ? 'bg-[var(--qz-primary)] text-[var(--qz-primary-contrast)]'
                  : 'text-[var(--qz-text-secondary)]',
              )}
            >
              Bộ của tôi ({customDecks.length})
            </button>
          </div>
        </div>

        {tab === 'builtin' ? (
          <div className={styles.builtin}>
            {pickerMode && (
              <div className={styles.searchBox}>
                <Search
                  size={16}
                  className="pointer-events-none absolute left-3.5 text-[var(--qz-text-secondary)]"
                />
                <input
                  type="text"
                  value={pickerQuery}
                  onChange={(e) => setPickerQuery(e.target.value)}
                  placeholder="Tìm bộ chữ để hiển thị..."
                  className={styles.searchInput}
                />
              </div>
            )}

            <div className={styles.catalogScroll}>
              {filteredHskSets.length > 0 && (
                <div className={styles.standardHeader}>
                  <h2 className="text-[16px] font-semibold text-[var(--qz-text)]">
                    {hskStandard === 'hsk3' ? 'HSK 3.0' : 'HSK 2.0'}
                  </h2>
                  <div className="inline-flex rounded-full border border-[var(--qz-border)] bg-[var(--qz-surface)] p-0.5 text-[12px]">
                    <button
                      type="button"
                      onClick={() => setHskStandard('hsk3')}
                      className={cn(
                        'cursor-pointer rounded-full px-2.5 py-1 font-medium',
                        hskStandard === 'hsk3'
                          ? 'bg-[var(--qz-primary)] text-[var(--qz-primary-contrast)]'
                          : 'text-[var(--qz-text-secondary)]',
                      )}
                    >
                      HSK 3.0
                    </button>
                    <button
                      type="button"
                      onClick={() => setHskStandard('hsk2')}
                      className={cn(
                        'cursor-pointer rounded-full px-2.5 py-1 font-medium',
                        hskStandard === 'hsk2'
                          ? 'bg-[var(--qz-primary)] text-[var(--qz-primary-contrast)]'
                          : 'text-[var(--qz-text-secondary)]',
                      )}
                    >
                      HSK 2.0
                    </button>
                  </div>
                </div>
              )}

              {(filteredHskSets.length > 0 || filteredBasicSets.length > 0) && (
                <div className={styles.setGrid}>
                  {filteredHskSets.map((set) => {
                    const title =
                      i18n.language === 'en' ? set.titleEn : set.titleVi
                    const checked = isSetVisible(set.id)
                    const hskLearnedCount = [...knownIds].filter(
                      (id) =>
                        id.startsWith(`${set.id}-`) ||
                        id.startsWith(`hsk-${set.id}-`),
                    ).length
                    const hskPercent =
                      set.count > 0
                        ? Math.round((hskLearnedCount / set.count) * 100)
                        : 0
                    return (
                      <button
                        key={set.id}
                        type="button"
                        onClick={() =>
                          pickerMode
                            ? void toggleBuiltinVisibility(set.id)
                            : void openHskPreview(set)
                        }
                        className={styles.setCard}
                      >
                        {pickerMode && (
                          <span
                            className={cn(
                              'absolute right-3 top-3 flex h-6 w-6 items-center justify-center rounded-full border',
                              checked
                                ? 'border-[var(--qz-primary)] bg-[var(--qz-primary)] text-[var(--qz-primary-contrast)]'
                                : 'border-[var(--qz-border-strong)] bg-[var(--qz-surface)]',
                            )}
                          >
                            {checked && <Check size={14} />}
                          </span>
                        )}
                        <div className={styles.glyph}>
                          <HanziCover
                            character={
                              HSK_NUMERALS[set.levelTag] ?? set.coverChar
                            }
                          />
                        </div>
                        <div className={styles.cardFooter}>
                          <div className={styles.cardTitle}>
                            <span>{title}</span>
                          </div>
                          <div className="qz-tabular text-[12px] text-[var(--qz-text-secondary)]">
                            {t('sets.cardsCount', { count: set.count })}
                            {loaded && hskPercent > 0 && ` · ${hskPercent}%`}
                          </div>
                          <div
                            className="h-1.5 w-full overflow-hidden rounded-full bg-[var(--qz-surface-muted)]"
                            aria-hidden="true"
                          >
                            <div
                              className="h-full rounded-full bg-[var(--qz-primary)]"
                              style={{ width: `${hskPercent}%` }}
                            />
                          </div>
                        </div>
                      </button>
                    )
                  })}
                  {filteredBasicSets.map((set) => {
                    const total = set.items.length
                    const learned = set.items.filter((i) =>
                      knownIds.has(i.id),
                    ).length
                    const percent =
                      total > 0 ? Math.round((learned / total) * 100) : 0
                    const title =
                      i18n.language === 'en' ? set.titleEn : set.titleVi
                    const checked = isSetVisible(set.id)
                    return (
                      <button
                        key={set.id}
                        type="button"
                        onClick={() =>
                          pickerMode
                            ? void toggleBuiltinVisibility(set.id)
                            : openBuiltinPreview(set.id)
                        }
                        className={styles.setCard}
                      >
                        {pickerMode && (
                          <span
                            className={cn(
                              'absolute right-3 top-3 flex h-6 w-6 items-center justify-center rounded-full border',
                              checked
                                ? 'border-[var(--qz-primary)] bg-[var(--qz-primary)] text-[var(--qz-primary-contrast)]'
                                : 'border-[var(--qz-border-strong)] bg-[var(--qz-surface)]',
                            )}
                          >
                            {checked && <Check size={14} />}
                          </span>
                        )}
                        <div className={styles.glyph}>
                          <HanziCover character={set.coverChar} />
                        </div>
                        <div className={styles.cardFooter}>
                          <div className={styles.cardTitle}>
                            <span>{title}</span>
                            {!pickerMode && (
                              <ArrowRight
                                size={14}
                                className="text-[var(--qz-text-secondary)]"
                              />
                            )}
                          </div>
                          <div className="qz-tabular text-[12px] text-[var(--qz-text-secondary)]">
                            {t('sets.cardsCount', { count: total })}
                            {loaded && percent > 0 && ` · ${percent}%`}
                          </div>
                          <div
                            className="h-1.5 w-full overflow-hidden rounded-full bg-[var(--qz-surface-muted)]"
                            aria-hidden="true"
                          >
                            <div
                              className="h-full rounded-full bg-[var(--qz-primary)] transition-all"
                              style={{ width: `${percent}%` }}
                            />
                          </div>
                        </div>
                      </button>
                    )
                  })}
                </div>
              )}

              {pickerMode &&
                filteredBasicSets.length === 0 &&
                filteredHskSets.length === 0 && (
                  <p className={styles.noResults}>
                    Không tìm thấy bộ chữ phù hợp.
                  </p>
                )}
            </div>

            {/* FAB Search / Set picker toggle */}
            <button
              type="button"
              aria-label={pickerMode ? 'Đóng chọn bộ' : 'Chọn bộ chữ hiển thị'}
              onClick={() => {
                setPickerMode((v) => !v)
                setPickerQuery('')
              }}
              className="fixed bottom-[86px] right-5 z-20 flex h-14 w-14 cursor-pointer items-center justify-center rounded-[18px] bg-[var(--qz-primary)] text-[var(--qz-primary-contrast)] shadow-lg"
            >
              {pickerMode ? <X size={22} /> : <Search size={22} />}
            </button>
          </div>
        ) : (
          <div className={styles.customBody}>
            {activeFolder && (
              <button
                type="button"
                onClick={() => setActiveFolderId(activeFolder.parentId)}
                className="cursor-pointer text-[13.5px] font-medium text-[var(--qz-text-secondary)] underline"
              >
                ← Quay lại · {activeFolder.name}
              </button>
            )}

            {currentFolders.length === 0 && currentDecks.length === 0 ? (
              <div className={styles.emptyState}>
                <Folder size={32} className="text-[var(--qz-text-secondary)]" />
                <div className="text-[16px] font-semibold">
                  Chưa có bộ cá nhân
                </div>
                <p className="max-w-[250px] text-[13.5px] text-[var(--qz-text-secondary)]">
                  Tạo bộ chữ riêng từ danh sách từ vựng bạn đang học.
                </p>
                <Button
                  variant="primary"
                  className="rounded-full"
                  onClick={() => setShowCreateSet(true)}
                >
                  Tạo bộ đầu tiên
                </Button>
              </div>
            ) : (
              <div className="space-y-2.5">
                {currentFolders.map((f) => (
                  <div
                    key={f.folderId}
                    className="flex items-center justify-between rounded-[16px] border border-[var(--qz-border)] bg-[var(--qz-surface)] p-3"
                  >
                    <button
                      type="button"
                      onClick={() => setActiveFolderId(f.folderId)}
                      className="flex flex-1 cursor-pointer items-center gap-3 text-left"
                    >
                      <Folder
                        size={20}
                        className="text-[var(--qz-text-secondary)]"
                      />
                      <span className="font-semibold">{f.name}</span>
                    </button>
                    <button
                      type="button"
                      aria-label={`Xóa thư mục ${f.name}`}
                      onClick={async () => {
                        await studyRepository.deleteFolderSafe(f.folderId)
                        await reload()
                      }}
                      className="inline-flex h-9 w-9 cursor-pointer items-center justify-center rounded-full hover:bg-[var(--qz-surface-muted)]"
                    >
                      <Trash2
                        size={15}
                        className="text-[var(--qz-text-secondary)]"
                      />
                    </button>
                  </div>
                ))}

                <div className={styles.setGrid}>
                  {currentDecks.map((d) => {
                    const stats = memberCounts[d.deckId] ?? {
                      total: 0,
                      known: 0,
                    }
                    const pct =
                      stats.total > 0
                        ? Math.round((stats.known / stats.total) * 100)
                        : 0
                    return (
                      <div
                        key={d.deckId}
                        className="relative rounded-[18px] border border-[var(--qz-border)] bg-[var(--qz-surface)]"
                      >
                        <button
                          type="button"
                          onClick={() => void openCustomPreview(d)}
                          className="flex w-full cursor-pointer flex-col items-center p-4 text-center"
                        >
                          <div className="qz-hanzi-serif my-4 text-[46px] font-normal leading-none text-[var(--qz-text)]">
                            {d.coverChar}
                          </div>
                          <div className="w-full space-y-1">
                            <div className="truncate text-[15px] font-semibold text-[var(--qz-text)]">
                              {d.name}
                            </div>
                            <div className="qz-tabular text-[12px] text-[var(--qz-text-secondary)]">
                              {stats.known}/{stats.total} · {pct}%
                            </div>
                          </div>
                        </button>
                        <button
                          type="button"
                          aria-label={`Tùy chọn cho ${d.name}`}
                          onClick={() => setDeckMenuTarget(d)}
                          className="absolute right-2 top-2 inline-flex h-8 w-8 cursor-pointer items-center justify-center rounded-full text-[var(--qz-text-secondary)] hover:bg-[var(--qz-surface-muted)]"
                        >
                          <MoreVertical size={16} />
                        </button>
                      </div>
                    )
                  })}
                </div>
              </div>
            )}

            {/* FAB + Create menu */}
            <button
              type="button"
              aria-label="Tạo mới"
              onClick={() => setCreateSheetOpen(true)}
              className="fixed bottom-[86px] right-5 z-20 flex h-14 w-14 cursor-pointer items-center justify-center rounded-[18px] bg-[var(--qz-primary)] text-[var(--qz-primary-contrast)] shadow-lg"
            >
              <Plus size={24} />
            </button>
          </div>
        )}
      </div>

      {/* Set Preview Modal (D05) */}
      <SetPreviewModal
        open={Boolean(preview)}
        title={preview?.title ?? ''}
        description={preview?.description ?? ''}
        totalCount={preview?.totalCount ?? 0}
        learnedCount={preview?.learnedCount ?? 0}
        chips={preview?.chips ?? []}
        primaryLabel={preview && preview.totalCount > 10 ? 'Học nhóm 1' : 'Học'}
        onClose={() => setPreview(null)}
        onPrimary={() => void launchFromPreview('learn')}
        onPractice={() => void launchFromPreview('practice')}
        onViewAll={() => {
          if (preview) {
            const targetId = preview.id
            setPreview(null)
            navigate(`/sets/${targetId}`)
          }
        }}
        onMarkAllKnown={() => setConfirmMarkAllPreview(true)}
        onChipClick={(chip) => {
          if (!preview) return
          const sessionId = makeId('learn')
          void studyRepository.createSession({
            sessionId,
            mode: 'learn',
            setId: preview.id,
            queue: [chip.id],
            script,
          }).then(() => {
            setPreview(null)
            navigate(`/study/${sessionId}`, { state: { returnTo: '/sets' } })
          })
        }}
      />

      {/* Custom Create Menu Bottom Sheet (D08) */}
      <BottomSheet
        open={createSheetOpen}
        onClose={() => setCreateSheetOpen(false)}
        title="Tạo mới"
      >
        <div className="space-y-1">
          <button
            type="button"
            onClick={() => {
              setCreateSheetOpen(false)
              setShowFolderModal(true)
            }}
            className="flex w-full cursor-pointer items-center gap-3 rounded-[14px] px-3 py-3 text-left text-[15px] font-medium hover:bg-[var(--qz-surface-muted)]"
          >
            <FolderPlus size={19} />
            <span>Tạo thư mục</span>
          </button>
          <button
            type="button"
            onClick={() => {
              setCreateSheetOpen(false)
              setShowCreateSet(true)
            }}
            className="flex w-full cursor-pointer items-center gap-3 rounded-[14px] px-3 py-3 text-left text-[15px] font-medium hover:bg-[var(--qz-surface-muted)]"
          >
            <Plus size={19} />
            <span>Tạo bộ chữ</span>
          </button>
        </div>
      </BottomSheet>

      {/* Custom Deck Action Bottom Sheet (D11) */}
      <BottomSheet
        open={Boolean(deckMenuTarget)}
        onClose={() => setDeckMenuTarget(null)}
        title={deckMenuTarget?.name}
      >
        <div className="space-y-1">
          <button
            type="button"
            onClick={() => {
              if (!deckMenuTarget) return
              const target = deckMenuTarget
              setDeckMenuTarget(null)
              navigate(`/sets/${target.deckId}/edit`)
            }}
            className="flex w-full cursor-pointer items-center rounded-[14px] px-3 py-3 text-left text-[15px] font-medium hover:bg-[var(--qz-surface-muted)]"
          >
            Sửa bộ
          </button>
          <button
            type="button"
            onClick={() => {
              if (!deckMenuTarget) return
              setRenameTarget(deckMenuTarget)
              setRenameDraft(deckMenuTarget.name)
              setDeckMenuTarget(null)
            }}
            className="flex w-full cursor-pointer items-center rounded-[14px] px-3 py-3 text-left text-[15px] font-medium hover:bg-[var(--qz-surface-muted)]"
          >
            Đổi tên
          </button>
          <button
            type="button"
            onClick={async () => {
              if (!deckMenuTarget) return
              const members = await studyRepository.listDeckMemberships(
                deckMenuTarget.deckId,
              )
              await studyRepository.declareKnownBatch({
                itemIds: members.map((m) => m.cardId),
                script,
              })
              setDeckMenuTarget(null)
              await reload()
            }}
            className="flex w-full cursor-pointer items-center rounded-[14px] px-3 py-3 text-left text-[15px] font-medium hover:bg-[var(--qz-surface-muted)]"
          >
            Đánh dấu tất cả đã học
          </button>
          <button
            type="button"
            onClick={() => {
              if (!deckMenuTarget) return
              setConfirmDeleteTarget(deckMenuTarget)
              setDeckMenuTarget(null)
            }}
            className="flex w-full cursor-pointer items-center rounded-[14px] px-3 py-3 text-left text-[15px] font-medium text-[var(--qz-error)] hover:bg-[var(--qz-surface-muted)]"
          >
            Xóa bộ
          </button>
        </div>
      </BottomSheet>

      {/* Create Folder Modal (D09 — closes on Escape!) */}
      <Modal
        open={showFolderModal}
        onClose={() => {
          setShowFolderModal(false)
          setFolderError(null)
        }}
        title="Tạo thư mục mới"
        showCloseButton
        maxWidthClass="max-w-[340px]"
      >
        <div className="space-y-3">
          <input
            type="text"
            value={folderName}
            onChange={(e) => setFolderName(e.target.value)}
            onKeyDown={(e) => {
              if (e.key === 'Enter') void handleCreateFolder()
            }}
            placeholder="Ví dụ: Từ vựng giao tiếp"
            maxLength={80}
            className="w-full rounded-[12px] border border-[var(--qz-border)] bg-[var(--qz-surface-elevated)] px-3 py-2.5 text-[14px]"
          />
          {folderError && (
            <p className="text-[12.5px] text-[var(--qz-error)]">
              {folderError}
            </p>
          )}
          <div className="flex justify-end gap-2">
            <Button
              variant="secondary"
              size="sm"
              onClick={() => setShowFolderModal(false)}
            >
              Hủy
            </Button>
            <Button
              variant="primary"
              size="sm"
              onClick={() => void handleCreateFolder()}
            >
              Tạo thư mục
            </Button>
          </div>
        </div>
      </Modal>

      {/* Rename Deck Modal */}
      <Modal
        open={Boolean(renameTarget)}
        onClose={() => setRenameTarget(null)}
        title="Đổi tên bộ chữ"
        showCloseButton
        maxWidthClass="max-w-[340px]"
      >
        <div className="space-y-3">
          <input
            type="text"
            value={renameDraft}
            onChange={(e) => setRenameDraft(e.target.value)}
            maxLength={80}
            className="w-full rounded-[12px] border border-[var(--qz-border)] bg-[var(--qz-surface-elevated)] px-3 py-2.5 text-[14px]"
          />
          <div className="flex justify-end gap-2">
            <Button
              variant="secondary"
              size="sm"
              onClick={() => setRenameTarget(null)}
            >
              Hủy
            </Button>
            <Button
              variant="primary"
              size="sm"
              onClick={() => void handleRenameDeck()}
            >
              Lưu
            </Button>
          </div>
        </div>
      </Modal>

      {/* Create Custom Set Modal (D10) */}
      <Modal
        open={showCreateSet}
        onClose={() => setShowCreateSet(false)}
        title="Tạo bộ chữ cá nhân"
        showCloseButton
        maxWidthClass="max-w-[440px]"
      >
        <div className="space-y-3">
          <div className="space-y-1">
            <label className="text-[13px] font-medium">Tên bộ</label>
            <input
              type="text"
              value={setName}
              onChange={(e) => setSetName(e.target.value)}
              placeholder="Ví dụ: Giao tiếp hàng ngày"
              maxLength={80}
              className="w-full rounded-[12px] border border-[var(--qz-border)] bg-[var(--qz-surface-elevated)] px-3 py-2 text-[14px]"
            />
          </div>

          <div className="flex items-center gap-2 text-[12.5px]">
            <button
              type="button"
              onClick={() => setTokenizeMode('word')}
              className={cn(
                'cursor-pointer rounded-full border px-3 py-1',
                tokenizeMode === 'word'
                  ? 'border-[var(--qz-primary)] bg-[var(--qz-primary)] text-[var(--qz-primary-contrast)]'
                  : 'border-[var(--qz-border)]',
              )}
            >
              Theo từ
            </button>
            <button
              type="button"
              onClick={() => setTokenizeMode('char')}
              className={cn(
                'cursor-pointer rounded-full border px-3 py-1',
                tokenizeMode === 'char'
                  ? 'border-[var(--qz-primary)] bg-[var(--qz-primary)] text-[var(--qz-primary-contrast)]'
                  : 'border-[var(--qz-border)]',
              )}
            >
              Từng chữ
            </button>
          </div>

          <div className="space-y-1">
            <label className="text-[13px] font-medium">
              Dùng dấu phẩy cho từ ghép.
            </label>
            <textarea
              rows={4}
              value={setRawText}
              onChange={(e) => setSetRawText(e.target.value)}
              placeholder="你好, 一, 世界"
              className="w-full rounded-[12px] border border-[var(--qz-border)] bg-[var(--qz-surface-elevated)] p-3 text-[14px]"
            />
          </div>

          {setRawText.trim() && (
            <div className="space-y-1 rounded-[12px] bg-[var(--qz-surface-muted)] p-3 text-[12.5px]">
              {parsedPreview.error ? (
                <p className="text-[var(--qz-error)]">{parsedPreview.error}</p>
              ) : (
                <>
                  <div>
                    <strong>Hợp lệ:</strong> {parsedPreview.validTokens.length}{' '}
                    thẻ
                  </div>
                  <div>
                    <strong>Trùng (đã lọc):</strong>{' '}
                    {parsedPreview.duplicateCount}
                  </div>
                  {parsedPreview.missingStrokeTokens.length > 0 && (
                    <div className="text-[var(--qz-warning)]">
                      <strong>Thiếu nét:</strong>{' '}
                      {parsedPreview.missingStrokeTokens.length} mục
                    </div>
                  )}
                </>
              )}
            </div>
          )}

          {saveError && (
            <p className="text-[12.5px] text-[var(--qz-error)]">{saveError}</p>
          )}

          <div className="flex justify-end gap-2 pt-1">
            <Button
              variant="secondary"
              size="sm"
              onClick={() => setShowCreateSet(false)}
            >
              Hủy
            </Button>
            <Button
              variant="primary"
              size="sm"
              disabled={!canCreateSet}
              onClick={() => void handleCreateSet()}
            >
              Tạo bộ ({totalParsedSaveable})
            </Button>
          </div>
        </div>
      </Modal>

      <ConfirmDialog
        open={confirmMarkAllPreview}
        title="Đánh dấu tất cả đã học?"
        description={`Đánh dấu ${preview?.totalCount ?? 0} thẻ trong "${preview?.title ?? ''}" là đã học. Các thẻ đã có lịch ôn sẽ giữ nguyên.`}
        cancelLabel="Hủy"
        confirmLabel="Xác nhận"
        onCancel={() => setConfirmMarkAllPreview(false)}
        onConfirm={async () => {
          setConfirmMarkAllPreview(false)
          if (preview) {
            await studyRepository.declareKnownBatch({
              itemIds: preview.itemIds,
              script,
            })
            await reload()
            setPreview(null)
          }
        }}
      />

      <ConfirmDialog
        open={Boolean(confirmDeleteTarget)}
        title="Xóa bộ chữ này?"
        description={`Bộ "${confirmDeleteTarget?.name ?? ''}" sẽ bị xóa nhưng toàn bộ lịch sử học của các thẻ bên trong vẫn được giữ nguyên.`}
        cancelLabel="Hủy"
        confirmLabel="Xóa bộ"
        onCancel={() => setConfirmDeleteTarget(null)}
        onConfirm={async () => {
          if (confirmDeleteTarget) {
            await studyRepository.deleteCustomDeckKeepProgress(
              confirmDeleteTarget.deckId,
            )
          }
          setConfirmDeleteTarget(null)
          await reload()
        }}
      />
    </AppShell>
  )
}
