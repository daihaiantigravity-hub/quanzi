import { MinusCircle, Pencil, Plus, Trash2 } from 'lucide-react'
import { useCallback, useEffect, useMemo, useState } from 'react'
import { useNavigate, useParams } from 'react-router-dom'
import { PageShell } from '../../../components/layout/PageShell'
import { Button } from '../../../components/ui/Button'
import { Card } from '../../../components/ui/Card'
import { parseCustomText, type TokenizeMode } from '../../../core/sets/customTextParser'
import { getStudyItemById } from '../../../data/basicSet'
import { STARTER_LEXICON } from '../../../data/lexiconFixture'
import { quanziDb } from '../../../database/db'
import { studyRepository } from '../../../database/repositories/studyRepository'
import type { CustomDeckRecord, CustomEntryRecord, PracticeItem } from '../../../types/domain.types'
import { cn } from '../../../utils/cn'
import { ConfirmDialog } from '../../writing/components/ConfirmDialog/ConfirmDialog'

export function CustomSetEditorPage() {
  const { id } = useParams<{ id: string }>()
  const navigate = useNavigate()

  const [deck, setDeck] = useState<CustomDeckRecord | null>(null)
  const [items, setItems] = useState<PracticeItem[]>([])
  const [loaded, setLoaded] = useState(false)
  const [tab, setTab] = useState<'add' | 'remove'>('add')

  const [editingName, setEditingName] = useState(false)
  const [nameDraft, setNameDraft] = useState('')
  const [rawText, setRawText] = useState('')
  const [tokenizeMode, setTokenizeMode] = useState<TokenizeMode>('word')
  const [statusMsg, setStatusMsg] = useState<string | null>(null)
  const [selectedIds, setSelectedIds] = useState<string[]>([])
  const [confirmRemove, setConfirmRemove] = useState(false)

  const reload = useCallback(async () => {
    if (!id) return
    const [decks, customEntries] = await Promise.all([
      studyRepository.listCustomDecks(),
      studyRepository.listCustomEntries(),
    ])
    const found = decks.find((d) => d.deckId === id) ?? null
    setDeck(found)
    if (found) {
      setNameDraft(found.name)
      const members = await studyRepository.listDeckMemberships(found.deckId)
      setItems(
        members
          .map((m) => getStudyItemById(m.cardId, customEntries))
          .filter((x): x is PracticeItem => Boolean(x)),
      )
    }
    setLoaded(true)
  }, [id])

  useEffect(() => {
    if (!id) return
    let cancelled = false
    Promise.all([
      studyRepository.listCustomDecks(),
      studyRepository.listCustomEntries(),
    ]).then(async ([decks, customEntries]) => {
      if (cancelled) return
      const found = decks.find((d) => d.deckId === id) ?? null
      setDeck(found)
      if (found) {
        setNameDraft(found.name)
        const members = await studyRepository.listDeckMemberships(found.deckId)
        if (cancelled) return
        setItems(
          members
            .map((m) => getStudyItemById(m.cardId, customEntries))
            .filter((x): x is PracticeItem => Boolean(x)),
        )
      }
      setLoaded(true)
    })
    return () => {
      cancelled = true
    }
  }, [id])

  const parsed = useMemo(() => parseCustomText(rawText, tokenizeMode), [rawText, tokenizeMode])
  const saveableCount = parsed.validTokens.length + parsed.missingStrokeTokens.length

  const handleRename = async () => {
    if (!deck) return
    const cleaned = nameDraft.trim().slice(0, 80)
    if (!cleaned) return
    await quanziDb.customDecks.update(deck.deckId, { name: cleaned, updatedAt: Date.now() })
    setEditingName(false)
    await reload()
  }

  const handleAdd = async () => {
    if (!deck || saveableCount === 0) return
    const allTokens = [...parsed.validTokens, ...parsed.missingStrokeTokens]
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

    await studyRepository.addMembersToDeck(deck.deckId, cardIds, customEntries)
    setRawText('')
    setStatusMsg(
      `Đã thêm ${allTokens.length} mục${parsed.duplicateCount > 0 ? ` · lọc ${parsed.duplicateCount} trùng` : ''}.`,
    )
    await reload()
  }

  const handleRemoveConfirmed = async () => {
    if (!deck || selectedIds.length === 0) return
    await studyRepository.removeMembersFromDeck(deck.deckId, selectedIds)
    setSelectedIds([])
    setConfirmRemove(false)
    await reload()
  }

  if (loaded && !deck) {
    return (
      <PageShell title="Sửa bộ chữ" backTo="/sets">
        <Card className="space-y-3 py-8 text-center">
          <p className="text-[14px] text-[var(--qz-text-secondary)]">Không tìm thấy bộ chữ cá nhân.</p>
          <Button variant="primary" size="sm" onClick={() => navigate('/sets')}>
            Về Bộ chữ
          </Button>
        </Card>
      </PageShell>
    )
  }

  return (
    <PageShell
      title={deck?.name ?? 'Sửa bộ chữ'}
      backTo={deck ? `/sets/${deck.deckId}` : '/sets'}
      rightSlot={
        deck ? (
          <button
            type="button"
            aria-label="Đổi tên bộ"
            onClick={() => setEditingName((v) => !v)}
            className="inline-flex h-9 w-9 cursor-pointer items-center justify-center rounded-full hover:bg-[var(--qz-surface-muted)]"
          >
            <Pencil size={16} />
          </button>
        ) : undefined
      }
    >
      <div className="space-y-4">
        {editingName && deck && (
          <Card className="flex items-center gap-2 p-3">
            <input
              type="text"
              value={nameDraft}
              onChange={(e) => setNameDraft(e.target.value)}
              onKeyDown={(e) => {
                if (e.key === 'Enter') void handleRename()
              }}
              maxLength={80}
              className="flex-1 rounded-[10px] border border-[var(--qz-border)] bg-[var(--qz-surface-elevated)] px-3 py-2 text-[14px]"
            />
            <Button size="sm" variant="primary" onClick={() => void handleRename()}>
              Lưu
            </Button>
          </Card>
        )}

        <div className="grid grid-cols-2 rounded-full border border-[var(--qz-border)] bg-[var(--qz-surface)] p-1">
          <button
            type="button"
            onClick={() => setTab('add')}
            className={cn(
              'flex min-h-[38px] cursor-pointer items-center justify-center gap-1.5 rounded-full text-[13.5px] font-medium',
              tab === 'add'
                ? 'bg-[var(--qz-primary)] text-[var(--qz-primary-contrast)]'
                : 'text-[var(--qz-text-secondary)]',
            )}
          >
            <Plus size={15} />
            <span>Thêm</span>
          </button>
          <button
            type="button"
            onClick={() => setTab('remove')}
            className={cn(
              'flex min-h-[38px] cursor-pointer items-center justify-center gap-1.5 rounded-full text-[13.5px] font-medium',
              tab === 'remove'
                ? 'bg-[var(--qz-primary)] text-[var(--qz-primary-contrast)]'
                : 'text-[var(--qz-text-secondary)]',
            )}
          >
            <MinusCircle size={15} />
            <span>Xóa ({items.length})</span>
          </button>
        </div>

        {tab === 'add' ? (
          <div className="space-y-3">
            <Card className="space-y-3">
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
              <textarea
                rows={4}
                value={rawText}
                onChange={(e) => setRawText(e.target.value)}
                placeholder="Nhập chữ/từ, phân cách bằng dấu phẩy, khoảng trắng hoặc xuống dòng"
                className="w-full rounded-[12px] border border-[var(--qz-border)] bg-[var(--qz-surface-elevated)] p-3 text-[14px]"
              />
              {statusMsg && <p className="text-[12.5px] text-[var(--qz-success)]">{statusMsg}</p>}
              <Button
                variant="primary"
                className="w-full rounded-full"
                disabled={saveableCount === 0}
                onClick={() => void handleAdd()}
              >
                + Thêm mục {saveableCount > 0 ? `(${saveableCount})` : ''}
              </Button>
            </Card>
            <Card className="flex items-center justify-between text-[14px]">
              <span className="text-[var(--qz-text-secondary)]">Tổng mục hiện có</span>
              <span className="qz-tabular font-bold">{items.length}</span>
            </Card>
          </div>
        ) : (
          <div className="space-y-3">
            <div className="flex items-center justify-between rounded-[14px] border border-[var(--qz-border)] bg-[var(--qz-surface)] px-3.5 py-2.5 text-[13px]">
              <span className="font-medium">{selectedIds.length} đã chọn</span>
              <div className="flex items-center gap-2">
                <button
                  type="button"
                  onClick={() =>
                    setSelectedIds((prev) =>
                      prev.length === items.length ? [] : items.map((i) => i.id),
                    )
                  }
                  className="cursor-pointer font-medium text-[var(--qz-text-secondary)] underline"
                >
                  {selectedIds.length === items.length && items.length > 0 ? 'Bỏ chọn' : 'Chọn tất cả'}
                </button>
                <Button
                  size="sm"
                  variant="danger"
                  disabled={selectedIds.length === 0}
                  onClick={() => setConfirmRemove(true)}
                >
                  <Trash2 size={14} />
                  <span>Xóa</span>
                </Button>
              </div>
            </div>

            <div className="grid grid-cols-3 gap-2.5">
              {items.map((item) => {
                const selected = selectedIds.includes(item.id)
                return (
                  <button
                    key={item.id}
                    type="button"
                    onClick={() =>
                      setSelectedIds((prev) =>
                        prev.includes(item.id)
                          ? prev.filter((x) => x !== item.id)
                          : [...prev, item.id],
                      )
                    }
                    className={cn(
                      'flex cursor-pointer flex-col items-center rounded-[14px] border p-3 text-center transition-colors',
                      selected
                        ? 'border-[var(--qz-primary)] bg-[var(--qz-primary)] text-[var(--qz-primary-contrast)]'
                        : 'border-[var(--qz-border)] bg-[var(--qz-surface)] text-[var(--qz-text)]',
                    )}
                  >
                    <span className="qz-hanzi-serif whitespace-nowrap text-[24px] font-semibold">
                      {item.simplified}
                    </span>
                    <span className="mt-0.5 truncate text-[11.5px] opacity-85">
                      {item.pinyin || '—'}
                    </span>
                  </button>
                )
              })}
            </div>
          </div>
        )}
      </div>

      <ConfirmDialog
        open={confirmRemove}
        title="Gỡ thẻ khỏi bộ?"
        description={`Gỡ ${selectedIds.length} thẻ khỏi bộ "${deck?.name}". Lịch sử học và tiến độ SRS của các thẻ này vẫn được giữ nguyên.`}
        cancelLabel="Hủy"
        confirmLabel="Xóa khỏi bộ"
        onCancel={() => setConfirmRemove(false)}
        onConfirm={() => void handleRemoveConfirmed()}
      />
    </PageShell>
  )
}
