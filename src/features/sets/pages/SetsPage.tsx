import { ArrowRight, Folder, FolderPlus, Plus, Trash2 } from 'lucide-react'
import { useCallback, useEffect, useMemo, useState } from 'react'
import { useTranslation } from 'react-i18next'
import { Link, useNavigate } from 'react-router-dom'
import { AppShell } from '../../../components/layout/AppShell'
import { Button } from '../../../components/ui/Button'
import { Card } from '../../../components/ui/Card'
import { parseCustomText, type TokenizeMode } from '../../../core/sets/customTextParser'
import { STUDY_SETS } from '../../../data/basicSet'
import { STARTER_LEXICON } from '../../../data/lexiconFixture'
import { studyRepository } from '../../../database/repositories/studyRepository'
import type {
  CustomDeckRecord,
  CustomEntryRecord,
  FolderRecord,
  ItemProgressRecord,
} from '../../../types/domain.types'
import { cn } from '../../../utils/cn'

function makeId(prefix: string): string {
  return `${prefix}-${Date.now().toString(36)}-${Math.random().toString(36).slice(2, 6)}`
}

export function SetsPage() {
  const { t, i18n } = useTranslation()
  const navigate = useNavigate()

  const [tab, setTab] = useState<'builtin' | 'custom'>('builtin')
  const [progress, setProgress] = useState<ItemProgressRecord[]>([])
  const [customDecks, setCustomDecks] = useState<CustomDeckRecord[]>([])
  const [folders, setFolders] = useState<FolderRecord[]>([])
  const [memberCounts, setMemberCounts] = useState<Record<string, { total: number; known: number }>>({})
  const [loaded, setLoaded] = useState(false)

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
    ]).then(async ([allProgress, decks, allFolders]) => {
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
      setFolderError(err instanceof Error ? err.message : 'Không tạo được thư mục.')
    }
  }

  const handleCreateSet = async () => {
    if (!canCreateSet) return
    setSaveError(null)
    const now = Date.now()
    const deckId = makeId('deck')
    const allTokens = [...parsedPreview.validTokens, ...parsedPreview.missingStrokeTokens]
    const cardIds: string[] = []
    const customEntries: CustomEntryRecord[] = []

    for (const tok of allTokens) {
      const lex = STARTER_LEXICON.find((e) => e.simplified === tok.text || e.traditional === tok.text)
      if (lex) {
        const cardId =
          lex.simplified === tok.text
            ? `basic-${lex.simplified}`
            : `trad-${lex.traditional}`
        cardIds.push(cardId)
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
      setSaveError(err instanceof Error ? err.message : 'Không tạo được bộ chữ.')
    }
  }

  const currentFolders = folders.filter((f) => f.parentId === activeFolderId)
  const currentDecks = customDecks.filter((d) => d.parentId === activeFolderId)
  const activeFolder = folders.find((f) => f.folderId === activeFolderId)

  return (
    <AppShell>
      <div className="space-y-4">
        <div className="flex flex-wrap items-center justify-between gap-2">
          <h1 className="text-[24px] font-bold tracking-tight">{t('sets.title')}</h1>
          <div className="inline-flex rounded-full border border-[var(--qz-border)] bg-[var(--qz-surface)] p-0.5">
            <button
              type="button"
              onClick={() => setTab('builtin')}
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
              onClick={() => setTab('custom')}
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
          <div className="space-y-3">
            <div className="grid grid-cols-2 gap-4 sm:grid-cols-3">
              {STUDY_SETS.map((set) => {
                const total = set.items.length
                const learned = set.items.filter((i) => knownIds.has(i.id)).length
                const percent = total > 0 ? Math.round((learned / total) * 100) : 0
                const title = i18n.language === 'en' ? set.titleEn : set.titleVi

                return (
                  <Link
                    key={set.id}
                    to={`/sets/${set.id}`}
                    className="flex flex-col justify-between rounded-[18px] border border-[var(--qz-border)] bg-[var(--qz-surface)] p-4 text-center no-underline transition-colors hover:border-[var(--qz-border-strong)] hover:bg-[var(--qz-surface-muted)]"
                  >
                    <div className="qz-hanzi-serif my-5 text-[52px] font-normal leading-none text-[var(--qz-text)]">
                      {set.coverChar}
                    </div>
                    <div className="space-y-1.5">
                      <div className="flex items-center justify-center gap-1 text-[15px] font-semibold text-[var(--qz-text)]">
                        <span>{title}</span>
                        <ArrowRight size={14} className="text-[var(--qz-text-secondary)]" />
                      </div>
                      <div className="qz-tabular text-[12px] text-[var(--qz-text-secondary)]">
                        {loaded
                          ? t('sets.learnedProgress', { learned, total })
                          : t('sets.cardsCount', { count: total })}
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
                  </Link>
                )
              })}
            </div>
            <p className="text-[12.5px] leading-relaxed text-[var(--qz-text-secondary)]">
              Hiện có gói khởi đầu đã xác minh cục bộ (20 chữ, 13 thẻ học). Danh mục HSK 1–9 đầy đủ chưa được công bố cho tới khi hoàn tất kiểm duyệt nguồn và giấy phép.{' '}
              <Link to="/offline" className="underline">
                Quản lý gói dữ liệu
              </Link>
            </p>
          </div>
        ) : (
          <div className="space-y-3">
            <div className="flex flex-wrap items-center justify-between gap-2">
              <div className="text-[13px] text-[var(--qz-text-secondary)]">
                {activeFolder ? (
                  <button
                    type="button"
                    onClick={() => setActiveFolderId(activeFolder.parentId)}
                    className="cursor-pointer underline"
                  >
                    ← Quay lại · Đang ở: {activeFolder.name}
                  </button>
                ) : (
                  'Thư mục gốc'
                )}
              </div>
              <div className="flex items-center gap-2">
                <Button size="sm" variant="secondary" onClick={() => setShowFolderModal(true)}>
                  <FolderPlus size={15} />
                  <span>Tạo thư mục</span>
                </Button>
                <Button size="sm" variant="primary" onClick={() => setShowCreateSet(true)}>
                  <Plus size={15} />
                  <span>Tạo bộ</span>
                </Button>
              </div>
            </div>

            {currentFolders.length === 0 && currentDecks.length === 0 ? (
              <Card className="space-y-2 py-10 text-center">
                <p className="text-[14px] text-[var(--qz-text-secondary)]">
                  Chưa có bộ chữ cá nhân nào trong thư mục này.
                </p>
                <Button variant="primary" size="sm" onClick={() => setShowCreateSet(true)}>
                  Tạo bộ đầu tiên
                </Button>
              </Card>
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
                      <Folder size={20} className="text-[var(--qz-text-secondary)]" />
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
                      <Trash2 size={15} className="text-[var(--qz-text-secondary)]" />
                    </button>
                  </div>
                ))}

                <div className="grid grid-cols-2 gap-3 sm:grid-cols-3">
                  {currentDecks.map((d) => {
                    const stats = memberCounts[d.deckId] ?? { total: 0, known: 0 }
                    const pct = stats.total > 0 ? Math.round((stats.known / stats.total) * 100) : 0
                    return (
                      <Link
                        key={d.deckId}
                        to={`/sets/${d.deckId}`}
                        className="flex flex-col justify-between rounded-[18px] border border-[var(--qz-border)] bg-[var(--qz-surface)] p-4 text-center no-underline hover:border-[var(--qz-border-strong)] hover:bg-[var(--qz-surface-muted)]"
                      >
                        <div className="qz-hanzi-serif my-4 text-[46px] font-normal leading-none text-[var(--qz-text)]">
                          {d.coverChar}
                        </div>
                        <div className="space-y-1">
                          <div className="truncate text-[15px] font-semibold text-[var(--qz-text)]">
                            {d.name}
                          </div>
                          <div className="qz-tabular text-[12px] text-[var(--qz-text-secondary)]">
                            {stats.known}/{stats.total} · {pct}%
                          </div>
                        </div>
                      </Link>
                    )
                  })}
                </div>
              </div>
            )}
          </div>
        )}
      </div>

      {/* Create Folder Modal */}
      {showFolderModal && (
        <div
          className="fixed inset-0 z-50 flex items-center justify-center bg-[var(--qz-overlay)] p-4"
          role="dialog"
          aria-modal="true"
          onClick={() => setShowFolderModal(false)}
        >
          <div
            className="w-full max-w-[340px] space-y-3 rounded-[24px] border border-[var(--qz-border)] bg-[var(--qz-surface)] p-5"
            onClick={(e) => e.stopPropagation()}
          >
            <h2 className="text-[18px] font-semibold">Tạo thư mục mới</h2>
            <input
              type="text"
              value={folderName}
              onChange={(e) => setFolderName(e.target.value)}
              placeholder="Ví dụ: Từ vựng giao tiếp"
              maxLength={80}
              className="w-full rounded-[12px] border border-[var(--qz-border)] bg-[var(--qz-surface-elevated)] px-3 py-2.5 text-[14px]"
            />
            {folderError && <p className="text-[12.5px] text-[var(--qz-error)]">{folderError}</p>}
            <div className="flex justify-end gap-2">
              <Button variant="secondary" size="sm" onClick={() => setShowFolderModal(false)}>
                Hủy
              </Button>
              <Button variant="primary" size="sm" onClick={() => void handleCreateFolder()}>
                Tạo thư mục
              </Button>
            </div>
          </div>
        </div>
      )}

      {/* Create Custom Set Modal with live validation preview */}
      {showCreateSet && (
        <div
          className="fixed inset-0 z-50 flex items-center justify-center bg-[var(--qz-overlay)] p-4"
          role="dialog"
          aria-modal="true"
          onClick={() => setShowCreateSet(false)}
        >
          <div
            className="max-h-[88dvh] w-full max-w-[440px] space-y-3 overflow-y-auto rounded-[24px] border border-[var(--qz-border)] bg-[var(--qz-surface)] p-5"
            onClick={(e) => e.stopPropagation()}
          >
            <h2 className="text-[18px] font-semibold">Tạo bộ chữ cá nhân</h2>
            <div className="space-y-1">
              <label className="text-[13px] font-medium">Tên bộ</label>
              <input
                type="text"
                value={setName}
                onChange={(e) => setSetName(e.target.value)}
                placeholder="Ví dụ: Demo từ ghép"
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
                Theo từ / cụm từ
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
                Tách từng chữ
              </button>
            </div>

            <div className="space-y-1">
              <label className="text-[13px] font-medium">Chữ / từ (phân cách bằng dấu phẩy, khoảng trắng hoặc xuống dòng)</label>
              <textarea
                rows={4}
                value={setRawText}
                onChange={(e) => setSetRawText(e.target.value)}
                placeholder="你好, 一, 一, 世界"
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
                      <strong>Luyện được:</strong> {parsedPreview.validTokens.length} thẻ (
                      {parsedPreview.validTokens.map((t) => t.text).join(', ') || '—'})
                    </div>
                    <div>
                      <strong>Trùng lặp (đã lọc):</strong> {parsedPreview.duplicateCount}
                    </div>
                    {parsedPreview.missingStrokeTokens.length > 0 && (
                      <div className="text-[var(--qz-warning)]">
                        <strong>Thiếu nét cục bộ:</strong>{' '}
                        {parsedPreview.missingStrokeTokens.map((t) => t.text).join(', ')} (vẫn lưu, chưa luyện viết được)
                      </div>
                    )}
                    {parsedPreview.invalidTokens.length > 0 && (
                      <div className="text-[var(--qz-error)]">
                        <strong>Không hợp lệ:</strong>{' '}
                        {parsedPreview.invalidTokens.map((t) => t.text).join(', ')}
                      </div>
                    )}
                  </>
                )}
              </div>
            )}

            {saveError && <p className="text-[12.5px] text-[var(--qz-error)]">{saveError}</p>}

            <div className="flex justify-end gap-2 pt-1">
              <Button variant="secondary" size="sm" onClick={() => setShowCreateSet(false)}>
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
        </div>
      )}
    </AppShell>
  )
}
