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
import { useLocation, useNavigate } from 'react-router-dom'
import { AppShell } from '../../../components/layout/AppShell'
import { BottomSheet } from '../../../components/ui/BottomSheet'
import { Button } from '../../../components/ui/Button'
import { Card } from '../../../components/ui/Card'
import { IconButton } from '../../../components/ui/IconButton'
import { Modal } from '../../../components/ui/Modal'
import { SegmentedControl } from '../../../components/ui/SegmentedControl'
import { usePreferencesStore } from '../../../core/preferences/preferencesStore'
import { DEFAULT_VISIBLE_BUILTIN_SET_IDS } from '../../../core/preferences/defaultVisibleSetIds'
import {
  parseCustomText,
  type TokenizeMode,
} from '../../../core/sets/customTextParser'
import { resolveDeckItemForScript } from '../../../core/sets/scriptItems'
import { loadLocalStrokeData } from '../../../core/stroke-engine/strokeDataLoader'
import {
  buildStudySetItems,
  chunkIntoGroups,
  LIBRARY_BUILTIN_SETS,
} from '../../../data/basicSet'
import {
  compactToPracticeItem,
  loadHskCatalog,
  loadHskSetEntries,
  loadFullLexicon,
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
  const uiLanguage = i18n.resolvedLanguage?.split('-')[0] ?? 'vi'
  const navigate = useNavigate()
  const location = useLocation()
  const script = useWritingDemoStore((s) => s.scriptSystem)
  const groupSize = usePreferencesStore((s) => s.groupSize)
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
  const [loaded, setLoaded] = useState(false)
  const [loadError, setLoadError] = useState(false)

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
  const [availableStrokeGlyphs, setAvailableStrokeGlyphs] = useState<Set<string>>(
    new Set(),
  )
  const [checkingStrokeData, setCheckingStrokeData] = useState(false)
  const [saveError, setSaveError] = useState<string | null>(null)

  const reload = useCallback(async () => {
    const [allProgress, decks, allFolders, customEntries] = await Promise.all([
      studyRepository.listAllProgress(),
      studyRepository.listCustomDecks(),
      studyRepository.listFolders(),
      studyRepository.listCustomEntries(),
      loadFullLexicon(),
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
        known: members.filter((m) => {
          const item = resolveDeckItemForScript(m.cardId, script, customEntries)
          return item && knownSet.has(item.id)
        }).length,
      }
    }
    setProgress(allProgress)
    setCustomDecks(decks)
    setFolders(allFolders)
    setMemberCounts(counts)
    setLoaded(true)
  }, [script])

  useEffect(() => {
    let cancelled = false
    Promise.all([
      studyRepository.listAllProgress(),
      studyRepository.listCustomDecks(),
      studyRepository.listFolders(),
      loadHskCatalog().catch(() => null),
      studyRepository.listCustomEntries(),
      loadFullLexicon(),
    ]).then(async ([allProgress, decks, allFolders, catalog, customEntries]) => {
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
          known: members.filter((m) => {
            const item = resolveDeckItemForScript(m.cardId, script, customEntries)
            return item && knownSet.has(item.id)
          }).length,
        }
      }
      if (cancelled) return
      setProgress(allProgress)
      setCustomDecks(decks)
      setFolders(allFolders)
      setMemberCounts(counts)
      if (catalog?.sets) setHskSets(catalog.sets)
      setLoaded(true)
    }).catch(() => {
      if (!cancelled) setLoadError(true)
    })
    return () => {
      cancelled = true
    }
  }, [script])

  const knownIds = useMemo(
    () =>
      new Set(
        progress
          .filter((p) => p.firstLearnedAt !== null || p.declaredKnownAt != null)
          .map((p) => p.itemId),
      ),
    [progress],
  )

  const getNextLearnGroup = (
    itemIds: string[],
    learnedIds: ReadonlySet<string>,
  ) => {
    const groups = chunkIntoGroups(itemIds, groupSize)
    const nextGroupIndex = groups.findIndex((group) =>
      group.some((id) => !learnedIds.has(id)),
    )
    if (nextGroupIndex < 0) return null
    const nextGroup = groups[nextGroupIndex]
    if (!nextGroup) return null
    return {
      number: nextGroupIndex + 1,
      itemIds: nextGroup.filter((id) => !learnedIds.has(id)),
    }
  }

  const syntaxPreview = useMemo(
    () => parseCustomText(setRawText, tokenizeMode, new Set(), new Set()),
    [setRawText, tokenizeMode],
  )
  useEffect(() => {
    let cancelled = false
    const candidateGlyphs = [
      ...new Set(
        [...syntaxPreview.validTokens, ...syntaxPreview.missingStrokeTokens]
          .flatMap((token) => token.glyphs),
      ),
    ]

    if (candidateGlyphs.length === 0) {
      setAvailableStrokeGlyphs(new Set())
      setCheckingStrokeData(false)
      return
    }

    setAvailableStrokeGlyphs(new Set())
    setCheckingStrokeData(true)
    void Promise.all(
      candidateGlyphs.map(async (glyph) => {
        try {
          await loadLocalStrokeData(glyph)
          return glyph
        } catch {
          return null
        }
      }),
    ).then((results) => {
      if (cancelled) return
      setAvailableStrokeGlyphs(
        new Set(results.filter((glyph): glyph is string => glyph !== null)),
      )
      setCheckingStrokeData(false)
    })

    return () => {
      cancelled = true
    }
  }, [syntaxPreview])

  const parsedPreview = useMemo(
    () =>
      parseCustomText(setRawText, tokenizeMode, new Set(), availableStrokeGlyphs),
    [setRawText, tokenizeMode, availableStrokeGlyphs],
  )
  const totalParsedSaveable =
    parsedPreview.validTokens.length + parsedPreview.missingStrokeTokens.length
  const canCreateSet =
    setName.trim().length > 0 &&
    totalParsedSaveable > 0 &&
    !parsedPreview.error &&
    !checkingStrokeData

  const localizedSetName = (id: string, fallback: string) =>
    t(`sets.names.${id}`, { defaultValue: fallback })
  const localizedSetDescription = (
    id: string,
    fallbackVi: string,
    fallbackEn: string,
  ) => {
    if (uiLanguage === 'en') return fallbackEn
    return t(`sets.descriptions.${id}`, { defaultValue: fallbackVi })
  }
  const localizedHskTitle = (meta: HskCatalogSetMeta) => {
    if (uiLanguage === 'en') return meta.titleEn
    if (uiLanguage === 'zh') return `${meta.titleVi}（${meta.standard === 'hsk3' ? '3.0' : '2.0'}）`
    return meta.titleVi
  }
  const localizedParseError = (error: string) => {
    if (error.startsWith('Văn bản vượt giới hạn')) return t('sets.create.tooLong')
    if (error.startsWith('Số mục vượt giới hạn')) return t('sets.create.tooMany')
    return error
  }
  const localizedParseReason = (reason: string) => {
    if (reason === 'Chứa ký tự không phải chữ Hán') return t('sets.create.invalidNonHan')
    if (reason.startsWith('Vượt tối đa')) return t('sets.create.tooManyGlyphs')
    if (reason.startsWith('Thiếu dữ liệu nét')) return t('sets.create.missingStroke')
    return reason
  }

  const isSetVisible = (setId: string) => {
    return (visibleBuiltinIds ?? DEFAULT_VISIBLE_BUILTIN_SET_IDS).includes(setId)
  }

  const toggleBuiltinVisibility = async (setId: string) => {
    const current = visibleBuiltinIds ?? DEFAULT_VISIBLE_BUILTIN_SET_IDS
    const next = current.includes(setId)
      ? current.filter((x) => x !== setId)
      : [...current, setId]
    await updatePref('visibleBuiltinSetIds', next)
  }

  const openBuiltinPreview = (setId: string) => {
    const set = LIBRARY_BUILTIN_SETS.find((s) => s.id === setId)
    if (!set) return
    const items = buildStudySetItems(set.id, script)
    const learned = items.filter((i) => knownIds.has(i.id)).length
    setPreview({
      id: set.id,
      kind: 'builtin',
      title: localizedSetName(set.id, uiLanguage === 'en' ? set.titleEn : set.titleVi),
      description: localizedSetDescription(set.id, set.descriptionVi, set.descriptionEn),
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

  const openHskPreview = async (meta: HskCatalogSetMeta) => {
    const entries = await loadHskSetEntries(meta.id)
    const items = entries.map((e) => compactToPracticeItem(e, script))
    const learned = items.filter((i) => knownIds.has(i.id)).length
    setPreview({
      id: meta.id,
      kind: 'hsk',
      title: localizedHskTitle(meta),
      description: uiLanguage === 'vi'
        ? meta.descVi
        : t('sets.library.hskDescription', {
            standard: meta.standard === 'hsk3' ? '3.0' : '2.0',
            level: meta.levelTag.replace(/^n/, ''),
          }),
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

  useEffect(() => {
    const restoreState = location.state as
      | { reopenSetPreview?: PreviewState }
      | null
    if (!restoreState?.reopenSetPreview) return
    setPreview(restoreState.reopenSetPreview)
    void reload()
    navigate(`${location.pathname}${location.search}`, {
      replace: true,
      state: null,
    })
  }, [
    location.key,
    location.pathname,
    location.search,
    location.state,
    navigate,
    reload,
  ])

  const openCustomPreview = async (deck: CustomDeckRecord) => {
    const [members, customEntries] = await Promise.all([
      studyRepository.listDeckMemberships(deck.deckId),
      studyRepository.listCustomEntries(),
      loadFullLexicon(),
    ])
    const items = members
      .map((m) => resolveDeckItemForScript(m.cardId, script, customEntries))
      .filter((item): item is NonNullable<typeof item> => Boolean(item))
    const learned = items.filter((item) => knownIds.has(item.id)).length
    setPreview({
      id: deck.deckId,
      kind: 'custom',
      title: deck.name,
      description: t('sets.preview.personalDescription', { count: items.length }),
      totalCount: items.length,
      learnedCount: learned,
      chips: items.slice(0, 10).map((item) => ({
        id: item.id,
        text: item.glyphs.join(''),
        learned: knownIds.has(item.id),
      })),
      itemIds: items.map((item) => item.id),
    })
  }

  const launchFromPreview = async (mode: 'learn' | 'practice') => {
    if (!preview) return
    const latestProgress = await studyRepository.listAllProgress()
    const latestKnownIds = new Set(
      latestProgress
        .filter(
          (item) =>
            item.firstLearnedAt !== null || item.declaredKnownAt !== null,
        )
        .map((item) => item.itemId),
    )
    setProgress(latestProgress)
    const nextGroup = getNextLearnGroup(preview.itemIds, latestKnownIds)
    const itemGroups = chunkIntoGroups(preview.itemIds, groupSize)
    const hasNextGroup = nextGroup
      ? itemGroups.slice(nextGroup.number).some((group) =>
          group.some((itemId) => !latestKnownIds.has(itemId)),
        )
      : false
    const queue =
      mode === 'learn'
        ? nextGroup?.itemIds ?? []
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
      groupId:
        mode === 'learn' && itemGroups.length > 1 && nextGroup
          ? `g-${nextGroup.number}`
          : undefined,
      groupCount:
        mode === 'learn' && itemGroups.length > 1
          ? itemGroups.length
          : undefined,
      hasNextGroup:
        mode === 'learn' && itemGroups.length > 1
          ? hasNextGroup
          : undefined,
    })
    setPreview(null)
    navigate(`/study/${sessionId}`)
  }

  const previewNextLearnGroup = preview
    ? getNextLearnGroup(preview.itemIds, knownIds)
    : null

  const handleCreateFolder = async () => {
    const trimmed = folderName.trim()
    if (!trimmed) {
      setFolderError(t('sets.create.folderRequired'))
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
        err instanceof Error ? err.message : t('sets.create.folderFailed'),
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
          strokeCoverage: tok.status === 'valid' ? 'complete' : 'none',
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
        err instanceof Error ? err.message : t('sets.create.setFailed'),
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
  const matchesQuery = (set: { id: string; titleVi: string; titleEn: string }) =>
    !qLower ||
    localizedSetName(set.id, uiLanguage === 'en' ? set.titleEn : set.titleVi).toLowerCase().includes(qLower) ||
    set.titleVi.toLowerCase().includes(qLower) || set.titleEn.toLowerCase().includes(qLower)
  const filteredBasicSets = LIBRARY_BUILTIN_SETS.filter(
    (set) => (pickerMode || isSetVisible(set.id)) && matchesQuery(set),
  )
  const filteredKangxiSets = filteredBasicSets.filter((set) => set.id.startsWith('kangxi-'))
  const filteredOtherBuiltinSets = filteredBasicSets.filter((set) => !set.id.startsWith('kangxi-'))
  const filteredHskSets = hskSets.filter(
    (set) => (pickerMode || isSetVisible(set.id)) && matchesQuery(set),
  )

  const renderHskSetCard = (set: HskCatalogSetMeta) => {
    const title = localizedHskTitle(set)
    const checked = isSetVisible(set.id)
    const hskLearnedCount = [...knownIds].filter(
      (id) => id.startsWith(`${set.id}-`) || id.startsWith(`hsk-${set.id}-`),
    ).length
    const hskPercent =
      set.count > 0 ? Math.round((hskLearnedCount / set.count) * 100) : 0
    const fullyLearned = set.count > 0 && hskLearnedCount >= set.count
    const showCheck = pickerMode || fullyLearned
    const checkSelected = pickerMode ? checked : fullyLearned

    return (
      <button
        key={set.id}
        type="button"
        aria-pressed={pickerMode ? checked : undefined}
        onClick={() =>
          pickerMode
            ? void toggleBuiltinVisibility(set.id)
            : void openHskPreview(set)
        }
        className={styles.setCard}
      >
        {showCheck && (
          <span
            aria-hidden="true"
            className={cn(
              'absolute right-3 top-3 flex h-6 w-6 items-center justify-center rounded-full border',
              checkSelected
                ? 'border-[var(--qz-primary)] bg-[var(--qz-primary)] text-[var(--qz-primary-contrast)]'
                : 'border-[var(--qz-border-strong)] bg-[var(--qz-surface)]',
            )}
          >
            {checkSelected && <Check size={14} />}
          </span>
        )}
        <div className={styles.glyph}>
          <HanziCover character={HSK_NUMERALS[set.levelTag] ?? set.coverChar} />
        </div>
        <div className={styles.cardFooter}>
          <div className={styles.cardTitle}><span>{title}</span></div>
          <div className="qz-tabular text-[12px] text-[var(--qz-text-secondary)]">
            {t('sets.cardsCount', { count: set.count })}
            {loaded && hskLearnedCount > 0 && ` · ${hskPercent}%`}
          </div>
          <div className={styles.progressTrack} aria-hidden="true">
            <div
              className={styles.progressFill}
              style={{ width: `${hskPercent}%` }}
            />
          </div>
        </div>
      </button>
    )
  }

  const renderBasicSetCard = (set: (typeof LIBRARY_BUILTIN_SETS)[number]) => {
    const total = set.items.length
    const learned = set.items.filter((item) => knownIds.has(item.id)).length
    const percent = total > 0 ? Math.round((learned / total) * 100) : 0
    const title = localizedSetName(set.id, uiLanguage === 'en' ? set.titleEn : set.titleVi)
    const checked = isSetVisible(set.id)
    const fullyLearned = total > 0 && learned >= total
    const showCheck = pickerMode || fullyLearned
    const checkSelected = pickerMode ? checked : fullyLearned

    return (
      <button
        key={set.id}
        type="button"
        aria-pressed={pickerMode ? checked : undefined}
        onClick={() =>
          pickerMode
            ? void toggleBuiltinVisibility(set.id)
            : set.id === 'visual-confusables'
              ? navigate('/sets/visual-confusables')
              : openBuiltinPreview(set.id)
        }
        className={styles.setCard}
      >
        {showCheck && (
          <span
            aria-hidden="true"
            className={cn(
              'absolute right-3 top-3 flex h-6 w-6 items-center justify-center rounded-full border',
              checkSelected
                ? 'border-[var(--qz-primary)] bg-[var(--qz-primary)] text-[var(--qz-primary-contrast)]'
                : 'border-[var(--qz-border-strong)] bg-[var(--qz-surface)]',
            )}
          >
            {checkSelected && <Check size={14} />}
          </span>
        )}
        <div className={styles.glyph}><HanziCover character={set.coverChar} /></div>
        <div className={styles.cardFooter}>
          <div className={styles.cardTitle}>
            <span>{title}</span>
            {!pickerMode && (
              <ArrowRight size={14} className="text-[var(--qz-text-secondary)]" />
            )}
          </div>
          <div className="qz-tabular text-[12px] text-[var(--qz-text-secondary)]">
            {t('sets.cardsCount', { count: total })}
            {loaded && learned > 0 && ` · ${percent}%`}
          </div>
          <div className={styles.progressTrack} aria-hidden="true">
            <div
              className={styles.progressFill}
              style={{ width: `${percent}%` }}
            />
          </div>
        </div>
      </button>
    )
  }

  return (
    <AppShell variant="sets">
      <div className={styles.page}>
        {loadError && (
          <Card className="mb-3 flex flex-wrap items-center justify-between gap-3" role="alert">
            <span className="text-[14px] text-[var(--qz-error)]">
              {t('sets.library.loadError')}
            </span>
            <Button size="sm" onClick={() => window.location.reload()}>
              {t('sets.library.retry')}
            </Button>
          </Card>
        )}
        <div className={styles.pageHeader}>
          <h1>{pickerMode ? t('sets.library.chooseTitle') : t('sets.title')}</h1>
          <SegmentedControl
            label={t('sets.library.tabLabel')}
            value={tab}
            onChange={setTab}
            className={styles.tabs}
            options={[
              { value: 'builtin', label: t('sets.library.libraryTab') },
              { value: 'custom', label: t('sets.library.myTab', { count: customDecks.length }) },
            ]}
          />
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
                  placeholder={t('sets.library.searchPlaceholder')}
                  className={styles.searchInput}
                />
              </div>
            )}

            <div className={styles.catalogScroll}>
              {!loaded ? (
                <p className={styles.noResults}>{t('sets.library.loading')}</p>
              ) : (
                <>
                  {(['hsk3'] as const).map((standard) => {
                    const sets = filteredHskSets.filter(
                      (set) => set.standard === standard,
                    )
                    if (sets.length === 0) return null
                    return (
                      <section key={standard} className={styles.catalogSection}>
                        <h2 className={styles.catalogGroupTitle}>
                          {standard === 'hsk3' ? t('sets.library.hsk3') : t('sets.library.hsk2')}
                        </h2>
                        <div className={styles.setGrid}>{sets.map(renderHskSetCard)}</div>
                      </section>
                    )
                  })}

                  {filteredKangxiSets.length > 0 && (
                    <section className={styles.catalogSection}>
                      <h2 className={styles.catalogGroupTitle}>{t('sets.library.kangxi')}</h2>
                      <div className={styles.setGrid}>
                        {filteredKangxiSets.map(renderBasicSetCard)}
                      </div>
                    </section>
                  )}

                  {filteredOtherBuiltinSets.length > 0 && (
                    <section className={styles.catalogSection}>
                      <h2 className={styles.catalogGroupTitle}>{t('sets.library.available')}</h2>
                      <div className={styles.setGrid}>
                        {filteredOtherBuiltinSets.map(renderBasicSetCard)}
                      </div>
                    </section>
                  )}

                  {filteredHskSets.filter((set) => set.standard === 'hsk2').length > 0 && (
                    <section className={styles.catalogSection}>
                      <h2 className={styles.catalogGroupTitle}>{t('sets.library.hsk2')}</h2>
                      <div className={styles.setGrid}>
                        {filteredHskSets
                          .filter((set) => set.standard === 'hsk2')
                          .map(renderHskSetCard)}
                      </div>
                    </section>
                  )}

                  {filteredBasicSets.length === 0 && filteredHskSets.length === 0 && (
                    <p className={styles.noResults}>
                      {pickerMode
                        ? t('sets.library.noMatches')
                        : t('sets.library.noneSelected')}
                    </p>
                  )}
                </>
              )}

            </div>

            {/* FAB Search / Set picker toggle */}
            <IconButton
              type="button"
              aria-label={pickerMode ? t('sets.library.closePicker') : t('sets.library.chooseVisible')}
              onClick={() => {
                setPickerMode((v) => !v)
                setPickerQuery('')
              }}
              className="fixed bottom-[86px] right-5 z-20 flex h-14 w-14 cursor-pointer items-center justify-center rounded-[18px] bg-[var(--qz-primary)] text-[var(--qz-primary-contrast)] shadow-lg"
            >
              {pickerMode ? <X size={22} /> : <Search size={22} />}
            </IconButton>
          </div>
        ) : (
          <div className={styles.customBody}>
            {activeFolder && (
              <button
                type="button"
                onClick={() => setActiveFolderId(activeFolder.parentId)}
                className="cursor-pointer text-[13.5px] font-medium text-[var(--qz-text-secondary)] underline"
              >
                {t('sets.library.backFolder', { name: activeFolder.name })}
              </button>
            )}

            {currentFolders.length === 0 && currentDecks.length === 0 ? (
              <div className={styles.emptyState}>
                <Folder size={32} className="text-[var(--qz-text-secondary)]" />
                <div className="text-[16px] font-semibold">
                  {t('sets.library.emptyTitle')}
                </div>
                <p className="max-w-[250px] text-[13.5px] text-[var(--qz-text-secondary)]">
                  {t('sets.library.emptyDescription')}
                </p>
                <Button
                  variant="primary"
                  className="rounded-full"
                  onClick={() => setShowCreateSet(true)}
                >
                  {t('sets.library.firstSet')}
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
                      aria-label={t('sets.library.deleteFolder', { name: f.name })}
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
                    const fullyLearned =
                      stats.total > 0 && stats.known >= stats.total
                    return (
                      <div
                        key={d.deckId}
                        className="relative rounded-[18px] border border-[var(--qz-border)] bg-[var(--qz-surface)]"
                      >
                        {fullyLearned && (
                          <span
                            aria-hidden="true"
                            className="absolute right-3 top-3 z-10 flex h-6 w-6 items-center justify-center rounded-full border border-[var(--qz-primary)] bg-[var(--qz-primary)] text-[var(--qz-primary-contrast)]"
                          >
                            <Check size={14} />
                          </span>
                        )}
                        <button
                          type="button"
                          onClick={() => void openCustomPreview(d)}
                          className="flex w-full cursor-pointer flex-col items-center p-4 text-center"
                        >
                          <div className="qz-hanzi-serif my-4 text-[46px] font-normal leading-none text-[var(--qz-text)]">
                            {resolveDeckItemForScript(`custom-${d.coverChar}`, script, [])?.glyphs[0] ?? d.coverChar}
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
                          aria-label={t('sets.library.deckOptions', { name: d.name })}
                          onClick={() => setDeckMenuTarget(d)}
                          className="absolute left-2 top-2 inline-flex h-8 w-8 cursor-pointer items-center justify-center rounded-full text-[var(--qz-text-secondary)] hover:bg-[var(--qz-surface-muted)]"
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
              aria-label={t('sets.library.createNew')}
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
        allLearned={Boolean(
          preview && preview.totalCount > 0 && preview.learnedCount >= preview.totalCount,
        )}
        chips={preview?.chips ?? []}
        primaryLabel={
          preview && preview.totalCount > 0 && preview.learnedCount >= preview.totalCount
            ? t('sets.preview.practice')
            : preview && preview.totalCount > groupSize && previewNextLearnGroup
              ? t('sets.preview.learnGroup', {
                  number: previewNextLearnGroup.number,
                })
              : t('sets.preview.learn')
        }
        onClose={() => setPreview(null)}
        onPrimary={() =>
          void launchFromPreview(
            preview && preview.totalCount > 0 && preview.learnedCount >= preview.totalCount
              ? 'practice'
              : 'learn',
          )
        }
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
            navigate(`/study/${sessionId}`, {
              state: {
                quickPractice: true,
                returnTo: '/sets',
                returnState: { reopenSetPreview: preview },
              },
            })
          })
        }}
      />

      {/* Custom Create Menu Bottom Sheet (D08) */}
      <BottomSheet
        open={createSheetOpen}
        onClose={() => setCreateSheetOpen(false)}
        title={t('sets.create.new')}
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
            <span>{t('sets.create.folder')}</span>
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
            <span>{t('sets.create.deck')}</span>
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
            {t('sets.create.editDeck')}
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
            {t('sets.create.rename')}
          </button>
          <button
            type="button"
            onClick={async () => {
              if (!deckMenuTarget) return
              const [members, customEntries] = await Promise.all([
                studyRepository.listDeckMemberships(deckMenuTarget.deckId),
                studyRepository.listCustomEntries(),
                loadFullLexicon(),
              ])
              await studyRepository.declareKnownBatch({
                itemIds: members
                  .map((m) => resolveDeckItemForScript(m.cardId, script, customEntries)?.id)
                  .filter((itemId): itemId is string => Boolean(itemId)),
                script,
              })
              setDeckMenuTarget(null)
              await reload()
            }}
            className="flex w-full cursor-pointer items-center rounded-[14px] px-3 py-3 text-left text-[15px] font-medium hover:bg-[var(--qz-surface-muted)]"
          >
            {t('sets.create.markAll')}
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
            {t('sets.create.deleteDeck')}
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
        title={t('sets.create.newFolder')}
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
            placeholder={t('sets.create.folderPlaceholder')}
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
              {t('sets.create.cancel')}
            </Button>
            <Button
              variant="primary"
              size="sm"
              onClick={() => void handleCreateFolder()}
            >
              {t('sets.create.folder')}
            </Button>
          </div>
        </div>
      </Modal>

      {/* Rename Deck Modal */}
      <Modal
        open={Boolean(renameTarget)}
        onClose={() => setRenameTarget(null)}
        title={t('sets.create.renameDeck')}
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
              {t('sets.create.cancel')}
            </Button>
            <Button
              variant="primary"
              size="sm"
              onClick={() => void handleRenameDeck()}
            >
              {t('sets.create.save')}
            </Button>
          </div>
        </div>
      </Modal>

      {/* Create Custom Set Modal (D10) */}
      <Modal
        open={showCreateSet}
        onClose={() => setShowCreateSet(false)}
        title={t('sets.create.createPersonal')}
        showCloseButton
        maxWidthClass="max-w-[440px]"
      >
        <div className="space-y-4">
          <div className="space-y-1">
            <label className="text-[13px] font-medium">{t('sets.create.setName')}</label>
            <input
              type="text"
              value={setName}
              onChange={(e) => setSetName(e.target.value)}
              placeholder={t('sets.create.setPlaceholder')}
              maxLength={80}
              className="w-full rounded-[12px] border border-[var(--qz-border)] bg-[var(--qz-surface-elevated)] px-3 py-2 text-[14px]"
            />
          </div>

          <SegmentedControl
            label={t('sets.create.splitLabel')}
            value={tokenizeMode}
            onChange={setTokenizeMode}
            options={[
              { value: 'word', label: t('sets.create.byWord') },
              { value: 'char', label: t('sets.create.byCharacter') },
            ]}
          />

          <div className="space-y-1">
            <label className="text-[13px] font-medium">
              {t('sets.create.commaHint')}
            </label>
            <textarea
              rows={4}
              value={setRawText}
              onChange={(e) => setSetRawText(e.target.value)}
              placeholder={t('sets.create.textPlaceholder')}
              className="w-full rounded-[12px] border border-[var(--qz-border)] bg-[var(--qz-surface-elevated)] p-3 text-[14px]"
            />
          </div>

          {setRawText.trim() && (
            <section
              aria-live="polite"
              className="space-y-3 rounded-[16px] border border-[var(--qz-border)] bg-[var(--qz-surface-muted)] p-3.5 text-[13px]"
            >
              {checkingStrokeData && (
                <p className="text-[var(--qz-text-secondary)]">
                  {t('sets.create.checkingStrokes')}
                </p>
              )}
              {parsedPreview.error ? (
                <p className="text-[var(--qz-error)]">{localizedParseError(parsedPreview.error)}</p>
              ) : (
                <>
                  <div className="grid grid-cols-2 gap-2">
                    <div className="rounded-[10px] bg-[var(--qz-surface)] px-3 py-2">
                      <strong className="block text-[11px] font-medium text-[var(--qz-text-secondary)]">
                        {t('sets.create.saveable')}
                      </strong>
                      <span className="qz-tabular text-[16px] font-semibold">
                        {t('sets.create.cards', { count: totalParsedSaveable })}
                      </span>
                    </div>
                    <div className="rounded-[10px] bg-[var(--qz-surface)] px-3 py-2">
                      <strong className="block text-[11px] font-medium text-[var(--qz-text-secondary)]">
                        {t('sets.create.duplicates')}
                      </strong>
                      <span className="qz-tabular text-[16px] font-semibold">
                        {parsedPreview.duplicateCount}
                      </span>
                    </div>
                  </div>
                  {parsedPreview.missingStrokeTokens.length > 0 && (
                    <div className="rounded-[10px] border border-[var(--qz-warning)]/30 px-3 py-2 text-[var(--qz-warning)]">
                      <strong>{t('sets.create.noStrokeTitle')}</strong>
                      <p className="mt-0.5 text-[12px]">
                        {t('sets.create.noStrokeDesc', {
                          items: parsedPreview.missingStrokeTokens.map((token) => token.text).join('、'),
                        })}
                      </p>
                    </div>
                  )}
                  {parsedPreview.invalidTokens.length > 0 && (
                    <div className="rounded-[10px] border border-[var(--qz-error)]/30 px-3 py-2 text-[var(--qz-error)]">
                      <strong>{t('sets.create.invalidTitle')}</strong>
                      <p className="mt-0.5 break-words text-[12px]">
                        {parsedPreview.invalidTokens
                          .map((token) => `${token.text} · ${localizedParseReason(token.reason ?? '')}`)
                          .join('；')}
                      </p>
                    </div>
                  )}
                </>
              )}
            </section>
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
              {t('sets.create.cancel')}
            </Button>
            <Button
              variant="primary"
              size="sm"
              disabled={!canCreateSet}
              onClick={() => void handleCreateSet()}
            >
              {checkingStrokeData
                ? t('sets.create.checking')
                : t('sets.create.createCount', { count: totalParsedSaveable })}
            </Button>
          </div>
        </div>
      </Modal>

      <ConfirmDialog
        open={confirmMarkAllPreview}
        title={t('sets.preview.confirmMarkTitle')}
        description={t('sets.preview.confirmMarkDesc', {
          count: preview?.totalCount ?? 0,
          title: preview?.title ?? '',
        })}
        cancelLabel={t('sets.create.cancel')}
        confirmLabel={t('sets.preview.confirm')}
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
        title={t('sets.preview.deleteTitle')}
        description={t('sets.preview.deleteDesc', { name: confirmDeleteTarget?.name ?? '' })}
        cancelLabel={t('sets.create.cancel')}
        confirmLabel={t('sets.preview.delete')}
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
